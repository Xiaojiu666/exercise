import http from "node:http";
import path from "node:path";
import { timingSafeEqual } from "node:crypto";
import { createReadStream, promises as fs } from "node:fs";
import { fileURLToPath } from "node:url";
import { createSyncStore } from "./sync-store.mjs";
import { createEmailAuth, createMailer, readMailConfig } from "./email-auth.mjs";
import { openAccountStore } from "./account-store.mjs";

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 8787);
const host = process.env.HOST || "127.0.0.1";
const startedAt = new Date();
const cloudOrigin = process.env.LEAN45_CLOUD_ORIGIN || "";
const proxyKey = process.env.LEAN45_PROXY_KEY || "";
const syncFile = process.env.LEAN45_SYNC_FILE;
const cloudUrl = cloudOrigin ? new URL(cloudOrigin) : null;
const authMode = process.env.LEAN45_AUTH_MODE || "basic";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".md": "text/plain; charset=utf-8",
  ".txt": "text/plain; charset=utf-8"
};

const PUBLIC_FILES = new Set([
  "index.html", "app.js", "charts.js", "data.js", "guide-library.js",
  "starter.js", "sync.js", "styles.css", "workspace.css", "workout-board.js", "favicon.svg", "training-hero.webp"
]);
const LOOPBACK = new Set(["localhost", "127.0.0.1", "::1"]);
const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8" };

if (syncFile && !path.isAbsolute(syncFile)) {
  throw new Error("LEAN45_SYNC_FILE must be an absolute path");
}
if (cloudUrl && (cloudUrl.protocol !== "https:" || cloudOrigin !== cloudUrl.origin ||
    !/^[a-f0-9]{64}$/.test(proxyKey) || !LOOPBACK.has(host) || !syncFile || !path.isAbsolute(syncFile))) {
  throw new Error("Cloud mode requires an HTTPS origin, a 32-byte hex proxy key, a loopback listener and an absolute sync file path");
}
if (!["basic", "email"].includes(authMode) || (authMode === "email" && !cloudUrl)) {
  throw new Error("Email authentication requires cloud HTTPS mode");
}
const mailConfig = authMode === "email" ? readMailConfig(process.env) : null;
const accounts = mailConfig ? openAccountStore(path.join(path.dirname(syncFile), ".lean45-accounts.sqlite")) : null;
const emailAuth = accounts ? createEmailAuth({ origin: cloudOrigin, store: accounts, deliver: createMailer(mailConfig) }) : null;
const syncStore = createSyncStore(syncFile || path.join(root, ".lean45-sync.json"));
const cloudIndex = cloudUrl ? (await fs.readFile(path.join(root, "index.html"), "utf8"))
  .replace("<!-- server-sync-mode -->", '<meta name="lean45-sync-mode" content="cloud">' +
    (emailAuth ? '<meta name="lean45-auth-mode" content="email">' : ""))
  : "";

function renderAccountIndex(account) {
  if (!account) return cloudIndex;
  const email = account.email.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
  return cloudIndex
    .replace("<!-- server-account -->", '<meta name="lean45-account" content="' + account.id + '">')
    .replace("<!-- server-signout -->", '<form class="account-menu" action="/logout" method="post">' +
      '<span class="account-email" title="' + email + '">' + email + '</span>' +
      '<button class="btn ghost small" type="submit">退出登录</button></form>');
}

function isLoopbackPeer(req) {
  return ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(req.socket.remoteAddress);
}

function isLocalRequest(req) {
  const localAuthority = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(req.headers.host || "");
  return LOOPBACK.has(host) && localAuthority && isLoopbackPeer(req);
}

function isAuthenticatedProxy(req) {
  const key = req.headers["x-lean45-proxy-key"];
  return isLoopbackPeer(req) && req.headers.host === cloudUrl.host &&
    typeof key === "string" && /^[a-f0-9]{64}$/.test(key) &&
    timingSafeEqual(Buffer.from(key), Buffer.from(proxyKey));
}

function send(res, status, body, headers) {
  res.writeHead(status, Object.assign({
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer"
  }, headers || {}));
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  if (cloudUrl && !isAuthenticatedProxy(req)) {
    send(res, 404, "Not found");
    return;
  }
  if (req.headers["x-lean45-require-email"] === "1" && !emailAuth) {
    send(res, 503, "Email login unavailable");
    return;
  }
  if (!req.url) {
    send(res, 400, "Bad request");
    return;
  }

  let pathname, account;
  try {
    const url = new URL(req.url, "http://localhost");
    if (emailAuth && req.url !== "/health") {
      const handled = await emailAuth.handle(req, url.pathname, (status, body, headers) => send(res, status, body, headers), url.searchParams);
      if (handled) return;
      account = emailAuth.account(req);
      if (!account) {
        req.resume();
        const isPage = (req.method === "GET" || req.method === "HEAD") && ["/", "/index.html"].includes(url.pathname);
        if (isPage) send(res, 303, "", { Location: "/login" });
        else send(res, 401, "Login required");
        return;
      }
    }
    if (url.pathname === "/api/sync") {
      const expectedOrigin = cloudOrigin || "http://" + req.headers.host;
      if ((!cloudUrl && !isLocalRequest(req)) || req.headers["x-lean45-sync"] !== "1" ||
          (req.headers["sec-fetch-site"] && req.headers["sec-fetch-site"] !== "same-origin") ||
          ((req.method === "PUT" || req.headers.origin) && req.headers.origin !== expectedOrigin)) {
        send(res, 404, "Not found");
        return;
      }
      try {
        if (accounts && req.headers["x-lean45-account"] !== account.id) {
          req.resume();
          send(res, 412, "Reload to continue with the current account");
          return;
        }
        const result = accounts ? await accounts.sync(req, account.id) : await syncStore(req);
        send(res, result.status, JSON.stringify(result.body), { ...JSON_HEADERS, "X-Lean45-Sync": "1" });
      } catch {
        send(res, 500, "Sync storage unavailable");
      }
      return;
    }
    if (url.pathname === "/local-profile") {
      if (cloudUrl || req.method !== "GET" || !isLocalRequest(req)) {
        send(res, 404, "Not found");
        return;
      }
      try {
        const { profile, measurements } = JSON.parse(await fs.readFile(path.join(root, ".lean45-local.json"), "utf8"));
        send(res, 200, JSON.stringify({ profile, measurements }), { "Content-Type": "application/json; charset=utf-8" });
      } catch {
        send(res, 204, "");
      }
      return;
    }
    if (url.pathname === "/health") {
      const payload = JSON.stringify({
        ok: true,
        app: "LEAN 45",
        port: server.address().port,
        startedAt: startedAt.toISOString(),
        uptimeSeconds: Math.round(process.uptime())
      });
      send(res, 200, payload, { "Content-Type": "application/json; charset=utf-8" });
      return;
    }
    pathname = decodeURIComponent(url.pathname);
  } catch (error) {
    send(res, 400, "Bad request");
    return;
  }

  if (pathname === "/") pathname = "/index.html";
  const relative = pathname.replace(/^\/+/, "").replace(/\//g, path.sep);
  if (!PUBLIC_FILES.has(relative)) {
    send(res, 404, "Not found");
    return;
  }

  const filePath = path.resolve(root, relative);
  if (filePath !== root && !filePath.startsWith(root + path.sep)) {
    send(res, 403, "Forbidden");
    return;
  }

  try {
    if (cloudUrl && relative === "index.html") {
      send(res, 200, req.method === "HEAD" ? "" : renderAccountIndex(account), {
        "Content-Type": MIME[".html"],
        ...(account && {
          "Referrer-Policy": "same-origin",
          "Content-Security-Policy": "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"
        })
      });
      return;
    }
    const stat = await fs.stat(filePath);
    if (!stat.isFile()) {
      send(res, 404, "Not found");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const type = MIME[ext] || "application/octet-stream";
    const headers = {
      "Content-Type": type,
      "Content-Length": stat.size,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer"
    };
    res.writeHead(200, headers);
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    createReadStream(filePath).pipe(res);
  } catch (error) {
    if (error && error.code === "ENOENT") {
      send(res, 404, "Not found");
      return;
    }
    console.error("Request failed:", req.url, error);
    send(res, 500, "Internal server error");
  }
});

server.on("error", (error) => {
  console.error("Server error:", error.message);
  process.exitCode = 1;
});

server.listen(port, host, () => {
  console.log("LEAN 45 server running at http://" + host + ":" + server.address().port);
  console.log("Started:", startedAt.toISOString());
});

process.on("SIGINT", () => server.close(() => process.exit(0)));
process.on("SIGTERM", () => server.close(() => process.exit(0)));
