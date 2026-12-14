# AI Ref Studio （人物快拼）

**Live demo: <https://ai1221.com>** — online since Nov 1, 2026, actively maintained.

An open-source, all-in-one AI character reference studio. Pick a face, an outfit and a pose
from 6,200+ indexed references (1,601 faces · 1,523 outfits · 543 poses · 155 hairstyles,
plus anime and male-character libraries), combine them on one page, and generate the finished
image right there with your own API key (BYOK). Supports multiple image-generation protocols
(OpenAI-compatible, Gemini native, Alibaba Bailian/Qwen, ByteDance Volcengine/Doubao, and
custom endpoints). Pure static site — no accounts, no server-side storage; keys live only in
the user's browser. Code is MIT-licensed; asset sources and licenses are documented in NOTICE.md.

Maintainer: Wang Yuan (@ww8934oo) — site development, asset ingestion pipeline,
multi-protocol generation adapters, deployment and ongoing maintenance.

---

# 人物快拼（KUAIPIN STUDIO）｜一站式出图站：选脸/选衣/选姿势 + 可自定义生成接口

**在线版：<https://ai1221.com>**（2026-11-01 上线，持续维护）

一个开源的 AI 作图参考与生成工具：内置脸库（1,601）、服装库（1,523）、姿势库（543）、发型库（155）
与二次元、男生专区等子库，合计 6,219 条参考素材；选好参考图后在同一页面用自带密钥（BYOK）直接生成图片，
支持多家生成接口协议（OpenAI 兼容、Gemini 原生、百炼、火山方舟等）。
纯静态、无账号、无服务器端存储，密钥只存在用户本机浏览器。来源与授权见 [NOTICE.md](NOTICE.md)。

素材底库基于开源项目 [sleepy-zone/ai-ref-library-cn](https://github.com/sleepy-zone/ai-ref-library-cn)（原作者素材：脸/姿势/服装三库），
本站做了三件事：① 换成自有品牌与自有视觉；② 选图后在同一页面直接出图（用户自带密钥，接口地址与模型均可自定义）；
③ 缩略图升级为 400px 高清版。姿势库现为 543 个（含从 Shisei（CC0）补入的 32 个线稿姿势，双人系列未收录；
另有本站自有双人姿势 18 组）。
本站没有账号系统，不收集、不存储任何用户数据。

## 部署（纯静态，任选其一）

```bash
node server/server.js        # 自带的纯静态服务器；端口用环境变量 PORT，默认 8899
```

- 或者把整个目录直接丢到任何静态托管（Cloudflare Pages / Nginx / 对象存储）即可，不需要后端、不需要数据库。
- `server/server.js` 只是个零依赖静态文件服务器，可用可不用。

## 用户怎么用

1. 左侧栏粘贴爱灵AI sk（ailingai.com 注册 → API 页创建）→ 点「验证并保存」，密钥只存在本机浏览器。
2. （可选）把「生成接口」切到「自定义」：可按协议接入自己的接口（做法参考 anhao/ai-pose-gallery-zh 的多协议适配）——
   Google Gemini 原生、OpenAI 兼容（/images/edits JSON）、阿里云百炼千问、字节火山方舟豆包、爱灵兼容（媒体协议），
   每家单独存地址/Key/模型（浏览器 localStorage）；千问/豆包官方接口跨域受限，可勾选「经本站代理」
   （node 服务器内置 /api/proxy，Cloudflare Pages 部署则用包内 functions/api/proxy.ts）。
3. 进「🎲 组合出图」→ 挑/随机一组脸、服装、姿势（可上传自己的照片当脸）→ 选模型与比例 → 「✨ 生成成品图」。
4. 等 10~60 秒出图，可下载；本次历史图在下方回看。

## 安全与隐私设计

- 无账号、无注册、无服务器端存储：sk 与接口地址都只存在用户本机浏览器的 localStorage。
- 出图由浏览器直连生成接口，本站服务器不经手密钥、图片与生成结果。

## 技术说明（维护看这里）

- 生成接口：`POST <接口地址>/v1/media/generate`（Bearer sk），体
  `{model, prompt, params:{..., images:[三张原图 dataURL]}}`；轮询 `GET /v1/media/status?task_id=`
  至 `is_final && state=success` 后递归提取结果图；余额校验 `GET /api/v1/skills/balance`。
  推荐模式接口地址默认 https://api.cc888.ai。自定义模式的协议表、默认值与分发在 `assets/app.js` 的
  `CUSTOM_PROTOCOLS` / `customGenerate()`（配置存 localStorage 的 `lk_custom_api`，按协议分开存；模式存 `lk_api_mode`）。
  模型与参数映射在 `assets/app.js` 的 `genParams()`（banana-2 / banana-pro / tt-image-2.5 / tt-image-2 + 自定义填写的模型走通用参数）。
- 数据：`data/*.js`（脸 1,601 / 姿势 543 / 服装 1,523 / 发型 155，另有二次元与男生子库，合计 6,219 条），缩略图在 `thumbs/`（5,098 张），Shisei 线稿原图运行时从源站获取（本仓库不打包图片本体，见 NOTICE.md）；
  上游姿势库「双人互动」55 个未收录；本站自有双人姿势 18 组已入库。
- 原作者的 GA/Clarity 埋点 ID 已清空（`config.js` providers 为空）。

## 授权（与素材原项目一致）

- 脸库 CC0；姿势/服装库可商用可修改，但禁止再分发图片本体。本站只含缩略图、原图走源站，符合该条款。
- 素材全部 AI 生成、不涉及真实人物；服装不保证不侵权，商用前自行判断。

## 应急预案：本地供图开关

默认状态下大图与出图都实时从作者源站取原图；源站若不可用，出图会自动降级用 400px 缩略图（能出图、质量略降），大图预览同样降级。
若要恢复原图质量：站点已预埋本地供图开关——把备份原图放进 `originals/face|pose|costume/`（文件名=编号+后缀），
再按 `config.js` 里【本地供图开关】的注释改配置即可，预览/下载/出图会全部改走本地文件；步骤详见 `originals/README.md`。
注意：本地供图等于自托管原图，姿势/服装库授权禁止再分发图片本体，此开关只作源站失效时的应急恢复用，平时保持关闭（配置留空）。

## 维护状态

线上版自 2026-11-01 上线持续维护，生成接口已实测可用（爱灵 AI 接口 2026-11-07 实测通过，
其余协议按各自官方文档适配）。欢迎通过 GitHub Issues 反馈问题或建议新素材。
