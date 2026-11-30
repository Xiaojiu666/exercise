import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { promises as fs } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";
import { migrateSnapshot } from "../deploy/migrate-sync.mjs";
import { openAccountStore } from "../account-store.mjs";

const sample = {
  version: 1, profile: { planStart: "2026-01-01" }, measurements: [],
  workouts: [], learned: {}, meals: {}, activeSession: null
};

async function testServer(t, env = {}, fakeMailer = false) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "lean45-sync-test-"));
  const file = path.join(dir, ".lean45-sync.json");
  const inbox = path.join(dir, "test-inbox.jsonl");
  for (const name of ["server.mjs", "sync-store.mjs", "account-store.mjs", "email-auth.mjs", "index.html"]) {
    await fs.copyFile(new URL("../" + name, import.meta.url), path.join(dir, name));
  }
  const mailModule = `import { appendFile } from "node:fs/promises";
globalThis.fetch = async (url, options) => {
  if (url !== "https://api.resend.com/emails") throw new Error("Unexpected outbound request");
  await appendFile(${JSON.stringify(inbox)}, options.body + "\\n");
  return new Response(null, { status: 200 });
};`;
  const args = fakeMailer ? ["--import", "data:text/javascript," + encodeURIComponent(mailModule), "server.mjs"] : ["server.mjs"];
  const proc = spawn(process.execPath, args, {
    cwd: dir, env: {
      ...process.env, PORT: "0", HOST: "127.0.0.1",
      LEAN45_CLOUD_ORIGIN: "", LEAN45_PROXY_KEY: "", LEAN45_SYNC_FILE: file, LEAN45_AUTH_MODE: "",
      ...env
    },
    stdio: ["ignore", "pipe", "inherit"], windowsHide: true
  });
  t.after(async () => {
    if (proc.exitCode === null && proc.signalCode === null) {
      const exit = once(proc, "exit");
      proc.kill();
      await exit;
    }
    const safePrefix = path.join(os.tmpdir(), "lean45-sync-test-");
    assert.ok(dir.startsWith(safePrefix) && path.dirname(dir) === path.dirname(safePrefix));
    await fs.rm(dir, { recursive: true, force: true });
  });
  const [line] = await once(proc.stdout, "data");
  const origin = line.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0];
  return { origin, file, inbox };
}

test("the loopback API persists only accepted versions and keeps a conflict backup", async (t) => {
  const { origin, file } = await testServer(t);
  const api = (options = {}) => fetch(origin + "/api/sync", {
    ...options, headers: { "X-Lean45-Sync": "1", ...options.headers }
  });
  const put = (revision, state, keepPrevious = false) => api({
    method: "PUT", headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify({ revision, state, keepPrevious })
  });

  assert.deepEqual(await (await api()).json(), { revision: null, state: null });
  assert.equal((await (await fetch(origin)).text()).includes('content="cloud"'), false);
  assert.equal((await fetch(origin + "/api/sync")).status, 404);
  assert.equal((await api({ headers: { Origin: "https://example.invalid" } })).status, 404);
  assert.equal((await fetch(origin + "/.lean45-sync.json")).status, 404);
  assert.equal((await put(null, {})).status, 400);
  const first = await put(null, sample);
  assert.equal(first.status, 200);
  const saved = await first.json();
  assert.deepEqual(await (await put(null, sample)).json(), saved, "an identical retry is idempotent");
  const updated = { ...sample, learned: { squat: true } };
  const competing = { ...sample, learned: { bridge: true } };
  const results = await Promise.all([put(saved.revision, updated), put(saved.revision, competing)]);
  assert.deepEqual(results.map((res) => res.status).sort(), [200, 409]);
  const winner = await (await api()).json();
  assert.notEqual(winner.revision, saved.revision);
  const final = await put(winner.revision, sample, true);
  assert.equal(final.status, 200);
  assert.deepEqual(JSON.parse(await fs.readFile(file, "utf8")).state, sample);
  assert.deepEqual(JSON.parse(await fs.readFile(file + ".previous", "utf8")), winner);
});

test("cloud mode accepts only the configured proxy and HTTPS origin", async (t) => {
  const origin = "https://exercise.example.test";
  const proxyKey = "a".repeat(64);
  const service = await testServer(t, { LEAN45_CLOUD_ORIGIN: origin, LEAN45_PROXY_KEY: proxyKey });
  const proxyHeaders = { Host: new URL(origin).host, "X-Lean45-Proxy-Key": proxyKey, "X-Lean45-Sync": "1" };
  const fromProxy = (route, opts = {}) => new Promise((resolve, reject) => {
    const req = http.request(service.origin + route, {
      method: opts.method, headers: { ...proxyHeaders, ...opts.headers }
    }, async (res) => {
      try {
        const parts = [];
        for await (const chunk of res) parts.push(chunk);
        resolve(new Response(Buffer.concat(parts), { status: res.statusCode, headers: res.headers }));
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", reject);
    req.end(opts.body);
  });
  assert.equal((await fetch(service.origin + "/")).status, 404);
  assert.equal((await fromProxy("/", { headers: { "X-Lean45-Require-Email": "1" } })).status, 503);
  assert.equal((await fromProxy("/api/sync", { headers: { "X-Lean45-Proxy-Key": "b".repeat(64) } })).status, 404);
  assert.equal((await fromProxy("/api/sync", { headers: { Host: "other.example.test" } })).status, 404);
  assert.equal((await fromProxy("/api/sync", { headers: { "Sec-Fetch-Site": "same-site" } })).status, 404);
  assert.equal((await fromProxy("/local-profile")).status, 404);
  assert.equal((await fromProxy("/.lean45-sync.json")).status, 404);
  assert.match(await (await fromProxy("/")).text(), /name="lean45-sync-mode" content="cloud"/);
  const put = (Origin) => fromProxy("/api/sync", {
    method: "PUT", headers: { Origin, "Content-Type": "application/json" },
    body: JSON.stringify({ revision: null, state: sample })
  });
  assert.equal((await put("http://exercise.example.test")).status, 404);
  const result = await put(origin);
  assert.equal(result.status, 200);
  assert.equal(result.headers.get("X-Lean45-Sync"), "1");
  assert.deepEqual((await (await fromProxy("/api/sync")).json()).state, sample);
});

test("email registration, migration, and sync keep two accounts isolated", async (t) => {
  const cloud = "https://exercise.example.test";
  const key = "a".repeat(64);
  const service = await testServer(t, {
    LEAN45_CLOUD_ORIGIN: cloud, LEAN45_PROXY_KEY: key, LEAN45_AUTH_MODE: "email",
    LEAN45_MAIL_FROM: "login@example.test", LEAN45_RESEND_API_KEY: "unused"
  }, true);
  const owner = "owner@example.test";
  const second = "second@example.test";
  const legacy = { revision: "legacy-revision", state: { ...sample, workouts: [{ id: "legacy-workout" }] } };
  const store = openAccountStore(path.join(path.dirname(service.file), ".lean45-accounts.sqlite"));
  try {
    assert.equal(store.importLegacy(owner, legacy), "imported");
    assert.equal(store.importLegacy(owner, legacy), "already imported");
    assert.throws(() => store.importLegacy(second, legacy), /assigned to a different account/);
  } finally {
    store.close();
  }
  const request = (route, { method, cookie, account, body, type, headers } = {}) => new Promise((resolve, reject) => {
    const req = http.request(service.origin + route, {
      method,
      headers: {
        Host: new URL(cloud).host, "X-Lean45-Proxy-Key": key, "X-Lean45-Sync": "1", "X-Lean45-Require-Email": "1",
        ...(cookie && { Cookie: cookie }), ...(account && { "X-Lean45-Account": account }),
        ...(method && method !== "GET" && { Origin: cloud, "Content-Type": type || "application/x-www-form-urlencoded" }),
        ...headers
      }
    }, async (res) => {
      const parts = [];
      for await (const chunk of res) parts.push(chunk);
      resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(parts).toString() });
    });
    req.on("error", reject);
    req.end(body);
  });
  const cookieAt = (response, index = 0) => response.headers["set-cookie"][index].split(";")[0];
  const form = (route, values, cookie) => request(route, { method: "POST", body: new URLSearchParams(values).toString(), cookie });
  async function signIn(email, mode) {
    const sent = await form(`/${mode}/request`, { email });
    assert.equal(sent.status, 303);
    assert.equal(sent.headers.location, `/${mode}/code`);
    const challenge = cookieAt(sent);
    const mail = (await fs.readFile(service.inbox, "utf8")).trim().split("\n").map(JSON.parse).at(-1);
    assert.deepEqual(mail.to, [email]);
    const code = mail.text.match(/\b[0-9]{6}\b/)[0];
    const issued = await form(`/${mode}/verify`, { code }, challenge);
    assert.equal(issued.status, 303);
    const cookie = cookieAt(issued);
    const page = await request("/", { cookie });
    assert.equal(page.status, 200);
    assert.ok(page.body.includes(email));
    assert.match(page.body, /退出登录/);
    assert.equal(page.headers["referrer-policy"], "same-origin");
    return { cookie, account: page.body.match(/name="lean45-account" content="([^"]+)"/)[1] };
  }
  assert.equal((await request("/")).headers.location, "/login");
  const login = await request("/login");
  assert.equal(login.status, 200);
  assert.equal(login.headers["referrer-policy"], "same-origin");
  assert.match(login.body, /发送验证码/);
  assert.equal((await request("/api/sync")).status, 401);
  assert.equal((await request("/app.js")).status, 401);
  assert.equal((await request("/health")).status, 200);
  const first = await signIn(owner, "login");
  const another = await signIn(second, "register");
  assert.notEqual(first.account, another.account);
  const read = async (client, suffix = "") => {
    const result = await request("/api/sync" + suffix, client);
    assert.equal(result.status, 200);
    return JSON.parse(result.body);
  };
  assert.deepEqual(await read(first), legacy);
  assert.deepEqual(await read(another, "?account=" + first.account), { revision: null, state: null });
  const put = (client, revision, state) => request("/api/sync", {
    ...client, method: "PUT", type: "application/json", body: JSON.stringify({ revision, state, account: first.account })
  });
  assert.equal((await request("/api/sync", { cookie: another.cookie })).status, 412);
  assert.equal((await request("/api/sync", { cookie: another.cookie, account: first.account })).status, 412);
  assert.equal((await put({ cookie: another.cookie, account: first.account }, legacy.revision, sample)).status, 412);
  assert.equal((await put(another, legacy.revision, sample)).status, 409);
  assert.equal((await put(another, null, { ...sample, meals: { own: true } })).status, 200);
  assert.deepEqual((await read(another)).state.meals, { own: true });
  assert.deepEqual(await read(first), legacy);
  assert.equal((await form("/logout", {}, first.cookie)).status, 303);
  assert.equal((await request("/api/sync", first)).status, 401);
});

test("a browser seeds an empty store, another browser pulls, and conflicts never auto-write", async () => {
  const code = await fs.readFile(new URL("../sync.js", import.meta.url), "utf8");
  let remote = { revision: null, state: null };
  const window = {};
  let writes = 0;
  vm.runInNewContext(code, {
    window, AbortController, setTimeout, clearTimeout,
    async fetch(_, request) {
      const headers = new Headers({ "X-Lean45-Sync": "1" });
      if (request.method === "GET") return { status: 200, headers, json: async () => remote };
      const input = JSON.parse(request.body);
      if (input.revision !== remote.revision) return { status: 409, headers, json: async () => ({ revision: remote.revision }) };
      remote = { revision: "v" + (++writes), state: input.state };
      return { status: 200, headers, json: async () => ({ revision: remote.revision }) };
    }
  });

  function browser(state, hasSavedState) {
    const client = { state, status: "pending", canApply: true };
    client.sync = window.LeanSync.create({
      hasSavedState,
      snapshot: () => client.state,
      hasRecords: () => false,
      report: (status) => { client.status = status; },
      persist: (meta) => { client.meta = meta; },
      canApply: () => client.canApply,
      apply: (value) => { client.state = value; },
      backup: (value) => { client.backup = value; }
    });
    return client;
  }
  const first = browser(sample, true);
  await first.sync.run();
  assert.equal(first.status, "synced");
  const second = browser({ ...sample, meals: { seed: true } }, false);
  await second.sync.run();
  assert.deepEqual(second.state, sample);
  first.state = { ...sample, learned: { squat: true } };
  first.sync.changed(false);
  await first.sync.run();
  second.canApply = false;
  await second.sync.run();
  assert.equal(second.status, "deferred");
  second.canApply = true;
  second.state = { ...sample, learned: { bridge: true } };
  second.sync.changed(false);
  await second.sync.run();
  assert.equal(second.status, "conflict");
  assert.equal(writes, 2);
  await second.sync.run("server");
  assert.equal(second.backup.learned.bridge, true);
  assert.equal(second.state.learned.squat, true);
  assert.equal(second.status, "synced");
});

test("migration requires login, verifies the upload, and does not overwrite a different snapshot", async () => {
  const origin = "https://exercise.example.test";
  let remote = { revision: null, state: null };
  let writes = 0;
  let requireLogin = true;
  const request = async (url, opts) => {
    assert.equal(url.href, origin + "/api/sync");
    assert.equal(opts.redirect, "error");
    if (requireLogin && !opts.headers.Authorization) return new Response(null, { status: 401 });
    if (opts.method === "PUT") {
      assert.equal(opts.headers.Origin, origin);
      const input = JSON.parse(opts.body);
      assert.equal(input.revision, null);
      remote = { revision: "first", state: input.state };
      writes++;
    }
    return Response.json(remote, { headers: { "X-Lean45-Sync": "1" } });
  };
  assert.equal(await migrateSnapshot(origin, sample, "test:password", request), "uploaded and verified");
  assert.equal(await migrateSnapshot(origin, sample, "test:password", request), "already present");
  await assert.rejects(migrateSnapshot(origin, { ...sample, learned: { extra: true } }, "test:password", request), /Nothing was overwritten/);
  requireLogin = false;
  await assert.rejects(migrateSnapshot(origin, sample, "test:password", request), /No data was sent/);
  assert.equal(writes, 1);
});
