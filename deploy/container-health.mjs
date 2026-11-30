import http from "node:http";

const cloud = process.env.LEAN45_CLOUD_ORIGIN;
const port = Number(process.env.PORT || 8787);
const headers = { "X-Lean45-Sync": "1" };
const emailAuth = process.env.LEAN45_AUTH_MODE === "email";
if (cloud) {
  headers.Host = new URL(cloud).host;
  headers["X-Lean45-Proxy-Key"] = process.env.LEAN45_PROXY_KEY;
}

const request = http.get({ hostname: "127.0.0.1", port, path: emailAuth ? "/health" : "/api/sync", headers }, (response) => {
  if (response.statusCode !== 200 || (!emailAuth && response.headers["x-lean45-sync"] !== "1")) process.exitCode = 1;
  response.resume();
});
request.setTimeout(2500, () => request.destroy());
request.on("error", () => { process.exitCode = 1; });
