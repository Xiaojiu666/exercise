import { randomUUID } from "node:crypto";
import { chmodSync, closeSync, openSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { EMPTY, MAX_BYTES, createSyncHandler, validState } from "./sync-store.mjs";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

export function normalizeEmail(value) {
  const email = typeof value === "string" ? value.trim().toLowerCase() : "";
  return email.length <= 254 && /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/.test(email) &&
    !email.split("@")[0].split(".").includes("") ? email : null;
}

export function openAccountStore(file) {
  if (file !== ":memory:") {
    const fd = openSync(file, "a", 0o600);
    closeSync(fd);
    chmodSync(file, 0o600);
  }
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS accounts (
      id TEXT PRIMARY KEY NOT NULL, email TEXT UNIQUE NOT NULL, created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS snapshots (
      account_id TEXT PRIMARY KEY NOT NULL REFERENCES accounts(id),
      revision TEXT NOT NULL, state TEXT NOT NULL,
      previous_revision TEXT, previous_state TEXT
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY NOT NULL, account_id TEXT NOT NULL REFERENCES accounts(id), expires_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS sessions_by_account ON sessions(account_id, expires_at);
    CREATE TABLE IF NOT EXISTS mail_attempts (email TEXT NOT NULL, ip TEXT NOT NULL, sent_at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS migrations (
      name TEXT PRIMARY KEY NOT NULL, account_id TEXT NOT NULL REFERENCES accounts(id)
    );
  `);

  function transaction(fn) {
    db.exec("BEGIN IMMEDIATE");
    try {
      const result = fn();
      db.exec("COMMIT");
      return result;
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }

  const accountForEmail = db.prepare("SELECT id, email FROM accounts WHERE email = ?");
  const insertAccount = db.prepare("INSERT INTO accounts (id, email, created_at) VALUES (?, ?, ?) ON CONFLICT(email) DO NOTHING");
  function getAccount(email, now) {
    if (normalizeEmail(email) !== email) throw new Error("Invalid normalized account email");
    insertAccount.run(randomUUID(), email, now);
    return accountForEmail.get(email);
  }

  const getSnapshot = db.prepare("SELECT revision, state FROM snapshots WHERE account_id = ?");
  const setSnapshot = db.prepare(`
    INSERT INTO snapshots (account_id, revision, state) VALUES (?, ?, ?)
    ON CONFLICT(account_id) DO UPDATE SET
      previous_revision = CASE WHEN ? THEN snapshots.revision ELSE snapshots.previous_revision END,
      previous_state = CASE WHEN ? THEN snapshots.state ELSE snapshots.previous_state END,
      revision = excluded.revision, state = excluded.state
  `);
  function read(accountId) {
    const row = getSnapshot.get(accountId);
    return row ? { revision: row.revision, state: JSON.parse(row.state) } : EMPTY;
  }
  const sync = createSyncHandler(read, (accountId, { revision, state, keepPrevious }) => transaction(() => {
    const current = getSnapshot.get(accountId);
    const data = JSON.stringify(state);
    if (current?.state === data) return { status: 200, body: { revision: current.revision } };
    if ((current?.revision ?? null) !== revision) return { status: 409, body: { revision: current?.revision ?? null } };
    const next = randomUUID();
    const keep = Number(keepPrevious === true);
    setSnapshot.run(accountId, next, data, keep, keep);
    return { status: 200, body: { revision: next } };
  }));

  const oldSessions = db.prepare("DELETE FROM sessions WHERE expires_at <= ?");
  const oldestSessions = db.prepare(`
    DELETE FROM sessions WHERE account_id = ? AND token_hash NOT IN (
      SELECT token_hash FROM sessions WHERE account_id = ? ORDER BY expires_at DESC, rowid DESC LIMIT 15
    )
  `);
  const insertSession = db.prepare("INSERT INTO sessions (token_hash, account_id, expires_at) VALUES (?, ?, ?)");
  const dropSession = db.prepare("DELETE FROM sessions WHERE token_hash = ?");
  const getSession = db.prepare(`
    SELECT accounts.id, accounts.email FROM sessions JOIN accounts ON accounts.id = sessions.account_id
    WHERE sessions.token_hash = ? AND sessions.expires_at > ?
  `);
  function startSession(email, hash, oldHash, now, expires, intent) {
    return transaction(() => {
      const existing = accountForEmail.get(email);
      if (intent === "login" && !existing) return { error: "missing" };
      if (intent === "register" && existing) return { error: "exists" };
      if (intent !== "login" && intent !== "register") throw new Error("Invalid account operation");
      const account = existing || getAccount(email, now);
      oldSessions.run(now);
      if (oldHash) dropSession.run(oldHash);
      oldestSessions.run(account.id, account.id);
      insertSession.run(hash, account.id, expires);
      return account;
    });
  }

  const oldAttempts = db.prepare("DELETE FROM mail_attempts WHERE sent_at <= ?");
  const quota = db.prepare(`
    SELECT count(*) AS total,
      count(CASE WHEN email = ? THEN 1 END) AS inbox,
      count(CASE WHEN email = ? AND sent_at > ? THEN 1 END) AS inbox_minute,
      count(CASE WHEN ip = ? AND sent_at > ? THEN 1 END) AS ip_minute,
      count(CASE WHEN ip = ? AND sent_at > ? THEN 1 END) AS ip_hour
    FROM mail_attempts
  `);
  const addAttempt = db.prepare("INSERT INTO mail_attempts (email, ip, sent_at) VALUES (?, ?, ?)");
  function reserveEmail(email, ip, now) {
    return transaction(() => {
      oldAttempts.run(now - DAY);
      const limit = quota.get(email, email, now - 60000, ip, now - 60000, ip, now - HOUR);
      if (limit.total >= 80 || limit.inbox >= 4 || limit.inbox_minute || limit.ip_minute >= 3 || limit.ip_hour >= 12) return false;
      addAttempt.run(email, ip, now);
      return true;
    });
  }

  const getMigration = db.prepare("SELECT account_id AS id FROM migrations WHERE name = 'legacy-sync-v1'");
  const markMigration = db.prepare("INSERT INTO migrations (name, account_id) VALUES ('legacy-sync-v1', ?)");
  function importLegacy(email, snapshot, now = Date.now()) {
    const { revision, state } = snapshot ?? {};
    if (typeof revision !== "string" || !revision || !validState(state) ||
        Buffer.byteLength(JSON.stringify(state)) > MAX_BYTES) throw new Error("Invalid legacy snapshot");
    return transaction(() => {
      const account = getAccount(email, now);
      const previous = getMigration.get();
      if (previous?.id === account.id) return "already imported";
      if (previous) throw new Error("Legacy data has already been assigned to a different account");
      if (getSnapshot.get(account.id)) throw new Error("Destination account already has data; no records overwritten");
      setSnapshot.run(account.id, revision, JSON.stringify(state), 0, 0);
      markMigration.run(account.id);
      return "imported";
    });
  }

  return {
    sync, importLegacy, reserveEmail, startSession,
    session: (hash, now) => getSession.get(hash, now) ?? null,
    logout: (hash) => dropSession.run(hash),
    close: () => db.close()
  };
}
