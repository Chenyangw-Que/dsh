# dsh-deepseek-skin

DeepSeek Harness 皮肤插件：支持把本地图片或视频设为 `dsh web` / DSH Desktop 的背景，并提供资源列表切换、播放/暂停、静音、循环、填充模式、背景不透明度和遮罩调节。

## 功能

- 本地图片或视频背景列表
- 上一项/下一项、资源下拉切换
- 视频播放/暂停、静音/取消静音、循环/不循环
- `cover`（铺满）与 `contain`（完整显示）两种填充模式
- 背景不透明度与暗色遮罩滑块
- 中英文界面，设置保存在浏览器本地
- 文件只通过本机 DSH Web 服务传输，不上传、无外部网络请求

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

浏览器控制面板中的设置会覆盖初始配置并持久化。

## 开发

```powershell
node --check lib/index.js
node --check lib/client.js
```

