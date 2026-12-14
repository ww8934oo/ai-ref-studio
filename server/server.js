"use strict";
/**
 * 人工智障 · AI 作图台 —— 纯静态文件服务器（可选）。
 * 本站已无账号系统、不存任何用户数据，这个服务器只负责把静态文件发出去；
 * 你也可以不用它，直接把整个目录丢到任何静态托管（Cloudflare Pages / Nginx / 对象存储）上。
 * 启动：node server/server.js  （端口用环境变量 PORT，默认 8899）
 */
const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const PORT = parseInt(process.env.PORT || "8899", 10);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2"
};

function handleProxy(req, res) {
  // POST /api/proxy：把浏览器请求转发到 x-target-url 指定的官方接口（千问/方舟等不允许浏览器跨域的接口）。
  // 只转发白名单请求头；与 Cloudflare Pages 版 functions/api/proxy.ts 行为一致。
  const target = req.headers["x-target-url"];
  if (!target || !/^https?:\/\//i.test(target)) {
    res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
    return res.end(JSON.stringify({ error: { message: "Missing or invalid x-target-url header" } }));
  }
  const chunks = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", async () => {
    try {
      const headers = {};
      for (const k of ["content-type", "authorization", "x-goog-api-key", "x-dashscope-async"]) {
        if (req.headers[k]) headers[k] = req.headers[k];
      }
      const up = await fetch(target, { method: "POST", headers, body: Buffer.concat(chunks) });
      const buf = Buffer.from(await up.arrayBuffer());
      res.writeHead(up.status, { "Content-Type": up.headers.get("content-type") || "application/json; charset=utf-8" });
      res.end(buf);
    } catch (e) {
      res.writeHead(502, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ error: { message: String((e && e.message) || e) } }));
    }
  });
}

/* ---------- 内容管理接口（仅本机服务器模式） ----------
 * GET  /api/admin/overrides  读站长覆盖记录（手动标18+/删除，存 admin-overrides.json）
 * POST /api/admin/overrides  写覆盖记录（前端每次改动自动回写）
 * POST /api/admin/apply      把覆盖一次性合并进 data/*.js（先备份到 .admin-backup/，合并后清空覆盖）
 */
const OV_FILE = path.join(ROOT, "admin-overrides.json");
function readOv() {
  try { const j = JSON.parse(fs.readFileSync(OV_FILE, "utf8")); return j && typeof j === "object" && !Array.isArray(j) ? j : {}; }
  catch (e) { return {}; }
}
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = []; let n = 0;
    req.on("data", (c) => { n += c.length; if (n > (limit || 2e6)) { reject(new Error("body too large")); req.destroy(); } else chunks.push(c); });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}
function applyOverrides() {
  const ov = readOv();
  const LIBS = { face: "LIB_FACE", hair: "LIB_HAIR", pose: "LIB_POSE", costume: "LIB_COSTUME" };
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupDir = path.join(ROOT, ".admin-backup", stamp);
  const summary = {};
  for (const lib of Object.keys(LIBS)) {
    const ovm = ov[lib] || {};
    if (!Object.keys(ovm).length) continue;
    const file = path.join(ROOT, "data", lib + ".js");
    const raw = fs.readFileSync(file, "utf8");
    const prefix = "window." + LIBS[lib] + "=";
    if (!raw.startsWith(prefix)) throw new Error(lib + ".js 格式不对，已中止（没有改动任何文件）");
    const src = JSON.parse(raw.slice(prefix.length).replace(/;\s*$/, ""));
    const isPose = lib === "pose";
    const arr = isPose ? src.data.poses : src.data.items;
    const keyOf = (it) => (isPose ? it.key : it.id);
    const kept = arr.filter((it) => {
      const o = ovm[keyOf(it)];
      if (o && o.del) return false;
      if (o && o.adult != null) it.adult = o.adult ? 1 : 0;
      return true;
    });
    if (isPose) {
      src.data.poses = kept;
      src.data.series.forEach((s, i) => { const ps = kept.filter((p) => p.s === i); s.n = ps.length; s.img = ps.reduce((n2, p) => n2 + Object.keys(p.ang).length, 0); });
    } else {
      src.data.items = kept;
      if (src.data.cats) src.data.cats.forEach((c, i) => { c.n = kept.filter((it) => it.c === i).length; });
      if (src.data.sections) src.data.sections.forEach((s, i) => { s.n = kept.filter((it) => it.s === i).length; });
      if (src.data.hairs) src.data.hairs.forEach((h, i) => { h.n = kept.filter((it) => it.h === i).length; });
    }
    fs.mkdirSync(backupDir, { recursive: true });
    fs.copyFileSync(file, path.join(backupDir, lib + ".js"));
    fs.writeFileSync(file, prefix + JSON.stringify(src) + ";\n");
    summary[lib] = { before: arr.length, after: kept.length, removed: arr.length - kept.length };
  }
  fs.writeFileSync(OV_FILE, "{}");
  return { ok: true, summary: summary, backup: Object.keys(summary).length ? ".admin-backup/" + stamp : null };
}
async function handleAdmin(req, res) {
  const send = (code, obj) => { res.writeHead(code, { "Content-Type": "application/json; charset=utf-8" }); res.end(JSON.stringify(obj)); };
  if (req.method === "GET" && req.url === "/api/admin/overrides") return send(200, readOv());
  if (req.method === "POST" && req.url === "/api/admin/overrides") {
    try {
      const j = JSON.parse(await readBody(req));
      if (!j || typeof j !== "object" || Array.isArray(j)) return send(400, { error: "invalid overrides" });
      fs.writeFileSync(OV_FILE, JSON.stringify(j, null, 2));
      return send(200, { ok: true });
    } catch (e) { return send(400, { error: String((e && e.message) || e) }); }
  }
  if (req.method === "POST" && req.url === "/api/admin/apply") {
    try { return send(200, applyOverrides()); }
    catch (e) { return send(500, { error: String((e && e.message) || e) }); }
  }
  return send(404, { error: "unknown admin api" });
}

/* ---------- 用户反馈接口（本机镜像，与云端 _worker.js 的 /api/feedback 语义一致） ---------- */
const FB_FILE = path.join(ROOT, "feedback.json");
function readFb() {
  try { const j = JSON.parse(fs.readFileSync(FB_FILE, "utf8")); return Array.isArray(j) ? j : []; }
  catch (e) { return []; }
}
async function handleFeedback(req, res) {
  const send = (code, obj) => { res.writeHead(code, { "Content-Type": "application/json; charset=utf-8" }); res.end(JSON.stringify(obj)); };
  if (req.method === "POST") {
    try {
      const body = JSON.parse(await readBody(req));
      const content = body && typeof body.content === "string" ? body.content.trim() : "";
      if (!content || content.length > 2000) return send(400, { error: "empty or too long" });
      const item = { ts: Date.now(), type: body.type === "suggestion" ? "suggestion" : "bug", content: content, contact: typeof body.contact === "string" ? body.contact.slice(0, 200) : "", page: typeof body.page === "string" ? body.page.slice(0, 120) : "", lang: body.lang === "en" ? "en" : "zh" };
      const arr = readFb();
      arr.unshift(item);
      fs.writeFileSync(FB_FILE, JSON.stringify(arr.slice(0, 300), null, 2));
      return send(200, { ok: true });
    } catch (e) { return send(400, { error: String((e && e.message) || e) }); }
  }
  if (req.method === "GET") return send(200, readFb());
  if (req.method === "DELETE") { try { fs.unlinkSync(FB_FILE); } catch (e) { } return send(200, { ok: true }); }
  return send(405, { error: "method not allowed" });
}

/* ---------- 口令门（仅当站点根目录有 .admin-token 文件时启用，正式部署不放此文件即无门） ----------
 * 用带 ?k=<口令> 的链接打开一次 → 种下 cookie → 之后管理接口与代理接口都认这台浏览器。
 * 未授权访问 /api/admin/* 与 /api/proxy 一律 401。 */
const TOKEN_FILE = path.join(ROOT, ".admin-token");
let ADMIN_TOKEN = "";
try { ADMIN_TOKEN = fs.readFileSync(TOKEN_FILE, "utf8").trim(); } catch (e) { }
function hasAdminAuth(req) {
  if (!ADMIN_TOKEN) return true;
  if (req.headers["x-admin-token"] && req.headers["x-admin-token"] === ADMIN_TOKEN) return true;
  const ck = req.headers.cookie || "";
  return ck.split(/;\s*/).some((p) => p === "kp_admin=" + ADMIN_TOKEN);
}
function send401(res) {
  res.writeHead(401, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify({ error: "admin token required" }));
}

const server = http.createServer((req, res) => {
  if (ADMIN_TOKEN) {
    try {
      const u = new URL(req.url, "http://x");
      if (u.searchParams.get("k") === ADMIN_TOKEN) {
        u.searchParams.delete("k");
        res.writeHead(302, {
          "Set-Cookie": "kp_admin=" + ADMIN_TOKEN + "; Path=/; HttpOnly; SameSite=Lax",
          "Location": u.pathname + (u.search || "")
        });
        return res.end();
      }
    } catch (e) { }
  }
  if (req.url === "/api/feedback") {
    if (req.method !== "POST" && !hasAdminAuth(req)) return send401(res);
    return handleFeedback(req, res);
  }
  if (req.url && req.url.startsWith("/api/admin/")) {
    if (!hasAdminAuth(req)) return send401(res);
    return handleAdmin(req, res);
  }
  if (req.method === "POST" && req.url === "/api/proxy") {
    if (!hasAdminAuth(req)) return send401(res);
    return handleProxy(req, res);
  }
  let urlPath;
  try { urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname); }
  catch (e) { res.writeHead(400); return res.end("bad request"); }
  if (urlPath === "/") urlPath = "/index.html";
  if (urlPath === "/admin-overrides.json" || urlPath.startsWith("/.")) { res.writeHead(404); return res.end("not found"); }
  const file = path.normalize(path.join(ROOT, urlPath));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end("forbidden"); }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }); return res.end("not found"); }
    const ext = path.extname(file).toLowerCase();
    const headers = { "Content-Type": MIME[ext] || "application/octet-stream" };
    // 缩略图内容不变，给长缓存；数据文件可被内容管理合并改写，不缓存防读到旧数据；页面与脚本不缓存，改版即时生效
    if (urlPath.startsWith("/thumbs/") || urlPath.startsWith("/originals/")) {
      headers["Cache-Control"] = "public, max-age=604800";
    } else {
      headers["Cache-Control"] = "no-cache";
    }
    res.writeHead(200, headers);
    fs.createReadStream(file).pipe(res);
  });
});

server.listen(PORT, () => {
  console.log("AI 作图台已启动：http://127.0.0.1:" + PORT + "/ （纯静态服务，无账号、无数据存储）");
});
