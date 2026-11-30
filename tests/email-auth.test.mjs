import assert from "node:assert/strict";
import { Readable } from "node:stream";
import test from "node:test";
import { createEmailAuth, readMailConfig } from "../email-auth.mjs";
import { openAccountStore } from "../account-store.mjs";

const origin = "https://exercise.example.test";
const email = "owner@example.test";
const code = "001234";

function harness(t) {
  let time = 0;
  const mail = [];
  const store = openAccountStore(":memory:");
  t.after(store.close);
  const auth = createEmailAuth({
    origin, store, code: () => code, now: () => time,
    deliver: (to, pin) => mail.push({ to, pin })
  });
  const cookies = (r) => [r.headers["Set-Cookie"]].flat().map((entry) => entry.split(";")[0]);
  async function visit(path, form, headers = {}) {
    const req = Object.assign(Readable.from(form ? [Buffer.from(new URLSearchParams(form).toString())] : []), {
      method: form ? "POST" : "GET",
      headers: { origin, "content-type": "application/x-www-form-urlencoded", ...headers }
    });
    let response;
    const url = new URL(path, origin);
    await auth.handle(req, url.pathname, (status, body, resultHeaders = {}) => {
      response = { status, body, headers: resultHeaders };
    }, url.searchParams);
    return response;
  }
  return { auth, mail, visit, cookies, advance: (ms) => { time += ms; } };
}

test("separate registration and login bind the code to the browser and revoke sessions on logout", async (t) => {
  const { auth, mail, visit, cookies, advance } = harness(t);
  const landing = await visit("/login");
  assert.match(landing.body, /邮箱登录/);
  assert.match(landing.body, /href="\/register"/);
  assert.match((await visit("/register")).body, /注册账号/);
  assert.equal((await visit("/register/code")).headers.Location, "/register");
  assert.equal((await visit("/login/request", { email }, { origin: "https://other.example.test" })).status, 403);
  const invalid = await visit("/register/request", { email: "invalid" });
  assert.equal(invalid.status, 400);
  assert.equal(mail.length, 0);
  const sent = await visit("/register/request", { email: "OWNER@EXAMPLE.TEST" });
  assert.equal(sent.headers.Location, "/register/code");
  assert.deepEqual(mail, [{ to: email, pin: code }]);
  assert.match(sent.headers["Set-Cookie"], /; Path=\/; Max-Age=600; HttpOnly; Secure; SameSite=Lax$/);
  assert.equal((await visit("/register/verify", { code })).status, 401);
  const correctBrowser = { cookie: cookies(sent)[0] };
  const verify = await visit("/register/code", null, correctBrowser);
  assert.match(verify.body, /o•••@example\.test/);
  assert.doesNotMatch(verify.body, /owner@example\.test/);
  assert.equal((await visit("/login/verify", { code }, correctBrowser)).status, 401);
  const result = await visit("/register/verify", { code }, correctBrowser);
  assert.equal(result.status, 303);
  assert.equal(result.headers.Location, "/");
  const session = { cookie: cookies(result)[0] };
  const original = auth.account({ headers: session });
  assert.equal(original.email, email);
  assert.equal((await visit("/register/verify", { code }, correctBrowser)).status, 401);
  assert.equal((await visit("/logout", {}, { ...session, "sec-fetch-site": "same-site" })).status, 403);
  assert.ok(auth.account({ headers: session }));
  const ended = await visit("/logout", {}, session);
  assert.equal(ended.headers.Location, "/login?signed-out=1");
  assert.match((await visit(ended.headers.Location)).body, /已退出登录/);
  assert.equal(auth.account({ headers: session }), null);
  advance(60_000);
  const login = await visit("/login/request", { email });
  const signedIn = await visit("/login/verify", { code }, { cookie: cookies(login)[0] });
  assert.equal(signedIn.status, 303);
  assert.deepEqual(auth.account({ headers: { cookie: cookies(signedIn)[0] } }), original);
  advance(60_000);
  const duplicate = await visit("/register/request", { email });
  const duplicateResult = await visit("/register/verify", { code }, { cookie: cookies(duplicate)[0] });
  assert.equal(duplicateResult.status, 409);
  assert.match(duplicateResult.body, /这个邮箱已注册/);
});

test("login does not create an account and offers registration only after verification", async (t) => {
  const { visit, cookies } = harness(t);
  const sent = await visit("/login/request", { email });
  assert.equal(sent.status, 303);
  const result = await visit("/login/verify", { code }, { cookie: cookies(sent)[0] });
  assert.equal(result.status, 409);
  assert.match(result.body, /这个邮箱还未注册/);
  assert.doesNotMatch(cookies(result).join(" "), /lean45-session/);
});

test("email login limits sends and guesses and expires codes and sessions", async (t) => {
  const { auth, mail, visit, cookies, advance } = harness(t);
  const sent = await visit("/register/request", { email });
  assert.equal((await visit("/register/resend", {}, { cookie: cookies(sent)[0] })).status, 429);
  assert.equal(mail.length, 1);
  const client = { cookie: cookies(sent)[0] };
  for (let i = 0; i < 5; i++) assert.equal((await visit("/register/verify", { code: "000000" }, client)).status, 401);
  assert.equal((await visit("/register/verify", { code }, client)).status, 401);
  advance(60_000);
  const late = await visit("/register/request", { email });
  advance(60_000);
  const resent = await visit("/register/resend", {}, { cookie: cookies(late)[0] });
  assert.equal(resent.status, 303);
  assert.equal((await visit("/register/verify", { code }, { cookie: cookies(late)[0] })).status, 401);
  advance(600_000);
  assert.equal((await visit("/register/verify", { code }, { cookie: cookies(resent)[0] })).status, 401);
  const fresh = await visit("/register/request", { email });
  const valid = await visit("/register/verify", { code }, { cookie: cookies(fresh)[0] });
  assert.equal(valid.status, 303);
  const session = { headers: { cookie: cookies(valid)[0] } };
  assert.ok(auth.account(session));
  advance(14 * 24 * 60 * 60 * 1000);
  assert.equal(auth.account(session), null);
});

test("email configuration fails closed when delivery information is missing", () => {
  assert.throws(() => readMailConfig({}), /Email mode requires/);
});
