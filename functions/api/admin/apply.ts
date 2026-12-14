// Cloudflare Pages Function：POST /api/admin/apply
// 云端版没有可写的数据文件，覆盖保存在 KV 中即时生效、无需合并；
// 固化成正式版（把覆盖合并进 data/*.js 后重新部署）由开发方处理。此端点只返回说明。
export const onRequestPost = async () => {
  return new Response(
    JSON.stringify({
      ok: false,
      error: '云端版的改动保存在云端即时生效、无需合并；固化成正式数据版请联系开发方。',
    }),
    { status: 501, headers: { 'Content-Type': 'application/json; charset=utf-8', 'x-admin-backend': 'kv' } }
  )
}
