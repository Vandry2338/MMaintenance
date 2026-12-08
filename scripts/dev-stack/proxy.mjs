// One address for the app, like Supabase's gateway: /auth/v1 → GoTrue, /rest/v1 → PostgREST,
// /storage/v1 → a small file store on disk (enough for uploads and signed links in development).
import { createHmac, randomBytes } from "node:crypto";
import { mkdirSync, readFileSync, existsSync, writeFileSync } from "node:fs";
import http from "node:http";
import { dirname, join, normalize } from "node:path";

const PORT = Number(process.env.PROXY_PORT ?? 54321);
const AUTH = process.env.AUTH_URL ?? "http://127.0.0.1:9999";
const REST = process.env.REST_URL ?? "http://127.0.0.1:3001";
const FILES = process.env.STORAGE_DIR ?? "/tmp/ehc-storage";
const SECRET = process.env.JWT_SECRET ?? "dev";
mkdirSync(FILES, { recursive: true });

const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers":
    "authorization, x-client-info, apikey, content-type, x-upsert, prefer, range, accept-profile, content-profile",
  "access-control-allow-methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
};

function body(req) {
  return new Promise((res) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => res(Buffer.concat(chunks)));
  });
}

async function forward(req, res, base, strip) {
  const url = base + req.url.slice(strip.length);
  const headers = { ...req.headers };
  delete headers.host;
  delete headers["content-length"];
  const buf = ["GET", "HEAD"].includes(req.method) ? undefined : await body(req);
  try {
    const r = await fetch(url, { method: req.method, headers, body: buf, redirect: "manual" });
    const out = {};
    r.headers.forEach((v, k) => {
      if (!["content-encoding", "transfer-encoding", "content-length"].includes(k)) out[k] = v;
    });
    res.writeHead(r.status, { ...out, ...cors });
    res.end(Buffer.from(await r.arrayBuffer()));
  } catch (e) {
    res.writeHead(502, cors);
    res.end(String(e));
  }
}

const safe = (p) => {
  const n = normalize(p).replace(/^(\.\.(\/|\\|$))+/, "");
  if (n.includes("..")) throw new Error("bad path");
  return n;
};
const sig = (p, exp) => createHmac("sha256", SECRET).update(`${p}:${exp}`).digest("base64url");
const json = (res, status, obj) => {
  res.writeHead(status, { "content-type": "application/json", ...cors });
  res.end(JSON.stringify(obj));
};

async function storage(req, res) {
  const u = new URL(req.url, "http://x");
  const path = decodeURIComponent(u.pathname.replace(/^\/storage\/v1/, ""));
  // Signed download: GET /object/sign/<bucket>/<path>?token=
  if (req.method === "GET" && path.startsWith("/object/sign/")) {
    const key = safe(path.slice("/object/sign/".length));
    const [exp, s] = (u.searchParams.get("token") ?? ".").split(".");
    if (!exp || Number(exp) < Date.now() / 1000 || s !== sig(key, exp))
      return json(res, 400, { error: "Invalid or expired link" });
    const file = join(FILES, key);
    if (!existsSync(file)) return json(res, 404, { error: "Not found" });
    const meta = existsSync(file + ".type")
      ? readFileSync(file + ".type", "utf8")
      : "application/octet-stream";
    res.writeHead(200, { "content-type": meta, "cache-control": "private, max-age=3600", ...cors });
    return res.end(readFileSync(file));
  }
  const auth = req.headers.authorization ?? "";
  const role = (() => {
    try {
      return JSON.parse(Buffer.from(auth.split(".")[1] ?? "", "base64url").toString()).role;
    } catch {
      return null;
    }
  })();
  if (role !== "service_role")
    return json(res, 403, { error: "Only the service role may use storage here" });
  // Sign one or many: POST /object/sign/<bucket>[/<path>]
  if (req.method === "POST" && path.startsWith("/object/sign/")) {
    const rest = path.slice("/object/sign/".length);
    const data = JSON.parse((await body(req)).toString() || "{}");
    const exp = String(Math.floor(Date.now() / 1000) + Number(data.expiresIn ?? 3600));
    const one = (key) => `/object/sign/${encodeURI(key)}?token=${exp}.${sig(key, exp)}`;
    if (Array.isArray(data.paths)) {
      return json(
        res,
        200,
        data.paths.map((p) => {
          const key = safe(`${rest}/${p}`);
          return {
            path: p,
            signedURL: one(key),
            error: existsSync(join(FILES, key)) ? null : "Not found",
          };
        }),
      );
    }
    return json(res, 200, { signedURL: one(safe(rest)) });
  }
  // Upload: POST|PUT /object/<bucket>/<path>
  if ((req.method === "POST" || req.method === "PUT") && path.startsWith("/object/")) {
    const key = safe(path.slice("/object/".length));
    const raw = await body(req);
    let bytes = raw;
    let type = req.headers["content-type"] ?? "application/octet-stream";
    if (type.startsWith("multipart/form-data")) {
      const form = await new Request("http://x", {
        method: "POST",
        headers: { "content-type": type },
        body: raw,
      }).formData();
      for (const [, v] of form)
        if (typeof v !== "string") {
          bytes = Buffer.from(await v.arrayBuffer());
          type = v.type || type;
        }
    }
    const file = join(FILES, key);
    if (existsSync(file) && req.headers["x-upsert"] !== "true")
      return json(res, 409, {
        statusCode: "409",
        error: "Duplicate",
        message: "The resource already exists",
      });
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, bytes);
    writeFileSync(file + ".type", type);
    return json(res, 200, { Id: randomBytes(8).toString("hex"), Key: key });
  }
  return json(res, 404, { error: "Not supported in the dev stack" });
}

http
  .createServer((req, res) => {
    if (req.method === "OPTIONS") {
      res.writeHead(204, cors);
      return res.end();
    }
    if (req.url.startsWith("/auth/v1")) return forward(req, res, AUTH, "/auth/v1");
    if (req.url.startsWith("/rest/v1")) return forward(req, res, REST, "/rest/v1");
    if (req.url.startsWith("/storage/v1"))
      return storage(req, res).catch((e) => json(res, 500, { error: String(e) }));
    json(res, 404, { error: "Unknown path" });
  })
  .listen(PORT, "127.0.0.1", () => console.log(`dev-stack gateway on http://127.0.0.1:${PORT}`));
