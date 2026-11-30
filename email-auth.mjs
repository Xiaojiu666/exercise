import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";
import { normalizeEmail } from "./account-store.mjs";

const CODE_AGE = 10 * 60;
const SESSION_AGE = 14 * 24 * 60 * 60;
const CHALLENGE = "__Host-lean45-code";
const SESSION = "__Host-lean45-session";
const tokenPattern = /^[\da-f]{64}$/;
const token = () => randomBytes(32).toString("hex");
const digest = (secret) => createHash("sha256").update(secret).digest();

export function readMailConfig(env) {
  const from = normalizeEmail(env.LEAN45_MAIL_FROM);
  const key = env.LEAN45_RESEND_API_KEY?.trim();
  if (!from || !key || /\s/.test(key)) {
    throw new Error("Email mode requires LEAN45_MAIL_FROM and LEAN45_RESEND_API_KEY");
  }
  return { from, key };
}

export function createMailer({ from, key }) {
  return async function deliver(email, code, intent) {
    const action = intent === "register" ? "注册" : "登录";
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "LEAN 45 <" + from + ">",
        to: [email],
        subject: "LEAN 45 " + action + "验证码",
        text: "你的" + action + "验证码是： " + code + "\n\n验证码 10 分钟内有效。若不是你本人操作，请忽略这封邮件。"
      }),
      signal: AbortSignal.timeout(10000),
      redirect: "error"
    });
    const accepted = response.ok;
    await response.body?.cancel();
    if (!accepted) throw new Error("Mail delivery was not accepted");
  };
}

function cookie(name, value, age) {
  return `${name}=${value}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax`;
}

function readCookie(req, name) {
  const values = (req.headers.cookie || "").split(";").map((part) => part.trim())
    .filter((part) => part.startsWith(name + "=")).map((part) => part.slice(name.length + 1));
  return values.length === 1 && tokenPattern.test(values[0]) ? values[0] : "";
}

async function readForm(req) {
  if (!/^application\/x-www-form-urlencoded(?:;|$)/i.test(req.headers["content-type"] || "") ||
      Number(req.headers["content-length"]) > 1024) {
    req.resume();
    return null;
  }
  let size = 0;
  const chunks = [];
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > 1024) {
      req.resume();
      return null;
    }
    chunks.push(chunk);
  }
  return new URLSearchParams(Buffer.concat(chunks).toString("utf8"));
}

const pageHeaders = {
  "Content-Type": "text/html; charset=utf-8",
  "Referrer-Policy": "same-origin",
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"
};

const escape = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
function page(intent, { challenge, error, notice, email = "" } = {}) {
  const register = intent === "register";
  const base = "/" + intent;
  const title = challenge ? "验证邮箱" : register ? "注册账号" : "邮箱登录";
  const masked = challenge && challenge.email.replace(/^(.).*@([^@]+)$/, "$1•••@$2");
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · LEAN 45</title><style>
:root{font-family:system-ui,"Microsoft YaHei",sans-serif;color:#20271f;background:#f5f6f2;color-scheme:light}
*{box-sizing:border-box}body{min-height:100svh;margin:0;display:grid;place-items:center;border-top:5px solid #cefa70}
main{width:min(calc(100% - 40px),390px);padding:28px 0 44px}
.brand{display:flex;align-items:center;gap:11px;font-weight:800;color:#20271f;margin-bottom:30px}
.mark{width:38px;height:38px;background:#cefa70;border-radius:8px;display:grid;place-items:center;font-size:24px;line-height:1}
.brand small{display:block;font-size:12px;font-weight:500;color:#52604e}
nav{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border:1px solid #d9e0d4;background:#edf0e9;border-radius:8px}
nav a{display:grid;min-height:39px;place-items:center;text-decoration:none;border-radius:5px;font-weight:650;color:#4f5b4d}
nav a[aria-current]{background:white;color:#20271f;box-shadow:0 1px 3px #20271f20}
h1{font-size:27px;margin:23px 0 17px;letter-spacing:0}
label{display:block;font-size:14px;font-weight:650;margin-bottom:7px}input,button{font:inherit}
input,.submit{width:100%;min-height:46px;border-radius:7px}input{border:1px solid #a8b4a3;padding:10px 12px;background:white;color:inherit}
.submit{margin-top:13px;border:0;background:#263b20;color:white;font-weight:700;cursor:pointer}.submit:hover{background:#35532d}
input:focus-visible,button:focus-visible,a:focus-visible{outline:2px solid #477339;outline-offset:3px}
.message,.actions,.switch{font-size:14px;color:#4b5847;overflow-wrap:anywhere}.message{margin:0 0 15px}
.error{color:#8c2823;background:#fff0ee;border:1px solid #f3ccc6;border-radius:6px;padding:9px 11px}
.actions{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:10px}
.actions a,.actions button{padding:8px 0}.actions button{background:none;border:0;cursor:pointer;text-decoration:underline}
a,.actions button{color:#345d2d}.switch{padding-top:15px;margin:20px 0 0;border-top:1px solid #d9e0d4}
</style></head><body><main>
<div class="brand"><span class="mark" aria-hidden="true">&#9889;&#65038;</span><span>LEAN 45<small>居家训练日志</small></span></div>
<nav aria-label="账户"><a href="/login"${register ? "" : ' aria-current="page"'}>登录</a><a href="/register"${register ? ' aria-current="page"' : ""}>注册</a></nav>
<h1>${title}</h1>
${challenge ? `<p class="message">验证码已发送至 <strong>${escape(masked)}</strong>，10 分钟内有效。</p>` : ""}
${error ? `<p class="message error" role="alert">${error}</p>` : notice ? `<p class="message" role="status">${notice}</p>` : ""}
<form action="${base}/${challenge ? "verify" : "request"}" method="post">
${challenge ? '<label for="code">6 位验证码</label><input id="code" name="code" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required>' :
    `<label for="email">邮箱地址</label><input id="email" name="email" type="email" autocomplete="email" maxlength="254" value="${escape(email)}" placeholder="name@example.com" required>`}
<button class="submit" type="submit">${challenge ? (register ? "完成注册" : "登录") : "发送验证码"}</button></form>
${challenge ? `<div class="actions"><a href="${base}">更换邮箱</a><form action="${base}/resend" method="post"><button type="submit">重新发送</button></form></div>` :
    `<p class="switch">${register ? '已有账号？<a href="/login">去登录</a>' : '还没有账号？<a href="/register">去注册</a>'}</p>`}
</main></body></html>`;
}

export function createEmailAuth({ origin, store, deliver, now = Date.now, code = () => String(randomInt(1000000)).padStart(6, "0") }) {
  const codes = new Map();
  function sessionId(req) {
    const value = readCookie(req, SESSION);
    return value ? digest(value).toString("hex") : "";
  }
  function account(req) {
    const id = sessionId(req);
    return id ? store.session(id, now()) : null;
  }

  async function handle(req, pathname, reply, query) {
    const match = /^\/(login|register)(?:\/(code|request|resend|verify))?$/.exec(pathname);
    if (!match && pathname !== "/logout") return false;
    const [, intent, step] = match || [];
    const base = "/" + intent;
    const id = readCookie(req, CHALLENGE);
    const saved = codes.get(id);
    const challenge = saved && saved.intent === intent && saved.expires > now() ? saved : null;
    const show = (status, options) => reply(status, req.method === "HEAD" ? "" : page(intent, options), pageHeaders);
    if (intent && (!step || step === "code")) {
      if (!["GET", "HEAD"].includes(req.method)) reply(405, "Method not allowed", { Allow: "GET, HEAD" });
      else if (account(req)) reply(303, "", { Location: "/" });
      else if (step === "code" && !challenge) reply(303, "", { Location: base });
      else show(200, step === "code" ? { challenge } :
        { notice: intent === "login" && query?.get("signed-out") === "1" ? "已退出登录。" : "" });
      return true;
    }
    if (req.method !== "POST") {
      reply(405, "Method not allowed", { Allow: "POST" });
      return true;
    }
    if (req.headers.origin !== origin ||
        (req.headers["sec-fetch-site"] && req.headers["sec-fetch-site"] !== "same-origin")) {
      req.resume();
      reply(403, "Forbidden");
      return true;
    }
    if (pathname === "/logout") {
      req.resume();
      const hash = sessionId(req);
      if (hash) store.logout(hash);
      codes.delete(readCookie(req, CHALLENGE));
      reply(303, "", { Location: "/login?signed-out=1", "Set-Cookie": [cookie(SESSION, "", 0), cookie(CHALLENGE, "", 0)] });
      return true;
    }
    if (account(req)) {
      req.resume();
      reply(303, "", { Location: "/" });
      return true;
    }
    const form = await readForm(req);
    if (!form) {
      reply(400, "Invalid form");
      return true;
    }
    const time = now();
    for (const [id, value] of codes) if (value.expires <= time) codes.delete(id);
    if (step === "request" || step === "resend") {
      const input = step === "resend" ? challenge?.email : normalizeEmail(form.get("email"));
      if (!input) {
        show(400, { error: step === "resend" ? "验证码已失效，请重新填写邮箱。" : "请输入有效的邮箱地址。" });
        return true;
      }
      const forwarded = req.headers["x-lean45-client-ip"];
      const ip = typeof forwarded === "string" && isIP(forwarded) ? forwarded : "unknown";
      const retry = challenge?.email === input ? challenge : null;
      if (!store.reserveEmail(input, ip, time)) {
        show(429, { challenge: retry, email: input, error: retry ? "请稍后再发送。已收到的验证码仍可使用。" : "发送太频繁，请稍后再试。" });
        return true;
      }
      const next = token();
      const pin = code();
      try {
        await deliver(input, pin, intent);
      } catch {
        console.error("LEAN 45 verification email was not sent");
        show(503, { challenge: retry, email: input, error: "暂时无法发送验证码，请稍后重试。" });
        return true;
      }
      codes.delete(id);
      codes.set(next, { intent, email: input, hash: digest(pin), expires: now() + CODE_AGE * 1000, attempts: 0 });
      reply(303, "", { Location: base + "/code", "Set-Cookie": cookie(CHALLENGE, next, CODE_AGE) });
      return true;
    }
    const supplied = form.get("code") || "";
    if (!challenge) {
      show(401, { error: "验证码已失效，请重新获取。" });
      return true;
    }
    if (!/^\d{6}$/.test(supplied) || !timingSafeEqual(digest(supplied), challenge.hash)) {
      const locked = ++challenge.attempts >= 5;
      if (locked) codes.delete(id);
      show(401, locked ? { email: challenge.email, error: "尝试次数过多，请重新获取验证码。" } :
        { challenge, error: "验证码不正确，请再试一次。" });
      return true;
    }
    codes.delete(id);
    const session = token();
    const result = store.startSession(challenge.email, digest(session).toString("hex"), sessionId(req), time, time + SESSION_AGE * 1000, intent);
    if (result.error === "missing" || result.error === "exists") {
      const missing = result.error === "missing";
      reply(409, page(missing ? "register" : "login", {
        email: challenge.email, notice: missing ? "这个邮箱还未注册，请先注册。" : "这个邮箱已注册，请直接登录。"
      }), { ...pageHeaders, "Set-Cookie": cookie(CHALLENGE, "", 0) });
      return true;
    }
    reply(303, "", { Location: "/", "Set-Cookie": [cookie(SESSION, session, SESSION_AGE), cookie(CHALLENGE, "", 0)] });
    return true;
  }
  return { account, handle };
}
