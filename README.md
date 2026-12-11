# Design-Collector

用于收集并复现网页的动态效果。

Design-Collector（又名 Aura Collector / 组件收集器）是一个动效组件采集工具。它能从任意网站、GitHub 仓库、CodePen、截图或代码片段中识别视觉动效，将其拆解为独立可复用的代码组件，并自动注入到 Aura Component Library 素材库中。

## 网页 Showcase

网页展示已有组件及三个粒子实验；自动采集仍通过下面的 Agent Skill 和 Python 脚本完成。静态演示不提供在线抓取任意网址的服务，也不需要 API Key。

| 页面 | 可以体验的内容 |
| --- | --- |
| 组件库 | 12 个动效预览、搜索、标签筛选、查看和复制组件代码 |
| 摄影画廊 | 照片粒子化、切换图片、拖动旋转与滚轮缩放 |
| 粒子名片 | 示例人像粒子背景、人像与色调切换；示例人物不代表作者 |
| 声音实验 | 点击开启麦克风后在浏览器中分析声音，驱动粒子和三段频谱；关闭或离开页面会停止录音轨道 |

### 本地预览

在仓库根目录运行，然后打开 `http://127.0.0.1:8097/`：

```bash
python3 -m http.server 8097 --bind 127.0.0.1
```

若端口已被占用，换成其他空闲端口。麦克风和剪贴板需要 localhost 或 HTTPS 安全上下文。没有麦克风权限也可以浏览其他效果。

### 免费部署到 GitHub Pages

公开仓库可以使用 GitHub Pages 免费静态托管和默认 `github.io` 域名，无需购买服务器。自定义域名是可选项。官方说明：[创建站点](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)。

1. 将本次网页改造合并至 `main`。
2. 由有管理权限的账号进入仓库 **Settings → Pages → Build and deployment**，将 **Source** 设为 **GitHub Actions**。
3. 在 **Actions → Publish Design Collector → Run workflow** 运行发布；以后推送 `main` 会自动发布。
4. 等待工作流成功，使用 Pages 显示的实际网址，在未登录浏览器中检查入口和交互。

默认项目地址预计是 `https://everglowwwww.github.io/Design-Collector/`。这只是地址规则，不能代替部署成功的确认；如所有者或仓库名称变化，地址也会变化。

发布工作流在 `.github/workflows/pages.yml`。它先运行以下构建，只上传 `dist/` 中的网页、引擎、静态资源和第三方依赖，不上传 Skill、Python 脚本或本地配置。

```bash
node scripts/build_showcase.mjs
```

### 浏览器验收

QA 脚本需要本机已安装 Chrome，并在独立的临时目录安装 Playwright 与 pngjs；不改变项目的运行依赖：

```bash
npm install --prefix /tmp/design-collector-qa --no-save playwright pngjs
NODE_PATH=/tmp/design-collector-qa/node_modules node scripts/verify_showcase.cjs
```

默认检测本地 `8097` 端口，也可通过 `SHOWCASE_URL` 指定预览地址。检测覆盖桌面和手机尺寸、搜索筛选、代码弹窗与剪贴板、所有示例图、WebGL 像素与连续帧、粒子交互以及麦克风的模拟输入、关闭与拒绝授权。截图和报告位于被 Git 忽略的 `.showcase-qa/`。模拟音频不等于真实硬件录音验收。

### 来源和运行边界

组件的来源标签保留 Mineradio、MyChill 等原始记录；本项目展示收集、拆解与复用实践，不将第三方来源声明为全部原创。对外描述和再分发仍需遵守各来源许可。

Three.js r128 随站点提供，许可见 `vendor/THREE-LICENSE.txt`。照片沿用原项目的 Unsplash 链接；图片加载仍依赖第三方网络，失效时会显示错误状态，可切换其他图片。图片不代表作者本人的作品或肖像。

## 项目结构

```
Design-Collector/
├── SKILL.md                         # CatPaw Skill 主文件（定义完整工作流）
├── config.json                      # 配置文件（素材库路径）
├── library/
│   └── component-library.html       # Aura Component Library 素材库主页面
├── engine/
│   └── ParticleCoverSystem.js       # 3D 粒子封面引擎（Three.js）
├── demos/
│   ├── demo1-gallery.html           # 摄影画廊 Demo
│   ├── demo2-profile.html           # 个人主页 Hero Demo
│   └── demo3-mic.html               # 麦克风实时驱动 Demo
├── scripts/
│   └── inject_component.py          # 组件注入脚本（校验 + 写入）
└── references/
    └── component-json-spec.md       # 组件 JSON 格式规范
```

## 核心能力

**素材库（library/component-library.html）** 是一个自包含的单页面应用，目前收录了 12 个动效组件，涵盖 CSS 动画、Canvas 2D、SVG 滤镜、WebGL 等技术栈。页面特性包括：

- Bento Grid 混合布局（hero 大卡 / wide 宽卡 / 标准卡）
- 实时预览——每张卡片内嵌可运行的动效 demo
- 标签筛选 + 搜索
- 一键复制代码 + 代码弹窗查看
- noise 纹理背景
- 鼠标 spotlight 追踪、交错入场动画
- `prefers-reduced-motion` 无障碍兼容

**注入脚本（scripts/inject_component.py）** 自动将新组件写入素材库，内置设计规范校验（背景色、字号白名单、文字颜色层次等），防止风格不一致。

**粒子引擎（engine/ParticleCoverSystem.js）** 是从 Mineradio 项目提取的可复用 3D 粒子系统，基于 Three.js，支持图片粒子化、音频驱动、鼠标交互、Bloom 辉光等。三个 demo 展示了不同的应用场景。

## 已收录组件

| 组件 | 技术 | 来源 |
|------|------|------|
| 3D 粒子封面系统 | Three.js / GLSL | Mineradio |
| CRT 显示器效果 | CSS | MyChill |
| 点阵字体渲染器 | Canvas 2D | MyChill |
| SVG 玻璃色散滤镜 | SVG Filter | Mineradio |
| 玻璃拟态系统 | CSS | Mineradio |
| EQ 均衡器动画 | CSS | MyChill |
| 3D 呼吸悬浮 | CSS | MyChill |
| 音频频谱柱状图 | Canvas / Web Audio | Both |
| 页面过渡动画 | CSS | MyChill |
| 背景纹理叠加 | CSS | MyChill |
| 渐变发光边框 | CSS | External |
| 脉冲呼吸点 | CSS | External |

## 添加新组件

准备一个组件 JSON 文件（格式见 `references/component-json-spec.md`），然后运行：

```bash
python3 scripts/inject_component.py \
  --library library/component-library.html \
  --component /path/to/your-component.json
```

批量注入整个目录：

```bash
python3 scripts/inject_component.py \
  --library library/component-library.html \
  --component-dir /path/to/components/
```

查看已有组件列表：

```bash
python3 scripts/inject_component.py \
  --library library/component-library.html \
  --list
```

## 作为 CatPaw Skill 使用

本项目同时是一个 CatPaw Desk AI Skill。安装后，对 AI 说"帮我提取这个网站的动效"、"把这个效果加到素材库"、"组件收集器"等即可触发自动采集流程。

## License

MIT
