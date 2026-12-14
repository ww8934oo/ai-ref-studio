// Cloudflare Pages Function：POST /api/proxy
// 用途：转发浏览器请求到用户自定义的官方接口（千问 DashScope / 火山方舟等不允许浏览器跨域的接口）。
// 公开上线口径（2026-11-01）：不再要求口令，改为域名白名单——只转发到内置服务商官方域名，防开放中继白嫖；
// 名单外的自定义接口请用直连模式。只转发白名单请求头。
const PROXY_HOSTS = [
  'dashscope.aliyuncs.com',
  'ark.cn-beijing.volces.com',
  'generativelanguage.googleapis.com',
  'api.openai.com',
  'api.lk888.ai',
  'api.cc888.ai',
]
export const onRequestPost = async (context: { request: Request; env: any }) => {
  const { request } = context
  const targetUrl = request.headers.get('x-target-url')
  if (!targetUrl || !/^https:\/\//i.test(targetUrl)) {
    return new Response(JSON.stringify({ error: { message: 'Missing or invalid x-target-url header' } }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    })
  }
  let host = ''
  try { host = new URL(targetUrl).hostname } catch (e) { }
  if (!PROXY_HOSTS.includes(host)) {
    return new Response(JSON.stringify({ error: { message: '该接口域名不在本站代理白名单内（仅支持千问、豆包、Gemini、OpenAI 与爱灵官方接口）；自定义的其他接口请改用直连模式。' } }), {
      status: 403,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    })
  }
  const forwardHeaders = new Headers()
  for (const key of ['content-type', 'authorization', 'x-goog-api-key', 'x-dashscope-async']) {
    const val = request.headers.get(key)
    if (val) forwardHeaders.set(key, val)
  }
  try {
    const upstream = await fetch(targetUrl, { method: 'POST', headers: forwardHeaders, body: request.body })
    return new Response(upstream.body, {
      status: upstream.status,
      headers: { 'Content-Type': upstream.headers.get('content-type') || 'application/json; charset=utf-8' },
    })
  } catch (err: any) {
    return new Response(JSON.stringify({ error: { message: err?.message || 'Upstream proxy error' } }), {
      status: 502,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    })
  }
}
