/**
 * 【本地供图开关 · 应急预案】平时保持全部留空，不要动。
 * 留空 = 浏览器直接从作者源站取原图（大图预览、下载、出图都走源站）。
 *
 * 只有当源站原图不可用时才启用，步骤：
 * 1. 把备份原图放进站点根目录的 originals/face、originals/pose、originals/costume 三个文件夹，
 *    文件名必须是「图库编号 + 后缀」，例如 originals/face/f71f980dde3.webp、originals/pose/full_sexy_P001_front.png。
 * 2. 把下面对应项改成目录路径（末尾带 /），例如 face: "originals/face/"。
 * 3. 后缀跟备份文件的实际格式对齐（我方备份：脸/服装是 webp、姿势是 png），不对就改 LOCAL_ORIGINALS_EXT。
 * 启用后大图预览、下载原图、直接出图都会改走本地文件；「链接版作图指令」里的外链仍指向源站、不可用，属正常现象。
 * 关掉：改回 "" 即可。
 */
window.LOCAL_ORIGINALS = {
  face: "",
  pose: "",
  costume: ""
};
window.LOCAL_ORIGINALS_EXT = {
  face: "webp",
  pose: "png",
  costume: "webp"
};

/**
 * 埋点：一站式版本默认完全关闭（不加载任何第三方统计脚本）。
 * 想接自己的统计时，按原项目 README 的格式填你自己的项目 ID。
 */
window.ANALYTICS = {
  providers: []
};
