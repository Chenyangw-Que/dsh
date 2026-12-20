window.__ModuleLoader__.load({
  id: "dsh-deepseek-skin",
  factory: () => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });

    const PKG_ID = "dsh-deepseek-skin";
    const STATUS_URL = "deepseek-skin/status";
    const MEDIA_URL = "deepseek-skin/media";
    const STORAGE_KEY = "dsh.deepseekSkin.v1";
    const BODY_ATTR = "data-dsh-deepseek-skin";
    const STYLE_ID = "dsh-deepseek-skin-style";
    const CONTROL_ID = "dsh-deepseek-skin-control";
    const CANVAS_ID = "dsh-deepseek-skin-canvas";
    const VEIL_ID = "dsh-deepseek-skin-veil";
    const DB_NAME = "dsh-deepseek-skin";
    const HANDLE_STORE = "handles";
    const DEFAULT_STATE = {
      index: 0,
      playing: true,
      muted: true,
      loop: true,
      opacity: 55,
      veil: 20,
      fit: "cover",
      rate: 1,
      open: true
    };
    const ZH = {
      title: "DeepSeek 背景",
      play: "播放",
      pause: "暂停",
      previous: "上一张",
      next: "下一张",
      mute: "静音",
      unmute: "取消静音",
      loop: "循环",
      noLoop: "不循环",
      opacity: "不透明度",
      veil: "遮罩",
      fit: "填充",
      cover: "铺满",
      contain: "完整",
      item: "资源",
      choose: "选择背景",
      clear: "清除已选文件",
      speed: "速度",
      pickerFallback: "当前浏览器不持久保存文件选择，重启后恢复静态配置",
      permission: "文件权限已失效，请重新选择",
      collapse: "收起",
      expand: "展开",
      noResources: "未配置资源"
    };
    const EN = {
      title: "DeepSeek Background",
      play: "Play",
      pause: "Pause",
      previous: "Previous",
      next: "Next",
      mute: "Mute",
      unmute: "Unmute",
      loop: "Loop",
      noLoop: "No loop",
      opacity: "Opacity",
      veil: "Scrim",
      fit: "Fit",
      cover: "Cover",
      contain: "Contain",
      item: "Resource",
      choose: "Choose backgrounds",
      clear: "Clear selected files",
      speed: "Speed",
      pickerFallback: "This browser does not persist file picks; static config returns after reload",
      permission: "File permission expired; choose files again",
      collapse: "Collapse",
      expand: "Expand",
      noResources: "No resources configured"
    };

    function clamp(value, min, max, fallback) {
      const number = Number(value);
      if (!Number.isFinite(number)) return fallback;
      return Math.min(max, Math.max(min, Math.round(number)));
    }

    function locale() {
      return (navigator.language ?? "en").toLowerCase().startsWith("zh") ? ZH : EN;
    }

    function readState(defaults) {
      const state = { ...DEFAULT_STATE, ...defaults };
      try {
        const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
        if (parsed && typeof parsed === "object") Object.assign(state, {
          index: clamp(parsed.index, 0, 100000, 0),
          playing: parsed.playing !== false,
          muted: parsed.muted !== false,
          loop: parsed.loop !== false,
          opacity: clamp(parsed.opacity, 0, 100, DEFAULT_STATE.opacity),
          veil: clamp(parsed.veil, 0, 100, DEFAULT_STATE.veil),
          fit: parsed.fit === "contain" ? "contain" : "cover",
          rate: [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2].includes(Number(parsed.rate)) ? Number(parsed.rate) : 1,
          open: parsed.open !== false
        });
      } catch {}
      return state;
    }

    function persist(state) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
    }

    function isImageFile(file) {
      return file.type.startsWith("image/") || /\.(a?png|jpe?g|webp|avif|gif|bmp|svg)$/i.test(file.name);
    }

    function openDatabase() {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, 1);
        request.onupgradeneeded = () => request.result.createObjectStore(HANDLE_STORE, { keyPath: "id" });
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    }

    async function readHandles() {
      try {
        const db = await openDatabase();
        return await new Promise((resolve, reject) => {
          const request = db.transaction(HANDLE_STORE, "readonly").objectStore(HANDLE_STORE).get(1);
          request.onsuccess = () => resolve(Array.isArray(request.result?.handles) ? request.result.handles : []);
          request.onerror = () => reject(request.error);
        });
      } catch {
        return [];
      }
    }

    async function saveHandles(handles) {
      try {
        const db = await openDatabase();
        await new Promise((resolve, reject) => {
          const request = db.transaction(HANDLE_STORE, "readwrite").objectStore(HANDLE_STORE).put({ id: 1, handles });
          request.onsuccess = () => resolve();
          request.onerror = () => reject(request.error);
        });
      } catch {}
    }

    async function clearHandles() {
      try {
        const db = await openDatabase();
        await new Promise((resolve, reject) => {
          const request = db.transaction(HANDLE_STORE, "readwrite").objectStore(HANDLE_STORE).delete(1);
          request.onsuccess = () => resolve();
          request.onerror = () => reject(request.error);
        });
      } catch {}
    }

    function css() {
      return `
body[${BODY_ATTR}] {
  --dsw-alias-bg-base: rgba(255,255,255,.42);
  --dsw-alias-bg-layer-1: rgba(248,250,253,.48);
  --dsw-alias-bg-layer-2: rgba(242,245,250,.54);
  --dsw-alias-bg-overlay: rgba(255,255,255,.88);
  --dsw-specific-sidebar-fill: rgba(246,248,253,.46);
  --dsw-specific-input-major: rgba(255,255,255,.66);
  --dsw-specific-bubble: rgba(255,255,255,.92);
  --dsw-specific-tip: rgba(247,249,253,.68);
  --dsw-specific-menu: rgba(250,251,254,.96);
}
body[${BODY_ATTR}][data-ds-dark-theme] {
  --dsw-alias-bg-base: rgba(10,14,21,.44);
  --dsw-alias-bg-layer-1: rgba(15,20,29,.50);
  --dsw-alias-bg-layer-2: rgba(20,26,36,.56);
  --dsw-alias-bg-overlay: rgba(16,21,30,.90);
  --dsw-specific-sidebar-fill: rgba(11,15,22,.46);
  --dsw-specific-input-major: rgba(16,22,31,.62);
  --dsw-specific-bubble: rgba(32,39,53,.94);
  --dsw-specific-tip: rgba(15,20,29,.68);
  --dsw-specific-menu: rgba(13,18,26,.96);
}
html { background:#05070c !important; }
body,#root { background:transparent !important; }
#${CANVAS_ID} {
  position:fixed; inset:0; width:100%; height:100%;
  object-fit:cover; pointer-events:none; z-index:-1; background:#000;
}
#${VEIL_ID} {
  position:fixed; inset:0; pointer-events:none; z-index:-1;
  background:rgba(6,10,16,.2);
}
#${CONTROL_ID} {
  position:fixed; top:64px; right:20px; z-index:2147483647;
  width:230px; max-width:calc(100vw - 32px); padding:8px 10px;
  display:flex; flex-direction:column; gap:6px;
  border-radius:12px; color:#e8ecf4;
  background:rgba(12,16,24,.82); border:1px solid rgba(255,255,255,.14);
  box-shadow:0 6px 18px rgba(0,0,0,.4);
  font:12px/1.4 system-ui,"Segoe UI","Microsoft YaHei",sans-serif;
  user-select:none;
}
#${CONTROL_ID} .head { display:flex; align-items:center; gap:6px; }
#${CONTROL_ID} .title { flex:1; color:#b9c2d0; }
#${CONTROL_ID} button {
  border:0; border-radius:8px; background:transparent; color:#fff;
  cursor:pointer; font:inherit; height:28px; min-width:28px;
}
#${CONTROL_ID} button:hover { background:rgba(255,255,255,.14); }
#${CONTROL_ID} button:focus-visible { outline:2px solid #7aaaff; outline-offset:1px; }
#${CONTROL_ID} .row { display:flex; align-items:center; gap:6px; color:#b9c2d0; }
#${CONTROL_ID} .row span { width:46px; flex:none; }
#${CONTROL_ID} input[type=range] { flex:1; accent-color:#4d6fff; }
#${CONTROL_ID} select {
  flex:1; border-radius:7px; color:#e8ecf4; background:rgba(255,255,255,.12);
  border:1px solid rgba(255,255,255,.18); padding:3px 5px;
}
#${CONTROL_ID}:not([data-open]) .panel { display:none; }
#${CONTROL_ID} .status { color:#ffb74d; min-height:16px; }
      `;
    }

    async function fetchStatus() {
      const response = await fetch(STATUS_URL, { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    }

    function createElement(tag, id, className, text) {
      const element = document.createElement(tag);
      if (id) element.id = id;
      if (className) element.className = className;
      if (text) element.textContent = text;
      return element;
    }

    exports.name = "deepseek-skin-client";
    exports.apply = function apply(ctx) {
      ctx.effect(() => {
        document.body.setAttribute(BODY_ATTR, "");
        const style = createElement("style", STYLE_ID);
        style.textContent = css();
        document.head.append(style);
        const media = createElement("video", CANVAS_ID);
        media.muted = true;
        media.autoplay = true;
        media.loop = true;
        media.playsInline = true;
        media.preload = "auto";
        const veilLayer = createElement("div", VEIL_ID);
        const control = createElement("div", CONTROL_ID);
        control.dataset.open = String(true);
        const head = createElement("div", null, "head");
        const title = createElement("span", null, "title", locale().title);
        const prev = createElement("button", null, null, "⏮");
        const play = createElement("button", null, null, "▶");
        const mute = createElement("button", null, null, "🔇");
        const loop = createElement("button", null, null, "↻");
        const choose = createElement("button", null, null, "📁");
        choose.title = locale().choose;
        const collapse = createElement("button", null, null, "▾");
        head.append(title, prev, play, mute, loop, choose, collapse);
        const panel = createElement("div", null, "panel");
        const resourceRow = createElement("div", null, "row");
        const resourceLabel = createElement("span", null, null, locale().item);
        const resourceSelect = createElement("select");
        const clear = createElement("button", null, null, "✕");
        clear.title = locale().clear;
        clear.style.flex = "none";
        clear.style.width = "28px";
        resourceRow.append(resourceLabel, resourceSelect, clear);
        const fileInput = createElement("input");
        fileInput.type = "file";
        fileInput.accept = "image/*,video/*";
        fileInput.multiple = true;
        fileInput.style.display = "none";
        const opacityRow = createElement("div", null, "row");
        const opacityLabel = createElement("span", null, null, locale().opacity);
        const opacity = createElement("input");
        opacity.type = "range";
        opacity.min = 0;
        opacity.max = 100;
        opacityRow.append(opacityLabel, opacity);
        const veilRow = createElement("div", null, "row");
        const veilLabel = createElement("span", null, null, locale().veil);
        const veil = createElement("input");
        veil.type = "range";
        veil.min = 0;
        veil.max = 100;
        veilRow.append(veilLabel, veil);
        const fitRow = createElement("div", null, "row");
        const fitLabel = createElement("span", null, null, locale().fit);
        const fit = createElement("select");
        fit.append(new Option(locale().cover, "cover"), new Option(locale().contain, "contain"));
        fitRow.append(fitLabel, fit);
        const rateRow = createElement("div", null, "row");
        const rateLabel = createElement("span", null, null, locale().speed);
        const rate = createElement("select");
        for (const value of [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2]) {
          rate.append(new Option(`${value}×`, String(value)));
        }
        rateRow.append(rateLabel, rate);
        const status = createElement("div", null, "status");
        panel.append(resourceRow, opacityRow, veilRow, fitRow, rateRow, status, fileInput);
        control.append(head, panel);
        document.body.append(media, veilLayer, control);

        let state = { ...DEFAULT_STATE };
        let serverResources = [];
        let resources = [];
        let objectUrl;
        let pausedByHidden = false;

        function render() {
          media.style.opacity = String(state.opacity / 100);
          veilLayer.style.background = `rgba(6,10,16,${state.veil / 100})`;
          media.style.objectFit = state.fit;
          media.playbackRate = state.rate;
          media.loop = state.loop;
          media.muted = state.muted;
          play.textContent = state.playing ? "⏸" : "▶";
          mute.textContent = state.muted ? "🔇" : "🔊";
          loop.style.opacity = state.loop ? "1" : ".45";
          opacity.value = String(state.opacity);
          veil.value = String(state.veil);
          fit.value = state.fit;
          rate.value = String(state.rate);
          control.dataset.open = String(state.open);
          collapse.textContent = state.open ? "▾" : "▴";
          const item = resources[state.index];
          if (item) resourceSelect.value = String(state.index);
          status.textContent = resources.length === 0 ? locale().noResources : (item?.error ?? "");
          persist(state);
        }

        async function load(activeIndex = state.index) {
          if (resources.length === 0) {
            media.removeAttribute("src");
            media.removeAttribute("poster");
            return;
          }
          const index = ((activeIndex % resources.length) + resources.length) % resources.length;
          const item = resources[index];
          state.index = index;
          if (!item) return;
          if (item.error) {
            render();
            return;
          }
          if (objectUrl) URL.revokeObjectURL(objectUrl);
          objectUrl = item.file ? URL.createObjectURL(item.file) : `${MEDIA_URL}?index=${index}&v=${encodeURIComponent(item.rev)}`;
          media.src = objectUrl;
          media.playbackRate = state.rate;
          state.index = index;
          if (item.image === true || (item.file !== undefined && isImageFile(item.file))) {
            media.poster = objectUrl;
            media.removeAttribute("src");
            media.pause();
          } else {
            media.removeAttribute("poster");
            if (state.playing) void media.play().catch(() => {});
            else media.pause();
          }
          render();
        }

        function update(next) {
          state = { ...state, ...next };
          if (next.playing !== undefined) state.playing ? void media.play().catch(() => {}) : media.pause();
          if (next.index !== undefined) void load(state.index);
          render();
        }

        function renderResourceOptions() {
          resourceSelect.textContent = "";
          for (const [index, item] of resources.entries()) {
            resourceSelect.append(new Option(`${index + 1}. ${item.label ?? item.name ?? item.path}`, String(index)));
          }
        }

        async function chooseFiles() {
          try {
            if (window.showOpenFilePicker) {
              const handles = await window.showOpenFilePicker({
                multiple: true,
                types: [{
                  description: "Images and videos",
                  accept: {
                    "image/*": [".png", ".jpg", ".jpeg", ".webp", ".avif", ".gif", ".bmp", ".svg"],
                    "video/*": [".mp4", ".m4v", ".webm", ".mov", ".mkv", ".avi", ".ogv", ".ogg"]
                  }
                }]
              });
              const files = await Promise.all(handles.map((handle) => handle.getFile()));
              await saveHandles(handles);
              resources = files.map((file) => ({ name: file.name, file, image: isImageFile(file) }));
            } else {
              fileInput.click();
              return;
            }
          } catch (error) {
            if (error?.name !== "AbortError") status.textContent = String(error);
            return;
          }
          state.index = 0;
          renderResourceOptions();
          await load(0);
        }

        prev.addEventListener("click", () => update({ index: state.index - 1 }));
        play.addEventListener("click", () => update({ playing: !state.playing }));
        mute.addEventListener("click", () => update({ muted: !state.muted }));
        loop.addEventListener("click", () => update({ loop: !state.loop }));
        collapse.addEventListener("click", () => update({ open: !state.open }));
        resourceSelect.addEventListener("change", () => update({ index: Number(resourceSelect.value) }));
        choose.addEventListener("click", () => void chooseFiles());
        clear.addEventListener("click", async () => {
          await clearHandles();
          resources = serverResources;
          state.index = 0;
          renderResourceOptions();
          await load(0);
        });
        fileInput.addEventListener("change", () => {
          if (fileInput.files?.length) {
            resources = Array.from(fileInput.files, (file) => ({ name: file.name, file, image: isImageFile(file) }));
            state.index = 0;
            renderResourceOptions();
            void load(0);
            status.textContent = locale().pickerFallback;
          }
        });
        opacity.addEventListener("input", () => update({ opacity: Number(opacity.value) }));
        veil.addEventListener("input", () => update({ veil: Number(veil.value) }));
        fit.addEventListener("change", () => update({ fit: fit.value }));
        rate.addEventListener("change", () => update({ rate: Number(rate.value) }));
        media.addEventListener("ended", () => {
          if (!state.loop) update({ index: state.index + 1, playing: true });
        });
        const visibilityHandler = () => {
          if (document.hidden && state.playing && !media.paused) {
            media.pause();
            pausedByHidden = true;
          } else if (!document.hidden && pausedByHidden) {
            pausedByHidden = false;
            void media.play().catch(() => {});
          }
        };
        document.addEventListener("visibilitychange", visibilityHandler);

        void (async () => {
          try {
            const statusData = await fetchStatus();
            state = readState(statusData.defaults);
            serverResources = (statusData.resources ?? []).map((item) => ({
              ...item,
              label: item.path.split(/[\\/]/).pop(),
              image: item.image
            }));
            const handles = await readHandles();
            if (handles.length > 0) {
              const files = [];
              for (const handle of handles) {
                try {
                  if ((await handle.queryPermission({ mode: "read" })) !== "granted") throw new Error(locale().permission);
                  files.push({ name: handle.name, file: await handle.getFile(), image: undefined });
                } catch {
                  files.push({ name: handle.name, error: locale().permission });
                }
              }
              resources = files.map((item) => ({ ...item, image: item.error ? undefined : isImageFile(item.file) }));
            } else {
              resources = serverResources;
            }
            renderResourceOptions();
            await load(state.index);
          } catch (error) {
            status.textContent = String(error);
          }
        })();

        return () => {
          media.pause();
          document.removeEventListener("visibilitychange", visibilityHandler);
          if (objectUrl) URL.revokeObjectURL(objectUrl);
          media.remove();
          veilLayer.remove();
          control.remove();
          style.remove();
          document.body.removeAttribute(BODY_ATTR);
        };
      });
    };
    return module.exports;
  }
});
