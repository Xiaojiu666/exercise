import http from "node:http";
import path from "node:path";
import { createReadStream, promises as fs } from "node:fs";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 8787);
const host = process.env.HOST || "127.0.0.1";
const startedAt = new Date();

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
  "starter.js", "styles.css", "workspace.css", "favicon.svg", "training-hero.webp"
]);
const LOOPBACK = new Set(["localhost", "127.0.0.1", "[::1]"]);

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
  if (!req.url) {
    send(res, 400, "Bad request");
    return;
  }

  let pathname;
  try {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/local-profile") {
      const localAuthority = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(req.headers.host || "");
      const localPeer = ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(req.socket.remoteAddress);
      if (req.method !== "GET" || !LOOPBACK.has(host === "::1" ? "[::1]" : host) || !localAuthority || !localPeer) {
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
        port,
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
  console.log("LEAN 45 server running at http://" + host + ":" + port);
  console.log("Started:", startedAt.toISOString());
});

process.on("SIGINT", () => server.close(() => process.exit(0)));
process.on("SIGTERM", () => server.close(() => process.exit(0)));
