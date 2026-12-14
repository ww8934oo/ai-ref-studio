(function () {
"use strict";

var $ = function (s) { return document.querySelector(s); };
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]; }); }
function trackEvent(name, params) { try { if (window.track) window.track(name, params); } catch (e) { } }
var searchTimer = null;
function trackSearch() {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(function () {
    if (S.q) trackEvent("search", { lib: S.lib, q: S.q.slice(0, 40) });
  }, 800);
}

var LIB = {
  face: {
    key: "face", name: "脸库", file: "data/face.js", g: "LIB_FACE", total: 1499, unit: "张",
    site: "https://ai-portrait-gallery.pages.dev/",
    remote: function (base) { return "https://ai-portrait-gallery.pages.dev/img/full/" + base + ".png"; }
  },
  male: {
    key: "male", name: "选脸", file: "data/face.js", g: "LIB_FACE", total: 16, unit: "张",
    site: "https://ai-portrait-gallery.pages.dev/",
    remote: function (base) { return "https://ai-portrait-gallery.pages.dev/img/full/" + base + ".png"; }
  },
  mhair: {
    key: "mhair", name: "选发型", file: "data/mhair.js", g: "LIB_MHAIR", total: 4, unit: "款",
    site: "",
    remote: function (base) { return "mhair-img/" + base + ".webp?v=2"; }
  },
  moutfit: {
    key: "moutfit", name: "选服装", file: "data/moutfit.js", g: "LIB_MOUTFIT", total: 4, unit: "套",
    site: "",
    remote: function (base) { return "moutfit-img/" + base + ".webp"; }
  },
  mpose: {
    key: "mpose", name: "选姿势", file: "data/mpose.js", g: "LIB_MPOSE", total: 4, unit: "个姿势",
    site: "",
    remote: function (base) { return "mpose-img/" + base + ".webp"; }
  },
  pose: {
    key: "pose", name: "姿势库", file: "data/pose.js", g: "LIB_POSE", total: 337, unit: "个姿势",
    site: "https://ai-pose-gallery.pages.dev/",
    remote: function (base) { return "https://ai-pose-gallery.pages.dev/img/" + base + ".png"; }
  },
  costume: {
    key: "costume", name: "服装库", file: "data/costume.js", g: "LIB_COSTUME", total: 1477, unit: "套",
    site: "https://ai-costume-gallery.pages.dev/",
    remote: function (base) { return "https://ai-costume-gallery.pages.dev/png/" + base + ".png"; }
  },
  hair: {
    key: "hair", name: "发型库", file: "data/hair.js", g: "LIB_HAIR", total: 128, unit: "款",
    site: "",
    remote: function (base) { return "hair-img/" + base + ".webp"; }
  },
  ahair: {
    key: "ahair", name: "二次元发型", file: "data/ahair.js", g: "LIB_AHAIR", total: 306, unit: "款",
    site: "https://charadb-2fi.pages.dev/",
    remote: function (base) { return "https://charadb-2fi.pages.dev/img/" + base + ".jpg"; }
  },
  aoutfit: {
    key: "aoutfit", name: "二次元服装", file: "data/aoutfit.js", g: "LIB_AOUTFIT", total: 440, unit: "套",
    site: "https://charadb-2fi.pages.dev/",
    remote: function (base) { return "https://charadb-2fi.pages.dev/img/" + base + ".jpg"; }
  },
  acostume: {
    key: "acostume", name: "写实同款（动漫版）", file: "data/acostume.js", g: "LIB_ACOSTUME", total: 1226, unit: "套",
    site: "https://ai-costume-anime-gallery.pages.dev/",
    remote: function (base) { return "https://ai-costume-anime-gallery.pages.dev/img/" + base + ".webp"; }
  },
  apose: {
    key: "apose", name: "二次元姿势", file: "data/apose.js", g: "LIB_APOSE", total: 281, unit: "个姿势",
    site: "https://charadb-2fi.pages.dev/",
    remote: function (base) { return "https://charadb-2fi.pages.dev/img/" + base + ".jpg"; }
  }
};

var LOCAL = window.LOCAL_ORIGINALS || { face: "", pose: "", costume: "" };
var LOCAL_EXT = window.LOCAL_ORIGINALS_EXT || { face: "webp", pose: "png", costume: "webp" };
var SHISEI_BASES = null;
function shiseiBaseSet() {
  if (SHISEI_BASES) return SHISEI_BASES;
  var set = {};
  if (!cache.pose) return set;
  cache.pose.data.poses.forEach(function (pp) {
    if (pp.src === "shisei") Object.keys(pp.ang).forEach(function (a) { set[pp.ang[a]] = 1; });
  });
  SHISEI_BASES = set;
  return set;
}
var DOLL_BASES = null;
function dollBaseSet() {
  if (DOLL_BASES) return DOLL_BASES;
  var set = {};
  if (!cache.pose) return set;
  cache.pose.data.poses.forEach(function (pp) {
    if (pp.src === "doll") Object.keys(pp.ang).forEach(function (a) { set[pp.ang[a]] = 1; });
  });
  DOLL_BASES = set;
  return set;
}
var OWN_COSTUME_SET = null;
function ownCostumeSet() {
  if (OWN_COSTUME_SET) return OWN_COSTUME_SET;
  var set = {};
  if (!cache.costume) return set;
  cache.costume.data.items.forEach(function (it) { if (it.src === "own") set[it.id] = 1; });
  OWN_COSTUME_SET = set;
  return set;
}
var OWN_FACE_SET = null;
function ownFaceSet() {
  if (OWN_FACE_SET) return OWN_FACE_SET;
  var set = {};
  if (!cache.face) return set;
  cache.face.data.items.forEach(function (it) { if (it.src === "own") set[it.id] = 1; });
  OWN_FACE_SET = set;
  return set;
}
function origUrl(lib, base) {
  if (lib === "ahair" || lib === "aoutfit" || lib === "apose" || lib === "acostume") return LIB[lib].remote(base);
  if (lib === "pose" && shiseiBaseSet()[base]) return "shisei-img/" + base + ".webp";
  if (lib === "pose" && dollBaseSet()[base]) return "doll-img/" + base + ".webp";
  if (lib === "costume" && ownCostumeSet()[base]) return "own-img/" + base + ".webp";
  if (lib === "face" && ownFaceSet()[base]) return "face-img/" + base + ".webp" + ((base === "um52" || base === "um64") ? "?v=2" : "");
  if (lib === "hair") return "hair-img/" + base + ".webp";
  if (lib === "mhair") return "mhair-img/" + base + ".webp?v=2";
  if (lib === "moutfit") return "moutfit-img/" + base + ".webp?v=6";
  if (lib === "mpose") return "mpose-img/" + base + ".webp?v=4";
  if (LOCAL[lib]) return LOCAL[lib] + base + "." + (LOCAL_EXT[lib] || "png");
  return LIB[lib].remote(base);
}

var S = {
  lib: "face", q: "",
  face: { sec: -1, hair: -1, hotOnly: false },
  pose: { series: -1, cat: "", ang: "", view: "pose" },
  mpose: { series: -1, cat: "", ang: "", view: "pose" },
  costume: { cat: -1 },
  moutfit: { cat: -1 },
  hair: { cat: -1 },
  mhair: { cat: -1 },
  ahair: { cat: -1 },
  aoutfit: { cat: -1 },
  acostume: { cat: -1 },
  apose: { cat: -1 }
};

var cache = {};
var cur = null;      // 当前弹窗条目
var curLib = null;
var curAngle = "";   // 姿势库当前机位
var localOk = true;  // 本地原图是否可用（用于下载链接）

function data(lib) { return cache[lib].data; }
function imgMap(lib) { return cache[lib].img; }
function thumb(lib, base) { var u = imgMap(lib)[base] || ""; if (u && lib === "mpose") u += "?v=3"; else if (u && lib === "moutfit") u += "?v=5"; else if (u && lib === "mhair") u += "?v=2"; return u; }

function loadLib(lib) {
  if (cache[lib]) return Promise.resolve(cache[lib]);
  if (lib === "male" && cache.face) { cache.male = cache.face; return Promise.resolve(cache.male); }
  if (lib === "face" && cache.male) { cache.face = cache.male; return Promise.resolve(cache.face); }
  return new Promise(function (resolve, reject) {
    var s = document.createElement("script");
    s.src = LIB[lib].file + "?v=d28";
    s.onload = function () {
      var g = window[LIB[lib].g];
      if (!g) { reject(new Error("数据加载失败")); return; }
      cache[lib] = g;
      if (lib === "male") cache.face = g;
      if (lib === "face") cache.male = g;
      resolve(g);
    };
    s.onerror = function () { reject(new Error("无法加载 " + LIB[lib].file)); };
    document.head.appendChild(s);
    if (S.lib === lib) {
      $("#toolbar").innerHTML = '<div class="loading">正在载入' + LIB[lib].name + "（约 15 MB，首次打开需要几秒）…</div>";
      $("#grid").innerHTML = "";
    }
  });
}

/* ---------- 卡片 ---------- */
/* 成人向口径（2026-11-01 按本站素材实测修正）：服装原「内衣」类中 LNG-0105~0204 文胸套装 95 件已下架，
   余下 104 件实为吊带睡衣套装、已改类名为「睡衣」并不再标注；「性感」类 140 件经逐条核标签全是迷你裙/束身连衣裙类时装、亦不整类标注。
   服装如需标 18+ 用单件 adult:1（或内容管理页手动标）；isAdultCostumeCat 保留「内衣」类名判断，日后新增内衣类自动生效。
   姿势原「全身 · 性感系」实为瑜伽/运动体态动作，2026-11-01 用户拍板不列 18+（原系列规则与系内 3 件单件标记一并取消），系列名亦改为「全身 · 瑜伽运动系」；
   姿势 18+ 只剩单件 adult:1（如上半身「胸线强调系」29 件）与内容管理页手动标记 */
function isAdultPoseSeries(i) { return false; }
function isAdultCostumeCat(i) { var c = data("costume").cats[i]; return !!c && c.name === "内衣"; }
var ADULT_BADGE = '';

/* 成人向内容默认模糊（参考 shisei 的处理：默认打码、点开单张显示、一个开关全部显示） */
var ADULT_SHOW = false;
try { ADULT_SHOW = localStorage.getItem("lk_adult_show") === "1"; } catch (e) { }
var ADULT_REVEALED = {};
function adultKey(lib, item) { return lib + ":" + ((lib === "pose" || lib === "mpose") ? item.key : item.id); }
function adultIs(lib, item) {
  var o = ovOf(lib, itemKeyOf(lib, item));
  if (o && o.adult != null) return !!o.adult;
  if (lib === "pose") return item.adult === 0 ? false : (isAdultPoseSeries(item.s) || item.adult === 1);
  if (lib === "costume") return item.adult === 0 ? false : (isAdultCostumeCat(item.c) || item.adult === 1);
  return false;
}
function adultHidden(lib, item) { return false; } /* 2026-11-02 用户指令：去掉 18+ 模糊/角标，素材一律直接显示 */
/* 18+ 默认往后排：列表展示时成人向条目稳定排到最后（同组内保持原顺序） */
/* 自有素材前置：稳定排序，把 fn 命中的排前面（2026-11-04 用户定：所有分类自有独有放前面） */
function ownFirst(arr, fn) { var a = [], b = []; (arr || []).forEach(function (x) { (fn(x) ? a : b).push(x); }); return a.concat(b); }
function poseLib() { if (S.lib === "mpose" || S.lib === "pose") return S.lib; return curLib === "mpose" ? "mpose" : "pose"; }
function dollSeriesIdx() { var d = data(poseLib()); for (var i = 0; i < d.series.length; i++) { if (d.poses.some(function (p) { return p.s === i && p.src === "doll"; })) return i; } return -1; }
function poseSeriesOrder() { var d = data(poseLib()); var idx = d.series.map(function (_, i) { return i; }); var di = dollSeriesIdx(); if (di > 0) { idx.splice(idx.indexOf(di), 1); idx.unshift(di); } return idx; }
function adultLast(lib, list) {
  var a = [], b = [];
  list.forEach(function (x) { (adultIs(lib, x) ? b : a).push(x); });
  return a.concat(b);
}

/* ---------- 扩展分类（参考 omilic 的做法：偏性感分类默认隐藏，侧栏底部开关打开后显示；只改显示、不动数据） ---------- */
var EXT_SHOW = false;
try { EXT_SHOW = localStorage.getItem("lk_ext_show") === "1"; } catch (e) { }
var EXT_CATS = {
  costume: { "睡衣": 1, "泳装": 1, "性感": 1 },
  acostume: { "睡衣": 1, "泳装": 1, "性感": 1 },
  aoutfit: { "泳装": 1 }
};
var EXT_POSE_CATS = { "性感·露骨系": 1, "性感系": 1, "胸景·挤胸系": 1, "胸线强调系": 1 };
function extIs(lib, it) {
  if (lib === "pose") return it.adult === 1 || !!EXT_POSE_CATS[it.cat];
  var set = EXT_CATS[lib];
  if (!set) return false;
  var d = data(lib);
  return !!(d && d.cats[it.c] && set[d.cats[it.c].name]);
}
function extHidden(lib, it) { return !EXT_SHOW && extIs(lib, it); }
function libVisibleCount(lib) {
  var d = data(lib);
  if (!d) return 0;
  var list = (lib === "pose" || lib === "mpose") ? d.poses : d.items;
  if (EXT_SHOW) return list.length;
  return list.filter(function (it) { return !extIs(lib, it); }).length;
}
function fmtN(n) { return n.toLocaleString("en-US"); }

/* ================= 英文版 / i18n（2026-11-04） ================= */
var LANG = "zh";
try { LANG = localStorage.getItem("lk_lang") === "en" ? "en" : "zh"; } catch (e) { }
var I18N = {
  "导出": "Export", "导入": "Import", "已导入": "Imported", "条生成历史": "history entries", "没有新的历史可导入（已存在或为空）": "Nothing new to import (already exists or empty)", "导入失败：不是有效的历史文件": "Import failed: not a valid history file", "生成历史已导出": "History exported", "最近生成": "Recent generations",
  "首页": "Home", "封面": "Cover", "生图": "Generate", "一键生图": "Generate", "写实拼装": "Realistic Combo", "显示更多": "Show more", "搜索": "Search", "随机换组": "Random reroll", "选脸": "Faces", "女生专区": "Girls' Zone", "男生专区": "Men's Zone", "男生脸": "Male Faces", "男生发型": "Male Hairstyles", "男生服装": "Male Outfits", "男生姿势": "Male Poses", "搜索：编号 / 中文（西装、卫衣）/ 英文（suit、hoodie）": "Search: ID / suit, hoodie…", "搜索：编号 / 发型（侧分、寸头、微卷）": "Search: ID / style (side part, buzz cut, waves)", "选发型": "Hairstyles", "选姿势": "Poses", "选服装": "Outfits",
  "出图": "Create", "二次元": "Anime", "二次元发型": "Anime Hair", "二次元服装": "Anime Outfits",
  "写实同款（动漫版）": "Outfits · Anime Ver.", "二次元姿势": "Anime Poses", "二次元组装": "Anime Combo", "内容管理": "Content Admin", "管理": "Admin",
  "使用指南": "Guide", "接口配置": "API Settings", "关于本站": "About", "素材来源": "Sources", "本地模式": "Local mode",
  "别抽卡了。": "Stop rerolling.", "人物图，": "Build your character, ", "拼着出。": "piece by piece.",
  "文生图全靠运气，同一句提示词十张九个样。这里先把脸、发型、服装、姿势一张张挑好再生成——出什么样，你说了算。": "Text-to-image is a lottery — one prompt, ten different faces. Here you pick the face, hairstyle, outfit and pose first, then generate. What you get is what you chose.",
  "二次元板块：2,253 个零件 · 新增 1,226 套写实同款（动漫版） →": "Anime section: 2,253 parts · 1,226 anime versions of realistic outfits just added →",
  "张脸可选": "faces to choose from", "个姿势 · 含素体人偶": "poses · incl. mannequin", "套服装": "outfits",
  "款发型 · 含角色款": "hairstyles · incl. character", "个二次元零件": "anime parts", "直接": "Direct", "出图 · 不用写提示词": "Generate · no prompt writing",
  "开始作图 →": "Start creating →",
  "显示扩展分类": "Show extended categories",
  "含睡衣、泳装、性感等分类。此开关只改显示，不改动素材本身。": "Includes sleepwear, swimwear and sexy categories. Display only — the library itself is unchanged.",
  "爱灵AI · 注册 / 充值": "Ailing AI · Sign up / Top up",
  "密钥与生成记录只保存在此浏览器": "Your key and generation history stay in this browser",
  "关于人物快拼": "About Kuaipin Studio",
  "人物快拼是一个「先选参考图、再生成」的人物图制作工具，解决文生图每次抽卡都不一样的问题：脸决定人物长相，姿势决定动作，服装决定穿搭，发型可以单独指定，把四张参考图拼好再交给 AI 生成，出图效果稳定可控。素材库包含 1,524 张脸、1,391 套服装、337 个姿势（含多机位参考与素体人偶）和 128 款发型，全部支持按分类与关键词搜索，也可以在组合页随机搭配。": "Kuaipin Studio is a character-image maker built on “pick references first, then generate” — no more rerolling a text prompt and hoping. The face sets the look, the pose sets the action, the outfit sets the styling, and the hairstyle can be pinned separately. Combine the four references and hand them to the AI for stable, controllable results. The library holds 1,524 faces, 1,391 outfits, 337 poses (with multi-angle references and mannequin poses) and 128 hairstyles — all searchable by category and keyword, or randomly combined on the Combo page.",
  "本站另有二次元板块：2,253 个动漫角色零件（发型、发色、瞳色、发饰、服装与带线稿的姿势），在「二次元组装」里拼好设定即可生成日系动漫风格插画。其中「写实同款（动漫版）」1,226 套与写实服装库同号对应——同一套穿搭，写实版和动漫版各有一张图。出图使用你自己的爱灵 AI 密钥（本站提供图文配置教程），密钥只保存在本机浏览器，按生成次数计费，适合 AI 写真、角色设定、服装展示、短视频与自媒体配图等场景。": "There is also an anime section: 2,253 anime character parts (hairstyles, hair colors, eye colors, accessories, outfits and poses with line art). Assemble a character in Anime Combo and generate Japanese-style illustrations. Its 1,226 “anime-version outfits” share IDs with the realistic outfit library — the same outfit, one realistic image and one anime image. Generation uses your own Ailing AI key (a illustrated setup tutorial is included); the key never leaves this browser and billing is per generation. Great for AI portraits, character design, outfit showcases, short videos and social content.",
  "本站部分发型、服装、面部素材为本站自有（AI 生成），其余来自以下公开分享（经整理收录，版权归原作者）：": "Some hairstyles, outfits and faces are our own (AI-generated). The rest come from the public shares below (collected and organized here; copyright stays with the original authors):",
  "· 霧島澪 / Kirishima Mio（@Mio_2am）：姿势与发型参考图；": "· Kirishima Mio (@Mio_2am): pose and hairstyle references;",
  "· あぎ / ギア（@giaaibusi）：脸库（CC0）、姿势与服装数据库，以及服装的动漫版图库——本站「写实同款（动漫版）」即来自其动漫版图库，与写实服装同号对应；": "· Gia (@giaaibusi): the CC0 face library, the pose & outfit databases, and the anime-version outfit gallery — our “Outfits · Anime Ver.” comes from that gallery and shares IDs with the realistic outfits;",
  "· Shisei（wquguru）：CC0 线稿姿势；": "· Shisei (wquguru): CC0 line-art poses;",
  "· たきAI（经 sleepy-zone 的 char-db-cn 中文版收录）：二次元发型 / 服装 / 姿势零件，可商用、可修改，禁止再分发图片本体、禁止用于表现真实人物。": "· Taki AI (via sleepy-zone's char-db-cn): anime hairstyle / outfit / pose parts — commercial use and modification allowed; no redistribution of the image files, and no depicting real people.",
  "使用规则：脸库与线稿为 CC0；姿势 / 服装素材可商用、可修改，但禁止再分发图片本体。本站只保存缩略图，出图时由你的浏览器从源站读取原图（本站自有素材除外）。": "Terms: faces and line art are CC0; pose / outfit material may be used commercially and modified, but the image files themselves must not be redistributed. This site stores thumbnails only — your browser fetches originals from the source sites when generating (except our own material).",
  "本站生成的图片由你自己的 AI 接口账号出图，图片与密钥都不经过本站服务器。": "Images are generated through your own AI API account; neither images nor keys pass through this site's servers.",
  "全部": "All", "随机一张": "Random pick", "热门精选": "Popular picks", "热门": "Hot", "自有": "Original",
  "＋组合": "+ Combo", "脸部特写": "Face close-up", "造型": "Styled look", "全部发长": "All lengths",
  "短发": "Short", "中发": "Medium", "中长发": "Medium-long", "长发": "Long",
  "角色发型": "Character", "扎发": "Tied-up", "古风": "Classical",
  "把这张脸加入一键生图": "Add this face to the combo", "把这个姿势加入一键生图": "Add this pose to the combo",
  "先填爱灵密钥才能生成": "Add your Ailing key first", "先填自定义 Key 才能生成": "Add your custom key first",
  "生成中…": "Generating…", "先填好自定义接口的 Key": "Add your custom API key first",
  "生成接口": "Generation API", "推荐 · 爱灵": "Recommended · Ailing", "自定义": "Custom", "验证并保存": "Verify & save", "清除": "Clear",
  "记住在本机": "Remember on this device", "没有密钥？看图文教程 →": "No key yet? See the illustrated tutorial →",
  "默认模型（出图时用，也可以在「一键生图」页改）": "Default model (used for generation; can also be changed on the Combo page)",
  "⚠ 本站只实测过爱灵接口。下面这些接口（Gemini / OpenAI / 千问 / 豆包）都还没有测试过，能否出图、怎么计费以各平台为准，建议先小额试用。其中「爱灵兼容」与推荐模式是同一套协议。": "⚠ Only the Ailing API has been tested by this site. The APIs below (Gemini / OpenAI / Qwen / Doubao) are untested — whether they generate and how they bill is up to each platform; try small first. “Ailing-compatible” uses the same protocol as the recommended mode.",
  "Google Gemini（原生协议）": "Google Gemini (native)", "OpenAI 兼容（GPT Image）": "OpenAI-compatible (GPT Image)",
  "阿里云百炼 · 千问": "Alibaba Bailian · Qwen", "字节火山方舟 · 豆包": "ByteDance Ark · Doubao", "爱灵兼容（媒体协议）": "Ailing-compatible (media)",
  "经本站代理转发（解决官方接口跨域）": "Proxy through this site (fixes official-API CORS)", "保存自定义接口": "Save custom API",
  "✓ 就用这个发型 → 加入一键生图": "✓ Use this hairstyle → Add to combo", "✓ 就用这张脸 → 加入一键生图": "✓ Use this face → Add to combo",
  "✓ 就用这套服装 → 加入一键生图": "✓ Use this outfit → Add to combo", "✓ 就用这个姿势（": "✓ Use this pose (", "）→ 加入一键生图": ") → Add to combo",
  "↻ 按这套再来一张": "↻ Reuse this set",
  "个姿势": " poses", "个 / ": " / ", " 张": " views", "全部分类": "All categories", "按姿势": "By pose", "按单张": "By photo",
  "随机一个": "Random", "随机一款": "Random",
  "发型": "Hairstyle", "发色": "Hair color", "瞳色/瞳型": "Eyes", "发饰": "Hair accessory", "刘海": "Bangs", "服装": "Outfit", "姿势": "Pose",
  "未选，去挑选": "Not picked — tap to choose", "清除": "Clear", "清空组装": "Clear all",
  "二次元组装": "Anime Combo", "零件来自二次元发型 / 服装 / 姿势库，与写实组合相互独立": "Parts come from the anime hair / outfit / pose libraries — independent from the realistic combo",
  "挑好零件直接出动漫图：发型、服装、姿势用参考图定型，发色 / 瞳色 / 发饰 / 刘海用标签定设定。素材作者 たきAI，禁止用于表现真实人物。": "Pick parts and generate anime art directly: hairstyle, outfit and pose are pinned by reference images; hair color, eye color, accessories and bangs are set by tags. Material by Taki AI — never use it to depict real people.",
  "姿势参考用": "Pose reference:", "线稿（推荐，只定动作）": "Line art (recommended — action only)", "原图（连角色一起参考）": "Original (includes the character)",
  "设定标签（Danbooru）": "Character tags (Danbooru)", "出图设置": "Generation settings", "模型": "Model", "比例": "Ratio", "档位": "Tier",
  "生成成品图": "Generate", "用「接口配置」里的同一把密钥出图，费用同站内规则。": "Uses the same key as API Settings; billed per generation.",
  "选好上面的零件，点「生成成品图」": "Pick parts above, then hit Generate", "选好右边的零件，点「生成成品图」": "Pick parts on the right, then hit Generate", "生成好的动漫图会显示在这里": "Your anime image will appear here",
  "编号": "ID", "分类": "Category", "名称": "Name", "标签（Danbooru）": "Tags (Danbooru)", "尺寸": "Size",
  "加入组装": "Add to combo", "来源": "Source", "下载原图（源站 JPG）": "Download original (source JPG)",
  "✓ 就用这个 → 加入二次元组装": "✓ Use this → Add to Anime Combo",
  "最近生成（点开看大图）": "Recent generations (click to enlarge)", "这个零件会放进二次元组装的「": "This part goes into the Anime Combo slot “", "」槽位。": "”.",
  "姿势在组装出图时默认用线稿定动作（组装页可切回原图）。": "Poses default to line art for the action when generating (switchable on the combo page). ",
  "选好零件后到「二次元组装」页直接出图（与写实组合相互独立，不混用真人脸）。": "Then generate on the Anime Combo page (independent from the realistic combo; no real faces).",
  "素材作者 たきAI（原站 charadb-2fi.pages.dev），中文界面 by sleepy-zone。原图仅从源站读取，本站不存原图。": "Material by Taki AI (original site charadb-2fi.pages.dev), Chinese UI by sleepy-zone. Originals are read from the source only; this site stores none.",
  "（二次元）": " (Anime)",
  "纳米香蕉 2 · 快（草稿首选）": "Nano Banana 2 · Fast (best for drafts)", "速度快，适合先打草稿看构图": "Fast — sketch the composition first",
  "画质更高、更贵，以站内实际扣费为准": "Higher quality, pricier — billed at actual rates", "较贵 · 以实际扣费为准": "Pricier · actual billing applies",
  "纳米香蕉 Pro · 高清": "Nano Banana Pro · HD", "画质最高，细节最稳，出成品用": "Best quality, steadiest detail — for finals",
  "Seedream 5.0 · 豆包": "Seedream 5.0 · Doubao", "字节豆包图像模型，细节细腻": "ByteDance Doubao image model, fine detail", "价格未实测": "Price not tested yet", "新模型，价格未实测（2026-11-07 加入）": "New model, price not tested yet (added 2026-11-07)",
  "纳米香蕉 2": "Nano Banana 2", "纳米香蕉 Pro": "Nano Banana Pro", "其他模型": "Other model",
  "连接": "Connection", "高级": "Advanced", "显示": "Show", "隐藏": "Hide", "清除密钥": "Clear key", "爱灵 API 密钥（sk）": "Ailing API key (sk)",
  "Google 原生协议": "Google native API", "阿里云百炼": "Alibaba Bailian", "火山方舟 · Seedream": "Volcano Ark · Seedream", "本站实测 · 媒体协议": "Tested here · Media API",
  "千问": "Qwen", "豆包": "Doubao", "火山方舟": "Volcano Ark", "本站实测": "Tested here",
  "不传就用库里挑的": "Or pick from the library", "挑选": "Pick",
  "原图保存在本机浏览器，点图看大图": "Originals stay in this browser — click to enlarge", "点开看大图": "Click to enlarge",
  "身材": "Body", "不指定（跟随姿势图）": "Unspecified (follow the pose)", "匀称自然": "Balanced & natural", "高挑修长": "Tall & slender", "娇小": "Petite", "丰满曲线": "Curvy", "纤细骨感": "Slim & slight", "宽肩挺拔": "Broad & upright", "健美运动": "Athletic", "自定义…": "Custom…", "自定义身材描述，如：身高165、腿长腰细": "Custom body description, e.g. 165cm tall, long legs, slim waist",
  "爱灵": "Ailing", "只需填密钥": "Key only",
  "反馈建议": "Feedback", "Bug 反馈与意见建议": "Bug reports & suggestions", "Bug 反馈": "Bug report", "意见建议": "Suggestion", "提交反馈": "Send feedback", "反馈会直接发给站长，不会包含你的密钥和生成记录。": "Sent straight to the site owner. Never includes your API key or generation history.", "爱灵兼容": "Ailing-compatible", "OpenAI 兼容": "OpenAI-compatible", "Gemini": "Gemini", "接口地址": "API base URL", "模型": "Model",
  "TT Image 2.5 · 最便宜": "TT Image 2.5 · Cheapest", "价格最低，日常出图够用": "Lowest price, fine for everyday use",
  "TT Image 2": "TT Image 2", "速度与画质均衡": "Balanced speed and quality",
  "其他模型（填代码）": "Other model (enter code)", "爱灵上有的其他模型，填代码调用": "Any other Ailing model — enter its code", "按该模型计费": "Billed at that model's rate",
  "无预设（跟随参考图）": "No preset (follow references)", "写实写真": "Realistic photo", "时尚杂志": "Fashion magazine", "复古胶片": "Retro film",
  "国风古韵": "Chinese classical", "街头潮流": "Street style", "甜美清新": "Sweet & fresh", "冷艳高级": "Cool & premium",
  "日系插画": "Japanese illustration", "2.5D 游戏原画": "2.5D game art", "3D 潮玩手办": "3D designer figure", "角色设定集": "Character sheet",
  "竖图": "Portrait", "方图": "Square", "海报": "Poster", "信息流": "Feed", "竖屏": "Vertical", "横屏": "Landscape",
  "小红书首选": "Great for Xiaohongshu", "头像 / 商品": "Avatar / Product", "短视频封面": "Short-video cover", "视频封面": "Video cover",
  "草稿": "Draft", "最快最省": "Fastest & cheapest", "标准": "Standard", "日常够用": "Good for everyday", "高清": "HD", "更细更贵": "Sharper, pricier",
  "直接出图": "Generate right here", "成品图": "Result", "效果预览": "Preview", "选模型": "Model", "画面比例": "Aspect ratio", "出图档位": "Quality tier",
  "画风": "Style", "生成中请勿重复点击：重复提交可能重复扣费。": "Do not click again while generating — duplicate submissions may be billed twice.", "更多设置": "More settings", "补充要求：场景 / 背景 / 氛围（可选）": "Extra requests: scene / background / mood (optional)", "请勿重复点击，会重复扣费": "Do not click repeatedly — duplicate charges may apply",
  "在右侧选好素材，点「生成成品图」": "Pick materials on the right, then hit Generate", "生成好的成品图会显示在这里": "Your image will appear here", "复制提示词去别处出图（可选）": "Copy the prompt to generate elsewhere (optional)", "当前组合": "Current combo",
  "姿势范围": "Pose range", "服装范围": "Outfit range", "全部换一组": "Reroll all", "撤销": "Undo", "已随机换一组": "Shuffled a new set", "已随机换一个": "Shuffled", "挑选": "Pick", "换一个": "Reroll", "选一款": "Pick one",
  "未选发型": "No hairstyle", "默认跟随脸图的发型": "Follows the face's hair", "点这里去发型库挑": "Tap to pick from the library",
  "cos 固定角色建议选发型": "For fixed cosplay characters, pick a hairstyle",
  "用自己的照片": "Use your own photo", "用自己的服装图": "Use your own outfit photo",
  "已用自有照片": "Using your photo", "改用脸库": "Use a library face", "已用自带服装": "Using your outfit", "改用服装库": "Use a library outfit",
  "整套一张": "One-piece outfit", "上装 + 下装": "Top + bottom", "上装图": "Top", "下装图": "Bottom", "鞋子图（可选）": "Shoes (optional)", "已传上装": "Top uploaded", "已传下装": "Bottom uploaded", "已传鞋子": "Shoes uploaded", "自带服装·上下装": "Your outfit (top + bottom)", "可选，需配合上装和下装": "Optional — needs top + bottom too",
  "不传就用上面的脸": "Leave empty to use the face above", "不传就用上面的服装": "Leave empty to use the outfit above",
  "自有照片": "Your photo", "自带服装": "Your outfit", "脸": "Face", "发型（可选）": "Hairstyle (optional)",
  "提示词": "Prompt", "复制中文提示词": "Copy Chinese prompt", "复制英文提示词": "Copy English prompt", "复制取图命令": "Copy fetch commands",
  "原图：": "Originals:", "参考图 = 链接": "References = links", "参考": " ref", "打开 / 下载原图": "Open / Download original", "更多设置：画风 / 补充要求 / 额外参考图（参考图可拖入面板或 Ctrl+V 粘贴）": "More: style / extra notes / extra references (drag into the panel or Ctrl+V)",
  "添加参考图（可多选）": "Add reference images (multiple)", "或粘贴图片链接，回车添加": "Or paste an image URL and press Enter",
  "补充要求（可选）：场景 / 背景 / 氛围，例如 海边黄昏、咖啡馆窗边、夜市街头…": "Extra notes (optional): scene / background / mood, e.g. seaside at dusk, café window, night market…",
  "对照检查": "Compare", "双列对比": "Side by side", "叠加对比": "Overlay", "换个姿势再生成": "New pose & regenerate",
  "按这套再来一张": "Reuse this set", "生成历史": "History", "清空": "Clear", "脸 × 发型（可选） × 服装 × 姿势": "Face × Hairstyle (optional) × Outfit × Pose",
  "用「接口配置」里填好的爱灵密钥，把上面这组脸 / 服装 / 姿势直接生成成品图": "Uses the Ailing key from API Settings to turn the face / outfit / pose above into a finished image.",
  "搜索：编号 / 发色 / 发型（双马尾、波波头）": "Search: ID / color / style (twin tails, bob)", "搜索：编号 / 造型（蝴蝶剪、狼尾、空气刘海）": "Search: ID / style (butterfly cut, wolf tail, airy bangs)",
  "搜索：中文名 / 日文名 / 编号（如 比心、P023、站立）": "Search: name / Japanese / ID (e.g. P023, standing)",
  "搜索：编号 / 中文（牛仔、蕾丝）/ 英文（denim、lace）": "Search: ID / keywords (denim, lace…)",
  "搜索：双马尾 / 红瞳 / 发饰 / twintails…": "Search: twintails / red eyes / accessories…",
  "搜索：水手服 / 女仆 / 和服 / serafuku…": "Search: serafuku / maid / kimono…",
  "搜索：编号 / 中文（牛仔、蕾丝）/ 英文（denim、lace）…": "Search: ID / keywords (denim, lace)…",
  "搜索：站姿 / 坐姿 / 双人 / standing…": "Search: standing / sitting / duo…",
  "写实同款（动漫版） · 与写实服装库同号对应的动漫版，素材来自 gia（@giaaibusi）的动漫版服装库：可商用、可修改；禁止再分发图片本体。本站只存缩略图，出图时由浏览器从源站取原图。": "Realistic outfits, anime version — the anime counterpart of the realistic outfit library (same IDs). Material from Gia's (@giaaibusi) anime outfit gallery: commercial use and modification allowed; do not redistribute the image files. Thumbnails only on this site; originals are fetched from the source when generating.",
  "二次元素材 · 作者 たきAI（经 sleepy-zone 中文版收录）：可商用、可修改；禁止再分发图片本体、禁止用于表现真实人物。本站只存缩略图，出图时由浏览器从作者源站取原图。": "Anime material by Taki AI (via sleepy-zone's Chinese edition): commercial use and modification allowed; do not redistribute the image files or depict real people. Thumbnails only here; originals are fetched from the author's site when generating.",
  "把这套服装加入一键生图": "Add this outfit to the combo", "把这个发型加入一键生图": "Add this hairstyle to the combo",
  "把这个零件加入二次元组装": "Add this part to the anime combo", "类型": "Type", "分组": "Series", "发长": "Hair length", "发型描述": "Description", "机位": "Camera angle", "角色发型": "Character hairstyle", "标签": "Tags", "中文标签": "Chinese tags", "英文标签（可直接搜）": "English tags (searchable)", "其他机位": "Other angles", "说明": "Note", "造型": "Style", "下载原图（WEBP）": "Download original (WEBP)", "下载原图（PNG 高清）": "Download original (PNG, HD)", "下载原图（WebP 线稿 · 900×1200）": "Download original (WebP line art · 900×1200)", "下载原图（WebP · 素体人偶）": "Download original (WebP · mannequin)", "下载原图（PNG · 900×1200）": "Download original (PNG · 900×1200)", "下载原图（PNG · 长边约 2048）": "Download original (PNG · ~2048px long edge)", "✓ 就用这张 → 加入一键生图": "✓ Use this one → Add to combo", "下载原图": "Download original", "复制作图指令": "Copy generation prompt", "复制链接": "Copy link", "上一张 / 下一张（姿势库里为切换机位）·": "Prev / Next (in Poses: switch camera angle) ·", "关闭": "Close", "点大图可在新标签打开原图。": "Click the large image to open the original in a new tab.", "其他模型（填代码）…": "Other model (enter code)…",
  "Google 官方接口，浏览器可直连；Key 在 Google AI Studio 创建。": "Google's official API — direct from the browser; create the key in Google AI Studio.", "走 /images/edits 的 JSON 协议传参考图。官方 api.openai.com 不允许浏览器直连，填支持跨域的中转地址更稳。": "Sends reference images as JSON via /images/edits. api.openai.com blocks direct browser calls — a CORS-friendly relay base works best.", "官方接口不允许浏览器跨域：用本站 node 服务器或 Cloudflare Pages 部署时请勾选「经本站代理」，否则请求会被浏览器拦截。": "The official API blocks browser CORS: when running on the local node server or Cloudflare Pages, tick “Route via this site's proxy” — otherwise the browser blocks the request.", "同千问，官方接口跨域受限，建议勾选「经本站代理」。": "Same as Qwen — official CORS limits; “Route via this site's proxy” is recommended.", "与推荐模式同一套媒体协议，只是地址、密钥、模型都自己填，适合爱灵的其他站点或中转。": "Same media protocol as Recommended mode, with your own base, key and model — good for Ailing's other sites or relays.", "＋组装": "+ Assemble", "下载榜 Top10": "Top 10 downloads"
,
  /* i18n 补漏 2026-11-06（a87）：EN.sec 误放的 42 条挪入 I18N（男生取 Male，与女生 Female 对仗；脸部特写/造型/画风/自定义/写实拼装 5 条已在 I18N，EN.sec 原值保留作版块名语境，不动） */
  "女生": "Female", "男生": "Male", "组装零件": "Assembly parts", "上传自定义图": "Upload a custom image", "自定义图": "Custom image",
  "用自己的发型图": "Use your own hairstyle image", "已用自带发型": "Using your own hairstyle", "改用发型库": "Use the hairstyle library", "不传就用上面的发型": "Or keep the hairstyle above",
  "用自己的姿势图": "Use your own pose image", "已用自带姿势": "Using your own pose", "改用姿势库": "Use the pose library", "不传就用上面的姿势": "Or keep the pose above",
  "自带发型": "Your hairstyle", "自带姿势": "Your pose",
  "约 ⚡0.11/次": "≈ ⚡0.11/gen", "约 ⚡0.13/次": "≈ ⚡0.13/gen", "约 ⚡0.03/次": "≈ ⚡0.03/gen", "约 ⚡0.04/次": "≈ ⚡0.04/gen",
  "约 ⚡0.11/次（实测最高价取约数，2026-10-27）": "≈ ⚡0.11/gen (highest measured price, rounded, 2026-10-27)",
  "约 ⚡0.13/次（实测最高价取约数，2026-10-27）": "≈ ⚡0.13/gen (highest measured price, rounded, 2026-10-27)",
  "约 ⚡0.03/次（实测最高价取约数，2026-10-27）": "≈ ⚡0.03/gen (highest measured price, rounded, 2026-10-27)",
  "约 ⚡0.04/次（实测最高价取约数，2026-10-27）": "≈ ⚡0.04/gen (highest measured price, rounded, 2026-10-27)",
  "盲盒": "Blind Box", "开盲盒": "Open the box", "再抽一次": "Draw again", "就这套，去生成": "Use this set & generate",
  "写实": "Realistic", "待抽取": "Not drawn yet", "设定": "Settings",
  "已装进二次元组装": "Loaded into the anime combo", "已装进一键生图": "Loaded into the combo studio",
  "不用挑了，随机抽一整套——抽中什么样，就用什么样去出图。": "Skip the picking — draw a full random set and generate with whatever comes out.",
  "正在载入素材…": "Loading assets…", "画面预设": "Presets", "品质前缀": "Quality prefix",
  "表情": "Expression", "构图": "Framing", "背景": "Background", "体型（选填）": "Body (optional)", "追加标签": "Extra tags",
  "品质前缀是按出图模型调好的质量词，选你用的那系；不确定就用默认。": "Quality prefixes are tuned per model family; if unsure, keep the default.",
  /* 落地页 FAQ（index.html 原文逐字对齐，applyStaticI18n 走 #landing 文本节点翻译） */
  "常见使用疑问（收费、安全性、怎么拼）": "Common questions (pricing, safety, how to build)",
  "人物快拼是什么？": "What is Kuaipin Studio?",
  "一个「先选参考图、再 AI 出图」的人物图制作工具：脸决定长相，姿势决定动作，服装决定穿搭，发型可以单独指定，把四张参考图拼好再交给 AI 生成，出图效果稳定可控。": "A character-image maker built on “pick references first, then generate”: the face sets the look, the pose sets the action, the outfit sets the styling, and the hairstyle can be pinned separately. Combine the four references and hand them to the AI for stable, controllable results.",
  "和直接写提示词文生图有什么区别？": "How is it different from plain text-to-image?",
  "文生图同一句提示词每次出的脸、衣服、动作都可能不一样，像抽卡；人物快拼先把参考图定下来再生成，同一角色反复出图也能保持长相、穿搭和动作稳定，适合 AI 写真、角色设定、服装展示、短视频与自媒体配图。": "With plain text-to-image, the same prompt can give you a different face, outfit and pose every time — like pulling a gacha. Kuaipin pins the references first, so the same character stays consistent across generations. Great for AI portraits, character design, outfit showcases, short videos and social content.",
  "怎么用？": "How do I use it?",
  "三步：先在素材库挑脸、发型、服装、姿势（或在二次元组装页拼零件），再到「一键生图」页确认组合、选模型与画风，最后粘贴自己的爱灵 AI 密钥点生成，下载成品图。": "Three steps: pick a face, hairstyle, outfit and pose in the library (or assemble parts on the Anime Combo page), confirm the combo and pick a model and style on the Combo page, then paste your own Ailing AI key, hit generate and download the result.",
  "收费吗？": "Is it free?",
  "浏览素材库、挑图、拼组合免费，本站本身不收费；生成图片按所选模型按量计费，用你自己的爱灵 AI 密钥扣费，价格以爱灵站内实际显示为准。": "Browsing the library, picking references and building combos is free — this site itself charges nothing. Image generation is billed per generation by the model you pick, using your own Ailing AI key; prices follow what Ailing shows.",
  "二次元角色怎么拼？": "How do I build an anime character?",
  "在「二次元组装」页拼 2,253 个动漫零件：发型、发色、瞳色、发饰、刘海、服装、姿势共七个槽位，拼好设定即可生成日系动漫风格插画。其中 1,226 套「写实同款（动漫版）」服装与写实服装库同号对应。": "Assemble 2,253 anime parts on the Anime Combo page — hairstyle, hair color, eye color, accessories, bangs, outfit and pose across seven slots — then generate a Japanese-style illustration. Its 1,226 “anime-version outfits” share IDs with the realistic outfit library.",
  "我的 API 密钥安全吗？": "Is my API key safe?",
  "密钥只保存在你本机浏览器，不经过本站服务器；生成的图片也不经过本站服务器。不用时可以在接口配置页清除密钥。": "Your key stays in your own browser and never passes through this site's servers; generated images don't either. Clear the key in API Settings when you're done.",
  /* 关于弹窗第一段（index.html 为 1,601 张脸版，与 I18N 旧 1,524 条并存，旧条已无对应文本、留作无害冗余） */
  "人物快拼是一个「先选参考图、再生成」的人物图制作工具，解决文生图每次抽卡都不一样的问题：脸决定人物长相，姿势决定动作，服装决定穿搭，发型可以单独指定，把四张参考图拼好再交给 AI 生成，出图效果稳定可控。素材库包含 1,601 张脸、1,391 套服装、337 个姿势（含多机位参考与素体人偶）和 128 款发型，全部支持按分类与关键词搜索，也可以在组合页随机搭配。": "Kuaipin Studio is a character-image maker built on “pick references first, then generate” — no more rerolling a text prompt and hoping. The face sets the look, the pose sets the action, the outfit sets the styling, and the hairstyle can be pinned separately. Combine the four references and hand them to the AI for stable, controllable results. The library holds 1,601 faces, 1,391 outfits, 337 poses (with multi-angle references and mannequin poses) and 128 hairstyles — all searchable by category and keyword, or randomly combined on the Combo page.",
  /* 视频生成板块（video.js 走 tt()；模板静态文本在挂载时逐节点翻译） */
  "视频生成": "Video Studio", "MiniMax H3 · 成片支持 4–15 秒，按秒计费。": "MiniMax H3 · Finished clips run 4–15s, billed per second.",
  "图生成视频": "Image to video", "参考视频生成": "Reference video", "选择参考视频": "Choose a reference video",
  "视频生成方式": "Video generation mode",
  "摆臂转身 · 9.12 秒": "Arm-swing turn · 9.12s", "白模手臂舞 · 9.50 秒": "Clay-model arm dance · 9.50s",
  "白模转身仰拍 · 6.13 秒": "Clay-model turn, low angle · 6.13s", "白模同步热舞 · 12.16 秒": "Clay-model sync dance · 12.16s", "梅凝白模舞 · 14.93 秒": "Meining clay-model dance · 14.93s",
  "摆臂转身预览": "Arm-swing turn preview", "白模手臂舞预览": "Clay-model arm dance preview",
  "白模转身仰拍预览": "Clay-model turn preview", "白模同步热舞预览": "Clay-model sync dance preview", "梅凝白模舞预览": "Meining clay-model dance preview",
  "参考视频时长另按秒计费。请先选择人物参考图，再生成视频。": "Reference-video length is also billed per second. Pick a character reference image first, then generate.",
  "首帧图片": "First frame", "人物参考图（必选）": "Character reference (required)", "人物参考图": "Character reference",
  "背景参考图（可选）": "Background reference (optional)", "背景参考图": "Background reference", "视频首帧": "Video first frame",
  "移除背景图": "Remove background", "动作描述": "Action description",
  "例如：人物缓缓转头看向镜头，镜头轻轻推进": "e.g. the character slowly turns to the camera as it gently pushes in",
  "成片时长": "Clip length", "分辨率": "Resolution", "画幅": "Aspect ratio",
  "跟随首帧": "Follow first frame", "跟随参考视频": "Follow reference video", "自适应": "Auto fit",
  "生成视频": "Generate video", "下载视频": "Download video", "打开视频": "Open video",
  "播放预览": "Play preview", "暂停预览": "Pause preview", "处理中…": "Processing…", "继续查询视频": "Check video status",
  "请选择首帧图片并填写动作描述。": "Pick a first-frame image and describe the action.",
  "请先选择人物参考图。": "Pick a character reference image first.",
  "请先在「接口配置」填写爱灵 API 密钥。": "Add your Ailing API key in API Settings first.",
  "正在提交视频任务…": "Submitting video task…",
  "未收到任务编号，请先在爱灵核对订单。": "No task ID returned — check the order on Ailing first.",
  "成片地址暂未返回，请继续查询。": "No video URL returned yet — check again.",
  "视频任务已结束，未生成成片。": "Video task ended without a finished clip.",
  "任务状态暂不可识别，请稍后继续查询。": "Task status unrecognized — check again later.",
  "生成完成": "Video ready", "排队中": "Queued", "正在生成视频": "Generating video",
  "请选择图片文件": "Please choose an image file", "请选择背景图片": "Please choose a background image",
  "请点击「打开视频」，在播放器中保存成片。": "Click “Open video” and save the clip from the player.",
  "预览播放失败：": "Preview failed: ",
  "正在查询任务 ": "Checking task ", " · 任务 ": " · Task ", "，可继续查询。": ", check again to continue.",
  "待查询任务 ": "Task pending: ",
  "4 秒": "4s", "5 秒": "5s", "6 秒": "6s", "7 秒": "7s", "8 秒": "8s", "9 秒": "9s",
  "10 秒": "10s", "11 秒": "11s", "12 秒": "12s", "13 秒": "13s", "14 秒": "14s", "15 秒": "15s",
  "换": "Switch to", "重试这组": "and retry this set",
  "接口返回 ": "API returned "
};
var CAT_EN = {
  "春": "Spring", "夏": "Summer", "秋": "Autumn", "冬": "Winter", "派对": "Party", "角色扮演": "Cosplay", "汉服": "Hanfu",
  "角色发型": "Character styles", "长发": "Long hair", "短发": "Short hair", "中长发": "Medium-long hair", "扎发": "Tied / Updo", "古风": "Traditional Chinese", "正装": "Formal", "休闲": "Casual", "街头": "Streetwear", "运动": "Sportswear", "男生全身": "Men · Full body", "倚靠": "Leaning", "行走": "Walking",
  "职业制服": "Uniform", "睡衣": "Sleepwear", "泳装": "Swimwear", "性感": "Sexy", "内衣": "Lingerie",
  "全身 · 标准系": "Full body · Standard", "上半身": "Upper body", "全身 · 素体人偶": "Full body · Mannequin", "全身 · 瑜伽运动系": "Full body · Yoga & Sports",
  "站立": "Standing", "坐姿": "Sitting", "跪立·四肢撑": "Kneeling / All fours", "躺卧": "Lying", "特殊（高难）": "Special (advanced)",
  "跪立": "Kneeling", "侧坐·少女坐": "Side sitting", "蹲姿": "Squatting", "前倾": "Leaning forward", "后仰·反弓": "Backbend",
  "扭转": "Twisting", "可爱系": "Cute", "躺姿": "Lying", "全机位": "All angles", "性感·露骨系": "Revealing", "性感系": "Sexy",
  "胸景·挤胸系": "Bust close-up", "胸线强调系": "Bust line",
  "正面": "Front", "俯视": "Top view", "仰视": "Low angle", "侧面": "Side", "斜45°": "45° view", "背面": "Back",
  "发型": "Hairstyle", "发色": "Hair color", "瞳色": "Eye color", "发饰": "Hair accessories", "刘海": "Bangs", "瞳型": "Eye shape",
  "职业/Cosplay": "Jobs / Cosplay", "制服/学生": "Uniform / School", "便服/春夏": "Casual · S/S", "便服/秋冬": "Casual · A/W",
  "奇幻": "Fantasy", "礼服/派对": "Dress / Party", "节日/季节": "Holiday / Seasonal", "通勤/职场": "Work / Office", "和服": "Kimono",
  "运动/社团": "Sports / Club", "家居/睡衣": "Home / Sleepwear", "哥特/地雷系": "Gothic / Jirai", "偶像/舞台": "Idol / Stage", "军装/科幻": "Military / Sci-fi",
  "站姿": "Standing", "上半身/手势": "Upper body / Gestures", "双人": "Duo", "日常动作": "Everyday actions", "蹲/跪": "Squat / Kneel", "动作": "Action"
};
function tt(zh) { return LANG === "en" && I18N[zh] ? I18N[zh] : zh; }
window.tt = tt;
try { Object.defineProperty(window, "LANG", { configurable: true, get: function () { return LANG; } }); } catch (e) {}
function catEN(name) { return LANG === "en" && CAT_EN[name] ? CAT_EN[name] : name; }
var I18N_REV = null;
function applyStaticI18n() {
  if (!I18N_REV) { I18N_REV = {}; Object.keys(I18N).forEach(function (k) { I18N_REV[I18N[k]] = k; }); }
  var map = LANG === "en" ? I18N : I18N_REV;
  ["#landing", ".topbar", ".side", "#apiCard", "#aboutModal", "#srcModal", "#fbModal", "#modal"].forEach(function (sel) {
    var root = document.querySelector(sel);
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (n) {
      var raw = n.nodeValue, key = raw.trim();
      if (key && map[key]) n.nodeValue = raw.replace(key, map[key]);
    });
  });
  document.querySelectorAll("[data-lang]").forEach(function (b) { b.classList.toggle("on", b.dataset.lang === LANG); });
  var bn = document.querySelector(".tb-name");
  if (bn) bn.textContent = LANG === "en" ? "Kuaipin" : "人物快拼";
  var bn2 = document.querySelector(".brandname");
  if (bn2) bn2.textContent = LANG === "en" ? "Kuaipin" : "人物快拼";
  var mc = document.getElementById("mclose");
  if (mc) { mc.title = LANG === "en" ? "Close (Esc)" : "关闭（Esc）"; mc.setAttribute("aria-label", LANG === "en" ? "Close" : "关闭"); }
  var mp = document.getElementById("mprev"), mn = document.getElementById("mnext");
  if (mp) mp.setAttribute("aria-label", LANG === "en" ? "Previous" : "上一张");
  if (mn) mn.setAttribute("aria-label", LANG === "en" ? "Next" : "下一张");
  var al = document.getElementById("ailingLink");
  if (al) al.href = LANG === "en" ? "https://ailingai.com/en-US" : "https://ailngai.com";
  var skn = document.getElementById("skStatus");
  if (skn && !skn.dataset.status) skn.innerHTML = LANG === "en"
    ? 'Create it on the API page at <a class="ext-link" href="https://ailingai.com/en-US" target="_blank" rel="noopener">ailingai.com</a> (Ailing); pay-as-you-go. The key is stored only in this computer\'s browser.'
    : '在 <a class="ext-link" href="https://ailngai.com" target="_blank" rel="noopener">ailngai.com</a>（爱灵AI）的 API 页面创建，按量计费。密钥只存这台电脑的浏览器里。';
  var lkSel2 = document.getElementById("lkModelSel");
  if (lkSel2 && lkSel2.options.length) {
    var cur = lkSel2.value;
    lkSel2.innerHTML = Object.keys(GEN_MODELS).map(function (k) { return '<option value="' + k + '">' + esc(tt(GEN_MODELS[k].label)) + "</option>"; }).join("") + '<option value="__custom__">' + tt("其他模型（填代码）…") + "</option>";
    lkSel2.value = cur;
  }
  var PH = { skInput: ["粘贴爱灵 sk 密钥", "Paste your Ailing sk key"], lkModelCustom: ["输入模型代码，如 banana-2", "Model code, e.g. banana-2"], cuBase: ["接口地址", "API base URL"], cuKey: ["该协议的 API Key", "API key for this protocol"], cuModel: ["模型代码", "Model code"], fbContent: ["请描述遇到的问题或建议（必填）：在哪个页面、做了什么、期望是什么", "Describe the problem or suggestion (required): which page, what you did, what you expected"], fbContact: ["联系方式（选填）：微信 / 邮箱，方便站长回复你", "Contact (optional): WeChat / email, so the owner can reply"] };
  Object.keys(PH).forEach(function (id) { var el = document.getElementById(id); if (el) el.placeholder = PH[id][LANG === "en" ? 1 : 0]; });
  document.title = LANG === "en" ? "Kuaipin Studio — Pick references, then generate character images" : "人物快拼 — 先选参考图，再生成人物图";
  document.documentElement.lang = LANG === "en" ? "en" : "zh-CN";
}
function setLang(l) {
  LANG = l === "en" ? "en" : "zh";
  try { localStorage.setItem("lk_lang", LANG); } catch (e) { }
  applyStaticI18n();
  updateNavCounts();
  var wb = $("#workbench");
  if (wb && !wb.classList.contains("hidden")) render();
  trackEvent("lang_switch", { lang: LANG });
}

function updateNavCounts() {
  ["costume", "pose", "aoutfit", "acostume"].forEach(function (lib) {
    var b = document.querySelector('[data-lib="' + lib + '"] b');
    if (!b) return;
    var btn = b.closest("button");
    if (btn && btn.dataset.part && typeof PART_LIBS !== "undefined") {
      var pl = PART_LIBS[btn.dataset.part], sum = 0, any = false;
      [pl.f, pl.m].forEach(function (L) { if (cache[L]) { sum += libVisibleCount(L); any = true; } });
      if (any) b.textContent = fmtN(sum);
      return;
    }
    if (cache[lib]) b.textContent = fmtN(libVisibleCount(lib));
  });
  renderWsTabs();
}

/* ---------- 内容管理（站长本地覆盖层：手动标 18+ / 删除，存本机浏览器，可导出合并进数据文件） ---------- */
var ADMIN = { mode: false, ov: {}, backend: "file" }; /* backend: "file"=本站 node 服务器 / "kv"=Cloudflare 云端 */
try {
  ADMIN.mode = localStorage.getItem("lk_admin_mode") === "1";
  ADMIN.ov = JSON.parse(localStorage.getItem("lk_admin_ov") || "{}") || {};
} catch (e) { }
function saveAdmin() {
  try {
    localStorage.setItem("lk_admin_mode", ADMIN.mode ? "1" : "0");
    localStorage.setItem("lk_admin_ov", JSON.stringify(ADMIN.ov));
  } catch (e) { }
  pushOvToServer();
}
/* 经本站 node 服务器（http）打开时：覆盖记录以服务器文件 admin-overrides.json 为准，改动自动回写，
   站长在服务器上能直接看到并合并进数据文件；静态打开（file://、静态托管）则只有本机 localStorage。 */
ADMIN.server = false;
ADMIN.authed = false;
function applyAdminVisibility(show) {
  ADMIN.authed = show;
  var btn = document.querySelector('[data-lib="admin"]');
  if (btn) btn.classList.toggle("hidden", !show);
}
var _ovPostT = null;
function pushOvToServer() {
  if (!ADMIN.server || !ADMIN.authed) return;
  clearTimeout(_ovPostT);
  _ovPostT = setTimeout(function () {
    fetch("/api/admin/overrides", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(ADMIN.ov) }).catch(function () { });
  }, 250);
}
if (/^https?:$/.test(location.protocol)) {
  fetch("/api/admin/overrides", { headers: { "Accept": "application/json" } })
    .then(function (r) { if (!r.ok) throw new Error("no admin api"); ADMIN.backend = r.headers.get("x-admin-backend") || "file"; var au = r.headers.get("x-admin-authed"); if (au === "1") applyAdminVisibility(true); else if (au === "0") applyAdminVisibility(false); return r.json(); })
    .then(function (j) {
      if (j && typeof j === "object" && !Array.isArray(j)) {
        ADMIN.ov = j; ADMIN.server = true;
        try { localStorage.setItem("lk_admin_ov", JSON.stringify(j)); } catch (e) { }
        refreshAfterAdmin();
      }
    })
    .catch(function () { ADMIN.server = false; });
}
function itemKeyOf(lib, item) { return (lib === "pose" || lib === "mpose") ? item.key : item.id; }
function ovOf(lib, id) { var m = ADMIN.ov[lib]; return (m && m[id]) || null; }
function setOv(lib, id, patch) {
  if (!ADMIN.ov[lib]) ADMIN.ov[lib] = {};
  var o = ADMIN.ov[lib][id] || {};
  Object.keys(patch).forEach(function (k) { if (patch[k] == null) delete o[k]; else o[k] = patch[k]; });
  if (Object.keys(o).length) ADMIN.ov[lib][id] = o; else delete ADMIN.ov[lib][id];
  saveAdmin();
}
function isDeleted(lib, item) { var o = ovOf(lib, itemKeyOf(lib, item)); return !!(o && o.del); }
function findItem(lib, id) {
  var d = data(lib); if (!d) return null;
  var arr = (lib === "pose" || lib === "mpose") ? d.poses : d.items;
  return arr.filter(function (x) { return itemKeyOf(lib, x) === id; })[0] || null;
}
function aliveItems(lib) {
  var d = data(lib); var arr = (lib === "pose" || lib === "mpose") ? d.poses : d.items;
  return arr.filter(function (x) { return !isDeleted(lib, x); });
}
function adminBar(lib, item) {
  if (!ADMIN.authed || !ADMIN.mode) return "";
  var id = itemKeyOf(lib, item);
  var canAdult = lib === "costume" || lib === "pose";
  var isA = canAdult && adultIs(lib, item);
  return '<div class="adm-bar">'
    + (canAdult ? '<button type="button" data-adm="adult" data-lib="' + lib + '" data-id="' + esc(id) + '">' + (isA ? "取消18+" : "标为18+") + "</button>" : "")
    + '<button type="button" class="adm-del" data-adm="del" data-lib="' + lib + '" data-id="' + esc(id) + '">🗑 删除</button>'
    + "</div>";
}
function refreshAfterAdmin() {
  if (S.lib === "admin") { $("#grid").innerHTML = adminHTML(); bindAdminPage(); }
  else if (S.lib === "combo") renderCombo();
  else if (cache[S.lib]) render(true);
}
/* 成人向默认模糊：2026-11-06 彻底关闭全站模糊打码 */
function adultPhClass(lib, item) { return ""; }
function adultVeil(lib, item) { return ""; }
function bindAdultToggle() {
  var at = $("#adultToggle");
  if (!at) return;
  at.onchange = function () {
    ADULT_SHOW = at.checked;
    try { localStorage.setItem("lk_adult_show", ADULT_SHOW ? "1" : "0"); } catch (e) { }
    render(true);
  };
}

function faceCard(it) {
  var hair = it.h >= 0 ? data("face").hairs[it.h].name : "";
  var sec = data("face").sections[it.s].name;
  return '<article class="card" data-id="' + it.id + '">'
    + '<div class="ph r45"><img loading="lazy" decoding="async" src="' + thumb("face", it.id) + '" alt="' + it.id + '">'
    + '<div class="badge">' + it.id + "</div>" + (it.hot ? '<div class="fire" title="' + tt("下载榜 Top10") + '">' + tt("热门") + "</div>" : "") + '<button class="qadd" data-qadd="face" title="' + tt("把这张脸加入一键生图") + '">' + tt("＋组合") + '</button>' + "</div>"
    + '<div class="meta"><div class="tags"><span class="cat">' + esc(tt(sec)) + "</span>" + (hair ? '<span class="tag">' + esc(tt(hair)) + "</span>" : "") + "</div>"
    + (it.sz && it.s !== 2 && LANG !== "en" ? '<p class="en">' + esc(it.sz) + "</p>" : "") + "</div>" + adminBar("face", it) + "</article>";
}

function poseCard(p) {
  var pl = poseLib(), PS = S[pl];
  var main = p.ang[PS.ang] || p.ang["正面"] || p.ang[Object.keys(p.ang)[0]];
  var strip = Object.keys(p.ang).map(function (a) {
    return '<button data-k="' + esc(p.key) + '" data-a="' + esc(a) + '"' + (a === (PS.ang || "正面") ? ' class="on"' : "") + ' title="' + esc(catEN(a)) + '"><img loading="lazy" decoding="async" src="' + thumb(pl, p.ang[a]) + '" alt="' + esc(a) + '"></button>';
  }).join("");
  return '<article class="card" data-k="' + esc(p.key) + '">'
    + '<div class="ph r34' + adultPhClass(pl, p) + '" data-a="' + esc(PS.ang || "正面") + '"><img loading="lazy" decoding="async" src="' + thumb(pl, main) + '" alt="' + esc(p.zh) + '"><div class="badge">' + p.id + "</div>" + (adultIs(pl, p) ? ADULT_BADGE : "") + adultVeil(pl, p) + '<button class="qadd" data-qadd="' + pl + '" title="' + tt("把这个姿势加入一键生图") + '">' + tt("＋组合") + '</button>' + "</div>"
    + '<div class="meta"><h3>' + esc(LANG === "en" ? catEN(p.cat) + " · " + p.id : p.zh) + '</h3>' + (LANG === "en" ? "" : '<p class="ja">' + esc(p.ja) + "</p>")
    + '<div class="tags"><span class="tag">' + esc(catEN(data(pl).series[p.s].name)) + '</span><span class="tag">' + esc(catEN(p.cat)) + "</span></div></div>"
    + (PS.view === "one" || Object.keys(p.ang).length <= 1 ? "" : '<div class="strip">' + strip + "</div>")
    + adminBar(pl, p)
    + "</article>";
}

function costumeCard(it) {
  var cl = costumeLib();
  var c = data(cl).cats[it.c].name;
  var shown = (LANG === "en" ? it.kw : it.zh).slice(0, 4), rest = (LANG === "en" ? it.kw : it.zh).length - shown.length;
  return '<article class="card" data-id="' + it.id + '">'
    + '<div class="ph r23' + adultPhClass(cl, it) + '"><img loading="lazy" decoding="async" src="' + thumb(cl, it.id) + '" alt="' + it.id + '"><div class="badge">' + it.id + "</div>" + (adultIs(cl, it) ? ADULT_BADGE : "") + adultVeil(cl, it) + '<button class="qadd" data-qadd="' + cl + '" title="' + tt("把这套服装加入一键生图") + '">' + tt("＋组合") + '</button>' + "</div>"
    + '<div class="meta"><div class="tags"><span class="cat">' + esc(catEN(c)) + "</span>"
    + shown.map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("")
    + (rest > 0 ? '<span class="more">+' + rest + "</span>" : "")
    + "</div></div>" + adminBar(cl, it) + "</article>";
}

/* ---------- 过滤 ---------- */
/* 男生专区：脸库第「男生」分区的脸与女性脸分开浏览、互不混放（2026-11-04 用户定） */
function maleSecIdx() { var d = cache.face && cache.face.data; if (!d) return -1; for (var i = 0; i < d.sections.length; i++) if (d.sections[i].name === "男生") return i; return -1; }
function isMaleFace(it) { var m = maleSecIdx(); return m >= 0 && it.s === m; }
function faceMatch(it) {
  if (isDeleted("face", it)) return false;
  var mz = isMaleFace(it);
  if (S.lib === "male" && !mz) return false;
  if (S.lib === "face" && mz) return false;
  if (S.face.hotOnly && !it.hot) return false;
  if (S.lib !== "male" && S.face.sec >= 0 && it.s !== S.face.sec) return false;
  if (S.face.hair >= 0 && it.h !== S.face.hair) return false;
  if (S.q) {
    var q = S.q.toLowerCase();
    var hay = (it.id + " " + data("face").sections[it.s].name + " " + (it.sz || "") + " " + (it.sj || "") + " " + (it.h >= 0 ? data("face").hairs[it.h].name : "")).toLowerCase();
    if (hay.indexOf(q) < 0) return false;
  }
  return true;
}
function poseMatch(p) {
  var pl = poseLib(), PS = S[pl];
  if (isDeleted(pl, p)) return false;
  if (extHidden(pl, p)) return false;
  if (PS.series >= 0 && p.s !== PS.series) return false;
  if (PS.cat && p.cat !== PS.cat) return false;
  if (S.q) {
    var q = S.q.toLowerCase();
    var hay = (p.zh + " " + p.ja + " " + p.id + " " + p.cat + " " + data(pl).series[p.s].name).toLowerCase();
    if (hay.indexOf(q) < 0) return false;
  }
  return true;
}
function hairLib() { if (S.lib === "mhair" || S.lib === "hair") return S.lib; return curLib === "mhair" ? "mhair" : "hair"; }
function hairMatch(it) {
  var hl = hairLib();
  if (isDeleted(hl, it)) return false;
  if (S[hl].cat >= 0 && it.c !== S[hl].cat) return false;
  if (S.q) {
    var q = S.q.toLowerCase();
    var hay = (it.id + " " + data(hl).cats[it.c].name + " " + it.zh.join(" ") + " " + it.kw.join(" ") + " " + (it.desc || "")).toLowerCase();
    if (hay.indexOf(q) < 0) return false;
  }
  return true;
}
function hairCard(it) {
  var hl = hairLib();
  var c = data(hl).cats[it.c].name;
  return '<article class="card" data-id="' + it.id + '">'
    + '<div class="ph r34"><img loading="lazy" decoding="async" src="' + thumb(hl, it.id) + '" alt="' + it.id + '"><div class="badge">' + it.id + "</div>"
    + '<button class="qadd" data-qadd="' + hl + '" title="' + tt("把这个发型加入一键生图") + '">' + tt("＋组合") + '</button></div>'
    + '<div class="meta"><div class="tags"><span class="cat">' + esc(catEN(c)) + "</span>"
    + (LANG === "en" ? (it.kw || []).filter(function (t) { return !/[\u4e00-\u9fff]/.test(t); }) : it.zh).slice(0, 4).map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("")
    + '</div>' + (LANG === "en" ? "" : '<p class="en">' + esc(it.desc || "") + "</p>") + "</div>" + adminBar(hl, it) + "</article>";
}
function renderHair() {
  var d = data(hairLib());
  var list = d.items.filter(hairMatch);
  $("#grid").className = "grid face";
  $("#grid").innerHTML = gridPage(list).map(hairCard).join("");
  $("#count").textContent = LANG === "en" ? list.length + " results" : "符合条件：" + list.length + " 款";
  $("#grid").querySelectorAll(".card").forEach(function (c) { c.onclick = function () { openHair(c.dataset.id); }; });
}
function toolbarHair() {
  var hl = hairLib(), HS = S[hl];
  var d = data(hl);
  var all = '<button class="tab' + (HS.cat < 0 ? " on" : "") + '" data-hcat="-1">' + tt("全部") + '<b>' + d.items.length + "</b></button>";
  d.cats.forEach(function (c, i) {
    all += '<button class="tab' + (HS.cat === i ? " on" : "") + '" data-hcat="' + i + '">' + esc(catEN(c.name)) + "<b>" + c.n + "</b></button>";
  });
  $("#toolbar").innerHTML = '<div class="tabs">' + all + "</div>"
    + '<div class="row"><input id="q" type="search" aria-label="' + tt("搜索") + '" placeholder="' + (hl === "mhair" ? tt("搜索：编号 / 发型（侧分、寸头、微卷）") : tt("搜索：编号 / 发色 / 发型（双马尾、波波头）")) + '" autocomplete="off"><button class="rndbtn" id="rndHair">' + tt("随机一款") + '</button><span id="count"></span></div>';
  $("#toolbar").querySelectorAll("[data-hcat]").forEach(function (b) {
    b.onclick = function () { HS.cat = +b.dataset.hcat; render(); };
  });
  $("#q").value = S.q;
  $("#q").oninput = function (e) { S.q = e.target.value.trim(); render(true); trackSearch(); };
  $("#rndHair").onclick = function () { var l = d.items.filter(hairMatch); if (l.length) openHair(pick(l).id); };
}
function openHair(id) {
  var hl = S.lib === "mhair" ? "mhair" : "hair";
  cur = cache[hl] ? data(hl).items.filter(function (x) { return x.id === id; })[0] : null;
  if (!cur && cache[hl === "mhair" ? "hair" : "mhair"]) { hl = hl === "mhair" ? "hair" : "mhair"; cur = data(hl).items.filter(function (x) { return x.id === id; })[0]; }
  if (!cur) return;
  curLib = hl;
  trackEvent("item_open", { lib: hl, id: cur.id });
  var d = data(hl);
  resolveOriginal(hl, cur.id, cur.id + ".png");
  $("#mtitle").textContent = cur.id + " · " + catEN(d.cats[cur.c].name);
  $("#mfields").innerHTML = "<dt>" + tt("编号") + "</dt><dd>" + cur.id + "</dd><dt>" + tt("分类") + "</dt><dd>" + esc(catEN(d.cats[cur.c].name)) + "</dd>"
    + "<dt>" + tt("发型描述") + "</dt><dd>" + esc(LANG === "en" ? (cur.kw || []).filter(function (t) { return !/[\u4e00-\u9fff]/.test(t); }).join(" · ") : (cur.desc || "")) + '</dd><dt>' + tt("尺寸") + '</dt><dd id="mdim">—</dd>';
  $("#mextra").innerHTML = '<div class="sect">' + tt("中文标签") + "</div>" + cur.zh.map(function (t) { return '<span class="chip">' + esc(t) + "</span>"; }).join("")
    + '<div class="sect">' + tt("说明") + '</div><p style="margin:0;color:var(--sub);font-size:13px;line-height:1.7">' + (LANG === "en" ? "How it works: when this hairstyle is picked in Combo, the generated image follows this photo for hairstyle and hair color — the face photo only defines the face. With no hairstyle picked, the face photo's hair is kept." : "发型参考图：在「一键生图」里选上发型后，生成时发型与发色以这张图为准，脸图只管脸型五官。不选发型则默认跟随脸图。") + "</p>";
  $("#mdl").textContent = tt("下载原图（WEBP）");
  $("#mcopy").dataset.lib = hl;
  $("#mUse").textContent = tt("✓ 就用这个发型 → 加入一键生图");
  showModal();
}

/* ---------- 二次元素材（作者 たきAI · char-db-cn 中文界面 sleepy-zone；可商用可修改，禁止再分发图片本体、禁止用于表现真实人物） ---------- */
var ANIME_LIBS = { ahair: 1, aoutfit: 1, apose: 1, acostume: 1 };
function isAnimeLib(lib) { return !!ANIME_LIBS[lib]; }
var ACOMBO = { hair: null, color: null, eye: null, acc: null, bangs: null, outfit: null, outfitLib: "aoutfit", pose: null, poseLine: true };
var ANIME_OWN = { hair: null, outfit: null, pose: null };
var ANIME_UP_FOR = null;
var ANIME_SLOT_NAMES = { hair: "发型", color: "发色", eye: "瞳色/瞳型", acc: "发饰", bangs: "刘海", outfit: "服装", pose: "姿势" };
function animeSlotOf(lib, it) {
  if (lib === "aoutfit" || lib === "acostume") return "outfit";
  if (lib === "apose") return "pose";
  if (it.sub === "color") return "color";
  if (it.sub === "eye") return "eye";
  if (it.sub === "acc") return "acc";
  if (it.sub === "bangs") return "bangs";
  return "hair";
}
function animeLineUrl(it) { return "https://charadb-2fi.pages.dev/line/" + it.id + ".png"; }

function animeMatch(lib, it) {
  if (isDeleted(lib, it)) return false;
  if (extHidden(lib, it)) return false;
  if (S[lib].cat >= 0 && it.c !== S[lib].cat) return false;
  if (S.q) {
    var q = S.q.toLowerCase();
    var hay = (it.id + " " + data(lib).cats[it.c].name + " " + it.zh.join(" ") + " " + it.kw.join(" ") + " " + (it.desc || "")).toLowerCase();
    if (hay.indexOf(q) < 0) return false;
  }
  return true;
}
function animeCard(lib, it) {
  var c = data(lib).cats[it.c].name;
  return '<article class="card" data-id="' + it.id + '">'
    + '<div class="ph r34"><img loading="lazy" decoding="async" src="' + thumb(lib, it.id) + '" alt="' + it.id + '"><div class="badge">' + it.id + "</div>"
    + '<button class="qadd" data-qadd="' + lib + '" title="' + tt("把这个零件加入二次元组装") + '">' + tt("＋组装") + '</button></div>'
    + '<div class="meta"><div class="tags"><span class="cat">' + esc(catEN(c)) + "</span>"
    + '<span class="tag">' + esc(LANG === "en" ? (it.desc ? it.desc.split(",")[0].trim().replace(/_/g, " ") : it.zh[0]) : it.zh[0]) + "</span></div>"
    + (LANG === "en" ? "" : '<p class="en">' + esc(it.desc || "") + "</p>") + "</div>" + adminBar(lib, it) + "</article>";
}
function renderAnime(lib) {
  var list = data(lib).items.filter(function (it) { return animeMatch(lib, it); });
  $("#grid").className = "grid face";
  $("#grid").innerHTML = gridPage(list).map(function (it) { return animeCard(lib, it); }).join("");
  $("#count").textContent = LANG === "en" ? list.length + " results" : "符合条件：" + list.length + " " + LIB[lib].unit;
  $("#grid").querySelectorAll(".card").forEach(function (cd) { cd.onclick = function () { openAnime(lib, cd.dataset.id); }; });
}
function toolbarAnime(lib) {
  var d = data(lib);
  if (!EXT_SHOW && EXT_CATS[lib] && S[lib].cat >= 0 && EXT_CATS[lib][d.cats[S[lib].cat].name]) S[lib].cat = -1;
  var all = '<button class="tab' + (S[lib].cat < 0 ? " on" : "") + '" data-acat="-1">' + tt("全部") + '<b>' + libVisibleCount(lib) + "</b></button>";
  d.cats.forEach(function (c, i) {
    if (!EXT_SHOW && EXT_CATS[lib] && EXT_CATS[lib][c.name]) return;
    all += '<button class="tab' + (S[lib].cat === i ? " on" : "") + '" data-acat="' + i + '">' + esc(catEN(c.name)) + "<b>" + c.n + "</b></button>";
  });
  var ph = tt(lib === "ahair" ? "搜索：双马尾 / 红瞳 / 发饰 / twintails…" : (lib === "aoutfit" ? "搜索：水手服 / 女仆 / 和服 / serafuku…" : (lib === "acostume" ? "搜索：编号 / 中文（牛仔、蕾丝）/ 英文（denim、lace）…" : "搜索：站姿 / 坐姿 / 双人 / standing…")));
  $("#toolbar").innerHTML = '<div class="tabs">' + all + "</div>"
    + '<div class="row"><input id="q" type="search" aria-label="' + tt("搜索") + '" placeholder="' + ph + '" autocomplete="off"><button class="rndbtn" id="rndAnime">' + tt("随机一个") + '</button><span id="count"></span></div>'
    + '<p class="lib-note">' + (lib === "acostume" ? tt("写实同款（动漫版） · 与写实服装库同号对应的动漫版，素材来自 gia（@giaaibusi）的动漫版服装库：可商用、可修改；禁止再分发图片本体。本站只存缩略图，出图时由浏览器从源站取原图。") : tt("二次元素材 · 作者 たきAI（经 sleepy-zone 中文版收录）：可商用、可修改；禁止再分发图片本体、禁止用于表现真实人物。本站只存缩略图，出图时由浏览器从作者源站取原图。")) + '</p>';
  $("#toolbar").querySelectorAll("[data-acat]").forEach(function (b) {
    b.onclick = function () { S[lib].cat = +b.dataset.acat; render(); };
  });
  $("#q").value = S.q;
  $("#q").oninput = function (e) { S.q = e.target.value.trim(); render(true); trackSearch(); };
  $("#rndAnime").onclick = function () { var l = d.items.filter(function (it) { return animeMatch(lib, it); }); if (l.length) openAnime(lib, pick(l).id); };
}
function openAnime(lib, id) {
  curLib = lib; cur = data(lib).items.filter(function (x) { return x.id === id; })[0];
  if (!cur) return;
  trackEvent("item_open", { lib: lib, id: cur.id });
  resolveOriginal(lib, cur.id, cur.id + ".jpg");
  var catName = data(lib).cats[cur.c].name;
  $("#mtitle").textContent = cur.id + " · " + catEN(catName) + tt("（二次元）");
  $("#mfields").innerHTML = "<dt>" + tt("编号") + "</dt><dd>" + cur.id + "</dd><dt>" + tt("分类") + "</dt><dd>" + esc(catEN(catName)) + "</dd>"
    + "<dt>" + tt("名称") + "</dt><dd>" + esc(LANG === "en" && cur.desc ? cur.desc.split(",")[0].trim().replace(/_/g, " ") : cur.zh[0]) + "</dd><dt>" + tt("标签（Danbooru）") + "</dt><dd>" + esc(cur.desc || "") + '</dd><dt>' + tt("尺寸") + '</dt><dd id="mdim">—</dd>';
  var slot = animeSlotOf(lib, cur);
  $("#mextra").innerHTML = '<div class="sect">' + tt("加入组装") + '</div><p style="margin:0;color:var(--sub);font-size:13px;line-height:1.7">' + tt("这个零件会放进二次元组装的「") + tt(ANIME_SLOT_NAMES[slot]) + tt("」槽位。") + (lib === "apose" ? tt("姿势在组装出图时默认用线稿定动作（组装页可切回原图）。") : "") + tt("选好零件后到「二次元组装」页直接出图（与写实组合相互独立，不混用真人脸）。") + '</p>'
    + '<div class="sect">' + tt("来源") + '</div><p style="margin:0;color:var(--sub);font-size:13px;line-height:1.7">' + tt("素材作者 たきAI（原站 charadb-2fi.pages.dev），中文界面 by sleepy-zone。原图仅从源站读取，本站不存原图。") + '</p>';
  $("#mdl").textContent = tt("下载原图（源站 JPG）");
  $("#mcopy").dataset.lib = lib;
  $("#mUse").textContent = tt("✓ 就用这个 → 加入二次元组装");
  showModal();
}

/* ---------- 二次元组装 ---------- */

var ANIME_STYLE = [
  { zh: "不指定（跟随参考图）", en: "Unspecified (follow references)", tags: "" }, { zh: "平涂 · 赛璐璐", tags: "cel shading, flat color" },
  { zh: "厚涂", tags: "painterly, impasto, detailed shading" }, { zh: "水彩", tags: "watercolor, traditional media" },
  { zh: "复古动画（90 年代）", tags: "1990s (style), retro artstyle" }, { zh: "清新电影感", tags: "anime film still, bright colors, vibrant sky" },
  { zh: "柔和粉彩", tags: "pastel colors, soft shading, dreamy" }, { zh: "线稿", tags: "monochrome, lineart, sketch" }
];
var ANIME_EXPR = [
  { zh: "不指定", en: "Unspecified", tags: "" }, { zh: "笑容", tags: "smile" }, { zh: "微笑", tags: "light smile" },
  { zh: "咧嘴笑", tags: "grin" }, { zh: "闭嘴", tags: "closed mouth" }, { zh: "张嘴", tags: "open mouth" },
  { zh: "脸红", tags: "blush" }, { zh: "害羞", tags: "embarrassed" }, { zh: "面无表情", tags: "expressionless" },
  { zh: "认真", tags: "serious" }, { zh: "生气", tags: "angry" }, { zh: "撅嘴", tags: "pout" },
  { zh: "哭", tags: "crying" }, { zh: "惊讶", tags: "surprised" }, { zh: "斜眼坏笑", tags: "jitome, smirk" },
  { zh: "眨眼", tags: "wink" }, { zh: "吐舌", tags: "tongue out" }, { zh: "魅惑微笑", tags: "seductive smile" }
];
var ANIME_COMPO = [
  { zh: "不指定", en: "Unspecified", tags: "" }, { zh: "全身", tags: "full body" }, { zh: "大腿以上", tags: "cowboy shot" },
  { zh: "上半身", tags: "upper body" }, { zh: "脸部特写", tags: "portrait" }, { zh: "俯视", tags: "from above" },
  { zh: "仰视", tags: "from below" }, { zh: "侧面", tags: "from side" }, { zh: "回眸", tags: "from behind, looking back" },
  { zh: "斜角", tags: "dutch angle" }
];
var ANIME_BG = [
  { zh: "不指定", en: "Unspecified", tags: "" }, { zh: "白背景", tags: "white background" }, { zh: "灰背景", tags: "grey background" },
  { zh: "教室", tags: "classroom" }, { zh: "卧室", tags: "bedroom" }, { zh: "客厅", tags: "living room" },
  { zh: "街道", tags: "city" }, { zh: "海滩", tags: "beach" }, { zh: "公园", tags: "park" },
  { zh: "夜晚街道", tags: "cityscape, night" }, { zh: "咖啡店", tags: "cafe" }, { zh: "浴室", tags: "bathroom" },
  { zh: "办公室", tags: "office" }, { zh: "神社", tags: "shrine" }, { zh: "森林", tags: "forest" }, { zh: "天台", tags: "rooftop" }
];
var AOPT = { s: 0, e: 1, c: 1, b: 1, body: "", extra: "" };
try {
  var _ao = JSON.parse(localStorage.getItem("lk_anime_opts") || "null");
  if (_ao) { ["s", "e", "c", "b"].forEach(function (k) { if (typeof _ao[k] === "number") AOPT[k] = _ao[k]; }); if (typeof _ao.body === "string") AOPT.body = _ao.body; if (typeof _ao.extra === "string") AOPT.extra = _ao.extra; }
} catch (e) { }
function saveAnimeOpts() { try { localStorage.setItem("lk_anime_opts", JSON.stringify(AOPT)); } catch (e) { } }
function animeOptList(arr, sel) {
  return arr.map(function (o, i) {
    var label = LANG === "en" ? (o.en || (o.tags ? o.tags.replace(/_/g, " ") : o.zh)) : o.zh;
    return '<option value="' + i + '"' + (i === sel ? " selected" : "") + ">" + esc(label) + "</option>";
  }).join("");
}
function refreshAnimeTags() { var t = document.querySelector(".ac-tags"); if (t) t.textContent = acomboTags(); }
function acomboTags() {
  var a = ACOMBO, tags = [];
  tags.push("masterpiece, best quality, amazing quality, very aesthetic, absurdres, newest");
  var as = ANIME_STYLE[AOPT.s];
  if (as && as.tags) tags.push(as.tags);
  var two = a.pose && /2girls/.test(a.pose.desc || "");
  tags.push(two ? "2girls, multiple girls" : "1girl, solo");
  ["hair", "color", "bangs", "acc", "eye"].forEach(function (k) {
    if (a[k] && a[k].desc) tags.push(a[k].desc);
  });
  if (AOPT.body && AOPT.body.trim()) tags.push(AOPT.body.trim());
  var ex = ANIME_EXPR[AOPT.e];
  if (ex && ex.tags) tags.push(ex.tags);
  ["outfit", "pose"].forEach(function (k) {
    if (a[k] && a[k].desc) tags.push(a[k].desc);
  });
  var cp = ANIME_COMPO[AOPT.c];
  if (cp && cp.tags) tags.push(cp.tags);
  var bg = ANIME_BG[AOPT.b];
  if (bg && bg.tags) tags.push(bg.tags);
  if (AOPT.extra && AOPT.extra.trim()) tags.push(AOPT.extra.trim());
  return tags.join(", ");
}
function animeRefList() {
  var a = ACOMBO, refs = [];
  if (a.hair) refs.push({ kind: "hair", it: a.hair, url: origUrl("ahair", a.hair.id), fb: "anime-img/" + a.hair.id + ".webp" });
  if (a.outfit) refs.push({ kind: "outfit", it: a.outfit, url: origUrl(a.outfitLib || "aoutfit", a.outfit.id), fb: (a.outfitLib === "acostume" ? "acostume-img/" : "anime-img/") + a.outfit.id + ".webp" });
  if (a.pose) refs.push({ kind: "pose", it: a.pose, url: (a.poseLine && a.pose.line) ? animeLineUrl(a.pose) : origUrl("apose", a.pose.id), fb: "anime-img/" + a.pose.id + ".webp" });
  ["hair", "outfit", "pose"].forEach(function (k) {
    if (!ANIME_OWN[k]) return;
    var ex = null;
    refs.forEach(function (r) { if (r.kind === k) ex = r; });
    if (ex) ex.own = ANIME_OWN[k];
    else refs.push({ kind: k, it: { id: "__custom__", zh: ["自定义"], desc: "custom uploaded reference" }, url: "", fb: "", own: ANIME_OWN[k] });
  });
  return refs;
}
function buildAnimePrompt(refs, minimal) {
  var tags = acomboTags();
  if (LANG === "en") {
    var namesEn = { hair: "Hairstyle", outfit: "Outfit", pose: ACOMBO.poseLine ? "Pose line art (skeleton and action only — do not draw the line-art strokes into the final image)" : "Pose" };
    var linesEn = refs.map(function (r, i) { return "Image " + (i + 1) + ": " + namesEn[r.kind] + " reference \"" + (r.it.desc ? r.it.desc.split(",").slice(0, 3).join(",").trim() : (r.it.zh ? r.it.zh[0] : r.it.id)) + "\""; });
    if (minimal) return "Japanese anime-style character illustration, all-ages, wholesome and tasteful. " + linesEn.join("; ") + ". Setting tags: " + tags + ". Flat colors, clean lines — no photorealism, no 3D look, no real-person look.";
    return "Combine these references into one complete Japanese anime-style character illustration (all-ages, wholesome and tasteful).\n"
      + "Reference guide:\n" + linesEn.join("\n") + "\n"
      + "Character settings (Danbooru tags — follow these): " + tags + "\n"
      + "Requirements: the hairstyle follows the hairstyle reference, the outfit follows the outfit reference, the action follows the pose reference; hair color, eye color, accessories and bangs follow the tags above. Japanese anime flat coloring, clean lines, bright colors; keep it an anime illustration — no photorealism, no 3D render look, no real-person look.";
  }
  var names = { hair: "发型", outfit: "服装", pose: ACOMBO.poseLine ? "姿势线稿（只表示动作骨架，不要把线稿的线条画进成图）" : "姿势" };
  var lines = refs.map(function (r, i) { return "图" + (i + 1) + "：" + names[r.kind] + "参考「" + r.it.zh[0] + "」"; });
  if (minimal) {
    return "日系动漫风角色插画，全年龄向，画面健康得体。" + lines.join("；") + "。设定标签：" + tags + "。平涂上色，线条干净，不要写实照片感，不要 3D 感，不要真人感。";
  }
  return "请把这些参考图融合成一张完整的日系动漫风格角色插画（全年龄向，画面健康得体）。\n"
    + "参考图说明：\n" + lines.join("\n") + "\n"
    + "角色设定（Danbooru 标签，以此为准）：" + tags + "\n"
    + "出图要求：发型以发型参考图为准、服装以服装参考图为准、动作以姿势参考为准；发色、瞳色、发饰、刘海等设定按上面标签画。日系动漫平涂上色、线条干净、色彩明快；保持动漫插画风，不要写实照片感、不要 3D 渲染感、不要真人感。";
}
function animeHistory() { try { return JSON.parse(localStorage.getItem("lk_anime_history") || "[]") || []; } catch (e) { return []; } }
function animeHistoryHTML() {
  var h = animeHistory();
  var ioBtns = ' <button type="button" data-hist-io="export">' + tt("导出") + '</button> <button type="button" data-hist-io="import">' + tt("导入") + '</button>';
  if (!h.length) return '<div class="gen-hist-t"><span class="gh-t">' + tt("最近生成") + '</span><span class="gh-btns"><button type="button" data-hist-io="import">' + tt("导入") + '</button></span></div>';
  return '<div class="gen-hist-t"><span class="gh-t">' + tt("最近生成") + '</span><span class="gh-note">' + tt("点开看大图") + '</span><span class="gh-btns">' + ioBtns + '</span></div><div class="ac-hist">' + h.map(function (x) {
    return '<a href="' + x.src + '" target="_blank" rel="noopener" title="' + esc(x.label) + '"><img src="' + x.src + '" alt="" loading="lazy"></a>';
  }).join("") + "</div>";
}
function pushAnimeHistory(src, label) {
  try { var h = animeHistory(); h.unshift({ src: src, label: label, t: Date.now() }); localStorage.setItem("lk_anime_history", JSON.stringify(h.slice(0, 12))); } catch (e) { }
  var el = $("#aGenHistory"); if (el) el.innerHTML = animeHistoryHTML();
}
function genModeBar(active) {
  return '<div class="gen-modes"><button type="button" data-gm="real"' + (active === "real" ? ' class="on"' : "") + ">" + tt("写实拼装") + '</button><button type="button" data-gm="anime"' + (active === "anime" ? ' class="on"' : "") + ">" + tt("二次元组装") + "</button></div>";
}
function bindGenModes() {
  document.querySelectorAll(".gen-modes [data-gm]").forEach(function (b) { b.onclick = function () { switchLib(b.dataset.gm === "anime" ? "acombo" : "combo"); }; });
}
function acomboHTML() {
  var a = ACOMBO;
  function slotImg(slot, lib) {
    var it = a[slot];
    var dir = (slot === "outfit" && a.outfitLib === "acostume") ? "acostume-img/" : "anime-img/";
    var own = ANIME_OWN[slot];
    var goAttrs = ' data-acgo="' + lib + '"' + (slot === "hair" ? ' data-accat="0"' : "");
    var dispName = it ? esc(LANG === "en" && it.desc ? it.desc.split(",")[0].trim().replace(/_/g, " ") : it.zh[0]) : "";
    return '<div class="slot ac-slot2">'
      + '<div class="slot-h"><span>' + tt(ANIME_SLOT_NAMES[slot]) + '</span><span class="slot-btns">'
      + '<button type="button" data-pick' + goAttrs + ">" + tt("挑选") + "</button>"
      + (it ? '<button type="button" data-acx="' + slot + '" aria-label="' + tt("清除") + '" title="' + tt("清除") + '">✕</button>' : "")
      + "</span></div>"
      + '<div class="ph r34"' + goAttrs + ' tabindex="0" role="button">'
      + (own ? '<img src="' + own + '" alt="">' : (it ? '<img src="' + dir + it.id + '.webp" alt="">' : '<span class="ac-ph-empty">＋</span>'))
      + "</div>"
      + '<div class="slot-m"><small class="slot-id">' + (own ? tt("自定义图") : (it ? esc(it.id) : "")) + '</small><b>' + (dispName || tt("未选，去挑选")) + "</b></div>"
      + '<div class="slot-up"><button type="button" class="upbtn" data-acup="' + slot + '">📤 ' + tt("上传自定义图") + "</button>"
      + (own ? '<span class="upstat">' + tt("自定义") + '</span>' : '<span class="uphint">' + tt("不传就用库里挑的") + "</span>")
      + "</div></div>";
  }
  function chip(slot) {
    var it = a[slot];
    return '<span class="ac-chip' + (it ? " on" : "") + '" data-acgo="ahair" data-accat="' + ({ color: 1, eye: 2, acc: 3, bangs: 4 })[slot] + '">' + tt(ANIME_SLOT_NAMES[slot]) + (LANG === "en" ? ": " : "：") + (it ? esc(LANG === "en" && it.desc ? it.desc.split(",")[0].trim().replace(/_/g, " ") : it.zh[0]) : (LANG === "en" ? "Not picked" : "未选"))
      + (it ? ' <button type="button" data-acx="' + slot + '" aria-label="' + tt("清除") + '" title="' + tt("清除") + '">✕</button>' : "") + "</span>";
  }
  var p0 = loadGenPrefs();
  var curModel = (p0.model && (GEN_MODELS[p0.model] || p0.model === "__custom__")) ? p0.model : DEFAULT_GEN_MODEL;
  var modelOpts = Object.keys(GEN_MODELS).map(function (k) {
    return '<option value="' + k + '"' + (k === curModel ? " selected" : "") + ">" + tt(GEN_MODELS[k].label) + "</option>";
  }).join("");
  var ratioChipsA = GEN_RATIOS.map(function (r) { return '<button type="button" class="rchip' + (r.v === "2:3" ? " on" : "") + '" data-aratio="' + r.v + '"><span class="rshape ' + r.cls + '"></span><span class="rt">' + r.v + " " + tt(r.t) + '</span><span class="ru">' + tt(r.u) + "</span></button>"; }).join("");
  var ratioOptsA = GEN_RATIOS.map(function (r) { return '<option value="' + r.v + '"' + (r.v === "2:3" ? " selected" : "") + ">" + r.v + "</option>"; }).join("");
  var tiersA = GEN_TIERS.map(function (t) { return '<button type="button" class="tier' + (t.v === "1K" ? " on" : "") + '" data-atier="' + t.v + '"><b>' + tt(t.t) + "</b><span>" + tt(t.u) + "</span></button>"; }).join("");
  var tierOptsA = GEN_TIERS.map(function (t) { return '<option value="' + t.v + '"' + (t.v === "1K" ? " selected" : "") + ">" + t.v + "</option>"; }).join("");
  var aCards = Object.keys(GEN_MODELS).map(function (k) {
    var m = GEN_MODELS[k];
    return '<button type="button" class="mcard' + (k === curModel ? " on" : "") + '" data-amcard="' + k + '"><img class="mc-icon" src="' + m.iconImg + '" alt=""><span class="mc-name">' + esc(tt(m.name)) + '</span><span class="mc-price">' + esc(LANG === "en" ? tt(m.tag).replace("/次起", " per gen") : m.tag) + "</span></button>";
  }).join("") + '<button type="button" class="mcard' + (curModel === "__custom__" ? " on" : "") + '" data-amcard="__custom__"><svg class="mc-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="#E2E8F0"/><path d="M12 8v8M8 12h8" stroke="#64748B" stroke-width="2" stroke-linecap="round"/></svg><span class="mc-name">' + tt("其他模型") + '</span><span class="mc-price">' + tt("按该模型计费") + "</span></button>";
  return '<div class="combo-pv"><div class="pv-card"><div class="gen-sec-t">' + tt("效果预览") + '</div>'
    + '<div id="aGenResult" class="gen-result"><div class="gen-empty">' + tt("选好右边的零件，点「生成成品图」") + '<br>' + tt("生成好的动漫图会显示在这里") + '</div></div>'
    + '<div id="aGenHistory">' + animeHistoryHTML() + "</div>"
    + "</div></div>"
    + '<div class="combo-ctl ac-ctl">'
    + '<div class="rail-card"><div class="rail-t">' + tt("组装零件") + "</div>"
    + '<p class="prompt-hint">' + tt("挑好零件直接出动漫图：发型、服装、姿势用参考图定型，发色 / 瞳色 / 发饰 / 刘海用标签定设定。素材作者 たきAI，禁止用于表现真实人物。") + '</p>'
    + '<div class="ac-slots">' + slotImg("hair", "ahair") + slotImg("outfit", a.outfitLib || "aoutfit") + slotImg("pose", "apose") + "</div>"
    + '<div class="ac-chips">' + chip("color") + chip("eye") + chip("acc") + chip("bangs") + "</div>"
    + '<div class="ac-row"><span class="ac-lab">' + tt("姿势参考用") + '</span>'
    + '<button type="button" class="ac-seg' + (a.poseLine ? " on" : "") + '" data-acline="1">' + tt("线稿（推荐，只定动作）") + '</button>'
    + '<button type="button" class="ac-seg' + (!a.poseLine ? " on" : "") + '" data-acline="0">' + tt("原图（连角色一起参考）") + '</button>'
    + (a.hair || a.outfit || a.pose || a.color || a.eye || a.acc || a.bangs ? '<button type="button" class="ac-clear" id="acClear">' + tt("清空组装") + '</button>' : "")
    + "</div></div>"
    + '<div class="rail-card"><div class="rail-t">' + tt("画面预设") + '</div>'
    + '<div class="ac-presets">'
    + '<label>' + tt("画风") + '<select id="aOptS">' + animeOptList(ANIME_STYLE, AOPT.s) + '</select></label>'
    + '<label>' + tt("表情") + '<select id="aOptE">' + animeOptList(ANIME_EXPR, AOPT.e) + '</select></label>'
    + '<label>' + tt("构图") + '<select id="aOptC">' + animeOptList(ANIME_COMPO, AOPT.c) + '</select></label>'
    + '<label>' + tt("背景") + '<select id="aOptB">' + animeOptList(ANIME_BG, AOPT.b) + '</select></label>'
    + '</div>'
    + '<div class="gen-row"><label class="ac-wide">' + tt("体型（选填）") + '<input type="text" id="aOptBody" value="' + esc(AOPT.body) + '" placeholder="slim, medium breasts"></label></div>'
    + '<div class="gen-row"><label class="ac-wide">' + tt("追加标签") + '<input type="text" id="aOptExtra" value="' + esc(AOPT.extra) + '" placeholder="looking at viewer, sitting"></label></div>'
    + "</div>"
    + '<div class="rail-card"><div class="rail-t">' + tt("设定标签（Danbooru）") + '</div><div class="ac-tags">' + esc(acomboTags()) + "</div></div>"
    + '<div class="rail-card"><div class="gen-h"><b>' + tt("直接出图") + '</b></div>'
    + '<div class="gen-sec"><div class="gen-sec-t">' + tt("选模型") + '</div>'
    + '<div class="modelcards" id="aModelCards">' + aCards + "</div>"
    + '<select id="aGenModel" class="gen-hidden">' + modelOpts + '<option value="__custom__"' + (curModel === "__custom__" ? " selected" : "") + ">" + tt("其他模型（填代码）…") + "</option></select>"
    + '<input id="aGenModelCustom" type="text" placeholder="Model code, e.g. banana-2" value="' + esc(p0.modelCustom || "") + '" style="display:' + (curModel === "__custom__" ? "" : "none") + ';min-width:200px;margin-top:8px"></div>'
    + '<div class="gen-sec gen-sec-flex">'
    + '<div class="gen-subsec"><div class="gen-sec-t">' + tt("画面比例") + '</div><div class="ratiochips" id="aRatioChips">' + ratioChipsA + '</div><select id="aGenRatio" class="gen-hidden">' + ratioOptsA + "</select></div>"
    + '<div class="gen-subsec"><div class="gen-sec-t">' + tt("出图档位") + '</div><div class="tiers" id="aTiers">' + tiersA + '</div><select id="aGenSize" class="gen-hidden">' + tierOptsA + "</select></div>"
    + "</div></div>"
    + '<input type="file" id="acOwnFile" accept="image/*" hidden>'
    + '<div class="gen-actions"><div class="gen-row"><button class="gen-go" id="aGenGo">' + tt("生成成品图") + '</button><a id="aGenOrigBtn" class="gen-orig" href="#" target="_blank" rel="noopener" download hidden>' + tt("打开 / 下载原图") + '</a><span id="aGenStatus" class="gen-status">' + tt("用「接口配置」里的同一把密钥出图，费用同站内规则。") + '</span></div></div></div>'
    + "</div>";
}
function bindAcombo() {
  bindGenModes();
  document.querySelectorAll("[data-acgo]").forEach(function (el) {
    el.addEventListener("click", function (e) {
      if (e.target.closest("[data-acx]")) return;
      PICK_RETURN = true;
      if (el.dataset.acgo === "ahair" && el.dataset.accat !== undefined) S.ahair.cat = +el.dataset.accat;
      switchLib(el.dataset.acgo);
    });
  });
  document.querySelectorAll("[data-acx]").forEach(function (b) {
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      ACOMBO[b.dataset.acx] = null; if (ANIME_OWN[b.dataset.acx] !== undefined) ANIME_OWN[b.dataset.acx] = null;
      if (b.dataset.acx === "outfit") ACOMBO.outfitLib = "aoutfit";
      $("#grid").innerHTML = acomboHTML(); bindAcombo();
    });
  });
  document.querySelectorAll("[data-acline]").forEach(function (b) {
    b.onclick = function () { ACOMBO.poseLine = b.dataset.acline === "1"; $("#grid").innerHTML = acomboHTML(); bindAcombo(); };
  });
  var clr = $("#acClear");
  if (clr) clr.onclick = function () {
    ACOMBO = { hair: null, color: null, eye: null, acc: null, bangs: null, outfit: null, pose: null, poseLine: ACOMBO.poseLine };
    ANIME_OWN = { hair: null, outfit: null, pose: null };
    $("#grid").innerHTML = acomboHTML(); bindAcombo();
  };
  [["#aOptS", "s"], ["#aOptE", "e"], ["#aOptC", "c"], ["#aOptB", "b"]].forEach(function (pair) {
    var el = $(pair[0]);
    if (el) el.onchange = function () { AOPT[pair[1]] = +el.value; saveAnimeOpts(); refreshAnimeTags(); };
  });
  var aob2 = $("#aOptBody");
  if (aob2) aob2.oninput = function () { AOPT.body = aob2.value; saveAnimeOpts(); refreshAnimeTags(); };
  var aoe2 = $("#aOptExtra");
  if (aoe2) aoe2.oninput = function () { AOPT.extra = aoe2.value; saveAnimeOpts(); refreshAnimeTags(); };
  var gm = $("#aGenModel");
  if (gm) gm.onchange = function () {
    var p = loadGenPrefs(); p.model = gm.value;
    var gmc = $("#aGenModelCustom");
    if (gmc) { gmc.style.display = gm.value === "__custom__" ? "" : "none"; if (gm.value === "__custom__") gmc.focus(); }
    try { localStorage.setItem("lk_gen_prefs", JSON.stringify(p)); } catch (e) { }
  };
  var gmc2 = $("#aGenModelCustom");
  if (gmc2) gmc2.oninput = function () {
    var p = loadGenPrefs(); p.modelCustom = gmc2.value.trim();
    try { localStorage.setItem("lk_gen_prefs", JSON.stringify(p)); } catch (e) { }
  };
  document.querySelectorAll("[data-amcard]").forEach(function (b) {
    b.onclick = function () {
      var gm2 = $("#aGenModel");
      if (gm2) { gm2.value = b.dataset.amcard; if (gm2.onchange) gm2.onchange(); }
      document.querySelectorAll("[data-amcard]").forEach(function (x) { x.classList.toggle("on", x === b); });
    };
  });
  document.querySelectorAll("[data-aratio]").forEach(function (b) {
    b.onclick = function () { var sel = $("#aGenRatio"); if (sel) sel.value = b.dataset.aratio; document.querySelectorAll("[data-aratio]").forEach(function (x) { x.classList.toggle("on", x === b); }); };
  });
  document.querySelectorAll("[data-atier]").forEach(function (b) {
    b.onclick = function () { var sel = $("#aGenSize"); if (sel) sel.value = b.dataset.atier; document.querySelectorAll("[data-atier]").forEach(function (x) { x.classList.toggle("on", x === b); }); };
  });
  document.querySelectorAll("[data-acup]").forEach(function (b) {
    b.addEventListener("click", function (e) { e.stopPropagation(); ANIME_UP_FOR = b.dataset.acup; var f = $("#acOwnFile"); if (f) f.click(); });
  });
  var acf = $("#acOwnFile");
  if (acf) acf.onchange = function () {
    var f = acf.files && acf.files[0];
    if (!f || !ANIME_UP_FOR) return;
    var slot = ANIME_UP_FOR;
    var rd = new FileReader();
    rd.onload = function () { ANIME_OWN[slot] = rd.result; $("#grid").innerHTML = acomboHTML(); bindAcombo(); toast("已换上自定义图，生成时用这张"); };
    rd.readAsDataURL(f);
  };
  var go = $("#aGenGo");
  if (go) go.onclick = function () { runAnimeGeneration(); };
}
var ANIME_BUSY = false;
function runAnimeGeneration() {
  if (GEN.busy || ANIME_BUSY) return;
  var st = $("#aGenStatus");
  function say(msg, err) { if (st) { st.textContent = msg; st.style.color = err ? "#c22" : ""; } }
  var refs = animeRefList();
  if (!refs.length) { say(LANG === "en" ? "Pick at least one part with an image (hairstyle / outfit / pose) first." : "先选至少一个有图的零件（发型 / 服装 / 姿势）再生成。", true); return; }
  var mode = apiMode();
  var cfg = mode === "custom" ? getCustomApi() : null;
  var sk = "";
  if (mode === "ailing") {
    sk = getSK();
    if (!sk) { say(LANG === "en" ? "No key yet: paste your Ailing sk in API Settings (top bar) and verify it first." : "还没填密钥：先到左侧「接口配置」页粘贴你的爱灵 sk，验证通过后再生成。", true); return; }
  } else if (!cfg.key) { say(LANG === "en" ? "The custom API has no key yet: open API Settings, switch to Custom, fill it in and save." : "自定义接口还没填 Key：先到「接口配置」页切到「自定义」填好并保存。", true); return; }
  var model = $("#aGenModel").value, ratio = $("#aGenRatio").value, size = $("#aGenSize").value;
  if (model === "__custom__") {
    var mcode = (($("#aGenModelCustom") || {}).value || "").trim();
    if (!mcode) { say(LANG === "en" ? "Enter the model code first (the box under the Other model card)." : "先填模型代码（「其他模型」卡片下面那个框）。", true); return; }
    model = mcode;
  }
  var go = $("#aGenGo");
  ANIME_BUSY = true; GEN.busy = true;
  if (go) { go.disabled = true; go.textContent = tt("生成中…"); }
  var t0 = Date.now();
  var timer = setInterval(function () { if (ANIME_BUSY) say(LANG === "en" ? "Generating… " + Math.floor((Date.now() - t0) / 1000) + "s elapsed (usually 10–60s). Please do not click again." : "生成中… 已等待 " + Math.floor((Date.now() - t0) / 1000) + " 秒（一般 10~60 秒）。请勿重复点击。"); }, 1000);
  function done() { ANIME_BUSY = false; GEN.busy = false; clearInterval(timer); if (go) { go.disabled = false; go.textContent = tt("生成成品图"); } }
  say(LANG === "en" ? "Fetching the original references…" : "正在取参考原图…");
  Promise.all(refs.map(function (r) { return r.own ? Promise.resolve(r.own) : fetchAsDataURL(r.url, r.fb); })).then(function (imgs) {
    if (mode === "custom") return customGenerate(imgs, buildAnimePrompt(refs, false), ratio, size);
    say("原图已取到，正在提交生成任务…");
    var attempts = [{ m: model, min: false, why: "" }];
    attempts.push({ m: model, min: true, why: LANG === "en" ? "simplified prompt" : "精简说明" });
    if (ALT_MODEL[model]) attempts.push({ m: ALT_MODEL[model], min: true, why: LANG === "en" ? "switch to " + ALT_MODEL[model] + " + simplified prompt" : "换 " + ALT_MODEL[model] + "＋精简说明" });
    function tryAttempt(i) {
      var at = attempts[i];
      var payload = { model: at.m, prompt: buildAnimePrompt(refs, at.min), params: genParams(at.m, ratio, size) };
      payload.params.images = imgs;
      return lkSubmitAndPoll(getApiBase(), sk, payload, t0).catch(function (err) {
        if (isModerationError(err && err.message) && i + 1 < attempts.length) {
          say("被安全审核拦下了（这类拦截平台会退款），自动重试中：" + attempts[i + 1].why + "…");
          return tryAttempt(i + 1);
        }
        throw err;
      });
    }
    return tryAttempt(0);
  }).then(function (src) {
    var label = refs.map(function (r) { return ANIME_SLOT_NAMES[r.kind] + " " + r.it.zh[0]; }).join(" / ");
    var box = $("#aGenResult");
    if (box) {
      box.innerHTML = '<div class="gen-res-t">✅ 成品（' + esc(label) + " · " + esc(model) + '）</div>'
        + '<img src="' + src + '" alt="生成成品图">';
      addVideoEntry(box, src);
      var aob = $("#aGenOrigBtn");
      if (aob) { aob.setAttribute("href", src); aob.hidden = false; }
      box.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    pushAnimeHistory(src, label + " · " + model);
    say("生成完成 ✓ 用时 " + Math.floor((Date.now() - t0) / 1000) + " 秒。");
    done();
  }).catch(function (err) {
    say("出错：" + friendlyGenError(err.message) + "（若任务可能已在服务端创建，重试前先到对应平台确认，避免重复扣费）", true);
    done();
  });
}

function costumeLib() { if (S.lib === "moutfit" || S.lib === "costume") return S.lib; return curLib === "moutfit" ? "moutfit" : "costume"; }
function costumeMatch(it) {
  var cl = costumeLib();
  if (isDeleted(cl, it)) return false;
  if (extHidden(cl, it)) return false;
  if (S[cl].cat >= 0 && it.c !== S[cl].cat) return false;
  if (S.q) {
    var q = S.q.toLowerCase();
    var hay = (it.id + " " + data(cl).cats[it.c].name + " " + it.kw.join(" ") + " " + it.zh.join(" ")).toLowerCase();
    if (hay.indexOf(q) < 0) return false;
  }
  return true;
}

/* ---------- 工具栏 ---------- */
function tabsHTML(items, active, attr) {
  return items.map(function (x, i) {
    return '<button class="tab' + (i === active ? " on" : "") + '" data-' + attr + '="' + i + '">' + esc(x.label) + "<b>" + x.n + "</b>" + (x.suffix ? "<i>" + x.suffix + "</i>" : "") + "</button>";
  }).join("");
}

function toolbarFace() {
  var d = data("face");
  var midx = maleSecIdx(), maleMode = S.lib === "male";
  if (!maleMode && S.face.sec === midx) S.face.sec = -1;
  var zItems = d.items.filter(function (it) { return maleMode ? isMaleFace(it) : !isMaleFace(it); });
  var all = '<button class="tab' + (S.face.sec < 0 || maleMode ? " on" : "") + '" data-sec="-1">' + tt("全部") + '<b>' + zItems.length + '</b></button>';
  d.sections.forEach(function (s, i) {
    if (maleMode ? i !== midx : i === midx) return;
    all += '<button class="tab' + (S.face.sec === i ? " on" : "") + '" data-sec="' + i + '">' + esc(tt(s.name)) + "<b>" + s.n + "</b></button>";
  });
  var counts = [0, 0, 0, 0];
  zItems.forEach(function (it) { if ((maleMode || S.face.sec < 0 || it.s === S.face.sec) && it.h >= 0) counts[it.h]++; });
  var hair = '<button data-hair="-1"' + (S.face.hair < 0 ? ' class="on"' : "") + ">" + tt("全部发长") + "</button>";
  d.hairs.forEach(function (h, i) {
    hair += '<button data-hair="' + i + '"' + (S.face.hair === i ? ' class="on"' : "") + ">" + esc(tt(h.name)) + " " + counts[i] + "</button>";
  });
  $("#toolbar").innerHTML = '<div class="tabs">' + all + "</div>"
    + '<div class="row"><input id="q" type="search" aria-label="' + tt("搜索") + '" placeholder="' + tt("搜索：编号 / 造型（蝴蝶剪、狼尾、空气刘海）") + '" autocomplete="off">'
    + '<div class="seg" id="hairseg">' + hair + '</div><button class="rndbtn" id="rnd2">' + tt("随机一张") + '</button><button class="rndbtn" id="hotOnly">' + tt("热门精选") + '</button><span id="count"></span></div>';
  $("#toolbar").querySelectorAll("[data-sec]").forEach(function (b) {
    b.onclick = function () { S.face.sec = +b.dataset.sec; S.q = ""; trackEvent("filter", { lib: "face", type: "section", value: b.dataset.sec }); render(); };
  });
  var hb = $("#hotOnly");
  if (hb) { hb.classList.toggle("on", !!S.face.hotOnly); hb.onclick = function () { S.face.hotOnly = !S.face.hotOnly; trackEvent("filter", { lib: "face", type: "hot", value: S.face.hotOnly ? "1" : "0" }); render(); }; }
  $("#toolbar").querySelectorAll("[data-hair]").forEach(function (b) {
    b.onclick = function () { S.face.hair = +b.dataset.hair; trackEvent("filter", { lib: "face", type: "hair", value: b.dataset.hair }); render(); };
  });
  $("#q").value = S.q;
  $("#q").oninput = function (e) { S.q = e.target.value.trim(); render(true); trackSearch(); };
}

function toolbarPose() {
  var pl = poseLib(), PS = S[pl];
  var d = data(pl);
  var all = '<button class="tab' + (PS.series < 0 ? " on" : "") + '" data-series="-1">' + tt("全部") + '<b>' + libVisibleCount(pl) + '</b><i>' + tt("个姿势") + '</i></button>';
  poseSeriesOrder().forEach(function (i) { var s = d.series[i];
    var sn = s.n, simg = s.img;
    if (!EXT_SHOW) {
      var ps = d.poses.filter(function (p) { return p.s === i && !extIs(pl, p); });
      sn = ps.length;
      simg = ps.reduce(function (a, p) { return a + Object.keys(p.ang || {}).length; }, 0);
    }
    all += '<button class="tab' + (PS.series === i ? " on" : "") + '" data-series="' + i + '">' + esc(catEN(s.name)) + "<b>" + sn + "</b><i>" + tt("个 / ") + simg + tt(" 张") + "</i></button>";
  });
  if (!EXT_SHOW && PS.cat && EXT_POSE_CATS[PS.cat]) PS.cat = "";
  var cats = [];
  d.poses.forEach(function (p) { if ((PS.series < 0 || p.s === PS.series) && cats.indexOf(p.cat) < 0 && (EXT_SHOW || !EXT_POSE_CATS[p.cat])) cats.push(p.cat); });
  var sel = '<select id="cat"><option value="">' + tt("全部分类") + '</option>' + cats.map(function (c) {
    return '<option value="' + esc(c) + '"' + (PS.cat === c ? " selected" : "") + ">" + esc(catEN(c)) + "</option>";
  }).join("") + "</select>";
  var angs = ["", "正面", "俯视", "仰视", "侧面", "斜45°"];
  var angHTML = angs.map(function (a) {
    return '<button data-ang="' + a + '"' + (PS.ang === a ? ' class="on"' : "") + ">" + (a ? catEN(a) : catEN("全机位")) + "</button>";
  }).join("");
  $("#toolbar").innerHTML = '<div class="tabs">' + all + "</div>"
    + '<div class="row"><input id="q" type="search" aria-label="' + tt("搜索") + '" placeholder="' + tt("搜索：中文名 / 日文名 / 编号（如 比心、P023、站立）") + '" autocomplete="off">'
    + sel + '<div class="seg" id="angseg">' + angHTML + "</div>"
    + '<div class="seg" id="viewseg"><button data-view="pose"' + (PS.view === "pose" ? ' class="on"' : '') + '>' + tt('按姿势') + '</button><button data-view="one"' + (PS.view === "one" ? ' class="on"' : '') + '>' + tt('按单张') + '</button></div>' 
    + '<button class="rndbtn" id="rnd2">' + tt("随机一张") + '</button><span id="count"></span></div>';
  bindAdultToggle();
  $("#toolbar").querySelectorAll("[data-series]").forEach(function (b) {
    b.onclick = function () { PS.series = +b.dataset.series; PS.cat = ""; trackEvent("filter", { lib: pl, type: "series", value: b.dataset.series }); render(); };
  });
  $("#toolbar").querySelectorAll("[data-ang]").forEach(function (b) {
    b.onclick = function () { PS.ang = b.dataset.ang; trackEvent("filter", { lib: pl, type: "angle", value: b.dataset.ang || "all" }); render(); };
  });
  $("#toolbar").querySelectorAll("[data-view]").forEach(function (b) {
    b.onclick = function () { PS.view = b.dataset.view; trackEvent("filter", { lib: pl, type: "view", value: b.dataset.view }); render(); };
  });
  $("#cat").onchange = function (e) { PS.cat = e.target.value; trackEvent("filter", { lib: pl, type: "cat", value: e.target.value || "all" }); render(); };
  $("#q").value = S.q;
  $("#q").oninput = function (e) { S.q = e.target.value.trim(); render(true); trackSearch(); };
}

function toolbarCostume() {
  var cl = costumeLib(), CS = S[cl], extc = cl === "costume" ? EXT_CATS.costume : {};
  var d = data(cl);
  var all = '<button class="tab' + (CS.cat < 0 ? " on" : "") + '" data-cat="-1">' + tt("全部") + '<b>' + libVisibleCount(cl) + "</b></button>";
  if (!EXT_SHOW && CS.cat >= 0 && extc[d.cats[CS.cat].name]) CS.cat = -1;
  d.cats.forEach(function (c, i) {
    if (!EXT_SHOW && extc[c.name]) return;
    all += '<button class="tab' + (CS.cat === i ? " on" : "") + '" data-cat="' + i + '">' + esc(catEN(c.name)) + (c.name === "内衣" ? '<em class="adult-tab">18+</em>' : "") + "<b>" + c.n + "</b></button>";
  });
  $("#toolbar").innerHTML = '<div class="tabs">' + all + "</div>"
    + '<div class="row"><input id="q" type="search" aria-label="' + tt("搜索") + '" placeholder="' + (cl === "moutfit" ? tt("搜索：编号 / 中文（西装、卫衣）/ 英文（suit、hoodie）") : tt("搜索：编号 / 中文（牛仔、蕾丝）/ 英文（denim、lace）")) + '" autocomplete="off"><button class="rndbtn" id="rnd2">' + tt("随机一张") + '</button><span id="count"></span></div>';
  bindAdultToggle();
  $("#toolbar").querySelectorAll("[data-cat]").forEach(function (b) {
    b.onclick = function () { CS.cat = +b.dataset.cat; trackEvent("filter", { lib: cl, type: "cat", value: b.dataset.cat }); render(); };
  });
  $("#q").value = S.q;
  $("#q").oninput = function (e) { S.q = e.target.value.trim(); render(true); trackSearch(); };
}

/* ---------- 渲染 ---------- */
/* 素材网格分批渲染：首批 120 张，点「显示更多」续批，避免千级 DOM 卡顿 */
var GRID_LIMIT = 120, GRID_TOTAL = 0;
function gridPage(list) { GRID_TOTAL = list.length; return list.slice(0, GRID_LIMIT); }
function renderMoreBar() {
  var g = $("#grid"); if (!g) return;
  var old = g.querySelector(".morebar"); if (old) old.remove();
  if (GRID_TOTAL > GRID_LIMIT) {
    var d = document.createElement("div");
    d.className = "morebar";
    d.innerHTML = '<button type="button">' + tt("显示更多") + "（" + (GRID_TOTAL - GRID_LIMIT) + "）</button>";
    g.appendChild(d);
    d.querySelector("button").onclick = function () { GRID_LIMIT += 240; render(); };
  }
}

var PART_LIBS = { face: { f: "face", m: "male" }, hair: { f: "hair", m: "mhair" }, pose: { f: "pose", m: "mpose" }, costume: { f: "costume", m: "moutfit" } };
var LIB_PART = { face: "face", male: "face", hair: "hair", mhair: "hair", pose: "pose", mpose: "pose", costume: "costume", moutfit: "costume" };
var KP_GENDER = "f";
try { if (localStorage.getItem("lk_gender") === "m") KP_GENDER = "m"; } catch (e) { }
function injectGenderSeg() {
  var part = LIB_PART[S.lib], tb = $("#toolbar");
  if (!part || !tb) return;
  var g = PART_LIBS[part].m === S.lib ? "m" : "f";
  var div = document.createElement("div");
  div.className = "gseg-row";
  div.innerHTML = '<div class="gseg" role="group"><button type="button" data-gseg="f"' + (g === "f" ? ' class="on"' : "") + ">" + tt("女生") + '</button><button type="button" data-gseg="m"' + (g === "m" ? ' class="on"' : "") + ">" + tt("男生") + "</button></div>";
  tb.insertBefore(div, tb.firstChild);
  div.querySelectorAll("[data-gseg]").forEach(function (b) {
    b.onclick = function () {
      if (b.dataset.gseg === g) return;
      KP_GENDER = b.dataset.gseg;
      try { localStorage.setItem("lk_gender", KP_GENDER); } catch (e) { }
      switchLib(PART_LIBS[part][KP_GENDER]);
    };
  });
}
function render(gridOnly) {
  if (!cache[S.lib]) return;
  if (!gridOnly) {
    if (S.lib === "face" || S.lib === "male") toolbarFace();
    else if (S.lib === "pose" || S.lib === "mpose") toolbarPose();
    else if (S.lib === "hair" || S.lib === "mhair") toolbarHair();
    else if (isAnimeLib(S.lib)) toolbarAnime(S.lib);
    else toolbarCostume();
    injectGenderSeg();
  }
  if (S.lib === "face" || S.lib === "male") renderFace();
  else if (S.lib === "pose" || S.lib === "mpose") renderPose();
  else if (S.lib === "hair" || S.lib === "mhair") renderHair();
  else if (isAnimeLib(S.lib)) renderAnime(S.lib);
  else renderCostume();
  renderMoreBar();
}

function renderFace() {
  var d = data("face");
  var list = ownFirst(d.items.filter(faceMatch), function (x) { return x.src === "own"; });
  $("#grid").className = "grid face";
  $("#grid").innerHTML = gridPage(list).map(faceCard).join("");
  $("#count").textContent = LANG === "en" ? list.length + " results" : "符合条件：" + list.length + " 张";
  $("#grid").querySelectorAll(".card").forEach(function (c) { c.onclick = function () { openFace(c.dataset.id); }; });
}

function renderPose() {
  var pl = poseLib(), PS = S[pl];
  var d = data(pl);
  var list = adultLast(pl, ownFirst(d.poses.filter(poseMatch), function (p) { return p.src === "doll"; }));
  var html = "", shown = 0;
  if (PS.view === "one") {
    var angs = PS.ang ? [PS.ang] : ["正面", "俯视", "仰视", "侧面", "斜45°"];
    gridPage(list).forEach(function (p) {
      angs.forEach(function (a) { if (p.ang[a]) { html += poseCardOne(p, a); shown++; } });
    });
  } else {
    html = gridPage(list).map(poseCard).join("");
    shown = list.length;
  }
  $("#grid").className = "grid pose";
  $("#grid").innerHTML = html;
  $("#count").textContent = LANG === "en" ? shown + " results" : "符合条件：" + shown + (PS.view === "one" ? " 张" : " 个姿势");
  $("#grid").querySelectorAll(".card").forEach(function (c) {
    var ph = c.querySelector(".ph");
    var key = c.dataset.k || c.dataset.key;
    var pobj = data(pl).poses.filter(function (x) { return x.key === key; })[0];
    ph.onclick = function () {
      if (pobj && adultHidden(pl, pobj)) { ADULT_REVEALED[adultKey(pl, pobj)] = true; renderPose(); return; }
      openPose(key, ph.dataset.a || PS.ang || "正面");
    };
    c.querySelectorAll(".strip button").forEach(function (b) {
      b.onclick = function (e) {
        e.stopPropagation();
        if (pobj && adultHidden(pl, pobj)) { ADULT_REVEALED[adultKey(pl, pobj)] = true; renderPose(); return; }
        openPose(b.dataset.k, b.dataset.a);
      };
    });
  });
  renderMoreBar();
}

function poseCardOne(p, a) {
  var pl = poseLib();
  return '<article class="card" data-key="' + esc(p.key) + '">'
    + '<div class="ph r34' + adultPhClass(pl, p) + '" data-a="' + esc(a) + '"><img loading="lazy" decoding="async" src="' + thumb(pl, p.ang[a]) + '" alt="' + esc(p.zh) + '"><div class="badge">' + p.id + " · " + esc(a) + "</div>" + (adultIs(pl, p) ? ADULT_BADGE : "") + adultVeil(pl, p) + "</div>"
    + '<div class="meta"><h3>' + esc(LANG === "en" ? catEN(p.cat) + " · " + p.id + " · " + catEN(a) : p.zh) + '</h3>' + (LANG === "en" ? "" : '<p class="ja">' + esc(p.ja) + "</p>")
    + '<div class="tags"><span class="tag">' + esc(catEN(data(pl).series[p.s].name)) + '</span><span class="tag">' + esc(catEN(p.cat)) + "</span></div></div>" + adminBar(pl, p) + "</article>";
}

function renderCostume() {
  var cl = costumeLib();
  var d = data(cl);
  var list = adultLast(cl, ownFirst(d.items.filter(costumeMatch), function (x) { return x.src === "own"; }));
  $("#grid").className = "grid";
  $("#grid").innerHTML = gridPage(list).map(costumeCard).join("");
  $("#count").textContent = LANG === "en" ? list.length + " results" : "符合条件：" + list.length + " 套";
  $("#grid").querySelectorAll(".card").forEach(function (c) {
    c.onclick = function () {
      var it = d.items.filter(function (x) { return x.id === c.dataset.id; })[0];
      if (it && adultHidden(cl, it)) { ADULT_REVEALED[adultKey(cl, it)] = true; renderCostume(); return; }
      openCostume(c.dataset.id);
    };
  });
}

/* ---------- 弹窗 ---------- */
function resolveOriginal(lib, base, name) {
  if (lib === "face" && cur && cur.src === "own") {
    var furl2 = "face-img/" + base + ".webp" + ((base === "um52" || base === "um64") ? "?v=2" : "");
    localOk = true;
    setDownload(furl2, name.replace(/\.png$/, ".webp"));
    var fim = $("#mimg");
    fim.onerror = function () { fim.onerror = null; fim.src = thumb(lib, base); };
    fim.onload = function () { var el = $("#mdim"); if (el) el.textContent = fim.naturalWidth + "×" + fim.naturalHeight; };
    fim.src = furl2;
    return;
  }
  if (lib === "moutfit" && cur && cur.src === "own") {
    var murl = "moutfit-img/" + base + ".webp?v=6";
    localOk = true;
    setDownload(murl, name.replace(/\.png$/, ".webp"));
    var mim = $("#mimg");
    mim.onerror = function () { mim.onerror = null; mim.src = thumb(lib, base); };
    mim.onload = function () { var el = $("#mdim"); if (el) el.textContent = mim.naturalWidth + "×" + mim.naturalHeight; };
    mim.src = murl;
    return;
  }
  if (lib === "costume" && cur && cur.src === "own") {
    var ourl = "own-img/" + base + ".webp";
    localOk = true;
    setDownload(ourl, name.replace(/\.png$/, ".webp"));
    var oim = $("#mimg");
    oim.onerror = function () { oim.onerror = null; oim.src = thumb(lib, base); };
    oim.onload = function () { var el = $("#mdim"); if (el) el.textContent = oim.naturalWidth + "×" + oim.naturalHeight; };
    oim.src = ourl;
    return;
  }
  if (lib === "hair") {
    var hurl = "hair-img/" + base + ".webp";
    localOk = true;
    setDownload(hurl, name.replace(/\.png$/, ".webp"));
    var him = $("#mimg");
    him.onerror = function () { him.onerror = null; him.src = thumb(lib, base); };
    him.onload = function () { var el = $("#mdim"); if (el) el.textContent = him.naturalWidth + "×" + him.naturalHeight; };
    him.src = hurl;
    return;
  }
  if (lib === "mpose" && cur && cur.src === "own") {
    var purl = "mpose-img/" + base + ".webp?v=4";
    localOk = true;
    setDownload(purl, name.replace(/\.png$/, ".webp"));
    var pim = $("#mimg");
    pim.onerror = function () { pim.onerror = null; pim.src = thumb(lib, base); };
    pim.onload = function () { var el = $("#mdim"); if (el) el.textContent = pim.naturalWidth + "×" + pim.naturalHeight; };
    pim.src = purl;
    return;
  }
  if (lib === "pose" && cur && (cur.src === "shisei" || cur.src === "doll")) {
    var surl = (cur.src === "doll" ? "doll-img/" : "shisei-img/") + base + ".webp";
    localOk = true;
    setDownload(surl, name.replace(/\.png$/, ".webp"));
    var sim = $("#mimg");
    sim.onerror = function () { sim.onerror = null; sim.src = thumb(lib, base); };
    sim.onload = function () { var el = $("#mdim"); if (el) el.textContent = sim.naturalWidth + "×" + sim.naturalHeight; };
    sim.src = surl;
    return;
  }
  var local = LOCAL[lib] ? origUrl(lib, base) : "";
  var remote = LIB[lib].remote(base);
  localOk = !!local;
  setDownload(local || remote, name);
  var im = $("#mimg");
  im.onerror = function () {
    if (local && im.getAttribute("src") === local) {
      localOk = false;
      setDownload(remote, name);
      im.onerror = function () { im.onerror = null; im.src = thumb(lib, base); };
      im.src = remote;
    } else { im.onerror = null; im.src = thumb(lib, base); }
  };
  im.onload = function () {
    var el = $("#mdim");
    if (el) el.textContent = im.naturalWidth + "×" + im.naturalHeight;
  };
  im.src = local || remote;
}

function syncHash() {
  if (!cur) return;
  var h = "#" + curLib + "-" + ((curLib === "pose" || curLib === "mpose") ? cur.s + "-" + cur.id + "-" + encodeURIComponent(curAngle || "正面") : cur.id);
  try { history.replaceState(null, "", h); } catch (e) { }
}
function toast(msg) { msg = tt(msg);
  var t = $("#toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite"); document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add("on");
  clearTimeout(t._h);
  t._h = setTimeout(function () { t.classList.remove("on"); }, 2200);
}
function toastAction(msg, btnText, fn) {
  var t = $("#toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite"); document.body.appendChild(t); }
  t.innerHTML = esc(tt(msg)) + '<button type="button" class="toast-btn">' + esc(tt(btnText)) + "</button>";
  t.classList.add("on");
  t.querySelector(".toast-btn").onclick = function () { fn(); t.classList.remove("on"); };
  clearTimeout(t._h);
  t._h = setTimeout(function () { t.classList.remove("on"); }, 6000);
}
function comboSnapshot() {
  return { face: COMBO.face, hair: COMBO.hair, hairLib: COMBO.hairLib, costume: COMBO.costume, costumeLib: COMBO.costumeLib, pose: COMBO.pose, poseLib: COMBO.poseLib, angle: COMBO_ANGLE, ownFace: GEN.ownFace, ownCostume: GEN.ownCostume, ownCostumeSplit: GEN.ownCostumeSplit, ownCostumeTop: GEN.ownCostumeTop, ownCostumeBottom: GEN.ownCostumeBottom, ownCostumeShoes: GEN.ownCostumeShoes, ownHair: GEN.ownHair, ownPose: GEN.ownPose };
}
function comboRestore(sv) {
  COMBO.face = sv.face; COMBO.hair = sv.hair; COMBO.hairLib = sv.hairLib; COMBO.costume = sv.costume; COMBO.costumeLib = sv.costumeLib; COMBO.pose = sv.pose; COMBO.poseLib = sv.poseLib; COMBO_ANGLE = sv.angle; GEN.ownFace = sv.ownFace; GEN.ownCostume = sv.ownCostume; GEN.ownCostumeSplit = !!sv.ownCostumeSplit; GEN.ownCostumeTop = sv.ownCostumeTop || null; GEN.ownCostumeBottom = sv.ownCostumeBottom || null; GEN.ownCostumeShoes = sv.ownCostumeShoes || null; GEN.ownHair = sv.ownHair || null; GEN.ownPose = sv.ownPose || null;
  renderCombo();
  renderTray();
}

function quickAdd(lib, ident) {
  var _it = findItem(lib, ident);
  if (!_it || isDeleted(lib, _it)) return;
  if (lib === "face") {
    var f = data("face").items.filter(function (x) { return x.id === ident; })[0];
    if (!f) return;
    COMBO.face = f; GEN.ownFace = null; GEN.ownFaceName = "";
    toast("已加入组合：脸 " + ident + "（去「一键生图」生成）");
  } else if (lib === "hair" || lib === "mhair") {
    var hh = data(lib).items.filter(function (x) { return x.id === ident; })[0];
    if (!hh) return;
    COMBO.hair = hh; COMBO.hairLib = lib; GEN.ownHair = null; GEN.ownHairName = "";
    toast("已加入组合：发型 " + ident + "（去「一键生图」生成）");
  } else if (lib === "costume" || lib === "moutfit") {
    var c = data(lib).items.filter(function (x) { return x.id === ident; })[0];
    if (!c) return;
    COMBO.costume = c; COMBO.costumeLib = lib; GEN.ownCostume = null; GEN.ownCostumeName = ""; GEN.ownCostumeSplit = false; GEN.ownCostumeTop = null; GEN.ownCostumeBottom = null; GEN.ownCostumeShoes = null;
    toast("已加入组合：服装 " + ident + "（去「一键生图」生成）");
  } else if (isAnimeLib(lib)) {
    var ai = data(lib).items.filter(function (x) { return x.id === ident; })[0];
    if (!ai) return;
    var aslot = animeSlotOf(lib, ai);
    ACOMBO[aslot] = ai; if (ANIME_OWN[aslot] !== undefined) ANIME_OWN[aslot] = null;
    if (aslot === "outfit") ACOMBO.outfitLib = lib;
    toast("已加入二次元组装：" + ANIME_SLOT_NAMES[aslot] + " " + ai.zh[0] + "（去「二次元组装」出图）");
  } else {
    var pp = data(lib === "mpose" ? "mpose" : "pose").poses.filter(function (x) { return x.key === ident; })[0];
    if (!pp) return;
    COMBO.pose = pp; COMBO.poseLib = lib === "mpose" ? "mpose" : "pose"; GEN.ownPose = null; GEN.ownPoseName = "";
    toast("已加入组合：姿势 " + pp.zh);
  }
  var nb = document.querySelector('[data-lib="gen"]');
  if (nb) { nb.classList.add("pulse"); setTimeout(function () { nb.classList.remove("pulse"); }, 1000); }
  if (PICK_RETURN) { PICK_RETURN = false; enterApp(isAnimeLib(lib) ? "acombo" : "combo"); }
  renderTray();
}

/* 常驻组合托盘：选材页底部常显已选四槽，解决「选了什么看不见」 */
function navSync() {
  var nav = document.querySelector(".side .nav");
  var on = document.querySelector(".side .nav button.on");
  if (nav && on && nav.scrollWidth > nav.clientWidth) { try { on.scrollIntoView({ block: "nearest", inline: "center" }); } catch (e) { } }
}
var TRAY_LIBS = { face: 1, hair: 1, costume: 1, pose: 1, male: 1, mhair: 1, moutfit: 1, mpose: 1 };
function renderTray() {
  var tray = $("#comboTray");
  if (!tray) return;
  if (!TRAY_LIBS[S.lib]) { tray.hidden = true; document.body.classList.remove("tray-on"); return; }
  var f = COMBO.face, h = COMBO.hair, c = COMBO.costume, pz = COMBO.pose;
  var pBase = null;
  if (pz) { pBase = pz.ang[COMBO_ANGLE] || pz.ang[Object.keys(pz.ang)[0]]; }
  var male = !!(f && /^um\d+$/.test(f.id));
  function cell(filled, img, label, goLib) {
    return '<button type="button" class="tray-cell' + (filled ? " on" : "") + '" data-tray-go="' + goLib + '">'
      + (filled ? '<img src="' + img + '" alt="">' : '<span class="tray-ph">＋</span>')
      + '<span class="tray-lb">' + label + "</span></button>";
  }
  var n = (f ? 1 : 0) + (c ? 1 : 0) + (pz ? 1 : 0);
  tray.innerHTML = '<div class="tray-slots">'
    + cell(!!f || !!GEN.ownFace, GEN.ownFace || (f ? thumb("face", f.id) : ""), tt("脸"), male ? "male" : "face")
    + cell(!!h, h ? thumb(COMBO.hairLib || "hair", h.id) : "", tt("发型"), h ? (COMBO.hairLib || "hair") : (male ? "mhair" : "hair"))
    + cell(!!c || ownCostumeActive(), costumeThumb() || (c ? thumb(COMBO.costumeLib || "costume", c.id) : ""), tt("服装"), c ? (COMBO.costumeLib || "costume") : (male ? "moutfit" : "costume"))
    + cell(!!pz, pz ? thumb(COMBO.poseLib || "pose", pBase) : "", tt("姿势"), pz ? (COMBO.poseLib || "pose") : (male ? "mpose" : "pose"))
    + '</div><button type="button" class="tray-gen' + (n === 3 ? " ready" : "") + '" data-tray-gen="1">' + tt("一键生图") + " · " + n + "/3</button>";
  tray.hidden = false;
  document.body.classList.add("tray-on");
}
document.addEventListener("click", function (e) {
  var g = e.target && e.target.closest ? e.target.closest("[data-tray-go]") : null;
  if (g) { switchLib(g.dataset.trayGo); return; }
  var b = e.target && e.target.closest ? e.target.closest("[data-tray-gen]") : null;
  if (b) switchLib("gen");
});
document.addEventListener("keydown", function (e) {
  if ((e.key === "Enter" || e.key === " ") && e.target && e.target.matches && e.target.matches("[data-open]")) { e.preventDefault(); e.target.click(); }
});

function useCurrentInCombo() {
  if (!cur) return;
  if (isAnimeLib(curLib)) { quickAdd(curLib, cur.id); hideModal(); enterApp("acombo"); return; }
  if (curLib === "pose" || curLib === "mpose") { COMBO_ANGLE = curAngle; quickAdd(curLib, cur.key); }
  else quickAdd(curLib, cur.id);
  hideModal();
  enterApp("combo");
}
document.addEventListener("click", function (e) {
  var b = e.target && e.target.closest ? e.target.closest("[data-qadd]") : null;
  if (!b) return;
  e.preventDefault();
  e.stopPropagation();
  var card = b.closest(".card");
  quickAdd(b.dataset.qadd, (b.dataset.qadd === "pose" || b.dataset.qadd === "mpose") ? (card ? card.dataset.k : "") : (card ? card.dataset.id : ""));
}, true);
/* 参考图：剪贴板粘贴（学 anhao 合成台） */
document.addEventListener("paste", function (e) {
  if (!$("#genGo")) return;
  var items = (e.clipboardData || {}).items || [];
  for (var i = 0; i < items.length; i++) {
    if (items[i].type.indexOf("image/") === 0) {
      var f = items[i].getAsFile();
      if (f && GEN.extraImages.length < 6) {
        (function (file) {
          var rd = new FileReader();
          rd.onload = function () { GEN.extraImages.push(rd.result); renderExtras(); toast("已粘贴为附加参考图"); };
          rd.readAsDataURL(file);
        })(f);
      }
      e.preventDefault();
    }
  }
});

function showModal() { $("#modal").classList.add("on"); syncHash(); }
function hideModal() {
  $("#modal").classList.remove("on");
  try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { }
}

function setDownload(link, name) {
  $("#mdl").href = link;
  $("#mdl").setAttribute("download", name);
}

function openFace(id) {
  curLib = "face"; cur = data("face").items.filter(function (x) { return x.id === id; })[0];
  if (!cur) return;
  trackEvent("item_open", { lib: "face", id: cur.id });
  var d = data("face");
  resolveOriginal("face", cur.id, cur.id + ".png");
  $("#mtitle").textContent = (LANG === "en" ? (EN.sec[d.sections[cur.s].name] || d.sections[cur.s].name) : d.sections[cur.s].name) + " · " + cur.id;
  $("#mfields").innerHTML = "<dt>" + tt("编号") + "</dt><dd>" + cur.id + "</dd><dt>" + tt("类型") + "</dt><dd>" + esc(LANG === "en" ? (EN.sec[d.sections[cur.s].name] || d.sections[cur.s].name) : d.sections[cur.s].name) + "</dd>"
    + "<dt>" + tt("发长") + "</dt><dd>" + (cur.h >= 0 ? esc(LANG === "en" ? (EN.hair[d.hairs[cur.h].name] || d.hairs[cur.h].name) : d.hairs[cur.h].name) : "—") + '</dd><dt>' + tt("尺寸") + '</dt><dd id="mdim">—</dd>';
  var chips = "";
  if (cur.sz && cur.s !== 2 && LANG !== "en") chips += '<span class="chip">' + esc(cur.sz) + "</span>";
  if (cur.sj) chips += '<span class="chip en">' + esc(cur.sj) + "</span>";
  $("#mextra").innerHTML = '<div class="sect">' + tt("造型") + "</div>" + (chips || '<span style="color:#9a9aa4;font-size:12px">' + (LANG === "en" ? "None (front-facing close-up on a plain background)" : "无（正面向·纯色背景脸部特写）") + "</span>");
  $("#mdl").textContent = tt("下载原图（PNG 高清）");
  $("#mcopy").dataset.lib = "face";
  $("#mUse").textContent = tt("✓ 就用这张脸 → 加入一键生图");
  showModal();
}

function openPose(key, angle) {
  var pl = S.lib === "mpose" ? "mpose" : "pose";
  cur = cache[pl] ? data(pl).poses.filter(function (x) { return x.key === key; })[0] : null;
  if (!cur && cache[pl === "mpose" ? "pose" : "mpose"]) { pl = pl === "mpose" ? "pose" : "mpose"; cur = data(pl).poses.filter(function (x) { return x.key === key; })[0]; }
  if (!cur) return;
  curLib = pl;
  trackEvent("item_open", { lib: pl, id: cur.id, series: data(pl).series[cur.s].name });
  curAngle = cur.ang[angle] ? angle : Object.keys(cur.ang)[0];
  var d = data(pl);
  var base = cur.ang[curAngle];
  resolveOriginal(pl, base, base + ".png");
  $("#mtitle").textContent = LANG === "en" ? (catEN(cur.cat) || "Pose") + " · " + cur.id : cur.zh;
  $("#mfields").innerHTML = "<dt>" + tt("编号") + "</dt><dd>" + cur.id + "</dd><dt>" + tt("分组") + "</dt><dd>" + esc(catEN(d.series[cur.s].name)) + "</dd>"
    + "<dt>" + tt("分类") + "</dt><dd>" + esc(catEN(cur.cat)) + '</dd><dt>' + tt("机位") + '</dt><dd id="mangn">' + esc(catEN(curAngle)) + "</dd>";
  var angs = Object.keys(cur.ang);
  $("#mextra").innerHTML = '<div class="sect">' + tt("其他机位") + '</div><div class="mang" id="mang">' + angs.map(function (a) {
    return '<button data-a="' + esc(a) + '"' + (a === curAngle ? ' class="on"' : "") + '><img loading="lazy" src="' + thumb(pl, cur.ang[a]) + '" alt="' + esc(a) + '"></button>';
  }).join("") + "</div>";
  $("#mang").querySelectorAll("button").forEach(function (b) {
    b.onclick = function () { openPose(key, b.dataset.a); };
  });
  $("#mdl").textContent = tt(cur.src === "shisei" ? "下载原图（WebP 线稿 · 900×1200）" : (cur.src === "doll" ? "下载原图（WebP · 素体人偶）" : (cur.src === "own" ? "下载原图（WebP）" : "下载原图（PNG · 900×1200）")));
  $("#mcopy").dataset.lib = pl;
  $("#mUse").textContent = tt("✓ 就用这个姿势（") + catEN(curAngle) + tt("）→ 加入一键生图");
  showModal();
}

function openCostume(id) {
  var cl = S.lib === "moutfit" ? "moutfit" : "costume";
  cur = cache[cl] ? data(cl).items.filter(function (x) { return x.id === id; })[0] : null;
  if (!cur && cache[cl === "moutfit" ? "costume" : "moutfit"]) { cl = cl === "moutfit" ? "costume" : "moutfit"; cur = data(cl).items.filter(function (x) { return x.id === id; })[0]; }
  if (!cur) return;
  curLib = cl;
  trackEvent("item_open", { lib: cl, id: cur.id });
  var d = data(cl);
  resolveOriginal(cl, cur.id, cur.id + ".png");
  $("#mtitle").textContent = cur.id + " · " + catEN(d.cats[cur.c].name);
  $("#mfields").innerHTML = "<dt>" + tt("编号") + "</dt><dd>" + cur.id + "</dd><dt>" + tt("分类") + "</dt><dd>" + esc(catEN(d.cats[cur.c].name)) + "</dd>"
    + "<dt>" + tt("标签") + "</dt><dd>" + (LANG === "en" ? cur.kw.length + " tags" : cur.zh.length + " 个") + "</dd>" + (cur.hair ? "<dt>" + tt("角色发型") + "</dt><dd>" + esc(cur.hair) + "</dd>" : "") + "<dt>" + tt("尺寸") + '</dt><dd id="mdim">—</dd>';
  $("#mextra").innerHTML = '<div class="sect">' + tt("中文标签") + "</div>" + cur.zh.map(function (t) { return '<span class="chip">' + esc(t) + "</span>"; }).join("")
    + (LANG === "en" ? '<div class="sect">' + tt("英文标签（可直接搜）") + "</div>" + cur.kw.map(function (t) { return '<span class="chip en">' + esc(t) + "</span>"; }).join("") : "");
  $("#mdl").textContent = tt("下载原图（PNG · 长边约 2048）");
  $("#mcopy").dataset.lib = cl;
  $("#mUse").textContent = tt("✓ 就用这套服装 → 加入一键生图");
  showModal();
}

function stepModal(delta) {
  if (!cur) return;
  var list;
  if (curLib === "face") { var cmz = isMaleFace(cur); list = ownFirst(data("face").items.filter(function (x) { return isMaleFace(x) === cmz && faceMatch(x); }), function (x) { return x.src === "own"; }); }
  else if (curLib === "costume" || curLib === "moutfit") { list = adultLast(curLib, ownFirst(data(curLib).items.filter(costumeMatch), function (x) { return x.src === "own"; })); }
  else if (curLib === "hair" || curLib === "mhair") { list = data(curLib).items.filter(hairMatch); }
  else if (isAnimeLib(curLib)) { list = data(curLib).items.filter(function (x) { return animeMatch(curLib, x); }); }
  else { list = adultLast(curLib, ownFirst(data(curLib).poses.filter(poseMatch), function (p) { return p.src === "doll"; })); }
  if (list.length < 2) return;
  var idx = list.findIndex(function (x) {
    return (curLib === "pose" || curLib === "mpose") ? x.key === cur.key : x.id === cur.id;
  });
  idx = idx < 0 ? 0 : (idx + delta + list.length) % list.length;
  var n = list[idx];
  if (curLib === "face") openFace(n.id);
  else if (curLib === "costume") openCostume(n.id);
  else if (curLib === "hair") openHair(n.id);
  else if (isAnimeLib(curLib)) openAnime(curLib, n.id);
  else openPose(n.key, curAngle);
}

function stepAngle(delta) {
  if ((curLib !== "pose" && curLib !== "mpose") || !cur) return;
  var angs = Object.keys(cur.ang);
  var i = angs.indexOf(curAngle);
  curAngle = angs[(i + delta + angs.length) % angs.length];
  openPose(cur.key, curAngle);
}

$("#mimg").onclick = function () {
  if (!cur) return;
  var link = $("#mdl").getAttribute("href");
  if (link) window.open(link, "_blank");
};
$("#mprev").onclick = function () { if ((curLib === "pose" || curLib === "mpose") && !S[curLib].ang) stepAngle(-1); else stepModal(-1); };
$("#mnext").onclick = function () { if ((curLib === "pose" || curLib === "mpose") && !S[curLib].ang) stepAngle(1); else stepModal(1); };
$("#mclose").onclick = hideModal;
$("#mUse").onclick = useCurrentInCombo;
$("#modal").onclick = function (e) { if (e.target.id === "modal") hideModal(); };

$("#mlink").onclick = function () {
  var url = location.href.split("#")[0] + (location.hash || "");
  var done = function () { $("#mlink").textContent = "已复制 ✓"; setTimeout(function () { $("#mlink").textContent = "复制链接"; }, 1600); };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(done).catch(function () { fallbackCopy(url, done); });
  } else { fallbackCopy(url, done); }
};
$("#mcopy").onclick = function () {
  trackEvent("copy", { label: "modal_copy", lib: curLib || "" });
  var txt = "";
  if (isAnimeLib(curLib)) {
    txt = (cur.desc || "") + " —— 二次元零件「" + cur.zh[0] + "」（" + cur.id + "，人物快拼二次元组装）";
  } else if (curLib === "face") {
    var d = data("face");
    var desc = [d.sections[cur.s].name, cur.h >= 0 ? d.hairs[cur.h].name : "", cur.sz || ""].filter(Boolean).join("·");
    txt = "参考脸：" + cur.id + "（" + desc + "）。用图2这张脸作为图1角色的脸部参考，保持五官、脸型、骨相和发型一致；姿势、服装、场景、光线按需求重新生成。";
  } else if (curLib === "pose") {
    var dp = data(curLib === "mpose" ? "mpose" : "pose");
    txt = "参考姿势：" + cur.id + " " + cur.zh + "（" + dp.series[cur.s].name + "·" + cur.cat + "，机位：" + curAngle + "）。把图1中人物的姿势改成图2的姿势；保持脸、发型、服装、光线、画风完全不变，只改变身体姿态和四肢位置。";
  } else if (curLib === "hair" || curLib === "mhair") {
    txt = "参考发型：" + cur.id + "（" + (cur.desc || "") + "）。把图1中人物的发型换成图2这款发型：发色、长度、造型严格按图2，只改头发，脸、服装、姿势、背景、光线和画风完全不变。";
  } else {
    var dc = data(curLib === "moutfit" ? "moutfit" : "costume");
    txt = "参考服装：" + cur.id + "（" + dc.cats[cur.c].name + "，" + cur.zh.slice(0, 6).join("·") + "）。把图1中人物的衣服换成图2的这套服装；保持脸、发型、体型、姿势、背景、光线和画风完全不变。";
  }
  var done = function () { $("#mcopy").textContent = "已复制 ✓"; setTimeout(function () { $("#mcopy").textContent = "复制作图指令"; }, 1600); };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(done).catch(function () { fallbackCopy(txt, done); });
  } else { fallbackCopy(txt, done); }
};
function fallbackCopy(txt, done, fail) {
  var t = document.createElement("textarea");
  t.value = txt;
  t.style.position = "fixed"; t.style.top = "-1000px"; t.style.opacity = "0";
  document.body.appendChild(t);
  t.focus(); t.select();
  var ok = false;
  try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
  t.remove();
  if (ok) { done(); return; }
  if (fail) { fail(); return; }
  if ($("#mcopy")) $("#mcopy").textContent = "复制失败，请手动选择";
}

document.addEventListener("keydown", function (e) {
  if (!$("#modal").classList.contains("on")) return;
  if (e.key === "Escape") hideModal();
  else if (e.key === "ArrowLeft") { e.preventDefault(); if (curLib === "pose" || curLib === "mpose") stepAngle(-1); else stepModal(-1); }
  else if (e.key === "ArrowRight") { e.preventDefault(); if (curLib === "pose" || curLib === "mpose") stepAngle(1); else stepModal(1); }
  else if (e.key === "ArrowUp") { e.preventDefault(); if (curLib === "pose" || curLib === "mpose") stepModal(-1); }
  else if (e.key === "ArrowDown") { e.preventDefault(); if (curLib === "pose" || curLib === "mpose") stepModal(1); }
});

/* ---------- 随机组合 ---------- */
var COMBO = { face: null, hair: null, costume: null, pose: null, poseSeries: -1, costumeCat: -1 };
var PICK_RETURN = false; /* 从组合页点「挑选」去素材库选，选好后自动回到组合页 */
var COMBO_ANGLE = "正面";
var NL = String.fromCharCode(10);
var EN = {
  sec: { "脸部特写": "face close-up", "造型": "styled portrait", "女生": "Female", "组装零件": "Assembly parts", "上传自定义图": "Upload a custom image", "自定义": "Custom", "自定义图": "Custom image", "用自己的发型图": "Use your own hairstyle image", "已用自带发型": "Using your own hairstyle", "改用发型库": "Use the hairstyle library", "不传就用上面的发型": "Or keep the hairstyle above", "用自己的姿势图": "Use your own pose image", "已用自带姿势": "Using your own pose", "改用姿势库": "Use the pose library", "不传就用上面的姿势": "Or keep the pose above", "自带发型": "Your hairstyle", "自带姿势": "Your pose", "约 ⚡0.11/次": "≈ ⚡0.11/gen", "约 ⚡0.13/次": "≈ ⚡0.13/gen", "约 ⚡0.03/次": "≈ ⚡0.03/gen", "约 ⚡0.04/次": "≈ ⚡0.04/gen", "约 ⚡0.11/次（实测最高价取约数，2026-10-27）": "≈ ⚡0.11/gen (highest measured price, rounded, 2026-10-27)", "约 ⚡0.13/次（实测最高价取约数，2026-10-27）": "≈ ⚡0.13/gen (highest measured price, rounded, 2026-10-27)", "约 ⚡0.03/次（实测最高价取约数，2026-10-27）": "≈ ⚡0.03/gen (highest measured price, rounded, 2026-10-27)", "约 ⚡0.04/次（实测最高价取约数，2026-10-27）": "≈ ⚡0.04/gen (highest measured price, rounded, 2026-10-27)", "盲盒": "Blind Box", "开盲盒": "Open the box", "再抽一次": "Draw again", "就这套，去生成": "Use this set & generate", "写实": "Realistic", "待抽取": "Not drawn yet", "设定": "Settings", "已装进二次元组装": "Loaded into the anime combo", "已装进一键生图": "Loaded into the combo studio", "不用挑了，随机抽一整套——抽中什么样，就用什么样去出图。": "Skip the picking — draw a full random set and generate with whatever comes out.", "正在载入素材…": "Loading assets…", "写实拼装": "Realistic Combo", "画面预设": "Presets", "品质前缀": "Quality prefix", "表情": "Expression", "构图": "Framing", "背景": "Background", "体型（选填）": "Body (optional)", "追加标签": "Extra tags", "画风": "Art style", "品质前缀是按出图模型调好的质量词，选你用的那系；不确定就用默认。": "Quality prefixes are tuned per model family; if unsure, keep the default.", "男生": "male" },
  hair: { "短发": "short hair", "中发": "medium hair", "中长发": "medium-long hair", "长发": "long hair" },
  cat: { "春": "spring", "夏": "summer", "秋": "autumn", "冬": "winter", "内衣": "lingerie", "睡衣": "pajama set", "派对": "party", "泳装": "swimwear", "性感": "fashion", "正装": "formal", "休闲": "casual", "街头": "streetwear", "运动": "sportswear" }
};

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function loadAll() {
  return ["face", "pose", "costume", "hair"].reduce(function (p, k) {
    return p.then(function () { return loadLib(k); });
  }, Promise.resolve());
}
function poolPose() {
  if (COMBO.poseLib === "mpose" && cache.mpose) return aliveItems("mpose");
  var arr = data("pose").poses.filter(function (p) { return (COMBO.poseSeries < 0 || p.s === COMBO.poseSeries) && !isDeleted("pose", p) && !extHidden("pose", p); });
  if (false) arr = arr.filter(function (p) { return !adultIs("pose", p); });
  return arr.length ? arr : aliveItems("pose");
}
function poolCostume() {
  if (COMBO.costumeLib === "moutfit" && cache.moutfit) return aliveItems("moutfit");
  var arr = data("costume").items.filter(function (it) { return (COMBO.costumeCat < 0 || it.c === COMBO.costumeCat) && !isDeleted("costume", it) && !extHidden("costume", it); });
  if (false) arr = arr.filter(function (it) { return !adultIs("costume", it); });
  return arr.length ? arr : aliveItems("costume");
}
function comboReroll(which, undoable) {
  var sv = comboSnapshot();
  if (which === "face") COMBO.face = pick(aliveItems("face"));
  else if (which === "hair") { COMBO.hair = pick(aliveItems(COMBO.hairLib || "hair")); GEN.ownHair = null; GEN.ownHairName = ""; }
  else if (which === "costume") COMBO.costume = pick(poolCostume());
  else { COMBO.pose = pick(poolPose()); GEN.ownPose = null; GEN.ownPoseName = ""; }
  trackEvent("combo_roll", { trigger: which, face: COMBO.face.id, costume: COMBO.costume.id, pose: COMBO.pose.id });
  renderCombo();
  if (undoable) toastAction("已随机换一个", "撤销", function () { comboRestore(sv); });
}
function comboAll(user) {
  var sv = comboSnapshot();
  COMBO.face = pick(aliveItems("face"));
  COMBO.costume = pick(poolCostume());
  COMBO.pose = pick(poolPose());
  trackEvent("combo_roll", {
    trigger: "all",
    face: COMBO.face.id,
    costume: COMBO.costume.id,
    pose: COMBO.pose.id,
    pose_series: data(COMBO.poseLib || "pose").series[COMBO.pose.s].name
  });
  renderCombo();
  if (user) toastAction("已随机换一组", "撤销", function () { comboRestore(sv); });
}

function comboParts() {
  var f = COMBO.face, c = COMBO.costume, p = COMBO.pose;
  var fd = data("face"), cd = data(COMBO.costumeLib || "costume"), pd = data(COMBO.poseLib || "pose");
  var fDesc = [fd.sections[f.s].name, f.h >= 0 ? fd.hairs[f.h].name : "", f.sz || ""].filter(Boolean).join(" · ");
  var pBase = p.ang[COMBO_ANGLE] || p.ang[Object.keys(p.ang)[0]];
  return {
    f: f, c: c, p: p, h: COMBO.hair || (GEN.ownHair ? { id: "__custom__", desc: "", kw: [] } : null),
    fDesc: fDesc,
    fDescEn: [EN.sec[fd.sections[f.s].name] || "", f.h >= 0 ? (EN.hair[fd.hairs[f.h].name] || "") : ""].filter(Boolean).join(", "),
    cCat: cd.cats[c.c].name,
    cCatEn: EN.cat[cd.cats[c.c].name] || cd.cats[c.c].name,
    cZh: c.zh.slice(0, 8).join(" · "),
    cEn: c.kw.slice(0, 10).join(", "),
    pSer: pd.series[p.s].name,
    pBase: pBase,
    urls: { face: origUrl("face", f.id), costume: origUrl(COMBO.costumeLib || "costume", c.id), pose: origUrl(COMBO.poseLib || "pose", pBase), hair: COMBO.hair ? origUrl(COMBO.hairLib || "hair", COMBO.hair.id) : "" }
  };
}

var COMBO_MODE = "links";

function linksZh(x) {
  return [
    "【角色生成任务】",
    "",
    "工作方式（重要，先看这一段）",
    "1. 下面「参考图」里的" + (x.h ? "四个链接就是四张" : "三个链接就是三张") + "参考图，请先用你能用的手段（网页抓取 / 下载 / 读图工具）把图片真正取到本地或上下文里。",
    "2. 不要跳过取图，也不要只看链接文字、凭描述直接生成。",
    "3. 如果某一链接打不开：明确说明缺的是哪一张（脸" + (x.h ? " / 发型" : "") + " / 服装 / 姿势），用剩下的图继续，并在交付时注明缺了哪张。",
    "4. " + (x.h ? "四" : "三") + "张都拿到之后，再按最后的「要求」执行。",
    "",
    "参考图",
    "1) 脸：" + x.f.id + "（" + x.fDesc + "）",
    "   " + x.urls.face,
    (x.h ? "2) 发型：" + x.h.id + "（" + (x.h.desc || "") + "）" : ""),
    (x.h ? "   " + x.urls.hair : ""),
    (x.h ? "3" : "2") + ") 服装：" + x.c.id + "（" + x.cCat + "：" + x.cZh + "）",
    "   " + x.urls.costume,
    (x.h ? "4" : "3") + ") 姿势：" + x.p.id + " " + x.p.zh + "（" + x.pSer + "·" + x.p.cat + "，" + COMBO_ANGLE + "机位）",
    "   " + x.urls.pose,
    "",
    "取图命令（有 shell 权限的直接跑）",
    "curl -L -o ref_face.png \"" + x.urls.face + "\"",
    (x.h ? "curl -L -o ref_hair.png \"" + x.urls.hair + "\"" : ""),
    "curl -L -o ref_outfit.png \"" + x.urls.costume + "\"",
    "curl -L -o ref_pose.png \"" + x.urls.pose + "\"",
    "",
    "要求",
    "1. 人物以图1为唯一脸部依据：五官、脸型、骨相" + ((x.h || x.c.hair) ? "保持一致（发型除外，见 2b）" : "、发型保持一致") + "，是同一个人（不要换脸）。",
    "2. 服装整套换成图2：保留单品、配色、材质与配饰细节。",
    (x.h ? "2b. 发型按发型参考图（" + x.h.id + "：" + (x.h.desc || "") + "）：只取发型造型与发色，图中的灰色人头模具不要画进画面；不要沿用图1的发型发色。" : ""),
    (!x.h && x.c.hair ? "2b. 角色发型设定：" + x.c.hair + "。发型与发色严格按此设定，不要沿用图1的发型与发色。" : ""),
    "3. 姿势按图3摆放：注意机位与透视关系，四肢自然、手指正常、不穿模。",
    "4. 画面：3:4 竖构图，全身入镜，干净背景，柔和影棚光，写实摄影质感。",
    "5. 不要出现文字、水印或多余人物。",
    "",
    "素材编号：脸 " + x.f.id + (x.h ? " / 发型 " + x.h.id : "") + " / 服装 " + x.c.id + " / 姿势 " + x.p.id
  ].join(NL);
}

function singleZh(x) {
  var CN = ["①", "②", "③", "④"];
  var parts = ["脸 —— " + x.f.id + "（" + x.fDesc + "）"];
  if (x.h) parts.push("发型 —— " + x.h.id + "（" + (x.h.desc || "") + "）");
  parts.push("服装 —— " + x.c.id + "（" + x.cCat + "：" + x.cZh + "）");
  parts.push("姿势 —— " + x.p.id + " " + x.p.zh + "（" + x.pSer + "·" + x.p.cat + "，" + COMBO_ANGLE + "机位）");
  var lines = [
    "【角色生成任务 · 单图参考】",
    "",
    "我随这条消息附了 1 张参考图，是一张「" + (x.h ? "四" : "三") + "联图」，从左到右依次是："
  ];
  parts.forEach(function (t, i) { lines.push(CN[i] + " 第" + (i + 1) + "格：" + t); });
  lines.push("");
  lines.push("要求");
  lines.push("1. 联图只是素材：不要原样输出这张拼图，也不要保留它的分格、边框和文字标注。");
  lines.push("2. 人物以第1格的脸为唯一依据：五官、脸型、骨相" + ((x.h || x.c.hair) ? "保持一致（发型除外，见第3条）" : "、发型保持一致") + "，是同一个人。");
  if (x.h) lines.push("3. 发型按第2格的发型参考：只取发型造型与发色，图中的灰色人头模具不要画进画面。");
  else if (x.c.hair) lines.push("3. 角色发型设定：" + x.c.hair + "。发型与发色严格按此设定，不要沿用第1格的发型与发色。");
  var n = (x.h || x.c.hair) ? 4 : 3;
  lines.push(n + ". 服装整套换成服装格的造型：保留单品、配色、材质与配饰。");
  lines.push((n + 1) + ". 姿势按姿势格摆放：注意机位与透视，四肢自然、手指正常、不穿模。");
  lines.push((n + 2) + ". 画面：3:4 竖构图，全身入镜，干净背景，柔和影棚光，写实摄影质感。");
  lines.push((n + 3) + ". 不要出现文字、水印或多余人物。");
  lines.push("");
  lines.push("素材编号：脸 " + x.f.id + (x.h ? " / 发型 " + x.h.id : "") + " / 服装 " + x.c.id + " / 姿势 " + x.p.id);
  return lines.join(NL);
}

function linksEn(x) {
  return [
    "TASK: generate one 3:4 portrait from " + (x.h ? "four" : "three") + " reference images.",
    "",
    "HOW TO WORK (read this first)",
    "1. The three links below ARE the three reference images. Fetch them first with whatever you have (web fetch / download / image input) so the actual pixels are in your context.",
    "2. Do not skip the fetch step, and do not just read the link text and generate from description alone.",
    "3. If a link fails: say which one is missing (face / outfit / pose), continue with the rest, and note the missing reference in your delivery.",
    "4. Only after all three images are in hand, follow REQUIREMENTS.",
    "",
    "REFERENCES",
    "1) face: " + x.f.id + " (" + x.fDescEn + ") " + x.urls.face,
    (x.h ? "2) hairstyle: " + x.h.id + " (" + (x.h.desc || "") + ") " + x.urls.hair : ""),
    (x.h ? "3" : "2") + ") outfit: " + x.c.id + " (" + x.cCatEn + ": " + x.cEn + ") " + x.urls.costume,
    (x.h ? "4" : "3") + ") pose: " + x.p.id + " " + x.p.zh + " (" + x.pSer + " / " + x.p.cat + ", " + COMBO_ANGLE + " view) " + x.urls.pose,
    "",
    "SHELL (run these if you have a shell)",
    "curl -L -o ref_face.png \"" + x.urls.face + "\"",
    (x.h ? "curl -L -o ref_hair.png \"" + x.urls.hair + "\"" : ""),
    "curl -L -o ref_outfit.png \"" + x.urls.costume + "\"",
    "curl -L -o ref_pose.png \"" + x.urls.pose + "\"",
    "",
    "REQUIREMENTS",
    "1. Use image 1 as the ONLY face reference: keep the same identity, facial features and bone structure" + (x.h ? " (hairstyle excluded, see 2b)" : " and hairstyle") + ".",
    (x.h ? "2b. Hairstyle follows the hairstyle reference image (" + x.h.id + "): take only the hairstyle shape and colour; do not draw the grey mannequin head into the picture." : ""),
    "2. Replace the outfit with the full look in image 2: keep items, colours, fabrics and accessories.",
    "3. Match the body pose in image 3: correct camera angle and perspective, natural limbs, correct fingers, no interpenetration.",
    "4. Output: 3:4 vertical, full body in frame, clean background, soft studio light, photorealistic.",
    "5. No text, no watermark, no extra people.",
    "",
    "IDs: face " + x.f.id + (x.h ? " / hair " + x.h.id : "") + " / outfit " + x.c.id + " / pose " + x.p.id
  ].join(NL);
}

function singleEn(x) {
  var parts = ["LEFT = face: " + x.f.id + " (" + x.fDescEn + ")"];
  if (x.h) parts.push("2nd = hairstyle: " + x.h.id + " (" + (x.h.desc || "") + ")");
  parts.push((x.h ? "3rd" : "MIDDLE") + " = outfit: " + x.c.id + " (" + x.cCatEn + ": " + x.cEn + ")");
  parts.push("RIGHT = pose: " + x.p.id + " " + x.p.zh + " (" + x.pSer + " / " + x.p.cat + ", " + COMBO_ANGLE + " view)");
  var lines = [
    "TASK: generate one 3:4 portrait. The single attached image is a " + (x.h ? "four" : "three") + "-panel reference sheet.",
    "",
    "PANELS (left to right)"
  ];
  parts.forEach(function (t, i) { lines.push((i + 1) + ") " + t); });
  lines.push("");
  lines.push("REQUIREMENTS");
  lines.push("1. The sheet is reference material only: do not reproduce the collage, its frames or its labels.");
  lines.push("2. Use the face panel as the ONLY face reference: same identity, facial features and bone structure" + (x.h ? " (hairstyle excluded, see 3)" : " and hairstyle") + ".");
  if (x.h) lines.push("3. Hairstyle follows the hairstyle panel: take only the hairstyle shape and colour; do not draw the grey mannequin head into the picture.");
  var n = x.h ? 4 : 3;
  lines.push(n + ". Replace the outfit with the outfit panel: keep items, colours, fabrics and accessories.");
  lines.push((n + 1) + ". Match the pose in the pose panel: correct camera angle, natural limbs, correct fingers.");
  lines.push((n + 2) + ". Output: 3:4 vertical, full body in frame, clean background, soft studio light, photorealistic.");
  lines.push((n + 3) + ". No text, no watermark, no extra people.");
  lines.push("");
  lines.push("IDs: face " + x.f.id + (x.h ? " / hair " + x.h.id : "") + " / outfit " + x.c.id + " / pose " + x.p.id);
  return lines.join(NL);
}

function promptZh() {
  var x = comboParts();
  return COMBO_MODE === "single" ? singleZh(x) : linksZh(x);
}
function promptEn() {
  var x = comboParts();
  return COMBO_MODE === "single" ? singleEn(x) : linksEn(x);
}

function comboUrls() {
  var x = comboParts();
  return [
    "取" + (x.h ? "四" : "三") + "张参考图（curl）：",
    "curl -L -o ref_face.png \"" + x.urls.face + "\"",
    (x.h ? "curl -L -o ref_hair.png \"" + x.urls.hair + "\"" : ""),
    "curl -L -o ref_outfit.png \"" + x.urls.costume + "\"",
    "curl -L -o ref_pose.png \"" + x.urls.pose + "\"",
    "",
    "链接：",
    "脸 " + x.urls.face,
    (x.h ? "发型 " + x.urls.hair : ""),
    "服装 " + x.urls.costume,
    "姿势 " + x.urls.pose
  ].join(NL);
}

function copyBtnText(btn, text, label) {
  trackEvent("copy", { label: label });
  var done = function () {
    btn.textContent = "已复制 ✓";
    setTimeout(function () { btn.textContent = label; }, 1600);
  };
  var fail = function () {
    btn.textContent = "复制失败，请手动全选";
    setTimeout(function () { btn.textContent = label; }, 2400);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopy(text, done, fail); });
  } else {
    fallbackCopy(text, done, fail);
  }
}

function loadImage(url, cors) {
  return new Promise(function (resolve, reject) {
    var im = new Image();
    if (cors) im.crossOrigin = "anonymous";
    im.onload = function () { resolve(im); };
    im.onerror = function () { reject(new Error("load failed")); };
    im.src = url;
  });
}

function makeSheet() {
  return new Promise(function (resolve, reject) {
    var x = comboParts();
    var CN = ["①", "②", "③", "④"];
    var ENp = LANG === "en";
    var panels = [{ url: x.urls.face, fb: thumb("face", x.f.id), label: (ENp ? "Face · " : "脸 · ") + x.f.id, sub: ENp ? x.fDescEn : x.fDesc }];
    if (x.h) panels.push({ url: x.urls.hair, fb: thumb(COMBO.hairLib || "hair", x.h.id), label: (ENp ? "Hairstyle · " : "发型 · ") + x.h.id, sub: ENp ? (x.h.kw || []).filter(function (t) { return !/[\u4e00-\u9fff]/.test(t); }).join(" ") : (x.h.desc || "") });
    panels.push({ url: x.urls.costume, fb: thumb(COMBO.costumeLib || "costume", x.c.id), label: (ENp ? "Outfit · " : "服装 · ") + x.c.id, sub: ENp ? x.cCatEn + " · " + (x.cEn || "").split(", ").slice(0, 4).join(" ") : x.cCat + " · " + x.c.zh.slice(0, 4).join(" ") });
    panels.push({ url: x.urls.pose, fb: thumb(COMBO.poseLib || "pose", x.pBase), label: (ENp ? "Pose · " : "姿势 · ") + x.p.id, sub: ENp ? ((catEN(x.p.cat) || "Pose") + " · " + x.p.id) : x.p.zh });
    panels.forEach(function (pn, i) { pn.label = CN[i] + " " + pn.label; });
    var loaded = [];
    var i = 0;
    function step() {
      if (i >= panels.length) { draw(); return; }
      var it = panels[i++];
      loadImage(it.url, true).then(function (im) {
        loaded.push({ img: im, it: it }); step();
      }).catch(function () {
        loadImage(it.fb, false).then(function (im) {
          loaded.push({ img: im, it: it }); step();
        }).catch(function () {
          loaded.push({ img: null, it: it }); step();
        });
      });
    }
    function draw() {
      var PW = 900, PH = 1200, GAP = 24, PAD = 40, LAB = 100;
      var W = PAD * 2 + PW * panels.length + GAP * (panels.length - 1), H = PAD + PH + LAB + PAD;
      var c = document.createElement("canvas");
      c.width = W; c.height = H;
      var g = c.getContext("2d");
      g.fillStyle = "#ffffff"; g.fillRect(0, 0, W, H);
      loaded.forEach(function (o, k) {
        var ox = PAD + k * (PW + GAP);
        if (o.img) {
          var s = Math.min(PW / o.img.width, PH / o.img.height);
          var w = o.img.width * s, h = o.img.height * s;
          g.drawImage(o.img, ox + (PW - w) / 2, PAD + (PH - h) / 2, w, h);
        } else {
          g.fillStyle = "#f2f2f4"; g.fillRect(ox, PAD, PW, PH);
        }
        g.fillStyle = "#1b1b1f";
        g.font = "600 34px -apple-system, 'PingFang SC', sans-serif";
        g.fillText(o.it.label, ox, PAD + PH + 46);
        g.fillStyle = "#6b6b76";
        g.font = "26px -apple-system, 'PingFang SC', sans-serif";
        g.fillText(o.it.sub, ox, PAD + PH + 84);
      });
      c.toBlob(function (blob) {
        if (blob) resolve(blob); else reject(new Error("toBlob failed"));
      }, "image/png");
    }
    step();
  });
}

function saveBlob(blob, name) {
  var u = URL.createObjectURL(blob);
  var a = document.createElement("a");
  a.href = u; a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 3000);
}

function sheetName() {
  var x = comboParts();
  return "refs_" + x.f.id + "_" + x.c.id + "_" + x.p.id + ".png";
}

function downloadSheet(btn) {
  var label = btn.textContent;
  btn.textContent = tt("生成中…");
  trackEvent("combo_sheet", { action: "download" });
  makeSheet().then(function (blob) {
    saveBlob(blob, sheetName());
    btn.textContent = "已下载 ✓";
    setTimeout(function () { btn.textContent = label; }, 1600);
  }).catch(function () {
    btn.textContent = "生成失败，试试逐张下载";
    setTimeout(function () { btn.textContent = label; }, 2400);
  });
}

function previewSheet() {
  trackEvent("combo_sheet", { action: "preview" });
  toast("正在生成拼图预览…");
  makeSheet().then(function (blob) {
    var url = URL.createObjectURL(blob);
    var ov = document.createElement("div");
    ov.className = "sheet-ov";
    ov.innerHTML = '<div class="sheet-box"><div class="sheet-t">三联图预览（脸 / 服装 / 姿势）</div><img src="' + url + '" alt="三联拼图预览">'
      + '<div class="sheet-acts"><button class="primary" id="svGo">就用爱灵生成这套组合</button><button id="svDl">下载拼图</button><button id="svX">关闭</button></div>'
      + '<p class="sheet-note">这张拼图是给「复制提示词去别处出图」用的。本站内直接生成更省事：走推荐的爱灵接口、发分开的原图（比拼图更清晰），微信 / 支付宝充值、按量计费。</p></div>';
    document.body.appendChild(ov);
    function close() { ov.remove(); URL.revokeObjectURL(url); }
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    ov.querySelector("#svX").onclick = close;
    ov.querySelector("#svDl").onclick = function () { saveBlob(blob, sheetName()); };
    ov.querySelector("#svGo").onclick = function () {
      close();
      if (apiMode() !== "ailing") setApiProto("ailing");
      var gp = document.querySelector(".genpanel");
      if (gp) gp.scrollIntoView({ behavior: "smooth", block: "center" });
      toast("已切到爱灵生成，核对摘要后点生成即可");
    };
  }).catch(function () { toast("拼图生成失败，试试逐张下载"); });
}

function copySheet(btn) {
  var label = btn.textContent;
  btn.textContent = tt("生成中…");
  trackEvent("combo_sheet", { action: "copy" });
  makeSheet().then(function (blob) {
    if (navigator.clipboard && window.ClipboardItem) {
      return navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]).then(function () {
        btn.textContent = "已复制图片 ✓";
        setTimeout(function () { btn.textContent = label; }, 1600);
      });
    }
    saveBlob(blob, sheetName());
    btn.textContent = "已下载 ✓";
    setTimeout(function () { btn.textContent = label; }, 1600);
  }).catch(function () {
    btn.textContent = "失败";
    setTimeout(function () { btn.textContent = label; }, 2000);
  });
}

function renderCombo() {
  /* 当前选中的素材若已被站长删除，自动换成未删除的 */
  if (COMBO.face && isDeleted("face", COMBO.face)) COMBO.face = pick(aliveItems("face"));
  if (COMBO.hair && isDeleted("hair", COMBO.hair)) COMBO.hair = null;
  if (COMBO.costume && isDeleted("costume", COMBO.costume)) COMBO.costume = pick(poolCostume());
  if (COMBO.pose && isDeleted(COMBO.poseLib || "pose", COMBO.pose)) COMBO.pose = pick(poolPose());
  var fd = data("face"), cd = data(COMBO.costumeLib || "costume"), pd = data(COMBO.poseLib || "pose");
  var poseOrder = pd.series.map(function (_, i) { return i; });
  var dollDi = -1;
  for (var di2 = 0; di2 < pd.series.length; di2++) { if (pd.poses.some(function (p) { return p.s === di2 && p.src === "doll"; })) { dollDi = di2; break; } }
  if (dollDi > 0) { poseOrder.splice(poseOrder.indexOf(dollDi), 1); poseOrder.unshift(dollDi); }
  var poseOpts = '<option value="-1">' + tt("全部") + '</option>' + poseOrder.map(function (i) {
    return '<option value="' + i + '"' + (COMBO.poseSeries === i ? " selected" : "") + ">" + esc(catEN(pd.series[i].name)) + "</option>";
  }).join("");
  var costOpts = '<option value="-1">' + tt("全部") + '</option>' + cd.cats.map(function (c, i) {
    if (!EXT_SHOW && EXT_CATS.costume[c.name]) return "";
    return '<option value="' + i + '"' + (COMBO.costumeCat === i ? " selected" : "") + ">" + esc(catEN(c.name)) + (c.name === "内衣" ? " (18+)" : "") + "</option>";
  }).join("");
  $("#toolbar").innerHTML = '<div class="row">'
    + '<span class="prompt-hint" style="margin:0 4px 0 0;font-weight:700;color:var(--ink)">' + tt("随机换组") + '</span><span class="prompt-hint" style="margin:0 4px 0 0">' + tt("姿势范围") + '</span><select id="poseRange">' + poseOpts + "</select>"
    + '<span class="prompt-hint" style="margin:0 4px 0 8px">' + tt("服装范围") + '</span><select id="costRange">' + costOpts + "</select>"
    + '<button id="rerollAll" style="border:1px solid var(--line);background:#fff;border-radius:999px;padding:6px 14px">' + tt("全部换一组") + '</button>'
    + '<span id="count"></span></div>';
  $("#poseRange").onchange = function (e) { COMBO.poseSeries = +e.target.value; comboReroll("pose"); };
  $("#costRange").onchange = function (e) { COMBO.costumeCat = +e.target.value; comboReroll("costume"); };
  $("#rerollAll").onclick = function () { comboAll(true); };
  $("#count").textContent = "";

  var x = comboParts();
  function slot(lib, title, base, desc, ratio, hidden, ov) {
    ov = ov || {};
    return '<div class="slot">'
      + '<div class="ph ' + ratio + (hidden ? " adult-hidden" : "") + '" data-open="' + lib + '" tabindex="0" role="button"><img loading="lazy" src="' + (ov.img || thumb(lib, base)) + '" alt="">'
      + (hidden ? '<span class="adult-veil sm">18+</span>' : "") + "</div>"
      + '<div class="slot-info"><div class="slot-t">' + title + '</div><div class="slot-m"><small class="slot-id">' + esc(String(ov.badge || base)) + '</small><b>' + esc(desc) + "</b></div></div>"
      + '<div class="slot-act"><span class="slot-btns"><button data-pick="' + lib + '">' + tt("挑选") + '</button><button data-reroll="' + lib + '">' + tt("换一个") + '</button>' + (ov.btns || "") + "</span>"
      + (ov.extra || "") + "</div></div>";
  }
  /* 自有照片 / 自带服装：直接放在脸、服装板块里上传，不藏进「更多设置」 */
  var faceExtra = '<div class="slot-up">'
    + '<label class="upbtn">📤 ' + tt("用自己的照片") + '<input type="file" id="genOwnFace" accept="image/*" hidden></label>'
    + (GEN.ownFace
      ? '<span class="upstat">' + tt("已用自有照片") + ' <button type="button" id="genOwnClear">' + tt("改用脸库") + '</button></span>'
      : '<span class="uphint">' + tt("不传就用上面的脸") + '</span>')
    + "</div>";
  /* 自定义服装三槽：模式切换只在「用自己的服装图」这里出现；默认整套一张，切到分拆才出现上装/下装/鞋子三个上传框 */
  var costumeModeSeg = '<div class="seg" style="margin:0 0 6px"><button type="button" data-costmode="single"' + (!GEN.ownCostumeSplit ? ' class="on"' : "") + ">" + tt("整套一张") + '</button><button type="button" data-costmode="split"' + (GEN.ownCostumeSplit ? ' class="on"' : "") + ">" + tt("上装 + 下装") + "</button></div>";
  var costumeExtra = GEN.ownCostumeSplit
    ? '<div class="slot-up">' + costumeModeSeg
      + '<label class="upbtn">📤 ' + tt("上装图") + '<input type="file" id="genOwnTop" accept="image/*" hidden></label>'
      + (GEN.ownCostumeTop ? '<span class="upstat">' + tt("已传上装") + ' <button type="button" id="genOwnTopClear">✕</button></span>' : '<span class="uphint">' + tt("不传就用上面的服装") + '</span>')
      + '<label class="upbtn">📤 ' + tt("下装图") + '<input type="file" id="genOwnBottom" accept="image/*" hidden></label>'
      + (GEN.ownCostumeBottom ? '<span class="upstat">' + tt("已传下装") + ' <button type="button" id="genOwnBottomClear">✕</button></span>' : '<span class="uphint">' + tt("不传就用上面的服装") + '</span>')
      + '<label class="upbtn">📤 ' + tt("鞋子图（可选）") + '<input type="file" id="genOwnShoes" accept="image/*" hidden></label>'
      + (GEN.ownCostumeShoes ? '<span class="upstat">' + tt("已传鞋子") + ' <button type="button" id="genOwnShoesClear">✕</button></span>' : '<span class="uphint">' + tt("可选，需配合上装和下装") + '</span>')
      + "</div>"
    : '<div class="slot-up">' + costumeModeSeg
      + '<label class="upbtn">📤 ' + tt("用自己的服装图") + '<input type="file" id="genOwnCostume" accept="image/*" hidden></label>'
      + (GEN.ownCostume
        ? '<span class="upstat">' + tt("已用自带服装") + ' <button type="button" id="genOwnCostumeClear">' + tt("改用服装库") + '</button></span>'
        : '<span class="uphint">' + tt("不传就用上面的服装") + '</span>')
      + "</div>";
  var hairExtra = '<div class="slot-up">'
    + '<label class="upbtn">📤 ' + tt("用自己的发型图") + '<input type="file" id="genOwnHair" accept="image/*" hidden></label>'
    + (GEN.ownHair
      ? '<span class="upstat">' + tt("已用自带发型") + ' <button type="button" id="genOwnHairClear">' + tt("改用发型库") + '</button></span>'
      : '<span class="uphint">' + tt("不传就用上面的发型") + '</span>')
    + "</div>";
  var poseExtra = '<div class="slot-up">'
    + '<label class="upbtn">📤 ' + tt("用自己的姿势图") + '<input type="file" id="genOwnPose" accept="image/*" hidden></label>'
    + (GEN.ownPose
      ? '<span class="upstat">' + tt("已用自带姿势") + ' <button type="button" id="genOwnPoseClear">' + tt("改用姿势库") + '</button></span>'
      : '<span class="uphint">' + tt("不传就用上面的姿势") + '</span>')
    + "</div>";
  var NUMS = ["①", "②", "③", "④"];
  var hairSlot = x.h
    ? slot("hair", NUMS[1] + " " + tt("发型"), x.h.id, GEN.ownHair ? (LANG === "en" ? "Your hairstyle (generation follows it)" : "自带发型（生成以这张为准）") : (LANG === "en" ? (x.h.kw || []).slice(0, 3).join(", ") : (x.h.desc || "")), "r34", false,
        { img: GEN.ownHair || thumb(COMBO.hairLib || "hair", x.h.id), badge: GEN.ownHair ? tt("自带发型") : null, btns: ' <button data-clearhair="1" aria-label="不用发型，跟随脸图" title="不用发型，跟随脸图">✕</button>', extra: hairExtra })
    : '<div class="slot"><div class="ph r34" data-open="hairlib" tabindex="0" role="button" style="display:flex;align-items:center;justify-content:center;background:#faf6f3;color:var(--sub);font-size:13px;padding:12px;text-align:center">' + tt("未选发型") + '</div>'
      + '<div class="slot-info"><div class="slot-t">' + NUMS[1] + ' ' + tt("发型（可选）") + '</div><div class="slot-m"><b>' + tt("默认跟随脸图的发型") + '</b></div></div>'
      + '<div class="slot-act"><span class="slot-btns"><button data-reroll="hair">' + tt("选一款") + '</button></span>' + hairExtra + '</div></div>';
  var html = slot("face", NUMS[0] + " " + tt("脸"), x.f.id, GEN.ownFace ? (LANG === "en" ? "Your photo (generation follows it)" : "自有照片（生成以这张为准）") : (LANG === "en" ? x.fDescEn : x.fDesc), "r45", false,
      { img: GEN.ownFace || null, badge: GEN.ownFace ? tt("自有照片") : null, extra: faceExtra })
    + hairSlot
    + slot("costume", NUMS[2] + " " + tt("服装"), x.c.id, splitCostumeActive() ? (LANG === "en" ? "Your outfit, top + bottom (generation follows them)" : "自带服装·上下装（生成以这两张为准）") : (ownCostumeActive() ? (LANG === "en" ? "Your outfit (generation follows it)" : "自带服装（生成以这张为准）") : (LANG === "en" ? x.cCatEn + " · " + x.c.kw.slice(0, 3).join(", ") : (x.cCat + " · " + x.c.zh.slice(0, 4).join(" ")))), "r23", false,
      { img: costumeThumb() || thumb(COMBO.costumeLib || "costume", x.c.id), badge: ownCostumeActive() ? tt(splitCostumeActive() ? "自带服装·上下装" : "自带服装") : null, extra: costumeExtra })
    + slot("pose", NUMS[3] + " " + tt("姿势"), x.pBase, GEN.ownPose ? (LANG === "en" ? "Your pose (generation follows it)" : "自带姿势（生成以这张为准）") : (LANG === "en" ? catEN(x.p.cat) + " · " + x.p.id : x.p.zh + " · " + x.p.cat), "r34", false, { img: GEN.ownPose || thumb(COMBO.poseLib || "pose", x.pBase), badge: GEN.ownPose ? tt("自带姿势") : null, extra: poseExtra });

  var modeSeg = '<div class="seg" id="modeSeg">'
    + '<button data-mode="links"' + (COMBO_MODE === "links" ? ' class="on"' : "") + ">" + tt("参考图 = 链接") + "</button>"
    + '<button data-mode="single"' + (COMBO_MODE === "single" ? ' class="on"' : "") + ">" + (LANG === "en" ? "References = one " + (x.h ? "4" : "3") + "-panel sheet" : "参考图 = 一张" + (x.h ? "四" : "三") + "联图") + "</button></div>";

  var promptHtml = '<div class="prompt"><div class="prompt-h"><b>' + tt("提示词") + ''
    + '<span class="prompt-hint">' + (COMBO_MODE === "single"
      ? (LANG === "en" ? "Single-sheet mode: download the " + (x.h ? "4" : "3") + "-panel sheet first, then send it together with the prompt" : "单图模式：先「下载" + (x.h ? "四" : "三") + "联图」，把这张图随提示词一起发给模型")
      : (LANG === "en" ? "Link mode: the prompt says fetch the images first, then generate — curl commands included" : "链接模式：已写明「先取图再生成」，并附 curl 取图命令")) + "</span></b>"
    + '<div class="prompt-btns">' + modeSeg
    + (COMBO_MODE === "links" ? '<button class="primary" id="copyZh">' + tt("复制中文提示词") + '</button>' : '<button id="copyZh">' + tt("复制中文提示词") + '</button>')
    + '<button id="copyEn">' + tt("复制英文提示词") + '</button>'
    + (COMBO_MODE === "links"
      ? '<button id="copyUrls">' + tt("复制取图命令") + '</button>'
      : '<button class="primary" id="sheetSave">' + (LANG === "en" ? "Download " + (x.h ? "4" : "3") + "-panel sheet" : "下载" + (x.h ? "四" : "三") + "联图") + '</button><button id="sheetCopy">' + (LANG === "en" ? "Copy sheet" : "复制" + (x.h ? "四" : "三") + "联图") + '</button><button id="sheetView">' + (LANG === "en" ? "Preview sheet" : "预览" + (x.h ? "四" : "三") + "联图") + '</button>')
    + "</div></div>"
    + '<textarea id="promptText" readonly></textarea>'
    + '<div class="prompt-links"><span>' + tt("原图：") + '</span>'
    + '<a href="' + x.urls.face + '" target="_blank" rel="noopener">' + tt("脸") + '</a>'
    + (x.h ? '<a href="' + x.urls.hair + '" target="_blank" rel="noopener">' + tt("发型") + '</a>' : "")
    + '<a href="' + x.urls.costume + '" target="_blank" rel="noopener">' + tt("服装") + '</a>'
    + '<a href="' + x.urls.pose + '" target="_blank" rel="noopener">' + tt("姿势") + '</a></div></div>';

  var slotsHtml = html;
  promptHtml = '<details class="prompt-fold"><summary>' + tt("复制提示词去别处出图（可选）") + '</summary>' + promptHtml + '</details>';
  html = '<div class="combo-pv"><div class="pv-card"><div class="gen-sec-t">' + tt("效果预览") + '</div>'
    + '<div id="genResult" class="gen-result"><div class="gen-empty"><div class="mini-pv" aria-label="' + tt("当前组合") + '"><img src="' + (GEN.ownFace || thumb("face", x.f.id)) + '" alt=""><span class="plus">+</span><img src="' + (costumeThumb() || thumb(COMBO.costumeLib || "costume", x.c.id)) + '" alt=""><span class="plus">+</span><img src="' + (GEN.ownPose || thumb(COMBO.poseLib || "pose", x.pBase)) + '" alt=""></div>' + tt("生成好的成品图会显示在这里") + '</div></div>'
    + '<div id="genCompare"></div><div id="genHistory" class="gen-history"></div></div></div>'
    + '<div class="combo-ctl"><div class="rail-card"><div class="rail-t">' + tt("组装零件") + '</div><div class="combo-slots">' + slotsHtml + "</div></div>"
    + genPanelHTML()
    + promptHtml
    + "</div>";

  $("#grid").className = "combo";
  $("#grid").innerHTML = html;
  bindGenModes();
  $("#promptText").value = promptZh();

  $("#grid").querySelectorAll("[data-reroll]").forEach(function (b) {
    b.onclick = function () { comboReroll(b.dataset.reroll, true); };
  });
  $("#grid").querySelectorAll("[data-clearhair]").forEach(function (b) {
    b.onclick = function () { COMBO.hair = null; renderCombo(); };
  });
  $("#grid").querySelectorAll("[data-pick]").forEach(function (b) {
    b.onclick = function () { PICK_RETURN = true; switchLib(b.dataset.pick); };
  });
  $("#grid").querySelectorAll("[data-open]").forEach(function (el) {
    el.onclick = function () {
      if (el.dataset.open === "face") openFace(COMBO.face.id);
      else if (el.dataset.open === "hair") { if (COMBO.hair) openHair(COMBO.hair.id); }
      else if (el.dataset.open === "hairlib") { PICK_RETURN = true; switchLib("hair"); }
      else if (el.dataset.open === "costume") openCostume(COMBO.costume.id);
      else openPose(COMBO.pose.key, Object.prototype.hasOwnProperty.call(COMBO.pose.ang, COMBO_ANGLE) ? COMBO_ANGLE : "正面");
    };
  });
  $("#grid").querySelectorAll("[data-mode]").forEach(function (b) {
    b.onclick = function () { COMBO_MODE = b.dataset.mode; trackEvent("combo_mode", { mode: b.dataset.mode }); renderCombo(); };
  });
  $("#grid").querySelectorAll("[data-costmode]").forEach(function (b) {
    b.onclick = function () { GEN.ownCostumeSplit = b.dataset.costmode === "split"; renderCombo(); };
  });
  $("#copyZh").onclick = function () { copyBtnText(this, promptZh(), "复制中文提示词"); };
  $("#copyEn").onclick = function () { copyBtnText(this, promptEn(), "复制英文提示词"); };
  if ($("#copyUrls")) $("#copyUrls").onclick = function () { copyBtnText(this, comboUrls(), "复制取图命令"); };
  if ($("#sheetSave")) $("#sheetSave").onclick = function () { downloadSheet(this); };
  if ($("#sheetView")) $("#sheetView").onclick = function () { previewSheet(); };
  if ($("#sheetCopy")) $("#sheetCopy").onclick = function () { copySheet(this); };
  bindGenPanel();
}

/* ---------- 一站式出图（BYOK：用户自带爱灵AI sk） ---------- */
var LK_DEFAULT_BASE = "https://api.lk888.ai"; /* 中文站爱灵（ailngai.com）的 API 后端，其 API 文档标注 BASE_URL https://api.lk888.ai */
var LK_EN_BASE = "https://api.vv666.ai"; /* 英文站 Ailing（ailingai.com）的 API 后端：其公开 API 文档（ailingai.com/apidoc，2026-11-04 实查）标注 BASE_URL https://api.vv666.ai；与中文站两套账号/余额，密钥不通用 */
function lkDefaultBase() { return LANG === "en" ? LK_EN_BASE : LK_DEFAULT_BASE; }
function getApiBase() {
  var v = "";
  try { v = localStorage.getItem("lk_api_base") || ""; } catch (e) { }
  v = (v || "").trim().replace(/\/+$/, "");
  /* 老默认与任一官方默认都视同未设置：按当前语言取默认，用户手动改过的其他地址才尊重 */
  if (v === "https://api.cc888.ai" || v === LK_DEFAULT_BASE || v === LK_EN_BASE) v = "";
  return v || lkDefaultBase();
}

/* ---------- 自定义生成接口（协议与默认值参考 anhao/ai-pose-gallery-zh 的多协议做法） ---------- */
var CUSTOM_PROTOCOLS = {
  gemini: { name: "Google Gemini", base: "https://generativelanguage.googleapis.com", models: ["gemini-3.1-flash-image-preview", "gemini-3-pro-image-preview", "gemini-2.5-flash-image"], defModel: "gemini-3.1-flash-image-preview", proxy: false, hint: "Google 官方接口，浏览器可直连；Key 在 Google AI Studio 创建。" },
  gpt: { name: "OpenAI 兼容", base: "https://api.openai.com/v1", models: ["gpt-image-2.5", "gpt-image-2", "gpt-image-1.5", "gpt-image-1"], defModel: "gpt-image-2.5", proxy: false, hint: "走 /images/edits 的 JSON 协议传参考图。官方 api.openai.com 不允许浏览器直连，填支持跨域的中转地址更稳。" },
  qwen: { name: "阿里云百炼 · 千问", base: "https://dashscope.aliyuncs.com", models: ["qwen-image-3.0-pro", "qwen-image-2.1-pro", "qwen-image-2.0-pro", "qwen-image-edit-max"], defModel: "qwen-image-3.0-pro", proxy: true, hint: "官方接口不允许浏览器跨域：用本站 node 服务器或 Cloudflare Pages 部署时请勾选「经本站代理」，否则请求会被浏览器拦截。" },
  doubao: { name: "字节火山方舟 · 豆包", base: "https://ark.cn-beijing.volces.com", models: ["doubao-seedream-5-0", "doubao-seedream-4-5-251128", "doubao-seedream-4-0-250828"], defModel: "doubao-seedream-5-0", proxy: true, hint: "同千问，官方接口跨域受限，建议勾选「经本站代理」。" },
  lk: { name: "爱灵兼容（媒体协议）", base: "https://api.lk888.ai", models: ["banana-2", "banana-pro", "doubao-seedream-5-0-260128", "tt-image-2.5", "tt-image-2"], defModel: "tt-image-2.5", proxy: false, hint: "与推荐模式同一套媒体协议，只是地址、密钥、模型都自己填，适合爱灵的其他站点或中转。" }
};
function apiMode() {
  try { return localStorage.getItem("lk_api_mode") === "custom" ? "custom" : "ailing"; } catch (e) { return "ailing"; }
}
var apiProtoUI = null;
function customActiveProto() {
  var a = loadCustomStore().active;
  return (a && a !== "lk" && CUSTOM_PROTOCOLS[a]) ? a : "gemini";
}
function currentProto() { return apiMode() === "ailing" ? "ailing" : customActiveProto(); }
function setApiProto(p) {
  if (p === "ailing") {
    try { localStorage.setItem("lk_api_mode", "ailing"); } catch (e) { }
  } else {
    var st = loadCustomStore(); st.active = p; saveCustomStore(st);
    try { localStorage.setItem("lk_api_mode", "custom"); } catch (e) { }
  }
  if (apiProtoUI) apiProtoUI();
  setTimeout(function () { refreshGenCfgBar(); refreshGenModeUI(); }, 0);
}
function loadCustomStore() {
  try { return JSON.parse(localStorage.getItem("lk_custom_api") || "{}") || {}; } catch (e) { return {}; }
}
function saveCustomStore(st) {
  try { localStorage.setItem("lk_custom_api", JSON.stringify(st)); } catch (e) { }
}
function getCustomApi() {
  var store = loadCustomStore();
  var p = store.active || "gemini";
  var meta = CUSTOM_PROTOCOLS[p] || CUSTOM_PROTOCOLS.gemini;
  var saved = (store.providers && store.providers[p]) || {};
  return {
    protocol: p, meta: meta,
    base: (saved.base || meta.base).replace(/\/+$/, ""),
    key: saved.key || "",
    model: saved.model || meta.defModel,
    useProxy: saved.useProxy != null ? !!saved.useProxy : !!meta.proxy,
    ext: saved.ext || {}
  };
}
function apiFetch(url, opts, useProxy) {
  if (!useProxy) return fetch(url, opts);
  var headers = Object.assign({}, (opts && opts.headers) || {}, { "x-target-url": url });
  return fetch("/api/proxy", Object.assign({}, opts || {}, { headers: headers }));
}
function ratioWH(ratio, w) {
  var pr = String(ratio || "3:4").split(":");
  var W = w, H = Math.round(w * (parseFloat(pr[1]) / parseFloat(pr[0])) / 8) * 8;
  return { w: W, h: H };
}
var GEN = { busy: false, ownFace: null, ownFaceName: "", ownCostume: null, ownCostumeName: "", ownCostumeSplit: false, ownCostumeTop: null, ownCostumeBottom: null, ownCostumeShoes: null, ownHair: null, ownHairName: "", ownPose: null, ownPoseName: "", history: [], extraImages: [], lastResult: null };
/* 自定义服装三槽（2026-11-07 用户拍板）：只在「用自己的服装图」时出现；整套一张 / 上装+下装+可选鞋子，素材库流程不动 */
function splitCostumeActive() { return !!GEN.ownCostumeSplit && !!GEN.ownCostumeTop && !!GEN.ownCostumeBottom; }
function ownCostumeSingle() { /* 分拆模式下只传了上装/下装其中一件：按整套用这张兜底（用户 2026-11-07 定） */
  if (GEN.ownCostumeSplit && !splitCostumeActive()) return GEN.ownCostumeTop || GEN.ownCostumeBottom || null;
  return null;
}
function ownCostumeActive() { return !!GEN.ownCostume || !!ownCostumeSingle() || splitCostumeActive(); }
function costumeRefImgs() { /* 生成时服装槽实际传的图（按顺序）：整套 1 张 / 分拆 2~3 张；null = 走服装库 */
  if (splitCostumeActive()) { var a = [{ kind: "top", src: GEN.ownCostumeTop }, { kind: "bottom", src: GEN.ownCostumeBottom }]; if (GEN.ownCostumeShoes) a.push({ kind: "shoes", src: GEN.ownCostumeShoes }); return a; }
  if (GEN.ownCostume) return [{ kind: "whole", src: GEN.ownCostume }];
  var s = ownCostumeSingle(); if (s) return [{ kind: "whole", src: s }];
  return null;
}
function costumeThumb() { var r = costumeRefImgs(); return r ? r[0].src : null; }
function costumeExtraImgCount() { var r = costumeRefImgs(); return r ? r.length - 1 : 0; } /* 相对整套 1 张多出的张数，供提示词张数统计 */
try { GEN.history = JSON.parse(localStorage.getItem("lk_gen_history") || "[]"); if (!Array.isArray(GEN.history)) GEN.history = []; } catch (e) { GEN.history = []; }
GEN.history = GEN.history.map(function (h) { return typeof h === "string" ? { src: h, params: null } : h; }).filter(function (h) { return h && h.src; });
function saveGenHistory() {
  try { localStorage.setItem("lk_gen_history", JSON.stringify(GEN.history.slice(0, 24))); } catch (e) { }
}
/* 生成历史存 IndexedDB（容量远大于 localStorage，base64 原图不再缩小） */
var IDB_ON = !!window.indexedDB;
function idbOpen() {
  return new Promise(function (resolve, reject) {
    var rq = indexedDB.open("kuaipin", 1);
    rq.onupgradeneeded = function () { rq.result.createObjectStore("gen_history", { keyPath: "id" }); };
    rq.onsuccess = function () { resolve(rq.result); };
    rq.onerror = function () { reject(rq.error); };
  });
}
function idbAll() {
  return idbOpen().then(function (db) {
    return new Promise(function (resolve) {
      var out = [];
      var rq = db.transaction("gen_history").objectStore("gen_history").openCursor(null, "prev");
      rq.onsuccess = function () { var c = rq.result; if (c) { out.push(c.value); c.continue(); } else resolve(out); };
      rq.onerror = function () { resolve(out); };
    });
  }).catch(function () { return null; });
}
function idbPut(rec) {
  return idbOpen().then(function (db) {
    return new Promise(function (resolve) {
      var tx = db.transaction("gen_history", "readwrite");
      tx.objectStore("gen_history").put(rec);
      tx.oncomplete = function () { resolve(); };
      tx.onerror = function () { resolve(); };
    });
  }).catch(function () { });
}
function idbDel(id) {
  return idbOpen().then(function (db) {
    return new Promise(function (resolve) {
      var tx = db.transaction("gen_history", "readwrite");
      tx.objectStore("gen_history").delete(id);
      tx.oncomplete = function () { resolve(); };
      tx.onerror = function () { resolve(); };
    });
  }).catch(function () { });
}
function idbClear() {
  return idbOpen().then(function (db) {
    return new Promise(function (resolve) {
      var tx = db.transaction("gen_history", "readwrite");
      tx.objectStore("gen_history").clear();
      tx.oncomplete = function () { resolve(); };
      tx.onerror = function () { resolve(); };
    });
  }).catch(function () { });
}
function hid() { return "h" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function pushHistory(entry) {
  GEN.history.unshift(entry);
  var dropped = GEN.history.slice(24);
  GEN.history = GEN.history.slice(0, 24);
  if (IDB_ON) {
    idbPut({ id: entry.id, src: entry.src, params: entry.params || null, ts: Date.now() });
    dropped.forEach(function (d) { if (d.id) idbDel(d.id); });
    try { localStorage.removeItem("lk_gen_history"); } catch (e) { }
  } else {
    saveGenHistory();
  }
  renderGenHistory();
}
function clearHistory() {
  GEN.history = [];
  if (IDB_ON) idbClear();
  try { localStorage.removeItem("lk_gen_history"); } catch (e) { }
  renderGenHistory();
}
function histExportPayload() {
  return {
    app: "kuaipin", type: "gen-history", version: 1,
    exportedAt: new Date().toISOString(),
    gen: GEN.history.map(function (h) { return { id: h.id || null, src: h.src, params: h.params || null }; }),
    anime: animeHistory()
  };
}
function exportGenHistory() {
  var name = "kuaipin-history-" + new Date().toISOString().slice(0, 10) + ".json";
  saveBlob(new Blob([JSON.stringify(histExportPayload())], { type: "application/json" }), name);
  toast(tt("生成历史已导出") + " (" + GEN.history.length + ")");
}
function importGenHistory(file) {
  if (!file) return;
  var rd = new FileReader();
  rd.onload = function () {
    try {
      var data = JSON.parse(rd.result);
      if (!data || data.type !== "gen-history" || (!Array.isArray(data.gen) && !Array.isArray(data.anime))) throw new Error("bad file");
      var added = 0;
      if (Array.isArray(data.gen) && data.gen.length) {
        var seen = {};
        GEN.history.forEach(function (h) { if (h.src) seen[h.src] = 1; });
        var fresh = [];
        data.gen.forEach(function (h) {
          if (!h || typeof h.src !== "string" || !h.src || h.src.length > 40000000) return;
          if (seen[h.src]) return;
          seen[h.src] = 1;
          fresh.push({ id: (typeof h.id === "string" && h.id) ? h.id : hid(), src: h.src, params: h.params || null });
        });
        if (fresh.length) {
          var merged = GEN.history.concat(fresh).slice(0, 24);
          var kept = merged.slice(GEN.history.length);
          GEN.history = merged;
          if (IDB_ON) {
            kept.forEach(function (h, i) { idbPut({ id: h.id, src: h.src, params: h.params || null, ts: Date.now() - 1000 - i }); });
            try { localStorage.removeItem("lk_gen_history"); } catch (e) { }
          } else saveGenHistory();
          added += kept.length;
        }
      }
      if (Array.isArray(data.anime) && data.anime.length) {
        var cur = animeHistory();
        var seenA = {};
        cur.forEach(function (x) { if (x.src) seenA[x.src] = 1; });
        var freshA = [];
        data.anime.forEach(function (x) {
          if (!x || typeof x.src !== "string" || !x.src || x.src.length > 40000000) return;
          if (seenA[x.src]) return;
          seenA[x.src] = 1;
          freshA.push({ src: x.src, label: typeof x.label === "string" ? x.label : "", t: typeof x.t === "number" ? x.t : Date.now() });
        });
        if (freshA.length) {
          var mergedA = cur.concat(freshA).slice(0, 12);
          var keptA = mergedA.slice(cur.length);
          try { localStorage.setItem("lk_anime_history", JSON.stringify(mergedA)); } catch (e) { }
          added += keptA.length;
          var el = $("#aGenHistory"); if (el) el.innerHTML = animeHistoryHTML();
        }
      }
      renderGenHistory();
      toast(added ? (tt("已导入") + " " + added + " " + tt("条生成历史")) : "没有新的历史可导入（已存在或为空）");
    } catch (e) {
      toast("导入失败：不是有效的历史文件");
    }
  };
  rd.readAsText(file);
}
function pickHistoryFile() {
  var inp = document.createElement("input");
  inp.type = "file";
  inp.accept = ".json,application/json";
  inp.onchange = function () { importGenHistory(inp.files && inp.files[0]); };
  inp.click();
}
function loadHistoryIDB() {
  if (!IDB_ON) return;
  idbAll().then(function (rows) {
    if (rows === null) return;
    if (!rows.length && GEN.history.length) {
      GEN.history.forEach(function (h, i) {
        if (!h.id) h.id = hid() + i;
        idbPut({ id: h.id, src: h.src, params: h.params || null, ts: Date.now() - i });
      });
      try { localStorage.removeItem("lk_gen_history"); } catch (e) { }
    } else if (rows.length) {
      GEN.history = rows.map(function (r) { return { id: r.id, src: r.src, params: r.params || null }; }).slice(0, 24);
    }
    if ($("#genHistory")) renderGenHistory();
  });
}
loadHistoryIDB();
function historyThumb(src) {
  return new Promise(function (resolve) {
    var im = new Image();
    im.onload = function () {
      try {
        var w = 512, h = Math.max(1, Math.round(im.naturalHeight * w / im.naturalWidth));
        var c = document.createElement("canvas"); c.width = w; c.height = h;
        c.getContext("2d").drawImage(im, 0, 0, w, h);
        resolve(c.toDataURL("image/jpeg", 0.82));
      } catch (e) { resolve(null); }
    };
    im.onerror = function () { resolve(null); };
    im.src = src;
  });
}

/* 画风预设（本站自拟文案，选中后追加到出图提示词末尾） */
var GEN_STYLES = {
  "": { label: "无预设（跟随参考图）", text: "" },
  photo: { label: "写实写真", text: "整体风格：写实摄影，真实皮肤质感与自然光影，85mm 人像镜头浅景深。", textEn: "Overall style: realistic photography, real skin texture and natural light, 85mm portrait lens, shallow depth of field." },
  magazine: { label: "时尚杂志", text: "整体风格：时尚杂志大片质感，影棚布光，高级感构图，色彩克制。", textEn: "Overall style: fashion-magazine editorial, studio lighting, refined composition, restrained colors." },
  film: { label: "复古胶片", text: "整体风格：复古胶片摄影，轻微颗粒，暖色调，柔和的褪色感。", textEn: "Overall style: vintage film photography, slight grain, warm tones, softly faded look." },
  guofeng: { label: "国风古韵", text: "整体风格：东方国风美学，含蓄雅致，传统元素与现代审美融合。", textEn: "Overall style: oriental Chinese aesthetics, subtle and elegant, traditional elements blended with modern taste." },
  street: { label: "街头潮流", text: "整体风格：街头潮流摄影，真实城市背景，自然抓拍感，年轻有活力。", textEn: "Overall style: street-style photography, real city background, candid feel, young and energetic." },
  sweet: { label: "甜美清新", text: "整体风格：甜美清新，明亮柔光，清透色调，少女感。", textEn: "Overall style: sweet and fresh, bright soft light, clear tones, youthful charm." },
  cool: { label: "冷艳高级", text: "整体风格：冷艳高级感，低饱和冷色调，利落线条，气场强。", textEn: "Overall style: cool, high-end feel, low-saturation cool tones, sharp lines, strong presence." },
  anime: { label: "日系插画", text: "整体风格：日系精致插画，干净线条，通透色彩，动漫立绘质感。", textEn: "Overall style: refined Japanese illustration, clean lines, clear colors, anime character-art feel." },
  game: { label: "2.5D 游戏原画", text: "整体风格：2.5D 游戏原画立绘，精致厚涂，角色展示感，背景简洁。", textEn: "Overall style: 2.5D game concept art, refined painterly rendering, character showcase feel, simple background." },
  figure: { label: "3D 潮玩手办", text: "整体风格：3D 潮玩手办质感，盲盒公仔比例，树脂材质，柔和棚拍光。", textEn: "Overall style: 3D designer-toy figure look, blind-box proportions, resin material, soft studio light." },
  sheet: { label: "角色设定集", text: "整体风格：角色设定集立绘，纯白背景，正面站姿，全身完整入镜，无场景元素。" }
};

/* 身材预设（2026-11-07 用户拍板）：写实生成此前对身材只字未提、模型照姿势图与想象自由发挥；预设把头身比/身高感/肩腰写成明确描述进提示词 */
var GEN_BODIES = {
  "": { label: "不指定（跟随姿势图）", text: "", textEn: "" },
  natural: { label: "匀称自然", text: "身材：匀称自然，头身比约 1:7.5，肩宽适中，腰线清晰，四肢比例协调，体态健康。", textEn: "Body: balanced and natural, head-to-body ratio about 1:7.5, moderate shoulder width, a defined waistline, well-proportioned limbs, healthy posture." },
  tall: { label: "高挑修长", text: "身材：高挑修长，有约 172cm 的身高感，头身比约 1:8，腿长腰细，肩颈线条优美，体态挺拔。", textEn: "Body: tall and slender, the presence of about 172cm in height, head-to-body ratio about 1:8, long legs and a slim waist, elegant neck and shoulder lines, upright posture." },
  petite: { label: "娇小", text: "身材：娇小玲珑，有约 158cm 的身高感，头身比约 1:6.5，骨架小巧，四肢纤细，比例协调。", textEn: "Body: petite and delicate, the presence of about 158cm in height, head-to-body ratio about 1:6.5, a small frame, slim limbs, well-balanced proportions." },
  curvy: { label: "丰满曲线", text: "身材：丰满有曲线，胸腰臀比例分明，腰肢纤细，曲线流畅，健康性感而不臃肿。", textEn: "Body: voluptuous and curvy, clear bust-waist-hip proportions, a slim waist, smooth curves, healthy and attractive, never bulky." },
  slim: { label: "纤细骨感", text: "身材：纤细骨感，骨架清瘦，锁骨分明，四肢细长，体态轻盈。", textEn: "Body: slim and slight, a lean frame, defined collarbones, long thin limbs, a light and delicate build." },
  broad: { label: "宽肩挺拔", text: "身材：高大挺拔，肩宽背厚，头身比约 1:8，身姿挺拔，站姿有力量感。", textEn: "Body: tall and upright, broad shoulders and a strong back, head-to-body ratio about 1:8, an upright stance with a sense of strength." },
  athletic: { label: "健美运动", text: "身材：健美有运动感，肌肉线条清晰紧致但不夸张，体脂低，体态有力量而灵活。", textEn: "Body: athletic and fit, defined and toned muscle lines without exaggeration, low body fat, a strong yet agile build." },
  __custom__: { label: "自定义…", text: "", textEn: "" }
};
var GEN_PROP_ANCHOR = "人物比例务必自然真实：头身比协调，头部大小与身体相称，脖子长度正常，肩颈线条自然流畅，手臂和腿的长度比例真实，避免头大身小、四肢过长或过短、关节位置错误。";
var GEN_PROP_ANCHOR_EN = "Keep the body proportions natural and realistic: a balanced head-to-body ratio, head size in proportion to the body, a normal neck length, smooth natural shoulder and neck lines, and realistic arm and leg lengths — avoid an oversized head, overly long or short limbs, or misplaced joints.";

var DEFAULT_GEN_MODEL = "tt-image-2.5"; /* 默认出图模型（2026-11-02 用户指定 tt 2.5） */
var GEN_MODELS = {
  "banana-2":   { label: "纳米香蕉 2 · 快（草稿首选）", name: "纳米香蕉 2", iconImg: "assets/icons/banana.svg", hint: "约 ⚡0.11/次（实测最高价取约数，2026-10-27）", short: "速度快，适合先打草稿看构图", tag: "约 ⚡0.11/次", priceBtn: "约 ⚡0.11/次" },
  "banana-pro": { label: "纳米香蕉 Pro · 高清", name: "纳米香蕉 Pro", iconImg: "assets/icons/banana.svg", hint: "约 ⚡0.13/次（实测最高价取约数，2026-10-27）", short: "画质最高，细节最稳，出成品用", tag: "约 ⚡0.13/次", priceBtn: "约 ⚡0.13/次" },
  "doubao-seedream-5-0-260128": { label: "Seedream 5.0 · 豆包", name: "Seedream 5.0", iconImg: "assets/icons/jimeng.svg", hint: "新模型，价格未实测（2026-11-07 加入）", short: "字节豆包图像模型，细节细腻", tag: "价格未实测", priceBtn: "价格未实测" },
  "tt-image-2.5": { label: "TT Image 2.5 · 最便宜", name: "TT Image 2.5", iconImg: "assets/icons/tt.svg", hint: "约 ⚡0.03/次（实测最高价取约数，2026-10-27）", short: "价格最低，日常出图够用", tag: "约 ⚡0.03/次", priceBtn: "约 ⚡0.03/次" },
  "tt-image-2":   { label: "TT Image 2", name: "TT Image 2", iconImg: "assets/icons/tt.svg", hint: "约 ⚡0.04/次（实测最高价取约数，2026-10-27）", short: "速度与画质均衡", tag: "约 ⚡0.04/次", priceBtn: "约 ⚡0.04/次" }
};

function getSK() {
  var el = $("#skInput");
  if (el) return el.value.trim();
  try { return (localStorage.getItem("lk_sk") || "").trim(); } catch (e) { return ""; }
}
function setSkStatus(msg, ok) {
  var el = $("#skStatus");
  if (el) { el.dataset.status = "1"; el.textContent = msg; el.style.color = ok === true ? "#2f7d3a" : (ok === false ? "#c22" : ""); }
}
function initKeybar() {
  var saved = "";
  try { saved = localStorage.getItem("lk_sk") || ""; } catch (e) { }
  var input = $("#skInput");
  if (!input) return;
  if (saved) { input.value = saved; setSkStatus("已载入保存在本机的密钥，可到「一键生图」直接出图。", true); }
  initApiModes();
  input.addEventListener("input", function () { refreshGenGoBtn(); });
  input.addEventListener("change", function () {
    var v = input.value.trim();
    try {
      if (v && $("#skRemember").checked) localStorage.setItem("lk_sk", v);
      else localStorage.removeItem("lk_sk");
    } catch (e) { }
  });
  var tutL = $("#tutLink");
  if (tutL) tutL.onclick = function (e) { e.preventDefault(); switchLib("tutorial"); };
  var miniGo = $("#apiMiniGo");
  if (miniGo) miniGo.onclick = function () { enterApp("settings"); };
  refreshApiMini();
  var skShow = $("#skShow");
  if (skShow) skShow.onclick = function () {
    input.type = input.type === "password" ? "text" : "password";
    skShow.textContent = tt(input.type === "password" ? "显示" : "隐藏");
  };
  $("#skClear").onclick = function () {
    input.value = "";
    try { localStorage.removeItem("lk_sk"); localStorage.removeItem("lk_balance_brief"); } catch (e) { }
    refreshGenCfgBar();
    setSkStatus("已清除保存在本机的密钥。", null);
  };
  $("#skVerify").onclick = function () {
    var sk = getSK();
    if (!sk) { setSkStatus("先粘贴密钥再验证。", false); input.focus(); return; }
    setSkStatus("验证中…", null);
    fetch(getApiBase() + "/api/v1/skills/balance", { headers: { "Authorization": "Bearer " + sk } })
      .then(function (r) { return r.text().then(function (t) { return { status: r.status, text: t }; }); })
      .then(function (res) {
        if (res.status === 200) {
          var brief = res.text.slice(0, 160);
          try { var bb = fmtBalBrief(res.text); if (bb) localStorage.setItem("lk_balance_brief", bb); else localStorage.removeItem("lk_balance_brief"); } catch (e) { }
          refreshGenCfgBar();
          setSkStatus("密钥有效 ✓" + (fmtBalBrief(res.text) ? " 当前余额：" + fmtBalBrief(res.text) : ""), true);
          try { if ($("#skRemember").checked) localStorage.setItem("lk_sk", sk); } catch (e) { }
        } else {
          setSkStatus("验证失败（HTTP " + res.status + "）：" + res.text.slice(0, 160), false);
        }
      })
      .catch(function (err) { setSkStatus("验证请求失败：" + err.message, false); });
  };
}

function initApiModes() {
  var pA = $("#apiPaneAiling"), pC = $("#apiPaneCustom");
  if (!pA || !pC) return;
  /* 2026-11-01：直接出图默认用爱灵——把此前存过的接口模式一次性重置（之后手动切换照常记住） */
  try {
    if (!localStorage.getItem("lk_ailing_default_v1")) {
      localStorage.removeItem("lk_api_mode");
      localStorage.setItem("lk_ailing_default_v1", "1");
    }
  } catch (e) { }
  var proto = $("#cuProtocol"), base = $("#cuBase"), key = $("#cuKey"), model = $("#cuModel"),
      list = $("#cuModelList"), proxy = $("#cuProxy"), hint = $("#cuHint"), status = $("#cuStatus");
  /* 五个接口卡片（2026-11-07 用户定：取消推荐/自定义二分，爱灵居首、只需填密钥，其余四个填地址/Key/模型） */
  var pcards = $("#apiProtoCards");
  if (pcards) {
    var PCARD = {
      ailing: { g: "爱", c: "#4F46E5", n: "爱灵", s: "只需填密钥" },
      gemini: { g: "G", c: "#4796E3", n: "Gemini", s: "Google 原生协议" },
      gpt: { g: "O", c: "#10A37F", n: "OpenAI 兼容", s: "GPT Image" },
      qwen: { g: "千", c: "#615CED", n: "千问", s: "阿里云百炼" },
      doubao: { g: "豆", c: "#1664FF", n: "豆包", s: "火山方舟" }
    };
    pcards.innerHTML = Object.keys(PCARD).map(function (k) {
      var d = PCARD[k];
      return '<button type="button" class="pcard" data-proto="' + k + '"><span class="pc-ico" style="background:' + d.c + '">' + d.g + '</span><span class="pc-tx"><b>' + tt(d.n) + '</b><small>' + tt(d.s) + "</small></span></button>";
    }).join("");
    pcards.querySelectorAll(".pcard").forEach(function (b) {
      b.onclick = function () { setApiProto(b.dataset.proto); };
    });
  }
  var cuShow = $("#cuShow");
  if (cuShow) cuShow.onclick = function () {
    key.type = key.type === "password" ? "text" : "password";
    cuShow.textContent = tt(key.type === "password" ? "显示" : "隐藏");
  };
  function fillForm() {
    var store = loadCustomStore();
    var p = store.active || "gemini";
    var meta = CUSTOM_PROTOCOLS[p];
    var saved = (store.providers && store.providers[p]) || {};
    proto.value = p;
    base.value = saved.base || "";
    base.placeholder = p === "lk" ? (LANG === "en" ? "API base (optional — built-in platform base)" : "接口地址（可留空，用平台内置地址）") : (LANG === "en" ? "API base (default " + meta.base + ")" : "接口地址（默认 " + meta.base + "）");
    key.value = saved.key || "";
    model.value = saved.model || "";
    model.placeholder = LANG === "en" ? "Model code (default " + meta.defModel + ")" : "模型代码（默认 " + meta.defModel + "）";
    list.innerHTML = meta.models.map(function (mm) { return '<option value="' + mm + '"></option>'; }).join("");
    proxy.checked = saved.useProxy != null ? !!saved.useProxy : !!meta.proxy;
    var ew = $("#cuExtWrap"), ext = saved.ext || {};
    if (ew) {
      if (p === "qwen") ew.innerHTML = '<label class="kb-remember"><input type="checkbox" id="cuExtPE"' + (ext.promptExtend === false ? "" : " checked") + '> 智能改写提示词（关掉则更贴原话）</label>';
      else if (p === "gpt") ew.innerHTML = '<label class="fld">出图质量 <select id="cuExtQ">' + [["auto", "自动"], ["high", "高"], ["medium", "中"], ["low", "低"]].map(function (q) { return '<option value="' + q[0] + '"' + ((ext.quality || "auto") === q[0] ? " selected" : "") + ">" + q[1] + "</option>"; }).join("") + "</select></label>";
      else ew.innerHTML = "";
    }
    hint.textContent = tt(meta.hint);
    status.textContent = "";
  }
  proto.onchange = function () {
    var store = loadCustomStore();
    store.active = proto.value;
    saveCustomStore(store);
    fillForm();
  };
  $("#cuSave").onclick = function () {
    var store = loadCustomStore();
    if (!store.providers) store.providers = {};
    var ext2 = {};
    var peEl = $("#cuExtPE"); if (peEl) ext2.promptExtend = !!peEl.checked;
    var qEl = $("#cuExtQ"); if (qEl) ext2.quality = qEl.value;
    store.providers[proto.value] = {
      base: base.value.trim().replace(/\/+$/, ""),
      key: key.value.trim(),
      model: model.value.trim(),
      useProxy: !!proxy.checked,
      ext: ext2
    };
    store.active = proto.value;
    saveCustomStore(store);
    var c = getCustomApi();
    status.textContent = "已保存 ✓ 生成时走这个接口：" + c.meta.name + " · " + c.model + "（" + (proto.value === "lk" ? "平台内置地址" : c.base) + "）";
    status.style.color = "#2f7d3a";
    refreshGenCfgBar();
  };
  apiProtoUI = function () {
    var cur = currentProto();
    var st = loadCustomStore();
    if (cur !== "ailing" && st.active !== cur) { st.active = cur; saveCustomStore(st); }
    pA.style.display = cur === "ailing" ? "" : "none";
    pC.style.display = cur === "ailing" ? "none" : "";
    if (cur !== "ailing") fillForm();
    if (pcards) pcards.querySelectorAll(".pcard").forEach(function (c) { c.classList.toggle("on", c.dataset.proto === cur); });
  };
  apiProtoUI();
}

var GEN_RATIOS = [
  { v: "3:4", t: "竖图", u: "小红书首选", cls: "p34" },
  { v: "1:1", t: "方图", u: "头像 / 商品", cls: "sq" },
  { v: "2:3", t: "竖图", u: "海报", cls: "p23" },
  { v: "4:5", t: "竖图", u: "信息流", cls: "p45" },
  { v: "9:16", t: "竖屏", u: "短视频封面", cls: "p916" },
  { v: "16:9", t: "横屏", u: "视频封面", cls: "l169" }
];
var GEN_TIERS = [
  { v: "0.5K", t: "草稿", u: "最快最省" },
  { v: "1K", t: "标准", u: "日常够用" },
  { v: "2K", t: "高清", u: "更细更贵" }
];

function genPanelHTML() {
  var modelOpts = Object.keys(GEN_MODELS).map(function (k) {
    return '<option value="' + k + '">' + tt(GEN_MODELS[k].label) + "</option>";
  }).join("");
  var cards = Object.keys(GEN_MODELS).map(function (k) {
    var m = GEN_MODELS[k];
    return '<button type="button" class="mcard" data-mcard="' + k + '"><img class="mc-icon" src="' + m.iconImg + '" alt=""><span class="mc-name">' + esc(tt(m.name)) + '</span><span class="mc-price">' + esc(LANG === "en" ? tt(m.tag).replace("/次起", " per gen") : m.tag) + "</span></button>";
  }).join("") + '<button type="button" class="mcard" data-mcard="__custom__"><svg class="mc-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="#E2E8F0"/><path d="M12 8v8M8 12h8" stroke="#64748B" stroke-width="2" stroke-linecap="round"/></svg><span class="mc-name">' + tt("其他模型") + '</span><span class="mc-price">' + tt("按该模型计费") + '</span></button>';
  var ratioChips = GEN_RATIOS.map(function (r) {
    return '<button type="button" class="rchip" data-ratio="' + r.v + '"><span class="rshape ' + r.cls + '"></span><span class="rt">' + r.v + " " + tt(r.t) + '</span><span class="ru">' + tt(r.u) + "</span></button>";
  }).join("");
  var tiers = GEN_TIERS.map(function (t) {
    return '<button type="button" class="tier" data-tier="' + t.v + '"><b>' + tt(t.t) + "</b><span>" + tt(t.u) + "</span></button>";
  }).join("");
  return '<div class="genpanel rail-card">'
    + '<div class="gen-h"><b>' + tt("直接出图") + '</b><span id="genCfgBar" class="gen-cfgchip"></span></div>'
    + '<div class="gen-sec"><div class="gen-sec-t">' + tt("选模型") + '</div>'
    + '<div id="genModelCards" class="modelcards">' + cards + "</div>"
    + '<div id="genModelChip" class="gen-modelcard-ro" style="display:none"></div>'
    + '<select id="genModel" class="gen-hidden">' + modelOpts + '<option value="__custom__">' + tt("其他模型（填代码）…") + "</option></select>"
    + '<input id="genModelCustom" type="text" placeholder="Model code, e.g. banana-2" style="display:none;min-width:200px;margin-top:8px">'
    + "</div>"
    + '<div class="gen-sec gen-sec-flex">'
    + '<div class="gen-subsec"><div class="gen-sec-t">' + tt("画面比例") + '</div><div class="ratiochips">' + ratioChips + '</div><select id="genRatio" class="gen-hidden"><option value="3:4">3:4</option><option value="1:1">1:1</option><option value="2:3">2:3</option><option value="4:5">4:5</option><option value="9:16">9:16</option><option value="16:9">16:9</option></select></div>'
    + '<div class="gen-subsec"><div class="gen-sec-t">' + tt("出图档位") + '</div><div class="tiers">' + tiers + '</div><select id="genSize" class="gen-hidden"><option value="1K">1K</option><option value="2K">2K</option><option value="0.5K">0.5K</option></select></div>'
    + "</div>"
    + '<div class="gen-sec"><div class="gen-sec-t">' + tt("更多设置") + '</div>'
    + '<div class="gen-row gen-duo"><label>' + tt("画风") + ' <select id="genStyle">' + Object.keys(GEN_STYLES).map(function (k) { return '<option value="' + k + '">' + tt(GEN_STYLES[k].label) + "</option>"; }).join("") + "</select></label>"
    + '<label>' + tt("身材") + ' <select id="genBody">' + Object.keys(GEN_BODIES).map(function (k) { return '<option value="' + k + '">' + tt(GEN_BODIES[k].label) + "</option>"; }).join("") + "</select></label></div>"
    + '<div class="gen-row"><input id="genBodyCustom" type="text" aria-label="' + tt("自定义身材描述，如：身高165、腿长腰细") + '" placeholder="' + tt("自定义身材描述，如：身高165、腿长腰细") + '" style="display:none"></div>'
    + '<div class="gen-row"><input id="genExtra" type="text" aria-label="' + tt("补充要求：场景 / 背景 / 氛围（可选）") + '" placeholder="' + tt("补充要求：场景 / 背景 / 氛围（可选）") + '"></div>'
    + '<div class="gen-row"><label class="gen-upload">' + tt("添加参考图（可多选）") + ' <input type="file" id="genExtraFiles" accept="image/*" multiple hidden></label>'
    + '<input id="genExtraUrl" type="text" aria-label="' + tt("或粘贴图片链接，回车添加") + '" placeholder="' + tt("或粘贴图片链接，回车添加") + '" style="flex:1;min-width:180px"></div>'
    + '<div id="genExtras" class="gen-extras"></div>'
    + "</div>"
    + '<div class="gen-actions"><div class="gen-row"><button class="gen-go" id="genGo">' + tt("生成成品图") + '</button>'
    + '<a id="genOrigBtn" class="gen-orig" href="#" target="_blank" rel="noopener" download hidden>' + tt("打开 / 下载原图") + '</a>'
    + '<span id="genStatus" class="gen-status">' + tt("请勿重复点击，会重复扣费") + '</span></div>'
    + '<div id="genRisk" class="gen-risk"></div>'
    + '<div id="genRetry" class="gen-retry"></div></div>'
    + "</div>";
}

function renderExtras() {
  var box = $("#genExtras");
  if (!box) return;
  if (!GEN.extraImages.length) { box.innerHTML = ""; return; }
  box.innerHTML = GEN.extraImages.map(function (src, i) {
    return '<span class="gen-extra"><img src="' + src + '" alt="参考图 ' + (i + 4) + '"><button type="button" data-xi="' + i + '" title="移除">×</button></span>';
  }).join("");
  box.querySelectorAll("button[data-xi]").forEach(function (b) {
    b.onclick = function () { GEN.extraImages.splice(parseInt(b.dataset.xi, 10), 1); renderExtras(); };
  });
}

function bindGenPanel() {
  var exFiles = $("#genExtraFiles");
  if (exFiles) exFiles.onchange = function () {
    Array.prototype.forEach.call(exFiles.files || [], function (f) {
      if (GEN.extraImages.length >= 6) return;
      var rd = new FileReader();
      rd.onload = function () { GEN.extraImages.push(rd.result); renderExtras(); };
      rd.readAsDataURL(f);
    });
  };
  var exUrl = $("#genExtraUrl");
  if (exUrl) exUrl.addEventListener("keydown", function (e) {
    if (e.key !== "Enter") return;
    var v = exUrl.value.trim();
    if (v && GEN.extraImages.length < 6) { GEN.extraImages.push(v); exUrl.value = ""; renderExtras(); }
  });
  renderExtras();
  var gpDrag = document.querySelector(".genpanel");
  if (gpDrag) {
    gpDrag.addEventListener("dragover", function (e) { e.preventDefault(); gpDrag.classList.add("drag"); });
    gpDrag.addEventListener("dragleave", function () { gpDrag.classList.remove("drag"); });
    gpDrag.addEventListener("drop", function (e) {
      e.preventDefault(); gpDrag.classList.remove("drag");
      Array.prototype.forEach.call(e.dataTransfer.files || [], function (f) {
        if (f.type.indexOf("image/") === 0 && GEN.extraImages.length < 6) {
          var rd = new FileReader();
          rd.onload = function () { GEN.extraImages.push(rd.result); renderExtras(); toast("已添加为附加参考图"); };
          rd.readAsDataURL(f);
        }
      });
    });
  }
  if (GEN.lastResult) {
    var rb = $("#genResult");
    if (rb) rb.innerHTML = '<div class="gen-res-t">✅ 上次成品（' + esc(GEN.lastResult.label) + '）</div>'
      + '<img src="' + GEN.lastResult.src + '" alt="上次生成成品图">';
    if (rb) addVideoEntry(rb, GEN.lastResult.src);
  }
  syncGenOrigBtn();
  if (GEN.busy) genStatus("生成中…（切换页面不会中断，好了会回到这里）", false);
  var file = $("#genOwnFace");
  if (file) file.onchange = function () {
    var f = file.files && file.files[0];
    if (!f) return;
    var rd = new FileReader();
    rd.onload = function () { GEN.ownFace = rd.result; GEN.ownFaceName = f.name; renderCombo(); };
    rd.readAsDataURL(f);
  };
  var clear = $("#genOwnClear");
  if (clear) clear.onclick = function () { GEN.ownFace = null; GEN.ownFaceName = ""; renderCombo(); };
  var cfile = $("#genOwnCostume");
  if (cfile) cfile.onchange = function () {
    var f = cfile.files && cfile.files[0];
    if (!f) return;
    var rd = new FileReader();
    rd.onload = function () { GEN.ownCostume = rd.result; GEN.ownCostumeName = f.name; renderCombo(); toast("已换上自带服装，生成时用这张图"); };
    rd.readAsDataURL(f);
  };
  var cclear = $("#genOwnCostumeClear");
  if (cclear) cclear.onclick = function () { GEN.ownCostume = null; GEN.ownCostumeName = ""; GEN.ownCostumeSplit = false; GEN.ownCostumeTop = null; GEN.ownCostumeBottom = null; GEN.ownCostumeShoes = null; renderCombo(); };
  /* 自定义服装三槽：上装 / 下装 / 鞋子（可选）各自上传、各自清除 */
  function bindOwnSplit(id, key, msg) {
    var f = $(id);
    if (f) f.onchange = function () {
      var file = f.files && f.files[0];
      if (!file) return;
      var rd = new FileReader();
      rd.onload = function () { GEN[key] = rd.result; renderCombo(); toast(msg); };
      rd.readAsDataURL(file);
    };
  }
  bindOwnSplit("#genOwnTop", "ownCostumeTop", "已换上自带上装");
  bindOwnSplit("#genOwnBottom", "ownCostumeBottom", "已换上自带下装");
  bindOwnSplit("#genOwnShoes", "ownCostumeShoes", "已换上自带鞋子");
  [["#genOwnTopClear", "ownCostumeTop"], ["#genOwnBottomClear", "ownCostumeBottom"], ["#genOwnShoesClear", "ownCostumeShoes"]].forEach(function (pair) {
    var b = $(pair[0]);
    if (b) b.onclick = function () { GEN[pair[1]] = null; renderCombo(); };
  });
  var hfile = $("#genOwnHair");
  if (hfile) hfile.onchange = function () {
    var f = hfile.files && hfile.files[0];
    if (!f) return;
    var rd = new FileReader();
    rd.onload = function () { GEN.ownHair = rd.result; GEN.ownHairName = f.name; renderCombo(); toast("已换上自带发型，生成时用这张图"); };
    rd.readAsDataURL(f);
  };
  var hclear = $("#genOwnHairClear");
  if (hclear) hclear.onclick = function () { GEN.ownHair = null; GEN.ownHairName = ""; renderCombo(); };
  var pfile = $("#genOwnPose");
  if (pfile) pfile.onchange = function () {
    var f = pfile.files && pfile.files[0];
    if (!f) return;
    var rd = new FileReader();
    rd.onload = function () { GEN.ownPose = rd.result; GEN.ownPoseName = f.name; renderCombo(); toast("已换上自带姿势，生成时用这张图"); };
    rd.readAsDataURL(f);
  };
  var pclear = $("#genOwnPoseClear");
  if (pclear) pclear.onclick = function () { GEN.ownPose = null; GEN.ownPoseName = ""; renderCombo(); };
  var go = $("#genGo");
  if (go) go.onclick = function () { runGeneration(); };
  var gm = $("#genModel"), gmc = $("#genModelCustom");
  if (gm && gmc) gm.onchange = function () {
    gmc.style.display = gm.value === "__custom__" ? "" : "none";
    if (gm.value === "__custom__") gmc.focus();
  };
  refreshGenModeUI();
  /* 出图参数记忆：打开自动恢复，改动即保存 */
  var prefs = loadGenPrefs();
  if (gm && prefs.model) { gm.value = prefs.model; if (gmc) gmc.style.display = prefs.model === "__custom__" ? "" : "none"; }
  else if (gm) { gm.value = DEFAULT_GEN_MODEL; }
  if (gmc && prefs.modelCustom) gmc.value = prefs.modelCustom;
  var grEl = $("#genRatio"), gsEl = $("#genSize"), gtEl = $("#genStyle");
  if (grEl && prefs.ratio) grEl.value = prefs.ratio;
  if (gsEl && prefs.size) gsEl.value = prefs.size;
  if (gtEl && prefs.style != null) gtEl.value = prefs.style;
  var gbEl = $("#genBody"), gbcEl = $("#genBodyCustom");
  if (gbEl && prefs.body != null) gbEl.value = prefs.body;
  if (gbcEl && prefs.bodyCustom) gbcEl.value = prefs.bodyCustom;
  if (gbEl && gbcEl) {
    gbcEl.style.display = gbEl.value === "__custom__" ? "" : "none";
    gbEl.addEventListener("change", function () { gbcEl.style.display = gbEl.value === "__custom__" ? "" : "none"; if (gbEl.value === "__custom__") gbcEl.focus(); });
    gbcEl.addEventListener("input", function () { saveGenPrefs(); });
  }
  [gm, gmc, grEl, gsEl, gtEl, gbEl].forEach(function (el) {
    if (el) el.addEventListener("change", function () { saveGenPrefs(); refreshGenCfgBar(); refreshGenSummary(); });
  });
  if (gmc) gmc.addEventListener("input", function () { refreshGenCfgBar(); refreshGenSummary(); });
  /* v2 控件：模型卡片 / 比例形状块 / 档位段选，值仍存隐藏 select */
  function syncCtl() {
    var gmV = gm ? gm.value : "", grV = grEl ? grEl.value : "", gsV = gsEl ? gsEl.value : "";
    document.querySelectorAll("[data-mcard]").forEach(function (b) { b.classList.toggle("on", b.dataset.mcard === gmV); });
    document.querySelectorAll("[data-ratio]").forEach(function (b) { b.classList.toggle("on", b.dataset.ratio === grV); });
    document.querySelectorAll("[data-tier]").forEach(function (b) { b.classList.toggle("on", b.dataset.tier === gsV); });
    if (gmc) gmc.style.display = (gmV === "__custom__" && apiMode() !== "custom") ? "" : "none";
  }
  document.querySelectorAll("[data-mcard]").forEach(function (b) {
    b.onclick = function () { if (gm) gm.value = b.dataset.mcard; syncCtl(); saveGenPrefs(); refreshGenCfgBar(); refreshGenSummary(); };
  });
  document.querySelectorAll("[data-ratio]").forEach(function (b) {
    b.onclick = function () { if (grEl) grEl.value = b.dataset.ratio; syncCtl(); saveGenPrefs(); refreshGenSummary(); };
  });
  document.querySelectorAll("[data-tier]").forEach(function (b) {
    b.onclick = function () { if (gsEl) gsEl.value = b.dataset.tier; syncCtl(); saveGenPrefs(); refreshGenCfgBar(); };
  });
  [gm, grEl, gsEl].forEach(function (el) { if (el) el.addEventListener("change", syncCtl); });
  syncCtl();
  refreshGenCfgBar();
  refreshGenSummary();
  renderGenHistory();
}


/* ===== 出图配置状态条 / 参数记忆 / 生成摘要（生成配置体验优化） ===== */
function loadGenPrefs() { try { return JSON.parse(localStorage.getItem("lk_gen_prefs") || "{}") || {}; } catch (e) { return {}; } }
/* 默认模型变更迁移（一次性）：此前默认是 banana-2，存量偏好里停在 banana-2 的多为被动默认，统一切到新默认；选了别的模型的视为用户主动选择，不动 */
(function migrateDefaultModel() {
  try {
    if (localStorage.getItem("lk_model_default_v2")) return;
    var p = loadGenPrefs();
    if (p.model === "banana-2") { p.model = DEFAULT_GEN_MODEL; localStorage.setItem("lk_gen_prefs", JSON.stringify(p)); }
    localStorage.setItem("lk_model_default_v2", "1");
  } catch (e) { }
})();
function saveGenPrefs() {
  var p = {}, gm = $("#genModel"), gmc = $("#genModelCustom"), gr = $("#genRatio"), gs = $("#genSize"), gt = $("#genStyle");
  if (gm) p.model = gm.value;
  if (gmc) p.modelCustom = gmc.value.trim();
  if (gr) p.ratio = gr.value;
  if (gs) p.size = gs.value;
  if (gt) p.style = gt.value;
  var gb = $("#genBody"), gbc = $("#genBodyCustom");
  if (gb) p.body = gb.value;
  if (gbc) p.bodyCustom = gbc.value.trim();
  try { localStorage.setItem("lk_gen_prefs", JSON.stringify(p)); } catch (e) { }
}
function currentModelLabel() {
  if (apiMode() === "custom") { var c = getCustomApi(); return c.meta.name + " · " + c.model; }
  var gm = $("#genModel");
  if (!gm) return "";
  if (gm.value === "__custom__") return ($("#genModelCustom").value || "").trim() || (LANG === "en" ? "Other model (no code)" : "其他模型（未填代码）");
  var m = GEN_MODELS[gm.value];
  return m ? tt(m.label) : gm.value;
}
function refreshGenModeUI() {
  var mh = $("#genModeHint"), gm = $("#genModel"), chip = $("#genModelChip"), cards = $("#genModelCards");
  if (!mh && !gm && !chip) return;
  if (apiMode() === "custom") {
    var c = getCustomApi();
    if (mh) mh.textContent = c.protocol === "lk"
      ? (LANG === "en" ? "Currently using a custom API (Ailing-compatible — same protocol as Recommended); the provider bills by its own rules." : "当前走自定义接口（爱灵兼容，与推荐模式同一套协议）；费用由接口方按其规则收取。")
      : (LANG === "en" ? "Currently using a custom API (configured in API Settings); untested by this site, billed by the provider. No third-party key? Switch back to Ailing." : "当前走自定义接口（配置在「接口配置」页）；该接口本站未实测，费用由接口方按其规则收取。没有别家 Key 的话，推荐切回爱灵。");
    if (gm) { gm.disabled = true; gm.title = LANG === "en" ? "In custom mode, the model configured in API Settings is used" : "自定义模式下使用「接口配置」里配置的模型"; }
    if (cards) cards.style.display = "none";
    if (chip) { chip.style.display = ""; chip.innerHTML = (LANG === "en" ? "Current custom API: " : "当前自定义接口：") + "<b>" + esc(c.meta.name) + " · " + esc(c.model) + '</b><button type="button" id="genToLK" class="gen-tolk">' + (LANG === "en" ? "Back to Ailing →" : "切回爱灵 →") + '</button>'; var tb = $("#genToLK"); if (tb) tb.onclick = function () { setApiProto("ailing"); toast(LANG === "en" ? "Switched back to Ailing" : "已切回爱灵"); }; }
  } else {
    if (mh) mh.textContent = tt("用「接口配置」里填好的爱灵密钥，把上面这组脸 / 服装 / 姿势直接生成成品图");
    if (gm) { gm.disabled = false; gm.title = ""; }
    if (cards) cards.style.display = "";
    if (chip) chip.style.display = "none";
  }
}
function refreshGenGoBtn() {
  var go = $("#genGo");
  if (!go || GEN.busy) return;
  updateGenRisk();
  if (apiMode() === "custom") {
    var c = getCustomApi();
    go.textContent = !c.key ? tt("先填好自定义接口的 Key") : (LANG === "en" ? "Generate · billed by the provider" : "生成成品图 · 费用由接口方收取");
    return;
  }
  if (!getSK()) { go.textContent = tt("先填爱灵密钥才能生成"); return; }
  var gm = $("#genModel");
  var pb = gm && GEN_MODELS[gm.value] ? GEN_MODELS[gm.value].priceBtn : "";
  go.textContent = tt("生成成品图") + (pb ? " · " + tt(pb) : "");
}
function refreshGenCfgBar() {
  var bar = $("#genCfgBar");
  if (!bar) return;
  var miss = [], parts = [];
  if (apiMode() === "custom") {
    var c = getCustomApi();
    parts.push((LANG === "en" ? "Custom · " : "自定义 · ") + c.meta.name);
    parts.push((LANG === "en" ? "Model: " : "模型：") + c.model);
    parts.push(c.key ? (LANG === "en" ? "Key ✓ saved" : "Key ✓ 已填") : (LANG === "en" ? "Key ✗ missing" : "Key ✗ 未填"));
    if (!c.key) miss.push(LANG === "en" ? "Custom API key not entered yet" : "自定义接口的 Key 还没填");
    if (!c.model) miss.push(LANG === "en" ? "Model code is empty" : "模型代码为空");
  } else {
    parts.push((LANG === "en" ? "Model: " : "模型：") + currentModelLabel());
    var sk = getSK();
    parts.push(sk ? (LANG === "en" ? "Key ✓ saved" : "密钥 ✓ 已填") : (LANG === "en" ? "Key ✗ missing" : "密钥 ✗ 未填"));
    if (!sk) miss.push(LANG === "en" ? "Ailing key not entered yet" : "爱灵密钥还没填");
    var bal = "";
    try { bal = fmtBalBrief(localStorage.getItem("lk_balance_brief") || ""); } catch (e) { }
    if (bal) parts.push((LANG === "en" ? "Balance: " : "余额：") + bal);
  }
  bar.className = "gen-cfgchip" + (miss.length ? " warn" : "");
  bar.innerHTML = parts.map(function (t) { return "<span>" + esc(t) + "</span>"; }).join('<span class="cfg-sep">·</span>')
    + (miss.length ? '<b class="cfg-miss">' + (LANG === "en" ? "Missing: " : "还差：") + esc(miss.join(LANG === "en" ? ", " : "、")) + '</b><button type="button" class="cfg-go" id="genCfgGo">' + (LANG === "en" ? "Set it up →" : "去配置 →") + '</button>' : "");
  var go = $("#genCfgGo");
  if (go) go.onclick = function () { enterApp("settings"); };
  refreshGenGoBtn();
  refreshApiMini();
  syncLkModelSel();
}
function syncLkModelSel() {
  var s = $("#lkModelSel");
  if (!s) return;
  var p = loadGenPrefs();
  var v = (p.model && (GEN_MODELS[p.model] || p.model === "__custom__")) ? p.model : DEFAULT_GEN_MODEL;
  if (s.value !== v) s.value = v;
  var c = $("#lkModelCustom");
  if (c) {
    c.style.display = v === "__custom__" ? "" : "none";
    if (v === "__custom__" && p.modelCustom != null && c.value !== p.modelCustom) c.value = p.modelCustom;
  }
}
function refreshApiMini() {
  var el = $("#apiMiniStatus");
  if (!el) return;
  if (apiMode() === "custom") {
    var c = getCustomApi();
    el.textContent = c.meta.name + "｜" + (c.key ? "Key 已保存" : "还没填 Key") + "｜模型 " + (c.model || "未填");
  } else {
    var sk = getSK();
    var bal = "";
    try { bal = fmtBalBrief(localStorage.getItem("lk_balance_brief") || ""); } catch (e) { }
    el.textContent = "爱灵｜" + (sk ? "密钥已保存" : "还没填密钥") + (bal ? "｜余额 " + bal : "");
  }
}
function fmtBalBrief(raw) {
  if (!raw) return "";
  var t = String(raw).trim();
  if (t.charAt(0) === "{") {
    try {
      var j = JSON.parse(t);
      if (j && typeof j.balance !== "undefined") return j.balance + " " + (j.unit || "算力");
      if (j && j.api_key_quota && typeof j.api_key_quota.used !== "undefined") return "已用 " + j.api_key_quota.used;
      return "";
    } catch (e) { return ""; }
  }
  return t.slice(0, 40);
}
function syncGenOrigBtn() {
  var b = $("#genOrigBtn");
  if (!b) return;
  if (GEN.lastResult && GEN.lastResult.src) { b.setAttribute("href", GEN.lastResult.src); b.hidden = false; }
  else b.hidden = true;
}
function refreshGenSummary() {
  var el = $("#genSummary");
  if (!el) return;
  var x;
  try { x = comboParts(); } catch (e) { el.textContent = ""; return; }
  var st = $("#genStyle");
  var stLabel = st && GEN_STYLES[st.value] ? GEN_STYLES[st.value].label : "";
  var EN = LANG === "en";
  var bits = [(EN ? "Face " : "脸 ") + (GEN.ownFace ? (EN ? "own photo" : "自有照片") : x.f.id)];
  if (x.h) bits.push((EN ? "Hair " : "发型 ") + x.h.id);
  bits.push((EN ? "Outfit " : "服装 ") + (splitCostumeActive() ? (EN ? "own outfit (top + bottom)" : "自带服装·上下装") : (ownCostumeActive() ? (EN ? "own outfit" : "自带服装") : (EN ? ((x.cCatEn ? x.cCatEn + " · " : "") + (x.cEn ? x.cEn.split(", ").slice(0, 3).join(" · ") : x.c.id)) : (x.cZh || x.c.id)))), (EN ? "Pose " : "姿势 ") + (EN ? ((catEN(x.p.cat) || "Pose") + " · " + x.p.id) : (x.p.zh || x.p.id)));
  el.textContent = (EN ? "This generation: " : "本次生成：") + bits.join(" · ") + " ｜ " + currentModelLabel()
    + " · " + ($("#genRatio") ? $("#genRatio").value : "") + " · " + ($("#genSize") ? $("#genSize").value : "")
    + (st && st.value ? " · " + (EN ? "Style " : "画风 ") + (EN ? tt(stLabel) : stLabel) : "")
    + (function () { var bd = $("#genBody"); if (!bd || !bd.value) return ""; var bl = bd.value === "__custom__" ? (($("#genBodyCustom") || {}).value || "").trim() : (GEN_BODIES[bd.value] ? GEN_BODIES[bd.value].label : ""); return bl ? " · " + (EN ? "Body " : "身材 ") + (EN ? tt(bl) : bl) : ""; })();
}
function refillFromHistory(i) {
  var h = GEN.history[i];
  if (!h || !h.params) return;
  var pr = h.params;
  if (pr.mats) {
    var mf = data("face").items.filter(function (v) { return v.id === pr.mats.f; })[0];
    var mc = data("costume").items.filter(function (v) { return v.id === pr.mats.c; })[0] || (cache.moutfit ? data("moutfit").items.filter(function (v) { return v.id === pr.mats.c; })[0] : null);
    if (mc && mc.id.indexOf("MOUT") === 0) COMBO.costumeLib = "moutfit";
    var mp = data("pose").poses.filter(function (v) { return v.key === pr.mats.p; })[0] || (cache.mpose ? data("mpose").poses.filter(function (v) { return v.key === pr.mats.p; })[0] : null);
    if (mp && mp.key.indexOf("MP") === 0) COMBO.poseLib = "mpose";
    var mh = pr.mats.h ? (data("hair").items.filter(function (v) { return v.id === pr.mats.h; })[0] || (cache.mhair ? data("mhair").items.filter(function (v) { return v.id === pr.mats.h; })[0] : null)) : null;
    if (mh && mh.id.indexOf("MHAIR") === 0) COMBO.hairLib = "mhair";
    if (mf && !pr.mats.ownF) { COMBO.face = mf; GEN.ownFace = null; GEN.ownFaceName = ""; }
    if (mc && !pr.mats.ownC) { COMBO.costume = mc; GEN.ownCostume = null; GEN.ownCostumeName = ""; GEN.ownCostumeSplit = false; GEN.ownCostumeTop = null; GEN.ownCostumeBottom = null; GEN.ownCostumeShoes = null; }
    if (mp) COMBO.pose = mp;
    COMBO.hair = mh || null;
    if (S.lib === "combo") renderCombo();
  }
  if (pr.mode && pr.mode !== apiMode()) {
    setApiProto(pr.mode === "custom" ? customActiveProto() : "ailing");
  }
  var gm = $("#genModel"), gmc = $("#genModelCustom"), gr = $("#genRatio"), gs = $("#genSize"), gt = $("#genStyle"), ge = $("#genExtra");
  if (gm && pr.modelSel) { gm.value = pr.modelSel; if (gmc) gmc.style.display = pr.modelSel === "__custom__" ? "" : "none"; }
  if (gmc && pr.modelCustom) gmc.value = pr.modelCustom;
  if (gr && pr.ratio) gr.value = pr.ratio;
  if (gs && pr.size) gs.value = pr.size;
  if (gt && pr.style != null) gt.value = pr.style;
  if (ge && pr.extra) ge.value = pr.extra;
  var gb2 = $("#genBody"), gbc2 = $("#genBodyCustom");
  if (gb2 && pr.body != null) { gb2.value = pr.body; if (gbc2) gbc2.style.display = pr.body === "__custom__" ? "" : "none"; }
  if (gbc2 && pr.bodyCustom) gbc2.value = pr.bodyCustom;
  saveGenPrefs(); refreshGenCfgBar(); refreshGenSummary();
  genStatus("已按这条历史记录恢复搭配与参数（素材 / 模型 / 比例 / 画风），核对后点「生成成品图」即可。", false);
  var gp = document.querySelector(".genpanel");
  if (gp) gp.scrollIntoView({ behavior: "smooth", block: "start" });
}

function genStatus(msg, isErr) {
  var el = $("#genStatus");
  if (el) { el.textContent = msg; el.style.color = isErr ? "#c22" : ""; }
}

function blobToDataURL(blob) {
  return new Promise(function (resolve, reject) {
    var rd = new FileReader();
    rd.onload = function () { resolve(rd.result); };
    rd.onerror = function () { reject(new Error("图片读取失败")); };
    rd.readAsDataURL(blob);
  });
}
function fetchAsDataURL(url, fallbackUrl) {
  return fetch(url).then(function (r) {
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.blob();
  }).then(blobToDataURL).catch(function (err) {
    if (fallbackUrl && fallbackUrl !== url) return fetch(fallbackUrl).then(function (r) { return r.blob(); }).then(blobToDataURL);
    throw new Error("取原图失败（" + url + "）：" + err.message);
  });
}

/* 提示词净化：分类/描述里的敏感字眼容易触发某些生成站的文本审核，换成中性说法（姿势与服装细节主要靠参考图承载，文字降敏感不伤效果） */
function sanitizeGenText(s) {
  return String(s || "")
    .replace(/胸线强调/g, "上身线条")
    .replace(/性感/g, "时尚")
    .replace(/内衣/g, "家居服");
}
function buildGenPromptEn(x, extra, minimal) {
  var refs = [];
  var faceLine = "Image 1 = face: " + (GEN.ownFace ? "the user's own photo" : (minimal ? "see the reference image" : (x.f.id + " (" + x.fDescEn + ")"))) + ". Use image 1 as the only facial reference — features, face shape and bone structure";
  if (x.h) faceLine += " stay identical (except the hairstyle — see the hairstyle reference, image 2)";
  else if (x.c && x.c.hair && !ownCostumeActive()) faceLine += " stay identical (except the hairstyle — see the character hairstyle spec below)";
  else faceLine += " and the hairstyle stay identical";
  faceLine += ". Same person: do not swap the face, do not beautify or reshape it, do not turn it into a generic influencer face.";
  refs.push(faceLine);
  if (x.h) refs.push("Image " + (refs.length + 1) + " = hairstyle: " + (minimal ? "see the reference image" : (x.h.id + " (" + (x.h.kw || []).filter(function (t) { return !/[\u4e00-\u9fff]/.test(t); }).join(", ") + ")")) + ". Follow this reference exactly for hairstyle and hair color; take only the hair — do not draw the grey mannequin head from the reference into the picture. The final hairstyle follows this image: even if it differs from image 1, use its length, curl and color instead of image 1's hair.");
  var cImgs = costumeRefImgs();
  if (cImgs && cImgs[0].kind !== "whole") {
    cImgs.forEach(function (ci) {
      var n = refs.length + 1;
      if (ci.kind === "top") refs.push("Image " + n + " = top: the user's own top photo. Take the top only from image " + n + " — its cut, color and material.");
      else if (ci.kind === "bottom") refs.push("Image " + n + " = bottom: the user's own bottom photo. Take the bottom only from image " + n + " — its cut, color and material.");
      else refs.push("Image " + n + " = shoes: the user's own shoes photo. Take the shoes only from image " + n + " and ignore any shoes in the other outfit photos.");
    });
  } else {
    var cNum = refs.length + 1;
    refs.push("Image " + cNum + " = outfit: " + (ownCostumeActive() ? "the user's own outfit photo" : (minimal ? "see the reference image" : (x.c.id + " (" + x.cCatEn + ": " + x.cEn + ")"))) + ". Change the whole outfit to the one in image " + cNum + ", keeping its pieces, colors, materials and accessory details.");
  }
  if (!x.h && x.c && x.c.hair && !ownCostumeActive()) refs.push("Character hairstyle spec: " + x.c.hair + ". Follow this spec exactly for hairstyle and hair color — it is the character's signature; do not keep image 1's hairstyle or color, while the face still follows image 1.");
  var pNum = refs.length + 1;
  refs.push("Image " + pNum + " = pose: " + (minimal ? "see the reference image" : (x.p.id + " (" + (catEN(x.p.cat) || "Pose") + ", " + (catEN(x.pSer) || "") + ", camera: " + (catEN(COMBO_ANGLE) || COMBO_ANGLE) + ")")) + ". Pose the character as in image " + pNum + ", minding the camera angle and perspective; limbs natural, fingers normal, no clipping. The round joint markers on the pose reference are skeleton guides only — do not draw them as watches, accessories or tattoos.");
  var EN_NUMS = ["", "one", "two", "three", "four", "five", "six"];
  var lines = ["[CHARACTER GENERATION TASK] Generate one new portrait photo from the " + EN_NUMS[(x.h ? 4 : 3) + costumeExtraImgCount()] + " attached reference images:"].concat(refs);
  lines.push("Scene: full body in frame, a real-life setting (no plain studio backdrop), natural light, real photographic texture. Keep real skin texture and pores — no skin smoothing, no beauty filters; natural body proportions, no exaggerated bust or waist-to-hip ratio. No text, no watermarks, no extra people.");
  if (extra && !minimal) lines.push("Extra requirements: " + extra);
  return lines.join("\n");
}
function buildGenPrompt(x, extra, minimal) {
  var refs = [];   /* 按传图顺序编号：脸、[发型]、服装、姿势 */
  var faceLine = "图1 = 脸：" + (GEN.ownFace ? "用户本人照片" : (minimal ? "见参考图" : (x.f.id + "（" + x.fDesc + "）"))) + "。以图1为唯一脸部依据，五官、脸型、骨相";
  if (x.h) faceLine += "保持一致（发型除外，见图2发型参考）";
  else if (x.c && x.c.hair && !ownCostumeActive()) faceLine += "保持一致（发型除外，见下方角色发型设定）";
  else faceLine += "、发型保持一致";
  faceLine += "，是同一个人，不要换脸，也不要美颜改脸、不要换成模板化的网红脸。";
  refs.push(faceLine);
  if (x.h) refs.push("图" + (refs.length + 1) + " = 发型：" + (minimal ? "见参考图" : (x.h.id + "（" + (x.h.desc || "") + "）")) + "。发型与发色严格按这张参考图，只取发型造型与颜色；图中的灰色人头模具不要画进画面。最终成图的发型以这张为准：即使与图1人物的发型不同，也按这张的长度、卷度、发色来，不要沿用图1的发型。");
  var cImgs = costumeRefImgs();
  if (cImgs && cImgs[0].kind !== "whole") {
    cImgs.forEach(function (ci) {
      var n = refs.length + 1;
      if (ci.kind === "top") refs.push("图" + n + " = 上装：用户自带上装图。上装只看图" + n + "，按这张的上衣款式、配色与材质来。");
      else if (ci.kind === "bottom") refs.push("图" + n + " = 下装：用户自带下装图。下装只看图" + n + "，按这张的下装款式、配色与材质来。");
      else refs.push("图" + n + " = 鞋子：用户自带鞋子图。鞋子只看图" + n + "，忽略其他服装图里自带的鞋。");
    });
  } else {
    var cNum = refs.length + 1;
    refs.push("图" + cNum + " = 服装：" + (ownCostumeActive() ? "用户自带服装图" : (minimal ? "见参考图" : (x.c.id + "（" + sanitizeGenText(x.cCat) + "：" + sanitizeGenText(x.cZh) + "）"))) + "。整套换成图" + cNum + "的服装，保留单品、配色、材质与配饰细节。");
  }
  if (!x.h && x.c && x.c.hair && !ownCostumeActive()) refs.push("角色发型设定：" + x.c.hair + "。发型与发色严格按此设定，这是该角色的标志；不要沿用图1的发型与发色，脸型五官仍以图1为准。");
  var pNum = refs.length + 1;
  refs.push("图" + pNum + " = 姿势：" + (minimal ? "见参考图" : (x.p.id + " " + sanitizeGenText(x.p.zh) + "（" + sanitizeGenText(x.pSer) + "·" + sanitizeGenText(x.p.cat) + "，" + COMBO_ANGLE + "机位）")) + "。姿势按图" + pNum + "摆放，注意机位与透视，四肢自然、手指正常、不穿模；姿势参考图上的圆形关节标记只是骨骼示意，不要画成手表、配饰或纹身。");
  var CN_NUMS = ["", "一", "二", "三", "四", "五", "六"];
  var lines = ["【角色生成任务】根据随附的" + CN_NUMS[(x.h ? 4 : 3) + costumeExtraImgCount()] + "张参考图生成一张新的人物照片："].concat(refs);
  lines.push("画面：全身入镜，真实生活场景（不要纯影棚白底），自然光线，真实摄影质感。保留真实皮肤纹理与毛孔，不要磨皮、不要美颜滤镜；身材比例自然协调，不要夸张胸部与腰臀比例。不要出现文字、水印或多余人物。");
  if (extra && !minimal) lines.push("补充要求：" + extra);
  return lines.join("\n");
}

function genParams(model, ratio, size) {
  if (model === "banana-2") return { aspectRatio: ratio, imageSize: size, thinkingLevel: "minimal", n: 1 };
  if (model === "banana-pro") return { aspectRatio: ratio, imageSize: (size === "0.5K" ? "1K" : size), n: 1 };
  if (model === "tt-image-2.5") return { version: "flare", aspect_ratio: ratio, resolution: (size === "0.5K" ? "1K" : size), quality: "auto", background: "opaque", n: 1 };
  if (model === "tt-image-2") {
    var sizes = { "1:1": "1024x1024", "2:3": "1024x1536", "3:4": "960x1280", "3:2": "1536x1024", "4:3": "1280x960" };
    return { size: sizes[ratio] || "auto", quality: "auto", n: 1 };
  }
  return { aspectRatio: ratio, imageSize: size, n: 1 }; /* 自定义填写的模型走通用参数，接口报错再按返回调整 */
}

function extractResultImages(payload) {
  var urls = [], b64s = [];
  var urlKeys = { image_url: 1, image: 1, output_url: 1, image_output_url: 1, result_url: 1, fileuri: 1, file_uri: 1 };
  var b64Keys = { b64_json: 1, base64: 1, image_base64: 1 };
  function visit(v, pk) {
    if (v && typeof v === "object") {
      if (!Array.isArray(v)) {
        var id = v.inlineData || v.inline_data;
        if (id && typeof id.data === "string") b64s.push("data:" + (id.mimeType || id.mime_type || "image/png") + ";base64," + id.data);
      }
      Object.keys(v).forEach(function (k) {
        var lk = k.toLowerCase(), child = v[k];
        if (b64Keys[lk] && typeof child === "string") b64s.push(child.indexOf("data:") === 0 ? child : "data:image/png;base64," + child);
        else if (urlKeys[lk] || lk === "url") visit(child, lk);
        else visit(child, lk);
      });
    } else if (Array.isArray(v)) { v.forEach(function (c) { visit(c, pk); }); }
    else if (typeof v === "string") {
      var s = v.trim();
      if (s.indexOf("data:image/") === 0) b64s.push(s);
      else if (urlKeys[pk] || (pk === "url")) {
        (s.match(/https?:\/\/[^\s"'<>]+/g) || []).forEach(function (u) { urls.push(u); });
      }
    }
  }
  visit(payload, "");
  return { urls: Array.from(new Set(urls)), b64s: Array.from(new Set(b64s)) };
}

GEN.cmpMode = "dual";
GEN.cmpPos = 50;
function renderCompare() {
  var box = $("#genCompare");
  if (!box) return;
  var c = GEN.cmp;
  if (!c) { box.innerHTML = ""; return; }
  var modes = [["one", tt("成品图")], ["dual", tt("双列对比")], ["over", tt("叠加对比")]];
  var bar = '<div class="cmp-bar"><span class="cmp-t">' + tt("对照检查") + '</span>' + modes.map(function (m) {
    return '<button type="button" class="cmp-m' + (GEN.cmpMode === m[0] ? " on" : "") + '" data-cmpm="' + m[0] + '">' + m[1] + "</button>";
  }).join("") + '<button type="button" class="cmp-swap" id="cmpSwap">' + tt("换个姿势再生成") + '</button></div>';
  var stage = "";
  if (GEN.cmpMode === "one") {
    stage = '<div class="cmp-one"><img src="' + c.result + '" alt="成品图"></div>';
  } else if (GEN.cmpMode === "dual") {
    stage = '<div class="cmp-dual"><figure><img src="' + c.result + '" alt="成品图"><figcaption>' + tt("成品图") + '</figcaption></figure>'
      + c.refs.map(function (r) { return '<figure><img src="' + r.src + '" alt="' + tt(r.t) + '"><figcaption>' + tt(r.t) + tt("参考") + "</figcaption></figure>"; }).join("") + "</div>";
  } else {
    stage = '<div class="cmp-over" id="cmpOver"><img class="cmp-base" src="' + c.pose + '" alt="姿势参考"><img class="cmp-top" id="cmpTop" src="' + c.result + '" alt="成品图" style="clip-path: inset(0 0 0 ' + GEN.cmpPos + '%)"><span class="cmp-lb a">姿势参考</span><span class="cmp-lb b">成品图</span></div>'
      + '<input type="range" class="cmp-range" id="cmpRange" min="0" max="100" value="' + GEN.cmpPos + '">';
  }
  box.innerHTML = bar + stage;
  box.querySelectorAll("[data-cmpm]").forEach(function (b) {
    b.onclick = function () { GEN.cmpMode = b.dataset.cmpm; renderCompare(); };
  });
  var rg = $("#cmpRange");
  if (rg) rg.oninput = function () {
    GEN.cmpPos = +rg.value;
    var t = $("#cmpTop");
    if (t) t.style.clipPath = "inset(0 0 0 " + GEN.cmpPos + "%)";
  };
  var sw = $("#cmpSwap");
  if (sw) sw.onclick = function () {
    if (GEN.busy) return;
    COMBO.pose = pick(poolPose());
    renderCombo();
    var gb = $("#genGo");
    if (gb) gb.click();
  };
}

function renderGenHistory() {
  var box = $("#genHistory");
  if (!box) return;
  if (!GEN.history.length) { box.innerHTML = '<div class="gen-hist-t"><span class="gh-t">' + tt("生成历史") + '</span><span class="gh-btns"><button type="button" data-hist-io="import">' + tt("导入") + '</button></span></div>'; return; }
  box.innerHTML = '<div class="gen-hist-t"><span class="gh-t">' + tt("生成历史") + '</span><span class="gh-note">' + tt("原图保存在本机浏览器，点图看大图") + '</span><span class="gh-btns"><button id="genHistClear" type="button">' + tt("清空") + '</button><button type="button" data-hist-io="export">' + tt("导出") + '</button><button type="button" data-hist-io="import">' + tt("导入") + '</button></span></div><div class="gen-hist-items">' + GEN.history.map(function (h, i) {
    var src = typeof h === "string" ? h : h.src;
    var btn = (h && h.params) ? '<button type="button" class="gen-hist-re" data-hre="' + i + '">' + tt("↻ 按这套再来一张") + '</button>' : "";
    return '<span class="gen-hist-item"><a href="' + src + '" target="_blank" rel="noopener"><img loading="lazy" src="' + src + '" alt="生成结果 ' + (i + 1) + '"></a>' + btn + "</span>";
  }).join("") + "</div>";
}

/* 生成站点的安全审核拦截：把厂商的原始报错翻译成人话（性感类服装/姿势组合常见） */
function isModerationError(msg) {
  return /敏感|审核|违规|安全策略|内容政策|色情|淫秽|不适宜|safety|moderation|content[\s_-]?polic|prohibited|nsfw|blocked|block_reason|SAFETY/i.test(String(msg || ""));
}
function friendlyGenError(msg) {
  var m = String(msg || "");
  if (isModerationError(m)) {
    return "这组素材被生成站点的安全审核拦下了——性感类服装 / 姿势，或描述过露的组合经常会被拦（本站已自动换打法重试过，仍没过）。这类拦截平台会自动退款（报错里标注「已退款」），可以换一套服装或姿势再试。（原始信息：" + m.slice(0, 160) + "）";
  }
  return m;
}
/* 被审核拦截时的一键换模型重试：几个内置模型分属不同上游、审核尺度不同，一个拦了另一个常能过 */
var ALT_MODEL = { "banana-2": "tt-image-2.5", "banana-pro": "banana-2", "tt-image-2.5": "banana-2", "tt-image-2": "tt-image-2.5" };
function offerAltModelRetry(err, mode, model) {
  var box = $("#genRetry");
  if (!box) return;
  box.innerHTML = "";
  if (mode !== "ailing" || !isModerationError(err && err.message)) return;
  var sel = $("#genModel");
  if (!sel || sel.value === "__custom__") return;
  var alt = ALT_MODEL[model];
  if (!alt || !GEN_MODELS[alt]) return;
  var b = document.createElement("button");
  b.type = "button";
  b.className = "gen-retry-btn";
  b.textContent = "🔁 " + tt("换") + " " + tt(GEN_MODELS[alt].label) + " " + tt("重试这组") + (GEN_MODELS[alt].priceBtn ? "（" + tt(GEN_MODELS[alt].priceBtn) + "）" : "");
  b.onclick = function () {
    sel.value = alt;
    var p = loadGenPrefs(); p.model = alt; try { localStorage.setItem("lk_gen_prefs", JSON.stringify(p)); } catch (e) { }
    if (typeof syncLkModelSel === "function") syncLkModelSel();
    box.innerHTML = "";
    runGeneration();
  };
  box.appendChild(b);
}
/* 高拦截风险组合的预先提示：性感/泳装服装、胸线强调类姿势最容易被拦 */
function updateGenRisk() {
  var el = $("#genRisk");
  if (!el) return;
  var risky = false;
  try {
    var x = comboParts();
    var cCat = x.c && !ownCostumeActive() ? (data(COMBO.costumeLib || "costume").cats[x.c.c] || {}).name : "";
    var pCat = x.p ? x.p.cat : "";
    risky = cCat === "性感" || cCat === "泳装" || pCat === "胸线强调系" || pCat === "性感系";
  } catch (e) { }
  el.textContent = risky ? "⚠ 这类组合比较容易被生成站的安全审核拦截；真被拦了本站会自动换打法重试（拦截会退款），稍等即可。" : "";
}

function lkSubmitAndPoll(base, sk, payload, t0) {
  return fetch(base + "/v1/media/generate", {
    method: "POST",
    headers: { "Authorization": "Bearer " + sk, "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  }).then(function (r) { return r.text().then(function (t) { return { status: r.status, text: t }; }); })
  .then(function (res) {
    var j = null;
    try { j = JSON.parse(res.text); } catch (e) { }
    if (res.status !== 200 || !j) throw new Error("提交失败（HTTP " + res.status + "）：" + res.text.slice(0, 200));
    if (j.error) throw new Error("提交失败：" + ((j.error && j.error.message) || JSON.stringify(j.error)).slice(0, 200));
    var taskId = (j.data && j.data.task_id) || j.task_id;
    if (!taskId) throw new Error("提交返回里没有 task_id：" + res.text.slice(0, 200));
    genStatus("任务已提交（" + taskId + "），等待出图…", false);
    return pollTask(base, sk, taskId, t0);
  }).then(function (finalPayload) {
    var got = extractResultImages(finalPayload);
    var src = got.urls[0] || got.b64s[0];
    if (!src) throw new Error("任务成功但没解析出图片地址，原始返回：" + JSON.stringify(finalPayload).slice(0, 300));
    return src;
  });
}

function customGenerate(imgs, prompt, ratio, size) {
  var cfg = getCustomApi();
  var proto = cfg.protocol, base = cfg.base, key = cfg.key, model = cfg.model;
  genStatus("原图已取到，正在调用自定义接口（" + cfg.meta.name + " · " + model + "）…", false);
  if (proto === "lk") {
    var payload = { model: model, prompt: prompt, params: genParams(model, ratio, size) };
    payload.params.images = imgs;
    return lkSubmitAndPoll(base, key, payload, Date.now());
  }
  var resP;
  if (proto === "gemini") {
    var root = base.replace(/\/v1(beta)?$/, "");
    var parts = imgs.map(function (du) {
      var m = String(du).match(/^data:([^;]+);base64,(.*)$/);
      return { inlineData: { mimeType: m ? m[1] : "image/png", data: m ? m[2] : du } };
    });
    parts.push({ text: prompt });
    var gc = { responseModalities: ["TEXT", "IMAGE"], imageConfig: { aspectRatio: ratio } };
    if (model.indexOf("gemini-3") >= 0) gc.imageConfig.imageSize = size;
    resP = apiFetch(root + "/v1beta/models/" + encodeURIComponent(model) + ":generateContent?key=" + encodeURIComponent(key), {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ contents: [{ role: "user", parts: parts }], generationConfig: gc })
    }, cfg.useProxy);
  } else if (proto === "gpt") {
    var v1 = /\/v1$/.test(base) ? base : base + "/v1";
    var px = { "1:1": "1024x1024", "2:3": "1024x1536", "3:4": "1024x1365", "4:5": "1024x1280", "9:16": "1024x1820", "16:9": "1820x1024" };
    resP = apiFetch(v1 + "/images/edits", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
      body: JSON.stringify({ model: model, prompt: prompt, images: imgs.map(function (du) { return { image_url: du }; }), size: px[ratio] || "1024x1024", quality: (cfg.ext && cfg.ext.quality) || "auto" })
    }, cfg.useProxy);
  } else if (proto === "qwen") {
    var ep = base.indexOf("/services/aigc/") >= 0 ? base : base.replace(/\/api\/v1$/, "") + "/api/v1/services/aigc/multimodal-generation/generation";
    var qw = ratioWH(ratio, 1024);
    var content = imgs.map(function (du) { return { image: du }; });
    content.push({ text: prompt });
    resP = apiFetch(ep, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
      body: JSON.stringify({ model: model, input: { messages: [{ role: "user", content: content }] }, parameters: { size: qw.w + "*" + qw.h, n: 1, prompt_extend: !(cfg.ext && cfg.ext.promptExtend === false), watermark: false } })
    }, cfg.useProxy);
  } else { /* doubao */
    var ep2 = /\/images\/generations$/.test(base) ? base : ((/\/api\/v3$/.test(base) || /\/v1$/.test(base)) ? base + "/images/generations" : base + "/api/v3/images/generations");
    var db = ratioWH(ratio, size === "2K" ? 2048 : 1024);
    resP = apiFetch(ep2, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
      body: JSON.stringify({ model: model, prompt: prompt, image: imgs, size: db.w + "x" + db.h, watermark: false, response_format: "url" })
    }, cfg.useProxy);
  }
  return resP.then(function (r) { return r.text().then(function (t) { return { status: r.status, text: t }; }); })
  .then(function (res) {
    var j = null;
    try { j = JSON.parse(res.text); } catch (e) { }
    if (res.status !== 200 || !j) throw new Error("自定义接口请求失败（HTTP " + res.status + "）：" + res.text.slice(0, 200));
    if (j.error) throw new Error("自定义接口报错：" + ((j.error.message) || JSON.stringify(j.error)).slice(0, 200));
    if (j.code && String(j.code) !== "200") throw new Error("自定义接口报错：" + (j.message || j.code));
    var got = extractResultImages(j);
    var src = got.urls[0] || got.b64s[0];
    if (!src) throw new Error("接口已响应但没解析出图片，原始返回：" + JSON.stringify(j).slice(0, 260));
    return src;
  });
}

function runGeneration() {
  if (GEN.busy) return;
  var rb = $("#genRetry"); if (rb) rb.innerHTML = "";
  var mode = apiMode();
  var cfg = mode === "custom" ? getCustomApi() : null;
  var sk = "";
  if (mode === "ailing") {
    sk = getSK();
    if (!sk) {
      genStatus("还没填密钥：先到左侧「接口配置」页粘贴你的爱灵 sk，验证通过后再生成。", true);
      var inp = $("#skInput"); if (inp) { inp.focus(); inp.scrollIntoView({ behavior: "smooth", block: "center" }); }
      return;
    }
  } else if (!cfg.key) {
    genStatus("自定义接口还没填 Key：先到左侧「接口配置」页切到「自定义」填好并保存。", true);
    var ck = $("#cuKey"); if (ck) { ck.focus(); ck.scrollIntoView({ behavior: "smooth", block: "center" }); }
    return;
  }
  var model = "", modelLabel = "";
  if (mode === "ailing") {
    model = $("#genModel").value;
    if (model === "__custom__") {
      model = ($("#genModelCustom").value || "").trim();
      if (!model) { genStatus("已选「其他模型」，但还没填模型代码。", true); return; }
    }
    modelLabel = model;
  } else {
    model = cfg.model;
    modelLabel = cfg.meta.name + " · " + model;
  }
  var ratio = $("#genRatio").value;
  var size = $("#genSize").value;
  if (GEN.ownCostumeShoes && !splitCostumeActive() && !GEN.ownCostume) toast("只传了鞋子图、没传上装和下装：这次鞋子不会单独生效，先切到「上装 + 下装」把上装和下装传齐");
  var extra = $("#genExtra").value.trim();
  var styleEl0 = $("#genStyle");
  var genSnap = {
    mode: mode,
    modelSel: mode === "ailing" ? $("#genModel").value : "",
    modelCustom: mode === "ailing" ? (($("#genModelCustom").value || "").trim()) : "",
    model: model, ratio: ratio, size: size,
    style: styleEl0 ? styleEl0.value : "", extra: extra,
    body: ($("#genBody") || {}).value || "", bodyCustom: (($("#genBodyCustom") || {}).value || "").trim()
  };
  var x = comboParts();
  genSnap.mats = { f: x.f ? x.f.id : "", c: x.c ? x.c.id : "", p: x.p ? x.p.key : "", h: x.h ? x.h.id : "", ownF: !!GEN.ownFace, ownC: ownCostumeActive(), ownCSplit: splitCostumeActive() };
  var goBtn = $("#genGo");
  GEN.busy = true;
  if (goBtn) { goBtn.disabled = true; goBtn.textContent = tt("生成中…"); }
  var t0 = Date.now();
  var timer = setInterval(function () {
    var sec = Math.floor((Date.now() - t0) / 1000);
    var el = $("#genStatus");
    if (el && GEN.busy) el.textContent = LANG === "en" ? "Generating… " + sec + "s elapsed (usually 10–60s, longer in queue). Please do not click again." : "生成中… 已等待 " + sec + " 秒（一般 10~60 秒，排队时更久）。请勿重复点击。";
  }, 1000);
  function done() {
    GEN.busy = false;
    clearInterval(timer);
    if (goBtn) { goBtn.disabled = false; refreshGenGoBtn(); }
  }
  genStatus(LANG === "en" ? "Fetching the original references…" : "正在取参考原图…", false);
  var faceP = GEN.ownFace ? Promise.resolve(GEN.ownFace) : fetchAsDataURL(x.urls.face, thumb("face", x.f.id));
  var cImgs = costumeRefImgs();
  var costumePs = cImgs ? cImgs.map(function (o) { return Promise.resolve(o.src); }) : [fetchAsDataURL(x.urls.costume, thumb(COMBO.costumeLib || "costume", x.c.id))];
  var fetches = [faceP];
  if (x.h) fetches.push(GEN.ownHair ? Promise.resolve(GEN.ownHair) : fetchAsDataURL(x.urls.hair, thumb(COMBO.hairLib || "hair", x.h.id)));
  fetches = fetches.concat(costumePs);
  fetches.push(GEN.ownPose ? Promise.resolve(GEN.ownPose) : fetchAsDataURL(x.urls.pose, thumb(COMBO.poseLib || "pose", x.pBase)));
  Promise.all(fetches).then(function (imgs) {
    var styleSel = $("#genStyle");
    var styleText = styleSel && GEN_STYLES[styleSel.value] ? GEN_STYLES[styleSel.value].text : "";
    var bodySel = $("#genBody"), bodyText = "";
    if (bodySel) {
      if (bodySel.value === "__custom__") { var _bc = (($("#genBodyCustom") || {}).value || "").trim(); if (_bc) bodyText = (LANG === "en" ? "Body shape: " : "身材要求：") + _bc + (LANG === "en" ? "." : "。"); }
      else if (bodySel.value && GEN_BODIES[bodySel.value]) bodyText = LANG === "en" ? (GEN_BODIES[bodySel.value].textEn || GEN_BODIES[bodySel.value].text) : GEN_BODIES[bodySel.value].text;
    }
    var allImgs = imgs.concat(GEN.extraImages.slice(0, 6));
    var extraNote = GEN.extraImages.length ? (LANG === "en" ? "\nExtra references: " + Math.min(GEN.extraImages.length, 6) + " more reference image(s) attached (starting from image " + ((x.h ? 5 : 4) + costumeExtraImgCount()) + ") — draw on their elements and mood." : "\n补充参考：另附 " + Math.min(GEN.extraImages.length, 6) + " 张参考图（从图" + ((x.h ? 5 : 4) + costumeExtraImgCount()) + "开始顺序排），请参考其中的元素与氛围。") : "";
    function makePrompt(minimal) {
      var pr = LANG === "en" ? buildGenPromptEn(x, extra, minimal) : buildGenPrompt(x, extra, minimal);
      if (!minimal && styleText) pr += "\n" + (LANG === "en" ? ((GEN_STYLES[styleSel.value] || {}).textEn || styleText) : styleText);
      if (!minimal && bodyText) pr += "\n" + bodyText;
      if (!minimal) pr += "\n" + (LANG === "en" ? GEN_PROP_ANCHOR_EN : GEN_PROP_ANCHOR);
      return pr + extraNote;
    }
    if (mode === "custom") return customGenerate(allImgs, makePrompt(false), ratio, size);
    genStatus(LANG === "en" ? "References fetched — submitting the generation task…" : "原图已取到，正在提交生成任务…", false);
    /* 被安全审核拦下时自动换打法重试（拦截会退款，不白花钱）：①精简说明重试 ②换个模型＋精简说明重试 */
    var attempts = [{ m: model, min: false, why: "" }];
    attempts.push({ m: model, min: true, why: "精简说明" });
    if (ALT_MODEL[model]) attempts.push({ m: ALT_MODEL[model], min: true, why: "换 " + ALT_MODEL[model] + "＋精简说明" });
    function tryAttempt(i) {
      var at = attempts[i];
      var payload = { model: at.m, prompt: makePrompt(at.min), params: genParams(at.m, ratio, size) };
      payload.params.images = allImgs;
      return lkSubmitAndPoll(getApiBase(), sk, payload, t0).catch(function (err) {
        if (isModerationError(err && err.message) && i + 1 < attempts.length) {
          genStatus((LANG === "en" ? "Blocked by the safety review (these blocks are refunded). Auto-retrying: " : "被安全审核拦下了（这类拦截平台会退款），自动重试中：") + attempts[i + 1].why + "…", false);
          return tryAttempt(i + 1);
        }
        throw err;
      }).then(function (src) {
        if (i > 0) {  /* 靠重试才成功：把实际出图的模型记回快照，历史「再来一张」直接用能过的配置 */
          model = at.m; modelLabel = at.m;
          genSnap.model = at.m;
          if (genSnap.modelSel && GEN_MODELS[at.m]) genSnap.modelSel = at.m;
        }
        return src;
      });
    }
    return tryAttempt(0);
  }).then(function (src) {
    var box = $("#genResult");
    if (box) {
      box.innerHTML = '<div class="gen-res-t">✅ 成品（脸 ' + x.f.id + (x.h ? " / 发型 " + x.h.id : "") + " / 服装 " + x.c.id + " / 姿势 " + x.p.id + " · " + esc(modelLabel) + "）</div>"
        + '<img src="' + src + '" alt="生成成品图">';
      box.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (box) addVideoEntry(box, src);
    GEN.lastResult = { src: src, label: "脸 " + (GEN.ownFace ? "自有照片" : x.f.id) + (x.h ? " / 发型 " + x.h.id : "") + " / 服装 " + (splitCostumeActive() ? "自带服装·上下装" : (ownCostumeActive() ? "自带服装" : x.c.id)) + " / 姿势 " + x.p.id + " · " + modelLabel };
    syncGenOrigBtn();
    GEN.cmp = { result: src, pose: thumb(COMBO.poseLib || "pose", x.pBase), refs: [
      { t: "脸", src: GEN.ownFace || thumb("face", x.f.id) },
      { t: "服装", src: costumeThumb() || thumb(COMBO.costumeLib || "costume", x.c.id) },
      { t: "姿势", src: thumb(COMBO.poseLib || "pose", x.pBase) }
    ] };
    if (x.h) GEN.cmp.refs.splice(1, 0, { t: "发型", src: thumb(COMBO.hairLib || "hair", x.h.id) });
    renderCompare();
    if (IDB_ON || src.indexOf("http") === 0) {
      pushHistory({ id: hid(), src: src, params: genSnap });
    } else {
      historyThumb(src).then(function (t) { if (t) pushHistory({ id: hid(), src: t, params: genSnap }); });
    }
    genStatus("生成完成 ✓ 用时 " + Math.floor((Date.now() - t0) / 1000) + " 秒。", false);
    done();
  }).catch(function (err) {
    genStatus("出错：" + friendlyGenError(err.message) + "（若任务可能已在服务端创建，重试前先到对应平台确认，避免重复扣费）", true);
    offerAltModelRetry(err, mode, model);
    done();
  });
}

function pollTask(base, sk, taskId, t0) {
  return new Promise(function (resolve, reject) {
    var deadline = Date.now() + 600000;
    function tick() {
      if (Date.now() > deadline) { reject(new Error("等了 10 分钟还没出图，任务号 " + taskId + "，先去爱灵消费明细确认状态，不要直接重提")); return; }
      fetch(base + "/v1/media/status?task_id=" + encodeURIComponent(taskId), {
        headers: { "Authorization": "Bearer " + sk }
      }).then(function (r) { return r.json().catch(function () { return null; }).then(function (j) { return { status: r.status, j: j }; }); })
      .then(function (res) {
        if (res.status !== 200 || !res.j) throw new Error("查状态失败 HTTP " + res.status);
        var j = res.j;
        if (j.is_final === true) {
          if (j.state === "success") { resolve(j); return; }
          reject(new Error("生成失败：" + String(j.error || j.state || "未知错误").slice(0, 200)));
          return;
        }
        var p = (j.data && j.data.progress != null) ? j.data.progress : j.progress;
        if (p != null) genStatus("出图进行中… 进度 " + p + "，已等待 " + Math.floor((Date.now() - t0) / 1000) + " 秒", false);
        setTimeout(tick, 3000);
      }).catch(function (err) {
        // 查询失败不立刻放弃（可能只是网络抖动），再试几次后才报错
        setTimeout(tick, 4000);
      });
    }
    tick();
  });
}

/* ---------- 主切换 ---------- */
function parkApiCard(toSettings) {
  var card = $("#apiCard");
  if (!card) return;
  if (toSettings) {
    var slot = $("#settingsSlot");
    if (slot && card.parentNode !== slot) slot.appendChild(card);
  } else {
    var home = $("#apiHome");
    if (home && card.parentNode !== home) home.appendChild(card);
  }
}
function settingsHTML() {
  if (LANG === "en") return '<div class="page-wrap">'
    + '<h2 class="page-t">⚙️ API Settings</h2>'
    + '<p class="page-sub">When generating, your browser talks directly to the API configured below. This site is fully static with no backend — your key is stored only in this device\'s browser.</p>'
    + '<div id="settingsSlot"></div>'
    + '<div class="page-card"><h3>Which API should I use?</h3>'
    + '<p><b>Ailing</b> (first, the default): key only. Register at <a class="ext-link" href="https://ailingai.com/en-US" target="_blank" rel="noopener">ailingai.com</a> (Ailing), create an sk key on its API page, paste it above and verify. Top up with WeChat / Alipay; billing is pay-as-you-go.</p>'
    + '<p><b>The other four</b> (Gemini / OpenAI-compatible / Qwen / Doubao): for an existing API key from another provider — each needs its base URL, key and model code, saved separately per provider. The official Qwen and Doubao APIs block browser cross-origin calls — on the self-hosted or Cloudflare deployment, tick “proxy through this site”. <b>Note: only Ailing has been tested by this site; other providers are use-at-your-own-verification.</b></p>'
    + '<h3>Security</h3>'
    + '<p>Your key lives only in this browser\'s localStorage and never passes through any server. On a shared or public computer, come back here and clear it after use.</p>'
    + "</div></div>";
  return '<div class="page-wrap">'
    + '<h2 class="page-t">⚙️ 接口配置</h2>'
    + '<p class="page-sub">生成图片时，你的浏览器会直连下面配置的接口出图。本站是纯静态页面、没有后端，密钥只保存在这台设备的浏览器里。</p>'
    + '<div id="settingsSlot"></div>'
    + '<div class="page-card"><h3>五个接口怎么选</h3>'
    + '<p><b>爱灵</b>（第一个，本站默认）：只需要填密钥。在 <a class="ext-link" href="https://ailngai.com" target="_blank" rel="noopener">ailngai.com</a>（爱灵AI）注册并在 API 页面创建 sk 密钥，粘贴到上面验证即可；微信 / 支付宝充值，按量计费。</p>'
    + '<p><b>其余四个</b>（Gemini / OpenAI 兼容 / 千问 / 豆包）：已有别家 API Key 时用，需要填接口地址、Key 和模型代码；每家的配置分别保存、互不影响。千问与豆包的官方接口不允许浏览器跨域，用本站服务器或 Cloudflare 部署时请勾选「经本站代理转发」。<b>注意：除爱灵外，其余接口本站并未测试过，能否出图以各平台为准。</b></p>'
    + '<h3>安全提醒</h3>'
    + '<p>密钥只存本机浏览器的 localStorage，不会经过任何服务器。在公共或他人电脑上使用后，请回到本页点「清除」。</p>'
    + "</div></div>";
}
function tutorialHTML() {
  if (LANG === "en") return '<div class="page-wrap">'
    + '<h2 class="page-t">🔑 Ailing API Key Setup</h2>'
    + '<p class="page-sub">Follow the screenshots — done in about 2 minutes. Then head back to API Settings and generate. <a href="#" id="tutBack" class="tut-link">← Back to API Settings</a></p>'
    + '<div class="page-card">'
    + '<p>Generation here runs on Ailing (<a class="ext-link" href="https://ailingai.com/en-US" target="_blank" rel="noopener">ailingai.com</a>) by default: create an API key (sk) there, then paste it into this site\'s API Settings page. About 2 minutes total; the key is stored only in this device\'s browser and never passes through any server. (Screenshots are from the Chinese Ailing UI — the layout is identical.)</p>'
    + '<div class="tut-step"><p class="tut-cap"><b>Step 1</b>: Open <a class="ext-link" href="https://ailingai.com/en-US" target="_blank" rel="noopener">ailingai.com</a>, register and log in; then click the account area at the bottom-left.</p><img loading="lazy" src="guide-img/step1.jpg" alt="Ailing home — account area at bottom-left"></div>'
    + '<div class="tut-step"><p class="tut-cap"><b>Step 2</b>: On your profile page, click “API 密钥” (API Keys) under “其他功能” (More) on the right.</p><img loading="lazy" src="guide-img/step2.jpg" alt="Profile page — API Keys"></div>'
    + '<div class="tut-step"><p class="tut-cap"><b>Step 3</b>: In the key manager dialog, click “＋ 创建 API 密钥” (Create API key) at the top-right.</p><img loading="lazy" src="guide-img/step3.jpg" alt="Create API key"></div>'
    + '<div class="tut-step"><p class="tut-cap"><b>Step 4</b>: Name the key (e.g. “Kuaipin Studio” so you can tell it apart later); keep channel strategy and quota at defaults, then click create.</p><img loading="lazy" src="guide-img/step4.jpg" alt="Name the key and create"></div>'
    + '<div class="tut-step"><p class="tut-cap"><b>Step 5</b>: Created — click “复制密钥” (Copy key) in the green banner, or the copy icon next to the key in the list. Either works.</p><img loading="lazy" src="guide-img/step5.jpg" alt="Copy the new key"></div>'
    + '<div class="tut-step"><p class="tut-cap"><b>Step 6</b>: Come back to Kuaipin Studio (ai1221.com) and open API Settings from the top bar.</p><img loading="lazy" src="guide-img/step6.jpg" alt="Back to Kuaipin — API Settings"></div>'
    + '<div class="tut-step"><p class="tut-cap"><b>Step 7</b>: Paste the key into the field and click verify &amp; save. When you see “key valid” plus your compute balance below, you are set. Then go pick materials and generate (choose the model on the generate page — TT Image 2.5 is the cheapest, a good start).</p><img loading="lazy" src="guide-img/step7.jpg" alt="Paste the key and verify"></div>'
    + '<p>· Compute (⚡) is Ailing\'s balance; each generation deducts per use. If it runs out, top up from the account area on Ailing.<br>· Treat the key like a password — never share it or post screenshots of it. If it may have leaked, disable it on Ailing and create a new one.<br>· One setup per device: switching browsers or clearing cache means pasting it once more.</p>'
    + "</div></div>";
  return '<div class="page-wrap">'
    + '<h2 class="page-t">🔑 爱灵 API 配置教程</h2>'
    + '<p class="page-sub">跟着图走，2 分钟配好。配完回「接口配置」就能出图了。<a href="#" id="tutBack" class="tut-link">← 回接口配置</a></p>'
    + '<div class="page-card">'
    + '<p>本站出图默认走爱灵（<a class="ext-link" href="https://ailngai.com" target="_blank" rel="noopener">ailngai.com</a>）的接口：先在爱灵创建一个 API 密钥（sk），再粘贴到本站「接口配置」页。全程约 2 分钟，密钥只保存在你这台设备的浏览器里，不经过任何服务器。</p>'
    + '<div class="tut-step"><p class="tut-cap"><b>第 1 步</b>：打开 <a class="ext-link" href="https://ailngai.com" target="_blank" rel="noopener">ailngai.com</a>，注册并登录；登录后点左下角的账号区。</p><img loading="lazy" src="guide-img/step1.jpg" alt="爱灵首页，点左下角账号区"></div>'
    + '<div class="tut-step"><p class="tut-cap"><b>第 2 步</b>：进入个人页后，在右侧「其他功能」里点「API 密钥」。</p><img loading="lazy" src="guide-img/step2.jpg" alt="个人页点 API 密钥"></div>'
    + '<div class="tut-step"><p class="tut-cap"><b>第 3 步</b>：在密钥管理弹窗里，点右上角「＋ 创建 API 密钥」。</p><img loading="lazy" src="guide-img/step3.jpg" alt="点创建 API 密钥"></div>'
    + '<div class="tut-step"><p class="tut-cap"><b>第 4 步</b>：给密钥起个名字（比如就叫「人物快拼」，以后好区分）；渠道策略和额度保持默认即可，最后点「创建 API 密钥」。</p><img loading="lazy" src="guide-img/step4.jpg" alt="填写名称并创建"></div>'
    + '<div class="tut-step"><p class="tut-cap"><b>第 5 步</b>：创建成功：点绿色横幅里的「复制密钥」，或者点列表里这把密钥后面的复制图标——两个地方都能复制。</p><img loading="lazy" src="guide-img/step5.jpg" alt="复制刚创建的密钥"></div>'
    + '<div class="tut-step"><p class="tut-cap"><b>第 6 步</b>：回到人物快拼（ai1221.com），点左侧栏的「接口配置」。</p><img loading="lazy" src="guide-img/step6.jpg" alt="回人物快拼点接口配置"></div>'
    + '<div class="tut-step"><p class="tut-cap"><b>第 7 步</b>：把刚复制的密钥粘贴到输入框，点「验证并保存」；下方显示「密钥有效」和算力余额，就是配好了。就可以去选素材出图了（用哪个模型在出图页选，新手推荐 TT Image 2.5，最便宜）。</p><img loading="lazy" src="guide-img/step7.jpg" alt="粘贴密钥并验证保存"></div>'
    + '<p>· 算力（⚡）就是爱灵的余额，出图按次扣；余额不足时，回爱灵点左下角账号旁的「充值」。<br>· 密钥相当于密码，别发给别人、别截图外传；怀疑泄露时，回爱灵把那把密钥禁用，再新建一把。<br>· 一台设备配一次就行；换了浏览器或清过缓存，需要重新粘贴一次。</p>'
    + "</div></div>";
}
function guideHTML() {
  if (LANG === "en") return '<div class="page-wrap">'
    + '<h2 class="page-t">📖 Guide</h2>'
    + '<p class="page-sub">Kuaipin Studio = a material library + a generation bench: pick a set from 1,524 faces, 1,391 outfits and 337 poses (plus 128 optional hairstyles) and generate the finished image directly.</p>'
    + '<div class="page-card"><h3>Four steps</h3>'
    + '<ol class="steps-ol"><li>Add your key on the API Settings page (or a custom API) and verify it</li>'
    + '<li>Browse Faces / Outfits / Poses; tap “+ Combo” on a card, or open it and use “Use this → Add to combo”. For a fixed cosplay character, pick a matching hairstyle too</li>'
    + '<li>On Combo Studio, choose model, ratio and tier, and check the summary at the top</li>'
    + '<li>Hit the generate button (priced on the button), then download the result</li></ol></div>'
    + '<div class="page-card"><h3>Two ways to generate</h3>'
    + '<p><b>Generate here</b>: the combo page calls the API straight from your browser; results and history stay on the page, with history originals kept in this browser.</p>'
    + '<p><b>Copy the prompt instead</b>: if you would rather not spend here, use the Chinese / English prompt on the combo page (or “Copy generation prompt” in any material\'s detail view) and feed the references + prompt to any AI tool you like.</p></div>'
    + '<div class="page-card"><h3>Picking tips</h3>'
    + '<p>· In a pose\'s detail view you can switch camera angle (front / 45° / side…); the chosen angle carries into the combo.<br>· Draft the composition with a cheap model + Draft tier first, then switch to an HD model for the final — it saves real money.<br>· “More settings” holds 12 styles, extra notes and extra reference images (drag in or Ctrl+V, up to 6).</p></div>'
    + '<div class="page-card"><h3>Billing &amp; failures</h3>'
    + '<p>· Billing follows the provider\'s rules; button prices are this site\'s approximate prices (the highest measured price, rounded) — the provider\'s actual charge applies.<br>· Never double-click generate: a duplicate submission may be billed twice. After a failure, check the provider\'s usage log before retrying.<br>· Some sexy outfit / pose combinations are blocked by the provider\'s safety review at the generation step (the materials themselves are viewable) — just switch to another combination.<br>· Custom APIs failing with CORS errors: tick “proxy through this site” in API Settings (self-hosted / Cloudflare deployments).</p></div>'
    + '<div class="page-card"><h3>Materials</h3>'
    + '<p>Faces are CC0 (Gia / @giaaibusi); poses and outfits may be used commercially and modified, but the image files must not be redistributed; line-art poses are CC0 (Shisei). The libraries also include our own material: 70 outfits, all 128 hairstyles, 9 faces (uf01–uf09) and 72 mannequin poses; some poses and hairstyles come from reference sets published by Kirishima Mio (@Mio_2am). Only thumbnails are stored here — originals are fetched from the source sites by your browser (our own material is self-hosted). The Anime section holds 2,253 parts by Taki AI (commercial use OK, no redistribution of image files, never depict real people), plus 1,226 anime-version outfits from Gia that mirror the realistic library by ID. Some poses and outfits are adult-oriented references — minors must not use this site.</p></div>'
    + "</div></div>";
  return '<div class="page-wrap">'
    + '<h2 class="page-t">📖 使用指南</h2>'
    + '<p class="page-sub">人物快拼 = 素材库 + 出图台：从 1,524 张脸、1,391 套服装、337 个姿势里挑一套组合（发型可选，另有 128 款发型含角色款），直接生成成品图。</p>'
    + '<div class="page-card"><h3>四步上手</h3>'
    + '<ol class="steps-ol"><li>到「接口配置」页填好密钥（或自定义接口），验证通过</li>'
    + '<li>在选脸 / 选服装 / 选姿势里翻，看到中意的点卡片右上角「＋组合」，或打开大图点「就用这张 → 加入组合」；cos 固定角色时再去选发型里挑一款对应发型</li>'
    + '<li>到「一键生图」选模型、比例和档位，核对顶部摘要</li>'
    + '<li>点生成按钮（上面标着价格），成品出来后下载保存</li></ol></div>'
    + '<div class="page-card"><h3>两种出图方式</h3>'
    + '<p><b>本站直接出图</b>：组合页点生成，浏览器直连接口，成品和历史都在本页，历史原图存在本机浏览器里。</p>'
    + '<p><b>复制作图指令</b>：不想在本页花钱时，用组合页上方的中文 / 英文提示词（或任意素材大图里的「复制作图指令」），把参考图和指令发给任何你顺手的 AI 工具出图。</p></div>'
    + '<div class="page-card"><h3>选材小技巧</h3>'
    + '<p>· 姿势大图里可以切换机位（正面 / 斜45° / 侧面等），选中的机位会带进组合。<br>· 先用便宜模型 + 草稿档打构图，满意了再换高清模型出成品，能省不少。<br>· 「更多设置」里有 12 种画风、补充要求和附加参考图（可拖入或 Ctrl+V 粘贴，最多 6 张）。</p></div>'
    + '<div class="page-card"><h3>费用与失败</h3>'
    + '<p>· 生成按接口方规则计费，按钮上标的是约价（按实测最高价取的约数），实际以接口扣费为准。<br>· 生成中请勿重复点击，重复提交可能重复扣费；失败时先去接口方的消费明细确认任务状态，再决定是否重试。<br>· 部分性感类服装 / 姿势组合会被生成站点的安全审核拦截、出不了图（素材本身可以看，是生成那一步被拦），换一套组合即可。<br>· 自定义接口报跨域错误时，回「接口配置」勾选「经本站代理转发」（需用本站服务器或 Cloudflare 部署）。</p></div>'
    + '<div class="page-card"><h3>素材与内容</h3>'
    + '<p>素材来自ギア（@giaaibusi）公开的数据库（脸库 CC0；姿势 / 服装可商用可修改、禁止再分发图片本体）与 Shisei（CC0 线稿姿势）。服装库另含 70 套本站自有 AI 生成素材（角色扮演 / 汉服 / 派对 / 泳装等，标「自有」）；发型库 128 款为本站自有素材（假发图，自托管）；脸库另含 9 张本站自有素材（uf01～uf09，自托管）；姿势库另含 72 个素体人偶姿势（自托管）；其中部分姿势与发型源自 霧島澪 / Kirishima Mio（@Mio_2am）发布的参考图集（经供图收录）。本站仅存缩略图，出图时由浏览器从源站取原图（自有素材为本站自托管）。另有「二次元」板块 2,253 个零件：发型 / 发色 / 瞳色 / 发饰 / 服装 / 姿势 1,027 个来自 たきAI（经 sleepy-zone 中文版 char-db-cn 收录），可商用可修改、禁止再分发图片本体、禁止用于表现真实人物；「写实同款（动漫版）」1,226 套来自ギア的动漫版服装库，与写实服装同号对应。原图同样只从作者源站读取。部分姿势与服装为成人向参考，未成年人请勿使用。</p></div>'
    + "</div>";
}
/* ---------- 内容管理页 ---------- */
function downloadText(name, text, type) {
  var a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: type || "text/plain" }));
  a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function exportDataFile(lib) {
  var names = { face: "LIB_FACE", hair: "LIB_HAIR", pose: "LIB_POSE", costume: "LIB_COSTUME" };
  if (!window[names[lib]]) { toast("数据还没加载完，稍等再试"); return; }
  var src = JSON.parse(JSON.stringify(window[names[lib]]));
  var arr = (lib === "pose" || lib === "mpose") ? src.data.poses : src.data.items;
  var kept = arr.filter(function (it) {
    var o = ovOf(lib, itemKeyOf(lib, it));
    if (o && o.del) return false;
    if (o && o.adult != null) it.adult = o.adult ? 1 : 0;
    return true;
  });
  if (lib === "pose") {
    src.data.poses = kept;
    src.data.series.forEach(function (s, i) {
      var ps = kept.filter(function (p) { return p.s === i; });
      s.n = ps.length;
      s.img = ps.reduce(function (n, p) { return n + Object.keys(p.ang).length; }, 0);
    });
  } else {
    src.data.items = kept;
    if (src.data.cats) src.data.cats.forEach(function (c, i) { c.n = kept.filter(function (it) { return it.c === i; }).length; });
    if (src.data.sections) src.data.sections.forEach(function (s, i) { s.n = kept.filter(function (it) { return it.s === i; }).length; });
    if (src.data.hairs) src.data.hairs.forEach(function (h, i) { h.n = kept.filter(function (it) { return it.h === i; }).length; });
  }
  downloadText(lib + ".js", "window." + names[lib] + "=" + JSON.stringify(src) + ";\n", "text/javascript");
  toast("已导出 " + lib + ".js：共 " + kept.length + " 条（删掉 " + (arr.length - kept.length) + " 条），替换 data/" + lib + ".js 即永久生效");
}
function adminHTML() {
  var libs = [["face", "脸"], ["hair", "发型"], ["pose", "姿势"], ["costume", "服装"]];
  var rows = "", totalOv = 0;
  libs.forEach(function (L) {
    var lib = L[0], ov = ADMIN.ov[lib] || {};
    Object.keys(ov).forEach(function (id) {
      totalOv++;
      var o = ov[id], it = findItem(lib, id);
      var tags = [];
      if (o.del) tags.push("已删除");
      if (o.adult === 1) tags.push("手动标 18+");
      if (o.adult === 0) tags.push("手动取消 18+");
      var thumbSrc = "";
      if (it) thumbSrc = (lib === "pose" || lib === "mpose") ? thumb(lib, it.ang["正面"] || it.ang[Object.keys(it.ang)[0]]) : thumb(lib, id);
      rows += '<div class="adm-row">'
        + (thumbSrc ? '<img loading="lazy" src="' + thumbSrc + '" alt="">' : '<span class="adm-nothumb"></span>')
        + '<span class="adm-lib">' + L[1] + '</span>'
        + '<span class="adm-id">' + esc(id) + (it ? "" : "（数据里已不存在）") + '</span>'
        + '<span class="adm-tags">' + tags.join(" · ") + '</span>'
        + (o.del ? '<button type="button" data-adm="restore" data-lib="' + lib + '" data-id="' + esc(id) + '">恢复</button>' : "")
        + (o.adult != null ? '<button type="button" data-adm="unmark" data-lib="' + lib + '" data-id="' + esc(id) + '">清除标记</button>' : "")
        + "</div>";
    });
  });
  if (!rows) rows = '<p class="adm-empty">还没有任何手动标记 / 删除记录。开启下面的管理模式，去素材库里操作。</p>';
  return '<div class="page-wrap">'
    + '<h2 class="page-t">🛠 内容管理</h2>'
    + '<p class="page-sub">站长工具：手动给条目标 / 取消 18+、删除条目。改动先保存在这台设备的浏览器里，换浏览器或清缓存会丢；要永久生效，用下面的「导出合并数据文件」替换 data/ 目录同名文件，或把覆盖记录 JSON 发给开发方并入安装包。</p>'
    + '<div class="page-card"><h3>管理模式</h3>'
    + '<label class="adm-switch"><input type="checkbox" id="admMode"' + (ADMIN.mode ? " checked" : "") + '> 开启后，每个素材卡片下方出现「标为18+ / 删除」按钮（18+ 按钮只对服装、姿势有效）</label>'
    + '<div class="adm-acts">'
    + '<button type="button" id="admExportOv">⬇ 导出覆盖记录（JSON）</button>'
    + '<label class="adm-import">导入覆盖记录<input type="file" id="admImportOv" accept=".json,application/json" hidden></label>'
    + '<button type="button" id="admClearOv">清空全部覆盖</button>'
    + "</div></div>"
    + (ADMIN.server && ADMIN.backend === "kv"
      ? '<div class="page-card"><h3>云端同步 ✓ 已连接</h3><p>当前是云端版：你在卡片上的每次标记 / 删除都会自动保存到云端，开发方能直接看到；换设备、换浏览器打开同一地址，用的也是这份记录。云端版改动即时生效、不需要合并；要把改动固化进正式数据文件时，用下方「导出合并数据文件」，或联系开发方处理。</p></div>'
      : ADMIN.server
      ? '<div class="page-card"><h3>服务器同步 ✓ 已连接</h3><p>当前经本站服务器打开：你在卡片上的每次标记 / 删除都会自动同步到服务器上的覆盖文件，开发方能直接看到。攒够一批后点下面按钮，一次性合并进 data/ 数据文件（服务器会先把原数据备份到 .admin-backup/，合并后覆盖自动清空；合并完请刷新页面加载新数据）。</p><div class="adm-acts"><button type="button" id="admApplyServer">✔ 把覆盖合并进数据文件</button></div><p id="admApplyMsg" class="adm-tags"></p></div>'
      : '<div class="page-card"><h3>服务器同步（未连接）</h3><p>当前是静态打开（文件直开或静态托管），改动只存在本浏览器。用 <code>node server/server.js</code> 启动本站服务器、从 http 地址打开时，覆盖会自动同步到服务器并可一键合并进数据文件。经公网链接访问时若显示未连接，请用站长给的带口令完整链接重新打开一次。</p></div>')
    + '<div class="page-card"><h3>导出合并数据文件（永久生效）</h3>'
    + '<p>把当前覆盖合并进数据文件：删除的条目从文件移除，手动 18+ 写成条目的 adult 标记，各分类计数同步重算。下载后替换 <code>data/</code> 目录里的同名文件即可。</p>'
    + '<div class="adm-acts">'
    + '<button type="button" data-exp="face">face.js</button>'
    + '<button type="button" data-exp="hair">hair.js</button>'
    + '<button type="button" data-exp="pose">pose.js</button>'
    + '<button type="button" data-exp="costume">costume.js</button>'
    + "</div></div>"
    + '<div class="page-card"><h3>覆盖记录（' + totalOv + ' 条）</h3>' + rows + "</div>"
    + '<div class="page-card"><h3>用户反馈</h3><div id="admFbList"><p class="adm-empty">加载中…</p></div><div class="adm-acts"><button type="button" id="admFbClear">清空反馈</button></div></div>'
    + "</div>";
}
function loadAdminFeedback() {
  var box = $("#admFbList");
  if (!box) return;
  fetch("/api/feedback").then(function (r) { if (!r.ok) throw new Error("bad"); return r.json(); }).then(function (arr) {
    if (!Array.isArray(arr) || !arr.length) { box.innerHTML = '<p class="adm-empty">还没有收到反馈。</p>'; return; }
    box.innerHTML = arr.map(function (f) {
      var d = new Date(f.ts || 0);
      var when = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
      return '<div class="adm-row fb-row"><span class="adm-lib">' + (f.type === "suggestion" ? "建议" : "Bug") + '</span><span class="adm-id">' + esc(when) + '</span><span class="fb-body">' + esc(f.content || "") + (f.contact ? '<br><span class="adm-tags">联系方式：' + esc(f.contact) + "</span>" : "") + (f.page ? '<br><span class="adm-tags">页面：' + esc(f.page) + "</span>" : "") + "</span></div>";
    }).join("");
  }).catch(function () { box.innerHTML = '<p class="adm-empty">反馈加载失败（云端版需要用站长口令链接打开本站后查看）。</p>'; });
  var cl = $("#admFbClear");
  if (cl) cl.onclick = function () {
    if (!confirm("清空全部反馈？")) return;
    fetch("/api/feedback", { method: "DELETE" }).then(function () { loadAdminFeedback(); toast("反馈已清空"); });
  };
}
function bindAdminPage() {
  loadAdminFeedback();
  var sw = $("#admMode");
  if (sw) sw.onchange = function () {
    ADMIN.mode = sw.checked; saveAdmin();
    toast(ADMIN.mode ? "管理模式已开：去任意素材库，卡片下方有管理按钮" : "管理模式已关");
  };
  var ex = $("#admExportOv");
  if (ex) ex.onclick = function () { downloadText("kuaipin-overrides.json", JSON.stringify(ADMIN.ov, null, 2), "application/json"); };
  var im = $("#admImportOv");
  if (im) im.onchange = function () {
    var f = im.files && im.files[0]; if (!f) return;
    var rd = new FileReader();
    rd.onload = function () {
      try {
        var j = JSON.parse(rd.result);
        if (!j || typeof j !== "object") throw new Error("bad");
        ADMIN.ov = j; saveAdmin();
        $("#grid").innerHTML = adminHTML(); bindAdminPage();
        toast("覆盖记录已导入");
      } catch (e) { toast("导入失败：不是有效的覆盖记录 JSON"); }
    };
    rd.readAsText(f);
  };
  var cl = $("#admClearOv");
  if (cl) cl.onclick = function () {
    if (!confirm("清空全部手动标记和删除记录？所有素材会恢复默认状态。")) return;
    ADMIN.ov = {}; saveAdmin();
    $("#grid").innerHTML = adminHTML(); bindAdminPage();
    toast("已清空全部覆盖");
  };
  document.querySelectorAll("[data-exp]").forEach(function (b) {
    b.onclick = function () { exportDataFile(b.dataset.exp); };
  });
  var ap = $("#admApplyServer");
  if (ap) ap.onclick = function () {
    ap.disabled = true; ap.textContent = "合并中…";
    fetch("/api/admin/apply", { method: "POST" })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var msg = $("#admApplyMsg");
        if (!j || !j.ok) { if (msg) msg.textContent = "合并失败：" + ((j && j.error) || "未知错误"); ap.disabled = false; ap.textContent = "✔ 把覆盖合并进数据文件"; return; }
        ADMIN.ov = {};
        try { localStorage.setItem("lk_admin_ov", "{}"); } catch (e) { }
        var parts = Object.keys(j.summary || {}).map(function (k) { return k + " 删 " + j.summary[k].removed + " 条（剩 " + j.summary[k].after + "）"; });
        $("#grid").innerHTML = adminHTML(); bindAdminPage();
        var msg2 = $("#admApplyMsg");
        if (msg2) msg2.textContent = "已合并进数据文件：" + (parts.length ? parts.join("；") : "（没有待合并的覆盖）") + (j.backup ? "。原数据备份在服务器 " + j.backup : "") + "。请刷新页面加载新数据。";
        toast("已合并进数据文件，刷新页面生效");
      })
      .catch(function () {
        var msg = $("#admApplyMsg");
        if (msg) msg.textContent = "合并请求失败：服务器没响应。";
        ap.disabled = false; ap.textContent = "✔ 把覆盖合并进数据文件";
      });
  };
}

var KP_NAV = false;
var KP_BOOT = true;
var KP_LIBS = { face: 1, hair: 1, costume: 1, pose: 1, male: 1, mhair: 1, moutfit: 1, mpose: 1, ahair: 1, aoutfit: 1, acostume: 1, apose: 1, combo: 1, acombo: 1, gen: 1, video: 1, settings: 1, guide: 1, tutorial: 1, admin: 1 };
function syncLibHash(lib) {
  if (KP_BOOT) return;
  try {
    if (/^#(face|pose|costume|hair)-/.test(location.hash || "")) { KP_NAV = false; return; }
    var h = "#/" + lib;
    if (location.hash !== h) {
      var url = location.pathname + location.search + h;
      if (KP_NAV) history.pushState({ kp: "app", lib: lib }, "", url);
      else history.replaceState({ kp: "app", lib: lib }, "", url);
    }
  } catch (e) { }
  KP_NAV = false;
}

function lineOf(lib) {
  if (lib === "ahair" || lib === "aoutfit" || lib === "acostume" || lib === "apose" || lib === "acombo") return "anime";
  if (lib === "face" || lib === "male" || lib === "hair" || lib === "mhair" || lib === "pose" || lib === "mpose" || lib === "costume" || lib === "moutfit" || lib === "combo") return "real";
  return null;
}
var WS_TABS = {
  real: [{ part: "face", label: "选脸" }, { part: "hair", label: "选发型" }, { part: "pose", label: "选姿势" }, { part: "costume", label: "选服装" }, { lib: "combo", label: "一键生图" }],
  anime: [{ lib: "ahair", label: "二次元发型" }, { lib: "aoutfit", label: "二次元服装" }, { lib: "acostume", label: "写实同款（动漫版）" }, { lib: "apose", label: "二次元姿势" }, { lib: "acombo", label: "二次元组装" }]
};
var WS_TAB_TOTALS = { face: 1601, hair: 176, pose: 385, costume: 1439, ahair: 306, aoutfit: 440, acostume: 1226, apose: 281 };
function wsTabCount(t) {
  if (t.part) {
    var pl = PART_LIBS[t.part];
    if (t.part === "face") { if (cache.face) return fmtN(libVisibleCount("face")); return fmtN(WS_TAB_TOTALS.face); }
    if (cache[pl.f] && cache[pl.m]) return fmtN(libVisibleCount(pl.f) + libVisibleCount(pl.m));
    return fmtN(WS_TAB_TOTALS[t.part]);
  }
  if (t.lib === "combo" || t.lib === "acombo") return "";
  if (cache[t.lib]) return fmtN(libVisibleCount(t.lib));
  return fmtN(WS_TAB_TOTALS[t.lib]);
}
function renderWsTabs() {
  var box = $("#wsTabs");
  if (!box) return;
  var line = lineOf(S.lib);
  if (!line) { box.style.display = "none"; box.innerHTML = ""; return; }
  box.style.display = "";
  box.innerHTML = WS_TABS[line].map(function (t) {
    var on = t.part ? (LIB_PART[S.lib] === t.part) : (S.lib === t.lib);
    var cnt = wsTabCount(t);
    return '<button type="button" class="ws-tab' + (on ? " on" : "") + '" data-wtab="' + (t.part || t.lib) + '"' + (t.part ? ' data-wpart="1"' : "") + ">" + tt(t.label) + (cnt ? "<b>" + cnt + "</b>" : "") + "</button>";
  }).join("");
  box.querySelectorAll("[data-wtab]").forEach(function (b) {
    b.onclick = function () {
      KP_NAV = true;
      if (b.dataset.wpart) switchLib(PART_LIBS[b.dataset.wtab][KP_GENDER]);
      else switchLib(b.dataset.wtab);
    };
  });
}

var BOX = { mode: "real", draw: null };
try { if (localStorage.getItem("lk_box_mode") === "anime") BOX.mode = "anime"; } catch (e) { }
function boxPoolItems(lib) { return aliveItems(lib).filter(function (x) { return !extHidden(lib, x); }); }
function boxFacePool(g) {
  var d = data("face"), maleStart = 0;
  for (var i = 0; i < d.sections.length - 1; i++) maleStart += d.sections[i].n;
  return d.items.filter(function (it, idx) {
    if (isDeleted("face", it) || extHidden("face", it)) return false;
    return g === "m" ? idx >= maleStart : idx < maleStart;
  });
}
function boxDrawNow() {
  if (BOX.mode === "anime") {
    var hp = boxPoolItems("ahair").filter(function (x) { return x.sub === "style" || x.sub === "style_color"; });
    var op = boxPoolItems("aoutfit").map(function (x) { return { it: x, lib: "aoutfit" }; }).concat(boxPoolItems("acostume").map(function (x) { return { it: x, lib: "acostume" }; }));
    function tagPool(sub) { return data("ahair").items.filter(function (x) { return x.sub === sub && !isDeleted("ahair", x); }); }
    var o = pick(op);
    BOX.draw = { hair: pick(hp), outfit: o.it, outfitLib: o.lib, pose: pick(boxPoolItems("apose")), color: pick(tagPool("color")), eye: pick(tagPool("eye")), acc: pick(tagPool("acc")), bangs: pick(tagPool("bangs")) };
  } else {
    var g = KP_GENDER;
    BOX.draw = {
      face: pick(boxFacePool(g)),
      hair: pick(boxPoolItems(PART_LIBS.hair[g])), hairLib: PART_LIBS.hair[g],
      costume: pick(boxPoolItems(PART_LIBS.costume[g])), costumeLib: PART_LIBS.costume[g],
      pose: pick(boxPoolItems(PART_LIBS.pose[g])), poseLib: PART_LIBS.pose[g]
    };
  }
}
function boxCardHTML(label, img, name, delay, isSet, setHTML) {
  return '<div class="box-card flip" style="animation-delay:' + delay + 'ms">'
    + (isSet ? '<div class="box-set">' + setHTML + "</div>" : '<div class="box-ph"><img src="' + img + '" alt=""></div>')
    + '<div class="box-cap"><span>' + label + "</span><b>" + esc(name) + "</b></div></div>";
}
function boxBackHTML(label, delay) {
  return '<div class="box-card back" style="animation-delay:' + delay + 'ms"><div class="box-ph">?</div><div class="box-cap"><span>' + label + "</span><b>" + tt("待抽取") + "</b></div></div>";
}
function boxCardsHTML() {
  var d = BOX.draw, out = "";
  if (BOX.mode === "anime") {
    if (!d) return boxBackHTML(tt("发型"), 0) + boxBackHTML(tt("服装"), 90) + boxBackHTML(tt("姿势"), 180) + boxBackHTML(tt("设定"), 270);
    var setRows = [[tt("发色"), d.color], [tt("瞳色/瞳型"), d.eye], [tt("发饰"), d.acc], [tt("刘海"), d.bangs]].map(function (r) {
      return "<div><span>" + r[0] + "：</span>" + esc(r[1] ? r[1].zh[0] : "—") + "</div>";
    }).join("");
    return boxCardHTML(tt("发型"), "anime-img/" + d.hair.id + ".webp", d.hair.zh[0], 0)
      + boxCardHTML(tt("服装"), (d.outfitLib === "acostume" ? "acostume-img/" : "anime-img/") + d.outfit.id + ".webp", d.outfit.zh[0], 120)
      + boxCardHTML(tt("姿势"), "anime-img/" + d.pose.id + ".webp", d.pose.zh[0], 240)
      + boxCardHTML(tt("设定"), "", "", 360, true, setRows);
  }
  if (!d) return boxBackHTML(tt("脸"), 0) + boxBackHTML(tt("发型"), 90) + boxBackHTML(tt("服装"), 180) + boxBackHTML(tt("姿势"), 270);
  var ang = d.pose.ang && d.pose.ang["正面"] ? "正面" : Object.keys(d.pose.ang || {})[0];
  return boxCardHTML(tt("脸"), thumb("face", d.face.id), d.face.id, 0)
    + boxCardHTML(tt("发型"), thumb(d.hairLib, d.hair.id), d.hair.zh[0], 120)
    + boxCardHTML(tt("服装"), thumb(d.costumeLib, d.costume.id), d.costume.zh[0], 240)
    + boxCardHTML(tt("姿势"), thumb(d.poseLib, d.pose.ang[ang]), d.pose.zh, 360);
}
function boxHTML() {
  var anime = BOX.mode === "anime";
  return '<div class="page-wrap box-wrap">'
    + '<h2 class="page-t">🎁 ' + tt("盲盒") + "</h2>"
    + '<p class="page-sub">' + tt("不用挑了，随机抽一整套——抽中什么样，就用什么样去出图。") + "</p>"
    + '<div class="gseg" role="group"><button type="button" data-boxmode="real"' + (!anime ? ' class="on"' : "") + ">" + tt("写实") + '</button><button type="button" data-boxmode="anime"' + (anime ? ' class="on"' : "") + ">" + tt("二次元") + "</button></div>"
    + '<div id="boxCards" class="box-cards">' + boxCardsHTML() + "</div>"
    + '<div class="box-actions"><button type="button" class="gen-go" id="boxDraw" disabled>' + tt("正在载入素材…") + "</button>"
    + '<button type="button" class="box-use" id="boxUse"' + (BOX.draw ? "" : " hidden") + ">" + tt("就这套，去生成") + "</button></div>"
    + "</div>";
}
function refreshBoxCards() {
  var c = $("#boxCards"); if (c) c.innerHTML = boxCardsHTML();
  var btn = $("#boxDraw"); if (btn) btn.textContent = tt("再抽一次");
  var ub = $("#boxUse"); if (ub) ub.hidden = false;
}
function boxUse() {
  var d = BOX.draw; if (!d) return;
  if (BOX.mode === "anime") {
    ACOMBO.hair = d.hair; ACOMBO.outfit = d.outfit; ACOMBO.outfitLib = d.outfitLib; ACOMBO.pose = d.pose;
    ACOMBO.color = d.color; ACOMBO.eye = d.eye; ACOMBO.acc = d.acc; ACOMBO.bangs = d.bangs;
    toast(tt("已装进二次元组装"));
    switchLib("acombo");
  } else {
    COMBO.face = d.face; COMBO.hair = d.hair; COMBO.hairLib = d.hairLib;
    COMBO.costume = d.costume; COMBO.costumeLib = d.costumeLib;
    COMBO.pose = d.pose; COMBO.poseLib = d.poseLib;
    toast(tt("已装进一键生图"));
    switchLib("combo");
  }
}
function bindBox() {
  document.querySelectorAll("[data-boxmode]").forEach(function (b) {
    b.onclick = function () {
      if (BOX.mode === b.dataset.boxmode) return;
      BOX.mode = b.dataset.boxmode; BOX.draw = null;
      try { localStorage.setItem("lk_box_mode", BOX.mode); } catch (e) { }
      $("#grid").innerHTML = boxHTML(); bindBox();
    };
  });
  var db = $("#boxDraw");
  if (db) db.onclick = function () { boxDrawNow(); refreshBoxCards(); };
  var ub = $("#boxUse");
  if (ub) ub.onclick = boxUse;
  var need = BOX.mode === "anime" ? ["ahair", "aoutfit", "acostume", "apose"] : ["face", "hair", "mhair", "costume", "moutfit", "pose", "mpose"];
  Promise.all(need.map(function (l) { return loadLib(l); })).then(function () {
    var btn = $("#boxDraw");
    if (btn && S.lib === "box") { btn.disabled = false; btn.textContent = BOX.draw ? tt("再抽一次") : tt("开盲盒"); }
  });
}
var videoStudio = createVideoStudio(getSK, blobToDataURL, saveBlob);
function addVideoEntry(box, src) {
  var button = document.createElement("button");
  button.type = "button";
  button.textContent = LANG === "en" ? "Generate video" : "用这张图生成视频";
  button.className = "gen-orig";
  button.onclick = function () {
    videoStudio.setFrame(src);
    KP_NAV = true;
    switchLib("video");
  };
  box.appendChild(button);
}
function switchLib(lib) {
  if (lib === "admin" && !ADMIN.authed) lib = "face";
  if (lib === "gen") { var gm0 = "real"; try { gm0 = localStorage.getItem("lk_gen_mode") || "real"; } catch (e) { } lib = gm0 === "anime" ? "acombo" : "combo"; }
  if (lib === "combo" || lib === "acombo") { try { localStorage.setItem("lk_gen_mode", lib === "acombo" ? "anime" : "real"); } catch (e) { } }
  S.lib = lib; S.q = ""; GRID_LIMIT = 120; syncLibHash(lib);
  if (lib === "video" || lib === "settings" || lib === "guide" || lib === "admin" || lib === "acombo" || lib === "tutorial" || lib === "box") {
    trackEvent("lib_view", { lib: lib });
    document.querySelectorAll(".nav button").forEach(function (b) { b.classList.toggle("on", (b.dataset.lib === lib || (b.dataset.part && LIB_PART[lib] === b.dataset.part) || (b.dataset.line && lineOf(lib) === b.dataset.line) || ((lib === "combo" || lib === "acombo") && b.dataset.lib === "gen"))); });
    navSync();
    renderWsTabs();
    if (lib !== "settings") parkApiCard(false);
    $("#toolbar").innerHTML = "";
    $("#grid").className = "grid single";
    if (lib === "video") videoStudio.mount($("#grid"));
    else $("#grid").innerHTML = lib === "settings" ? settingsHTML() : (lib === "guide" ? guideHTML() : (lib === "acombo" ? acomboHTML() : (lib === "tutorial" ? tutorialHTML() : (lib === "box" ? boxHTML() : adminHTML()))));
    if (lib === "acombo") $("#grid").className = "combo";
    if (lib === "settings") parkApiCard(true);
    if (lib === "acombo") bindAcombo();
    if (lib === "box") bindBox();
    if (lib === "tutorial") { var tb = $("#tutBack"); if (tb) tb.onclick = function (e) { e.preventDefault(); switchLib("settings"); }; }
    if (lib === "admin") {
      bindAdminPage();
      loadAll().then(function () { if (S.lib === "admin") { $("#grid").innerHTML = adminHTML(); bindAdminPage(); } });
    }
    renderTray();
    window.scrollTo(0, 0);
    return;
  }
  parkApiCard(false);
  trackEvent("lib_view", { lib: lib });
  document.querySelectorAll(".nav button").forEach(function (b) {
    b.classList.toggle("on", (b.dataset.lib === lib || (b.dataset.part && LIB_PART[lib] === b.dataset.part) || (b.dataset.line && lineOf(lib) === b.dataset.line) || ((lib === "combo" || lib === "acombo") && b.dataset.lib === "gen")));
  });
  navSync();
  renderWsTabs();
  if (lib === "combo") {
    $("#toolbar").innerHTML = '<div class="loading">正在载入素材（首次需要几秒）…</div>';
    $("#grid").className = "grid";
    $("#grid").innerHTML = "";
    loadAll().then(function () {
      if (!COMBO.face && !COMBO.costume && !COMBO.pose) comboAll();
      else {
        if (!COMBO.face) COMBO.face = pick(aliveItems("face"));
        if (!COMBO.costume) COMBO.costume = pick(poolCostume());
        if (!COMBO.pose) COMBO.pose = pick(poolPose());
        renderCombo();
      }
      renderTray();
    }).catch(function (err) {
      $("#toolbar").innerHTML = '<div class="empty">' + esc(err.message) + "</div>";
    });
    return;
  }
  loadLib(lib).then(function () {
    render();
    renderTray();
  }).catch(function (err) {
    $("#toolbar").innerHTML = '<div class="empty">' + esc(err.message) + "<br>请确认 data/ 目录与 index.html 在同一层，并用浏览器直接打开（file:// 或 http）。</div>";
    $("#grid").innerHTML = "";
  });
}

document.querySelectorAll(".nav button").forEach(function (b) {
  b.onclick = function () { KP_NAV = true; if (b.dataset.line) switchLib(b.dataset.line === "anime" ? "acombo" : "combo"); else switchLib(b.dataset.part ? PART_LIBS[b.dataset.part][KP_GENDER] : b.dataset.lib); };
});
/* 首页（封面）与工作台是两个独立视图 */
function enterApp(lib, silent) {
  var l = $("#landing"), w = $("#workbench");
  if (l) l.classList.add("hidden");
  if (w) w.classList.remove("hidden");
  if (lib) switchLib(lib);
  window.scrollTo(0, 0);
  if (!silent) { try { if (location.pathname !== "/app") history.pushState({ kp: "app" }, "", "/app" + location.search + location.hash); } catch (e) { } }
}
function goHome(silent) {
  hideModal();
  var l = $("#landing"), w = $("#workbench");
  if (w) w.classList.add("hidden");
  if (l) l.classList.remove("hidden");
  window.scrollTo(0, 0);
  if (!silent) { try { if (location.pathname !== "/") history.pushState({ kp: "home" }, "", "/" + location.search); } catch (e) { } }
}
window.addEventListener("popstate", function () {
  if (location.pathname === "/app" || location.pathname === "/app/") {
    var m = /^#\/([a-z]+)$/.exec(location.hash || "");
    if (m && KP_LIBS[m[1]] && m[1] !== S.lib) enterApp(m[1], true);
    else enterApp(null, true);
  }
  else goHome(true);
});

/* 深链接：#pose-0-P023-正面 / #face-<id> / #costume-<id> 直接打开对应素材 */
function openFromHash() {
  var lm = /^#\/([a-z]+)$/.exec(location.hash || "");
  if (lm && (KP_LIBS[lm[1]] || lm[1] === "box")) { enterApp(lm[1]); return; }
  var m = /^#(face|pose|costume|hair)-(.+)$/.exec(location.hash || "");
  if (!m) return;
  var lib = m[1], rest = m[2];
  try { rest = decodeURIComponent(rest); } catch (e) { }
  enterApp(lib);
  var tries = 0;
  var iv = setInterval(function () {
    tries++;
    if (tries > 40) { clearInterval(iv); return; }
    if (!cache[lib]) { if (S.lib !== lib) switchLib(lib); return; }
    clearInterval(iv);
    if (S.lib !== lib) switchLib(lib);
    setTimeout(function () {
      if (lib === "face") openFace(rest);
      else if (lib === "costume") openCostume(rest);
      else if (lib === "hair") openHair(rest);
      else {
        var parts = rest.split("-"), angle = "正面", p = null;
        if (parts.length >= 3 && /^\d+$/.test(parts[0])) {
          var ser = parseInt(parts[0], 10);
          angle = parts.slice(2).join("-");
          p = data("pose").poses.filter(function (x) { return x.s === ser && x.id === parts[1]; })[0];
        } else {
          var li = rest.lastIndexOf("-");
          var id2 = li > 0 ? rest.slice(0, li) : rest;
          if (li > 0) angle = rest.slice(li + 1);
          p = data("pose").poses.filter(function (x) { return x.id === id2; })[0];
        }
        if (p) openPose(p.key, p.ang[angle] ? angle : "正面");
      }
    }, 80);
  }, 300);
}

function randomOpen() {
  if (S.lib === "combo") { if (COMBO.face) comboAll(); return; }
  if (!cache[S.lib]) return;
  var list;
  if (S.lib === "face") list = data("face").items.filter(faceMatch);
  else if (S.lib === "pose") list = data("pose").poses.filter(poseMatch);
  else if (S.lib === "mpose") list = data("mpose").poses.filter(poseMatch);
  else if (S.lib === "hair") list = data("hair").items.filter(hairMatch);
  else if (S.lib === "mhair") list = data("mhair").items.filter(hairMatch);
  else if (S.lib === "moutfit") list = data("moutfit").items.filter(costumeMatch);
  else list = data("costume").items.filter(costumeMatch);
  if (!list.length) return;
  var x = list[Math.floor(Math.random() * list.length)];
  if (S.lib === "face") openFace(x.id);
  else if (S.lib === "pose" || S.lib === "mpose") openPose(x.key, "正面");
  else if (S.lib === "hair" || S.lib === "mhair") openHair(x.id);
  else if (S.lib === "moutfit") openCostume(x.id);
  else openCostume(x.id);
}
/* 内容管理按钮（卡片上的标18+/删除、管理页的恢复/清除标记）：捕获阶段处理，避免触发卡片打开弹窗 */
document.addEventListener("click", function (e) {
  var b = e.target && e.target.closest ? e.target.closest("[data-adm]") : null;
  if (!b || !ADMIN.authed) return;
  e.preventDefault(); e.stopPropagation();
  var lib = b.dataset.lib, id = b.dataset.id, act = b.dataset.adm;
  if (act === "restore") { setOv(lib, id, { del: null }); toast("已恢复：" + id); refreshAfterAdmin(); return; }
  if (act === "unmark") { setOv(lib, id, { adult: null }); toast("已清除手动标记：" + id); refreshAfterAdmin(); return; }
  var it = findItem(lib, id);
  if (!it) return;
  if (act === "adult") {
    var now = adultIs(lib, it);
    setOv(lib, id, { adult: now ? 0 : 1 });
    toast((now ? "已取消 18+：" : "已标为 18+：") + id);
  } else if (act === "del") {
    setOv(lib, id, { del: 1 });
    toast("已删除（在「内容管理」页可恢复）：" + id);
  }
  refreshAfterAdmin();
}, true);
document.addEventListener("click", function (e) {
  if (e.target && e.target.id === "rnd2") randomOpen();
  if (e.target && e.target.id === "genHistClear") { clearHistory(); }
  if (e.target && e.target.dataset && e.target.dataset.histIo === "export") exportGenHistory();
  if (e.target && e.target.dataset && e.target.dataset.histIo === "import") pickHistoryFile();
  if (e.target && e.target.dataset && e.target.dataset.hre != null) refillFromHistory(parseInt(e.target.dataset.hre, 10));
  if (e.target && e.target.id === "mdl") {
    trackEvent("original_download", { lib: curLib || S.lib, id: cur ? (cur.id || cur.key) : "" });
  }
});

/* 首页跑马灯（参考 shisei 首页：粉彩瓷砖 + 双行滚动，素材只取非成人向） */
function mqOpen(lib, ident) {
  enterApp(lib);
  var tries = 0;
  var iv = setInterval(function () {
    tries++;
    if (tries > 40) { clearInterval(iv); return; }
    if (!cache[lib]) { if (S.lib !== lib) switchLib(lib); return; }
    clearInterval(iv);
    if (S.lib !== lib) switchLib(lib);
    setTimeout(function () {
      if (lib === "face") openFace(ident);
      else if (lib === "costume") openCostume(ident);
      else if (lib === "hair") openHair(ident);
      else if (isAnimeLib(lib)) openAnime(lib, ident);
      else openPose(ident, "正面");
    }, 80);
  }, 250);
}
function buildMarquee() {
  var box = $("#marquee");
  if (!box || box.dataset.done) return;
  if (!cache.face || !cache.pose || !cache.costume) return;
  box.dataset.done = "1";
  var pastels = ["#FDEEE8", "#FDF3E3", "#EAF4EC", "#EDF1FB", "#F7EAF3"];
  var i = 0;
  function tile(lib, base, ident, title) {
    var h = '<button class="mq-tile" data-mqlib="' + lib + '" data-mqid="' + esc(ident) + '" style="background:' + pastels[i % pastels.length] + '" title="' + esc(title) + '"><img loading="lazy" src="' + thumb(lib, base) + '" alt=""></button>';
    i++;
    return { t: lib, html: h };
  }
  function shuffled(arr) {
    for (var k = arr.length - 1; k > 0; k--) {
      var j = Math.floor(Math.random() * (k + 1));
      var tmp = arr[k]; arr[k] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }
  /* 交错排列：同类不相邻（含循环接缝处） */
  function arrange(items) {
    var byType = { pose: [], face: [], costume: [], anime: [] };
    items.forEach(function (it) { byType[it.t].push(it); });
    var out = [], prev = "";
    while (out.length < items.length) {
      var best = null;
      ["pose", "face", "costume", "anime"].forEach(function (t) {
        if (t !== prev && byType[t].length && (!best || byType[t].length > byType[best].length)) best = t;
      });
      if (!best) break;
      out.push(byType[best].shift());
      prev = best;
    }
    if (out.length > 2 && out[0].t === out[out.length - 1].t) {
      for (var x = out.length - 2; x > 0; x--) {
        var cand = out[x], last = out[out.length - 1];
        if (cand.t !== out[x - 1].t && cand.t !== out[x + 1].t && last.t !== out[x - 1].t && last.t !== out[x + 1].t && cand.t !== out[0].t) {
          out[out.length - 1] = cand; out[x] = last; break;
        }
      }
    }
    return out.map(function (it) { return it.html; });
  }
  var buckets = { face: [], pose: [], costume: [], anime: [] };
  /* 脸：本站自有女脸全放；男脸只点缀 2 张（2026-11-04 用户定：封面男性比例少一些）；其余按原采样补足 12 张 */
  var ownFaces = data("face").items.filter(function (f) { return f.src === "own"; });
  var facePicks = ownFaces.filter(function (f) { return !isMaleFace(f); });
  shuffled(ownFaces.filter(function (f) { return isMaleFace(f); })).slice(0, 2).forEach(function (f) { facePicks.push(f); });
  data("face").items.filter(function (_, ix) { return ix % 110 === 0; }).forEach(function (f) {
    if (facePicks.length < 12 && !facePicks.some(function (x) { return x.id === f.id; })) facePicks.push(f);
  });
  facePicks.slice(0, 12).forEach(function (f) { buckets.face.push(tile("face", f.id, f.id, (LANG === "en" ? "Face " : "脸 ") + f.id)); });
  data("costume").items.filter(function (it) { var cn = data("costume").cats[it.c].name; return cn !== "内衣" && cn !== "睡衣" && cn !== "性感" && cn !== "泳装"; }).filter(function (_, ix) { return ix % 130 === 0; }).slice(0, 8).forEach(function (c) { buckets.costume.push(tile("costume", c.id, c.id, (LANG === "en" ? "Outfit " : "服装 ") + c.id)); });
  /* 封面姿势：用素体人偶的彩色图（线稿缩小后太花，2026-11-04 用户定） */
  var mqSDoll = -1;
  data("pose").series.forEach(function (sn, si) { if (sn.name.indexOf("素体人偶") >= 0) mqSDoll = si; });
  if (mqSDoll >= 0) {
    data("pose").poses.filter(function (pp) { return pp.s === mqSDoll; }).filter(function (_, ix) { return ix % 6 === 0; }).slice(0, 12).forEach(function (pp) {
      var base = pp.ang["正面"] || pp.ang[Object.keys(pp.ang)[0]];
      buckets.pose.push(tile("pose", base, pp.key, LANG === "en" ? (catEN(pp.cat) || "Pose") + " · " + pp.id : pp.zh));
    });
  }
  /* 二次元采样：发型挑带发色的变体、服装避开泳装类，共 8 张混入跑马灯 */
  if (cache.ahair && cache.aoutfit) {
    data("ahair").items.filter(function (it) { return it.sub === "style_color"; }).filter(function (_, ix) { return ix % 46 === 0; }).slice(0, 4).forEach(function (it) {
      var t = tile("ahair", it.id, it.id, LANG === "en" ? "Anime hairstyle · " + (it.desc ? it.desc.split(",")[0].trim().replace(/_/g, " ") : it.id) : "二次元发型 " + it.zh[0]); t.t = "anime"; buckets.anime.push(t);
    });
    data("aoutfit").items.filter(function (it) { return data("aoutfit").cats[it.c].name !== "泳装"; }).filter(function (_, ix) { return ix % 100 === 0; }).slice(0, 4).forEach(function (it) {
      var t = tile("aoutfit", it.id, it.id, LANG === "en" ? "Anime outfit · " + (it.desc ? it.desc.split(",")[0].trim().replace(/_/g, " ") : it.id) : "二次元服装 " + it.zh[0]); t.t = "anime"; buckets.anime.push(t);
    });
  }
  var itemsA = [], itemsB = [];
  Object.keys(buckets).forEach(function (t) {
    shuffled(buckets[t]).forEach(function (it, ix) { (ix % 2 === 0 ? itemsA : itemsB).push(it); });
  });
  var rowA = arrange(itemsA), rowB = arrange(itemsB).reverse();
  box.innerHTML = '<div class="mq-row">' + rowA.join("") + rowA.join("") + '</div><div class="mq-row rev">' + rowB.join("") + rowB.join("") + "</div>";
  box.querySelectorAll(".mq-tile").forEach(function (b) {
    b.onclick = function () { mqOpen(b.dataset.mqlib, b.dataset.mqid); };
  });
}

var enterBtn = $("#enterApp");
if (enterBtn) enterBtn.onclick = function () { enterApp("face"); };
document.querySelectorAll("[data-enter]").forEach(function (b) {
  b.onclick = function () { enterApp(b.dataset.enter); };
});
var homeBtn = $("#goHome");
if (homeBtn) homeBtn.onclick = function () { goHome(); };
document.querySelectorAll("[data-tb]").forEach(function (b) { b.addEventListener("click", function () { switchLib(b.dataset.tb); }); });
document.querySelectorAll("[data-lang]").forEach(function (b) { b.addEventListener("click", function () { if (LANG !== b.dataset.lang) setLang(b.dataset.lang); }); });
applyStaticI18n();
var tbBrand = $("#tbBrand");
if (tbBrand) tbBrand.onclick = function () { goHome(); };

initKeybar();
switchLib("face");
openFromHash();
KP_BOOT = false;
if (location.pathname === "/app" || location.pathname === "/app/") enterApp(null, true);
var extT = document.getElementById("extToggle");
if (extT) {
  extT.checked = EXT_SHOW;
  extT.addEventListener("change", function () {
    EXT_SHOW = extT.checked;
    try { localStorage.setItem("lk_ext_show", EXT_SHOW ? "1" : "0"); } catch (e) { }
    trackEvent("ext_toggle", { on: EXT_SHOW ? "1" : "0" });
    updateNavCounts();
    if (S.lib === "combo") renderCombo();
    else if (cache[S.lib]) render();
  });
}
loadAll().then(function () { return Promise.all([loadLib("male"), loadLib("mhair"), loadLib("moutfit"), loadLib("mpose")]); }).then(function () { return Promise.all([loadLib("ahair"), loadLib("aoutfit"), loadLib("acostume")]); }).then(function () { updateNavCounts(); buildMarquee(); }).catch(function () { buildMarquee(); });
})();
