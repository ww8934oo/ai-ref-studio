const videoAssetRoot = new URL("video/", new URL(document.currentScript.getAttribute("src"), location.href));
/* i18n 2026-11-06（a87）：tt() 来自 app.js（全局）；video.js 先加载，调用时才解析，做防御。模板静态文本在每次挂载时按当前语言翻译/还原。 */
function T(s) { return (typeof tt === "function") ? tt(s) : s; }
function translateVideoPanel(root) {
  if (typeof tt !== "function") return;
  var en = (typeof LANG !== "undefined" && LANG === "en");
  var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  var nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(function (n) {
    if (n._zh === undefined) n._zh = n.nodeValue;
    var key = n._zh.trim();
    n.nodeValue = en && key ? n._zh.replace(key, tt(key)) : n._zh;
  });
  root.querySelectorAll("[aria-label]").forEach(function (el) {
    if (el._zhAria === undefined) el._zhAria = el.getAttribute("aria-label");
    var v = el._zhAria; if (v) el.setAttribute("aria-label", en ? tt(v) : v);
  });
  root.querySelectorAll("img[alt]").forEach(function (el) {
    if (el._zhAlt === undefined) el._zhAlt = el.getAttribute("alt");
    var v = el._zhAlt; if (v) el.setAttribute("alt", en ? tt(v) : v);
  });
  var ta = root.querySelector("textarea");
  if (ta) {
    if (ta._zhPh === undefined) ta._zhPh = ta.placeholder;
    ta.placeholder = en ? tt(ta._zhPh) : ta._zhPh;
  }
}
function createVideoStudio(getKey, readImage, saveBlob) {
  const panel = document.querySelector("#videoStudio").content.firstElementChild.cloneNode(true);
  const select = s => panel.querySelector(s);
  const submit = select("[data-submit]");
  const status = select("[role=status]");
  const preview = select("img");
  const output = select("[data-result]");
  const download = select("[data-download]");
  const link = select("a");
  const file = select('input[type="file"]');
  const bgFile = select("[data-bg-file]");
  const bgPreview = select("[data-bg-preview]");
  const bgClear = select("[data-bg-clear]");
  let bgRead = null;
  const prompt = select("textarea");
  const referencePrompt = "以参考视频为动作依据，跟随角色的姿态、手势、身体朝向和动作节奏，保持动作连贯、肢体自然。保持主体完整入镜，镜头平稳。";
  const characterPrompt = "以人物参考图确定角色的面容、发型、服装和外观，整个镜头保持一致。白模仅提供动作参考。";
  const clips = {
    "syncdance": "https://video.twimg.com/amplify_video/2118342198622134272/vid/avc1/720x1280/yzG2iwudXrsshgHG.mp4?tag=14",
    "lowangle": "https://video.twimg.com/amplify_video/2105874110295527424/vid/avc1/576x1002/vxGVOiSNtv-OsQDI.mp4?tag=29",
    "turn": "https://video.twimg.com/amplify_video/2106783090916167681/vid/avc1/720x1280/p1__lYHO-lX6M45u.mp4?tag=29",
    "arms": "https://video.twimg.com/amplify_video/2106764442625323008/vid/avc1/768x1344/u820J4Px1xmgmNlx.mp4?tag=29",
    "meining": "https://video.twimg.com/amplify_video/2123785132578648064/vid/avc1/2158x3524/NrGhkWKWS0u82oXh.mp4?tag=29"
};
  let mode = "image";
  const motion = () => mode === "reference" ? select('input[name="motion"]:checked').value : "";
  panel.querySelectorAll("[data-clip]").forEach(video => {
    const candidate = clips[video.parentElement.querySelector("input").value];
    video.poster = new URL(video.dataset.clip.replace(/\.mp4$/, ".jpg"), videoAssetRoot).href;
    const local = new URL(video.dataset.clip, videoAssetRoot);
    const sources = [
      [local.href, "video/mp4"],
      [local.href.replace(/\.mp4$/, ".webm"), "video/webm"],
      [candidate, "video/mp4"]
    ];
    const play = document.createElement("button");
    play.type = "button";
    play.textContent = T("播放预览");
    video.after(play);
    for (const [url, type] of sources) {
      const source = document.createElement("source");
      source.src = url;
      source.type = type;
      video.appendChild(source);
    }
    play.onclick = async () => {
      if (!video.paused) { video.pause(); return; }
      try {
        await video.play();
      } catch (err) {
        status.textContent = T("预览播放失败：") + err.message;
      }
    };
    video.onplay = () => {
      play.textContent = T("暂停预览");
      panel.querySelectorAll("[data-clip]").forEach(other => { if (other !== video) other.pause(); });
    };
    video.onpause = video.onended = () => { play.textContent = T("播放预览"); };

  });
  const duration = select("[data-duration]");
  const ratio = select("[data-ratio]");
  const durations = {image: "5", reference: ""};
  function clipSeconds() { return select('input[name="motion"]:checked').dataset.seconds; }
  duration.onchange = () => { durations[mode] = duration.value; };
  select(".motion-choices").onchange = () => {
    if (!durations.reference) duration.value = clipSeconds();
  };
  function selectMode(next) {
    mode = next;
    const hasMotion = mode === "reference";
    duration.value = durations[mode] || clipSeconds();
    ratio.disabled = !hasMotion;
    ratio.options[0].textContent = hasMotion ? T("跟随参考视频") : T("跟随首帧");
    if (!hasMotion) ratio.value = "follow";
    select(".motion-choices").hidden = !hasMotion;
    panel.querySelectorAll("[data-mode]").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
    });
    if (!hasMotion) panel.querySelectorAll("[data-clip]").forEach(video => video.pause());
    select("[data-ref-cost]").hidden = !hasMotion;
    select("[data-image-label]").textContent = hasMotion ? T("人物参考图（必选）") : T("首帧图片");
    preview.alt = hasMotion ? T("人物参考图") : T("视频首帧");
    prompt.closest("label").hidden = hasMotion;
    prompt.disabled = hasMotion;
    update();
  };
  panel.querySelectorAll("[data-mode]").forEach(button => {
    button.onclick = () => selectMode(button.dataset.mode);
  });
  const endpoint = "https://api.lk888.ai/v2/";
  let task = "";
  let busy = false;
  let reading = 0;
  try { task = sessionStorage.getItem("h3Task") || ""; } catch (_) {}

  function remember(id) {
    task = id;
    try { sessionStorage.setItem("h3Task", id); } catch (_) {}
  }
  function update() {
    submit.disabled = busy || !!bgRead || !!reading || (!task && mode === "reference" && preview.hidden);
    if (mode === "image") {
      const dual = !bgPreview.hidden;
      select("[data-image-label]").textContent = dual ? T("人物参考图（必选）") : T("首帧图片");
      ratio.disabled = !dual;
      ratio.options[0].textContent = dual ? T("自适应") : T("跟随首帧");
      if (!dual) ratio.value = "follow";
    }
    submit.textContent = busy ? T("处理中…") : task ? T("继续查询视频") : T("生成视频");
  }
  function setFrame(src, fromResult = true) {
    if (fromResult) selectMode("image");
    reading = 0;
    preview.src = src;
    preview.hidden = false;
    update();
  }
  file.onchange = async function () {
    const image = file.files[0];
    if (!image) return;
    const token = ++reading;
    preview.hidden = true;
    preview.removeAttribute("src");
    update();
    try {
      if (!image.type.startsWith("image/")) throw new Error(T("请选择图片文件"));
      const src = await readImage(image);
      if (reading === token) setFrame(src, false);
    } catch (err) { status.textContent = err.message; }
    finally { if (reading === token) reading = 0; update(); }
  };
  bgClear.onclick = () => {
    bgRead = null;
    bgFile.value = "";
    bgPreview.removeAttribute("src");
    bgPreview.hidden = bgClear.hidden = true;
    update();
  };
  bgFile.onchange = async () => {
    const selected = bgFile.files[0];
    if (!selected) return;
    bgRead = selected;
    bgPreview.hidden = true;
    bgClear.hidden = false;
    update();
    try {
      if (!selected.type.startsWith("image/")) throw new Error(T("请选择背景图片"));
      const src = await readImage(selected);
      if (bgRead !== selected) return;
      bgPreview.src = src;
      bgPreview.hidden = false;
    } catch (err) {
      if (bgRead === selected) { bgClear.onclick(); status.textContent = err.message; }
    } finally {
      if (bgRead === selected) bgRead = null;
      update();
    }
  };
  async function request(path, key, body) {
    const options = {headers: {Authorization: "Bearer " + key}};
    if (body) {
      options.method = "POST";
      options.headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(body);
    }
    const response = await fetch(endpoint + path, options);
    const data = await response.json();
    if (!response.ok || data.error) throw new Error(data.error?.message || T("接口返回 ") + response.status);
    return data;
  }
  submit.onclick = async function () {
    if (busy || reading || bgRead) return;
    if (!task && mode === "reference" && preview.hidden) {
      status.textContent = T("请先选择人物参考图。"); return;
    }
    const key = getKey();
    if (!key) { status.textContent = T("请先在「接口配置」填写爱灵 API 密钥。"); return; }
    if (!task && !motion() && (preview.hidden || !prompt.value.trim())) {
      status.textContent = T("请选择首帧图片并填写动作描述。"); return;
    }
    busy = true;
    update();
    try {
      if (!task) {
        status.textContent = T("正在提交视频任务…");
        const reference = clips[motion()];
        const text = reference
          ? referencePrompt + characterPrompt
          : prompt.value.trim();
        const withBackground = !bgPreview.hidden;
        const scene = "第一张图片指定人物的面容、发型和服装。第二张图片仅指定场景、构图和光照。将第一张图的人物自然置于第二张图的环境中，整个镜头保持场景一致。";
        const content = [{type: "text", text: withBackground ? text + "\n" + scene : text}];
        if (!preview.hidden) {
          content.push({type: "image_url", role: reference || withBackground ? "reference_image" : "first_frame", image_url: {url: preview.src}});
        }
        if (withBackground) {
          content.push({type: "image_url", role: "reference_image", image_url: {url: bgPreview.src}});
        }
        if (reference) {
          content.push({type: "video_url", role: "reference_video", video_url: {url: reference}});
        }
        const payload = {
          model: "MiniMax-H3", duration: Number(duration.value),
          resolution: select("[data-resolution]").value, content
        };
        if (reference) {
          const selectedClip = select('input[name="motion"]:checked');
          payload.ratio = ratio.value === "follow" ? selectedClip.dataset.outputRatio : ratio.value;
        }
        if (!reference && withBackground && ratio.value !== "follow") payload.ratio = ratio.value;
        const created = await request("video_generation", key, payload);
        if (!created.task_id) throw new Error(T("未收到任务编号，请先在爱灵核对订单。"));
        remember(String(created.task_id));
        output.hidden = download.hidden = link.hidden = true;
      }
      while (task) {
        status.textContent = T("正在查询任务 ") + task + "…";
        const data = await request("query/video_generation/" + encodeURIComponent(task), key);
        const result = data.task;
        if (result.status === "succeeded") {
          const url = result.content?.url;
          if (!/^https?:\/\//i.test(url || "")) throw new Error(T("成片地址暂未返回，请继续查询。"));
          output.src = link.href = url;
          output.hidden = download.hidden = link.hidden = false;
          status.textContent = T("生成完成");
          remember(""); break;
        }
        if (["failed", "cancelled"].includes(result.status)) {
          remember(""); throw new Error(result.error?.message || T("视频任务已结束，未生成成片。"));
        }
        if (!["queued", "running"].includes(result.status)) throw new Error(T("任务状态暂不可识别，请稍后继续查询。"));
        status.textContent = (result.status === "queued" ? T("排队中") : T("正在生成视频")) + " · " + task;
        await new Promise(resolve => setTimeout(resolve, 6000));
      }
    } catch (err) { status.textContent = err.message + (task ? T(" · 任务 ") + task + T("，可继续查询。") : ""); }
    finally { busy = false; update(); }
  };
  download.onclick = async function () {
    try {
      const response = await fetch(output.src);
      if (!response.ok) throw new Error();
      saveBlob(await response.blob(), "MiniMax-H3.mp4");
    } catch (_) { status.textContent = T("请点击「打开视频」，在播放器中保存成片。"); }
  };
  return {setFrame, mount(container) {
    translateVideoPanel(panel);
    container.replaceChildren(panel);
    update();
    if (task && !busy) status.textContent = T("待查询任务 ") + task;
  }};
}
