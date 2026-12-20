# dsh-deepseek-skin

DeepSeek Harness 皮肤插件：支持把本地图片或视频设为 `dsh web` / DSH Desktop 的背景，并提供资源列表切换、播放/暂停、静音、循环、填充模式、背景不透明度和遮罩调节。

## 功能

- 本地图片或视频背景列表
- 上一项/下一项、资源下拉切换
- 视频播放/暂停、静音/取消静音、循环/不循环
- `cover`（铺满）与 `contain`（完整显示）两种填充模式
- 背景不透明度与暗色遮罩滑块
- 中英文界面，设置保存在浏览器本地
- 可视化选择背景：支持多选图片/视频，并在 Chromium/DSH Desktop 中跨重启保留文件选择
- 播放速度调节（0.25×–2×）
- 窗口隐藏时自动暂停视频，恢复前台后自动续播，降低后台 CPU/GPU 占用
- 文件只通过本机 DSH Web 服务传输，不上传、无外部网络请求

## 可视化选择

控制面板右上角的 `📁` 按钮打开系统文件选择器，可一次选择多张图片或多个视频。

- **DSH Desktop / Chromium**：使用 File System Access API，选择会写入 IndexedDB，重启后继续使用，无需重新选择；文件权限失效时面板会提示重新选择。
- **普通浏览器**：使用传统文件选择器，选择在当前页面生命周期内有效；刷新后回退到静态配置。
- `✕` 清除可视化选择的文件，恢复 profile 中配置的静态资源列表。

## 安装

本地开发安装：

```powershell
dsh plugin --profile web add "C:\absolute\path\to\dsh-deepseek-skin"
```

启动：

```powershell
dsh --profile web
```

## 配置

在 profile 的 `cordis.patch.yml` 中覆盖插件行：

```yaml
- id: ui-deepseek-skin
  name: dsh-deepseek-skin
  config:
    resources:
      - "D:\wallpapers\deepseek.png"
      - "D:\videos\deepseek-loop.mp4"
    autoplay: true
    muted: true
    loop: true
    fit: cover
    opacity: 55
    veil: 20
```

也可以使用播放列表文件，避免修改 profile：

```json
{
  "resources": [
    "D:/wallpapers/deepseek.png",
    "D:/videos/deepseek-loop.mp4"
  ]
}
```

```yaml
- id: ui-deepseek-skin
  name: dsh-deepseek-skin
  config:
    playlist: "D:\dsh-backgrounds.json"
```

配置项：

| 配置 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `resources` | string[] | `[]` | 本地图片/视频路径列表 |
| `playlist` | string | 无 | JSON 播放列表路径，可与 `resources` 合并 |
| `autoplay` | boolean | `true` | 首次加载是否播放视频 |
| `muted` | boolean | `true` | 是否默认静音 |
| `loop` | boolean | `true` | 单个视频是否循环 |
| `fit` | `cover`/`contain` | `cover` | 背景填充模式 |
| `opacity` | 0–100 | `55` | 初始背景不透明度 |
| `veil` | 0–100 | `20` | 初始暗色遮罩强度 |
| `rate` | number | `1` | 初始播放速度，范围 0.25–2 |

浏览器控制面板中的设置会覆盖初始配置并持久化。

## 播放性能

- 视频层使用单个 `<video>` 元素和 `object-fit`，没有 `backdrop-filter`、透明遮罩滤镜等高开销效果。
- 窗口切到后台时自动暂停解码，回到前台自动续播。
- 可通过速度下拉框降速播放，降低解码压力。
- 对 4K/高码率视频，建议预先转为 1080p H.264/VP9/AV1；浏览器会优先走硬件解码，性能通常明显好于软解。
- 如果需要极限省电，可将播放速度设为 `0.25×` 或直接暂停，图片背景则几乎没有持续开销。

## 开发

```powershell
node --check lib/index.js
node --check lib/client.js
```

