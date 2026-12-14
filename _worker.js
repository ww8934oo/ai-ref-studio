// 人物快拼 · Cloudflare Pages 单文件 Worker（_worker.js 高级模式）
// 职责：口令门（?k 种 cookie、管理写入与合并接口鉴权）+ 内容管理覆盖（KV，读公开/写鉴权）
//       + 跨域代理（公开，但仅限内置服务商域名白名单）；其余请求交给静态资源。
// 公开上线口径（2026-11-01）：访客能读到站长在云端的管理覆盖（删除/标 18+ 对所有人一致生效），
// 但只有带口令的人能改；代理只转发到白名单域名，防止被当成开放中继白嫖。
function parseCookies(header) {
  const out = {};
  (header || "").split(";").forEach(function (part) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  });
  return out;
}
function json(body, status, extra) {
  const headers = { "Content-Type": "application/json; charset=utf-8" };
  if (extra) for (const k in extra) headers[k] = extra[k];
  return new Response(typeof body === "string" ? body : JSON.stringify(body), { status: status || 200, headers });
}
var PROXY_HOSTS = [
  "dashscope.aliyuncs.com",        // 阿里云百炼 · 千问
  "ark.cn-beijing.volces.com",     // 字节火山方舟 · 豆包
  "generativelanguage.googleapis.com", // Gemini
  "api.openai.com",                // OpenAI
  "api.lk888.ai",                  // 爱灵AI中文站（ailngai.com 生成后端）
  "api.vv666.ai",                  // Ailing 英文站（ailingai.com 生成后端）
  "api.cc888.ai"                   // 旧爱灵后端（兼容已保存的自定义配置）
];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const token = env.ADMIN_TOKEN || "";
    const cookies = parseCookies(request.headers.get("cookie"));
    const authed = !!token && (cookies["kp_admin"] === token || request.headers.get("x-admin-token") === token);

    if (token && url.searchParams.has("k") && url.searchParams.get("k") === token) {
      url.searchParams.delete("k");
      return new Response(null, {
        status: 302,
        headers: {
          Location: url.toString(),
          "Set-Cookie": "kp_admin=" + token + "; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax",
        },
      });
    }

    const p = url.pathname;
    if (p === "/api/admin/overrides" && request.method === "GET") {
      const raw = await env.KP_ADMIN.get("overrides");
      return json(raw || "{}", 200, { "x-admin-backend": "kv", "x-admin-authed": authed ? "1" : "0", "Cache-Control": "no-store" });
    }
    if (p.indexOf("/api/admin/") === 0) {
      if (token && !authed) return json({ error: "unauthorized" }, 401);
      if (p === "/api/admin/overrides" && request.method === "POST") {
        let body;
        try { body = await request.json(); } catch (e) { return json({ error: "bad json" }, 400); }
        if (!body || typeof body !== "object" || Array.isArray(body)) return json({ error: "bad body" }, 400);
        await env.KP_ADMIN.put("overrides", JSON.stringify(body));
        return json({ ok: true });
      }
      if (p === "/api/admin/apply") {
        return json({ ok: false, error: "云端版的改动保存在云端即时生效、无需合并；固化成正式数据版请联系开发方。" }, 501, { "x-admin-backend": "kv" });
      }
      return json({ error: "not found" }, 404);
    }
    if (p === "/api/feedback") {
      // 用户反馈（2026-11-07）：POST 公开提交（顶栏「反馈建议」弹窗）；GET / DELETE 仅站长口令可读可清。存 KV key=feedback，上限 300 条。
      const FB_KEY = "feedback";
      if (request.method === "POST") {
        let body;
        try { body = await request.json(); } catch (e) { return json({ error: "bad json" }, 400); }
        const content = body && typeof body.content === "string" ? body.content.trim() : "";
        if (!content || content.length > 2000) return json({ error: "empty or too long" }, 400);
        const item = {
          ts: Date.now(),
          type: body.type === "suggestion" ? "suggestion" : "bug",
          content: content,
          contact: typeof body.contact === "string" ? body.contact.slice(0, 200) : "",
          page: typeof body.page === "string" ? body.page.slice(0, 120) : "",
          lang: body.lang === "en" ? "en" : "zh",
        };
        let arr = [];
        try { const parsed = JSON.parse((await env.KP_ADMIN.get(FB_KEY)) || "[]"); if (Array.isArray(parsed)) arr = parsed; } catch (e) { }
        arr.unshift(item);
        if (arr.length > 300) arr = arr.slice(0, 300);
        await env.KP_ADMIN.put(FB_KEY, JSON.stringify(arr));
        return json({ ok: true });
      }
      if (request.method === "GET") {
        if (!authed) return json({ error: "unauthorized" }, 401);
        const raw = await env.KP_ADMIN.get(FB_KEY);
        return json(raw || "[]", 200, { "Cache-Control": "no-store" });
      }
      if (request.method === "DELETE") {
        if (!authed) return json({ error: "unauthorized" }, 401);
        await env.KP_ADMIN.delete(FB_KEY);
        return json({ ok: true });
      }
      return json({ error: "method not allowed" }, 405);
    }
    if (p === "/api/proxy") {
      if (request.method !== "POST") return json({ error: "method not allowed" }, 405);
      const targetUrl = request.headers.get("x-target-url");
      if (!targetUrl || !/^https:\/\//i.test(targetUrl)) {
        return json({ error: { message: "Missing or invalid x-target-url header" } }, 400);
      }
      let host = "";
      try { host = new URL(targetUrl).hostname; } catch (e) { }
      if (PROXY_HOSTS.indexOf(host) < 0) {
        return json({ error: { message: "该接口域名不在本站代理白名单内（仅支持千问、豆包、Gemini、OpenAI 与爱灵官方接口）；自定义的其他接口请改用直连模式。" } }, 403);
      }
      const fh = new Headers();
      ["content-type", "authorization", "x-goog-api-key", "x-dashscope-async"].forEach(function (k) {
        const v = request.headers.get(k);
        if (v) fh.set(k, v);
      });
      try {
        const up = await fetch(targetUrl, { method: "POST", headers: fh, body: request.body });
        return new Response(up.body, {
          status: up.status,
          headers: { "Content-Type": up.headers.get("content-type") || "application/json; charset=utf-8" },
        });
      } catch (err) {
        return json({ error: { message: (err && err.message) || "Upstream proxy error" } }, 502);
      }
    }

    // 工作台独立地址 /app（与封面同页，靠前端切换视图；这里把 /app 回写到首页文件）
    if (url.pathname === "/app" || url.pathname === "/app/") {
      const idx = new URL(request.url);
      idx.pathname = "/";
      return env.ASSETS.fetch(new Request(idx.toString(), request));
    }
    return env.ASSETS.fetch(request);
  },
};
