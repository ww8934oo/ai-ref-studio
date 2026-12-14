// Cloudflare Pages 全站中间件：口令门
// - 环境变量 ADMIN_TOKEN 未配置时整体放行（无口令部署）；
// - 带 ?k=<口令> 打开任意页面一次 → 种 kp_admin cookie（30 天）并 302 跳到去掉 k 的干净地址；
// - 公开上线口径（2026-11-01）：GET /api/admin/overrides 公开可读（站长的管理覆盖对所有访客一致生效）；
//   其余 /api/admin/*（写入、合并）必须带 kp_admin cookie 或 x-admin-token 头，否则 401；
// - /api/proxy 不在此拦，由 proxy.ts 自行按域名白名单放行；
// - 静态页面与数据文件公开可读，不拦。
function parseCookies(header: string | null): Record<string, string> {
  const out: Record<string, string> = {}
  if (!header) return out
  for (const part of header.split(';')) {
    const i = part.indexOf('=')
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim()
  }
  return out
}

export const onRequest = async (context: { request: Request; env: any; next: () => Promise<Response> }) => {
  const { request, env, next } = context
  const token: string = (env && env.ADMIN_TOKEN) || ''
  if (!token) return next()
  const url = new URL(request.url)
  const cookies = parseCookies(request.headers.get('cookie'))
  const authed = cookies['kp_admin'] === token || request.headers.get('x-admin-token') === token
  if (url.searchParams.has('k')) {
    if (url.searchParams.get('k') === token) {
      url.searchParams.delete('k')
      return new Response(null, {
        status: 302,
        headers: {
          Location: url.toString(),
          'Set-Cookie': 'kp_admin=' + token + '; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax',
        },
      })
    }
  }
  const p = url.pathname
  const publicRead = p === '/api/admin/overrides' && request.method === 'GET'
  if (p.startsWith('/api/admin/') && !publicRead && !authed) {
    return new Response(JSON.stringify({ error: 'unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    })
  }
  return next()
}
