// Cloudflare Pages Function：/api/admin/overrides（KV 版内容管理覆盖）
// GET：返回保存在 KV 的覆盖 JSON（响应头 x-admin-backend: kv，前端据此识别云端模式）；
// POST：整体保存覆盖 JSON。鉴权由 functions/_middleware.ts 统一把关（口令 cookie）。
// 与 server/server.js 的同名接口语义一致：覆盖为准、整体替换。
const KEY = 'overrides'

function json(body: string, status = 200, extra: Record<string, string> = {}) {
  return new Response(body, {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'x-admin-backend': 'kv',
      'Cache-Control': 'no-store',
      ...extra,
    },
  })
}

function isAuthed(request: Request, env: any): boolean {
  const token = (env && env.ADMIN_TOKEN) || ''
  if (!token) return false
  const cookie = request.headers.get('cookie') || ''
  const m = cookie.match(/(?:^|;\s*)kp_admin=([^;]*)/)
  return (!!m && decodeURIComponent(m[1]) === token) || request.headers.get('x-admin-token') === token
}

export const onRequestGet = async (context: { request: Request; env: any }) => {
  const kv = context.env && context.env.KP_ADMIN
  if (!kv) return json(JSON.stringify({ error: 'KV namespace KP_ADMIN not bound' }), 500)
  const raw = await kv.get(KEY)
  return json(raw || '{}', 200, { 'x-admin-authed': isAuthed(context.request, context.env) ? '1' : '0' })
}

export const onRequestPost = async (context: { request: Request; env: any }) => {
  const kv = context.env && context.env.KP_ADMIN
  if (!kv) return json(JSON.stringify({ error: 'KV namespace KP_ADMIN not bound' }), 500)
  let body: any
  try {
    body = await context.request.json()
  } catch (e) {
    return json(JSON.stringify({ error: 'bad json' }), 400)
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return json(JSON.stringify({ error: 'bad body' }), 400)
  }
  await kv.put(KEY, JSON.stringify(body))
  return json(JSON.stringify({ ok: true }))
}
