import { promises as fs } from "node:fs";
import { createInterface } from "node:readline/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { Writable } from "node:stream";

export async function migrateSnapshot(destination, state, credentials, request = fetch) {
  const address = new URL(destination);
  if (address.protocol !== "https:" || address.username || address.password ||
      address.pathname !== "/" || address.search || address.hash) {
    throw new Error("Supply the HTTPS origin only, with no login info or path.");
  }
  if (state?.version !== 1 || !Array.isArray(state.measurements) || !Array.isArray(state.workouts)) {
    throw new Error("The source is not a valid LEAN 45 sync snapshot.");
  }
  const api = new URL("/api/sync", address);
  const settings = { redirect: "error", signal: AbortSignal.timeout(15000) };
  const baseHeaders = { "X-Lean45-Sync": "1" };
  const probe = await request(api, { ...settings, headers: baseHeaders });
  if (probe.status !== 401) throw new Error("The HTTPS endpoint did not require a login. No data was sent.");
  const headers = { ...baseHeaders, Authorization: "Basic " + Buffer.from(credentials).toString("base64") };
  const read = async () => {
    const result = await request(api, { ...settings, headers });
    if (result.status === 401) throw new Error("Cloud login was rejected.");
    if (!result.ok || result.headers.get("X-Lean45-Sync") !== "1") throw new Error("The sync API could not be verified.");
    const snapshot = await result.json();
    if (!((snapshot.revision === null && snapshot.state === null) ||
        (typeof snapshot.revision === "string" && snapshot.state?.version === 1))) {
      throw new Error("The sync API returned an invalid snapshot.");
    }
    return snapshot;
  };
  const before = await read();
  if (isDeepStrictEqual(before.state, state)) return "already present";
  if (before.revision !== null) throw new Error("The cloud already has different records. Nothing was overwritten.");
  const result = await request(api, {
    ...settings, method: "PUT",
    headers: { ...headers, Origin: address.origin, "Content-Type": "application/json" },
    body: JSON.stringify({ revision: null, state })
  });
  if (result.status === 409) throw new Error("The cloud was updated during migration. Nothing was overwritten.");
  if (!result.ok || result.headers.get("X-Lean45-Sync") !== "1") throw new Error("The cloud did not confirm the migration.");
  const after = await read();
  if (!isDeepStrictEqual(after.state, state)) throw new Error("The cloud snapshot could not be verified. The local copy was not changed.");
  return "uploaded and verified";
}

async function terminalPassword() {
  if (!process.stdin.isTTY) throw new Error("Run this command in a terminal to enter the cloud password securely.");
  const silentOutput = new Writable({ write(_chunk, _encoding, callback) { callback(); } });
  const terminal = createInterface({ input: process.stdin, output: silentOutput, terminal: true });
  process.stderr.write("Cloud password (hidden): ");
  try {
    terminal.on("SIGINT", () => terminal.close());
    return await terminal.question("");
  } finally {
    terminal.close();
    process.stderr.write("\n");
  }
}

async function main() {
  const [destination, login, file = fileURLToPath(new URL("../.lean45-sync.json", import.meta.url))] = process.argv.slice(2);
  if (!destination || !login || login.includes(":")) {
    throw new Error("Usage: node deploy/migrate-sync.mjs https://your-domain login [snapshot-file]");
  }
  if (process.env.NODE_TLS_REJECT_UNAUTHORIZED === "0") throw new Error("TLS certificate verification must be enabled.");
  const { state } = JSON.parse(await fs.readFile(file, "utf8"));
  const password = await terminalPassword();
  if (!password) throw new Error("A cloud password is required.");
  console.log("Migration:", await migrateSnapshot(destination, state, login + ":" + password));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error("Migration stopped:", error.message);
    process.exitCode = 1;
  });
}
