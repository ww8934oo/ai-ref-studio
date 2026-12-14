# 二次元组装页面级预设 · 原作者底稿（2026-11-06 扒取）

来源：sleepy-zone/char-db-cn（中文版）`assets/app.js`，2026-11-06 直接读 raw 文件核对。
原站：たきAI charadb-2fi.pages.dev。中文界面选项为日文标签＋中文翻译，标签用 Danbooru 原文。

## 结论先说

- 品质前缀、表情、构图、背景是下拉预设；**体型不是预设，是手填文本框**（占位提示「如 slim, medium breasts（选填，固定行）」），选后写进提示词固定行。
- 另有「追加标签」手填框（占位提示「如 looking at viewer, sitting」）。
- 默认值：品质 Illustrious、表情笑顔、构图全身、背景白背景、体型空、追加标签空。

## 1. 品质前缀 QUALITY（L46–58）

| 选项 | 拼进提示词的文本 |
|---|---|
| illustrious | masterpiece, best quality, amazing quality, very aesthetic, absurdres, newest |
| anima | masterpiece, best quality, score_7, safe |
| novelai | best quality, amazing quality, very aesthetic, absurdres |
| pony（SDXL·Pony） | score_9, score_8_up, score_7_up, source_anime |
| none（无） | （空） |

组装页小字说明：Illustrious / Noob、Anima、NovelAI、SDXL·Pony 各一套，按你用的模型选。

## 2. 表情 EXPR（L60–74，共 18 项）

日文标签 → Danbooru 标签（中文为日文直译）：

| 日文 | 中文 | 标签 |
|---|---|---|
| 指定なし | 不指定 | （空） |
| 笑顔 | 笑容 | smile |
| 微笑み | 微笑 | light smile |
| ニカッ | 咧嘴笑 | grin |
| 口を閉じる | 闭嘴 | closed mouth |
| 口を開ける | 张嘴 | open mouth |
| 赤面 | 脸红 | blush |
| 照れ | 害羞 | embarrassed |
| 無表情 | 面无表情 | expressionless |
| 真剣 | 认真 | serious |
| 怒り | 生气 | angry |
| むくれ | 撅嘴 | pout |
| 泣き | 哭 | crying |
| 驚き | 惊讶 | surprised |
| ジト目でニヤリ | 斜眼坏笑 | jitome, smirk |
| ウインク | 眨眼 | wink |
| 舌出し | 吐舌 | tongue out |
| 妖しい笑み | 魅惑微笑 | seductive smile |

## 3. 构图 COMPO（L76–84，共 10 项）

| 日文 | 中文 | 标签 |
|---|---|---|
| 指定なし | 不指定 | （空） |
| 全身 | 全身 | full body |
| 太ももまで | 大腿以上（牛仔镜头） | cowboy shot |
| 上半身 | 上半身 | upper body |
| 顔アップ | 脸部特写 | portrait |
| 上から | 俯视 | from above |
| 下から | 仰视 | from below |
| 横から | 侧面 | from side |
| 後ろから振り返り | 回眸 | from behind, looking back |
| 斜め | 斜角 | dutch angle |

## 4. 背景 BG（L86–96，共 16 项）

| 日文 | 中文 | 标签 |
|---|---|---|
| 指定なし | 不指定 | （空） |
| 白背景 | 白背景 | white background |
| グレー背景 | 灰背景 | grey background |
| 教室 | 教室 | classroom |
| 寝室 | 卧室 | bedroom |
| リビング | 客厅 | living room |
| 街 | 街道 | city |
| ビーチ | 海滩 | beach |
| 公園 | 公园 | park |
| 夜の街 | 夜晚街道 | cityscape, night |
| カフェ | 咖啡店 | cafe |
| 浴室 | 浴室 | bathroom |
| オフィス | 办公室 | office |
| 神社 | 神社 | shrine |
| 森 | 森林 | forest |
| 屋上 | 天台 | rooftop |

## 5. 体型：无预设，手填（L104、L636、L734、L821）

- 组装页是文本输入框，`OPT.body` 默认为空；填了就拼进固定行（发型/发色/刘海/发饰/眼睛/体型）。
- 原作者占位示例：`slim, medium breasts`。
- 如本站要做成点选，建议给几个常用值当快捷 chips（如娇小/标准/高挑对应的 Danbooru 词），而不是照抄——原作者本就没有这份清单。

## 6. 提示词拼装顺序 buildPrompt（L605–674）

品质前缀 → `1girl, solo`（双人姿势时为 `2girls, multiple girls`）→ 固定行（发型 / 发色 / 刘海 / 发饰 / 眼睛 / 体型）→ 表情 → 服装 → 姿势 → 构图 → 背景 → 追加标签。

固定负面提示词（L676–677）：

```
lowres, worst quality, low quality, bad anatomy, bad hands, extra fingers, missing fingers, text, watermark, signature, jpeg artifacts, multiple views
```

## 补齐建议（等用户定范围）

最小可上线的一档：品质前缀（5 项）＋表情（18 项）＋构图（10 项）＋背景（16 项）四个下拉，体型与追加标签照原作者做手填框。表情/构图/背景的中文显示直接用上表。
