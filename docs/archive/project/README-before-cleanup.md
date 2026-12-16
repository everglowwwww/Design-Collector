# Design-Collector

个人 VibeCoding 交互素材库，也是一份可在线体验的作品 Demo。

浏览与收藏动效，把值得复用的链接和代码放在一个地方。支持独立 HTML/CSS/JS 和使用受支持依赖的 React/JSX/TSX。原来的 Aura Collector Agent Skill 和 Python 注入工具仍保留；网页不会自动抓取任意网站、执行安装命令或同步云端。

## 网页 Showcase

默认打开素材库，不再将三个粒子实验作为同等主入口。实验可从 Particle Cover 详情访问。公开展示仍是静态文件，无需云端 API 或 API Key；本地编辑服务仅用于把修改直接写回项目 JSON。

| 页面 | 可以体验的内容 |
| --- | --- |
| 素材库 | 80 个可运行预览、搜索／分类／来源筛选、收藏、代码详情与复制；自定义代码和链接统一归入“我添加的” |
| 添加素材 | React/JSX/TSX、独立 HTML/CSS/JS、链接＋封面；预览、保存、编辑、删除和本次页面内撤销 |
| 项目资料 | `data/collection.json` 随项目保存；本地编辑直接写入，静态展示加载同一 JSON；JSON 导入／导出 |
| 摄影画廊 | 照片粒子化、切换图片、拖动旋转与滚轮缩放 |
| 粒子名片 | 示例人像粒子背景、人像与色调切换；示例人物不代表作者 |
| 声音实验 | 点击开启麦克风后在浏览器中分析声音，驱动粒子和三段频谱；关闭或离开页面会停止录音轨道 |

### 本地预览

在仓库根目录运行本地编辑模式：

```bash
npm ci
npm run dev
```

默认地址 `http://127.0.0.1:8098/`，端口占用时自动递增，以终端输出为准。服务只监听本机，不需要购买服务器。添加、编辑、收藏、删除和导入均直接写入 `data/collection.json`，使用校验、临时文件原子替换和版本冲突保护。

**跨电脑的依据是项目文件，不是浏览器缓存。** 把 `data/collection.json` 连同项目提交并同步到 GitHub 后，另一台电脑拉取项目即可读取；重新构建发布后访客也能看到。保存按钮不自动提交或推送 Git，不是实时云同步。

静态部署或旧 Python 静态服务器不能写项目文件，修改只保存为明确标记的本机草稿。可以导出 `collection.json`，在本地编辑模式导入后写入项目，再同步发布。草稿可先导出后放弃；损坏数据不会静默覆盖。草稿按项目路径隔离，旧版浏览器收藏可迁移，内置代码仍由注册表维护。

修改源码后运行 `npm run build` 并刷新（没有热更新）；只改 CSS 或项目 JSON 可刷新读取。`dist/` 是可发布目录，包含项目资料和自托管运行依赖；Node.js 22 用于构建和本地编辑，线上不运行 Node 服务。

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
npm ci
npm test
npm run build
```

### 浏览器验收

数据校验、预览封装、默认素材与旧注入入口的回归测试：

```bash
npm test
```

最新 B 方案旋转入场验收见 `references/v07-phase-rotation.md`，截图与结果在被 Git 忽略的 `.showcase-qa/v07/`。80素材扩充与上一版 FOLIO 入场验收见 `references/v06-folio-and-eighty.md`；上一轮精选素材见 `references/v05-signature-and-brand.md`，归类与四个本地习作见 `references/v04-collected-previews.md`；React 与项目 JSON 验收见 `references/v03-react-and-project-storage.md`；根目录 `design-qa.md` 保留历史入口。`scripts/verify_showcase.cjs` 是旧界面的历史验收脚本，不能用它的旧 73 项结果宣称新版通过。麦克风真实硬件与正式公网 HTTPS 仍需发布后检查。

### 精选效果与品牌

新增 12 个独立实现的素材并置顶，包括液态金属 Mercury Flow、真实 Three.js 镀铬环结 Chrome Knot、Prism Interference 光谱干涉、Ripple Cut 照片折射、Foil Pass 全息箔片、ASCII Landscape 字符山景、Pixel Dispersal 图片解构、Glyph Scan 切片字形、Drift Atlas 摄影图集、Halftone Print 网点印刷、Silk Trail 丝带和 Liquid Letter 液态字体。全部为实时预览，不是静态封面或外链占位。

v0.6 再增加 40 个独立实现（`library/extended-materials.mjs`）：8 个 Three.js 光学着色器、12 个 Canvas 生成／摄影实验、10 个动态字体、10 个交互组件。共 74 内置＋6 个项目自定义，保留原素材，不把链接占位或调色变体计为新增素材。预览按可见范围挂载，滚出后销毁 iframe，不会同时运行80个效果。

Logo 已采用用户选定的 01 / FOLIO 流动叠片，重绘为四片贝塞尔曲面；顶栏与 favicon 同形。当前入场采用用户选定的 B 方案：约 1.8 秒，四片绕共同中心旋转 330 度、以 44ms 错拍减速对齐，停稳后淡出并呈现素材库；不再外散或飞入顶栏。遮罩不拦截鼠标或键盘，点击或按键会立即结束入场且保留本次操作；每标签页会话首访播放，可用顶栏“重播入场”图标重播，调整窗口、切后台或开启减少动态效果时清理。它是品牌入场，不代表素材全部加载的真实网络进度。

### 从 React Bits 收藏可运行素材

1. 在组件的 **Code** 页选择 JavaScript/TypeScript + **CSS** 版本。
2. 将 **Install、Usage、组件源码、CSS（如有）** 分别复制到本项目“添加素材 → React”中的对应字段。Usage 会保留你在原站调整的参数，不能只复制安装命令或只有 `<Component />` 而没有源码。
3. 点击运行预览，确认效果后保存到项目。安装命令只作复用说明，不会执行；已打包常见依赖，无需每次联网安装。
4. 在详情 Code 中切换 Install、Usage、Component、CSS，分别复制；“复制集成说明”包含全部代码和来源信息。

**链接不是动效代码。** 仅保存 URL 的条目也属于“我添加的”，以“待补预览”标记；详情可点击“添加预览代码”升级同一条素材，不重复创建。四个已知 React Bits 链接（Split Text、Circular Gallery、Threads、Pixel Card）额外提供“载入本地复现”，填入本项目独立实现的 HTML/CSS/JS，可先运行再保存。这不是抓取原站，也不是原版 React Bits 组件。

已接入：React / React DOM、GSAP（ScrollTrigger、SplitText、Observer、Draggable）、`@gsap/react`、`motion/react` / `framer-motion`、OGL、Three.js。支持单个组件文件＋Usage＋CSS，包括 TSX 类型擦除和直接 JSX 使用示例。暂不支持任意 npm 包、动态 import、多个本地源码文件、资源文件导入、Tailwind 编译或带服务端/API 的项目。未接入依赖会明确报错，不会伪装成已导入。

### 来源和运行边界

默认保留原 12 条素材，标签保留 Mineradio、MyChill 等来源；它们的上游授权未全面核对，预览有轻量近似，复制出的代码可能只是集成片段，不将它们描述为全部原创或可无条件商用。Collector Lab 的 10 个基础效果、v0.5 新增 12 个精选效果与 v0.6 新增40个效果均为独立实现，不是 React Bits 组件的复制或改名。摄影内容和第三方依赖不适用本项目原创代码的许可声明。

React Bits 当前 [LICENSE.md](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md) 含 Commons Clause 和组件本体再分发限制。将效果用于应用与公开再分发组件本体需要区分；本项目不把其组件源码打包为公开镜像。此前 4 个仅有链接的入口已替换成带来源链接的独立本地习作，不承诺和原版像素或功能一致。它们与 Focus Rail / Word Study 共 6 条自定义示例保存在项目 JSON，可编辑和删除。曾用真实 Split Text 源码做本地兼容性验收，临时条目已移除，不随发布包提供。自行导入的外部代码在公开推送前仍需核对许可。

用户代码运行于仅含 `allow-scripts` 的 sandbox iframe，无 `allow-same-origin` 或 `unsafe-eval`。编译仅转换语法，宿主不执行用户代码；React 预览只允许加载本站打包的 `preview-runtime.js`，CSP 禁用 fetch、其他外部脚本、子框架及表单提交，图片允许 HTTPS/data。加载、超时和运行错误在预览区域反馈。它不是任意 npm 项目的在线 IDE，也不防御无限循环等资源耗尽。只导入自己信任的代码，不在素材中保存密钥或私人数据。

Three.js r128 随站点提供，许可见 `vendor/THREE-LICENSE.txt`；自托管 Inter 字体许可在构建后 `vendor/INTER-OFL.txt`，Lucide 图标为 ISC 许可（构建保留声明）。照片沿用原项目的 Unsplash 链接，新增画廊也使用该组公开图片；依赖第三方网络，不代表作者本人的作品或肖像。图库摄影署名：Samuel Ferrara（山峰）、Sean O.（海滩）、Lukasz Szmigiel（林地）、Aldebaran S（星云）、Matt Hardy（海浪）、Lorenzo Herrera（街机）。本轮未下载或重新分发远程图片文件。

## 项目结构

```
Design-Collector/
├── SKILL.md                         # CatPaw Skill 主文件（定义完整工作流）
├── config.json                      # 配置文件（素材库路径）
├── data/collection.json             # 随项目保存的自定义素材和收藏
├── library/
│   ├── component-library.html       # 素材库入口与表单
│   ├── legacy-components.js         # 保留的 12 条原始素材
│   ├── materials.mjs                # 内置效果与类别
│   ├── signature-materials.mjs      # 12 个精选效果，含 Three.js / Canvas / CSS
│   ├── entry.mjs                    # 可重播的品牌入场
│   ├── collected-examples.mjs       # 四个独立习作预设、来源匹配与旧 ID 别名
│   ├── preview.mjs                  # 隔离预览与独立代码导出
│   ├── store.mjs                    # 素材数据校验、旧存储和导入合并
│   ├── project-store.mjs            # 项目 JSON / 本机草稿和版本冲突
│   └── react-compiler.mjs           # JSX/TSX 编译和受支持依赖检查
├── assets/
│   ├── collector-mark.svg           # 专属标记与 favicon
│   ├── library-app.mjs              # 页面交互源码，构建为 library-app.js
│   └── library.css                  # 暗色界面与响应式布局
├── engine/
│   └── ParticleCoverSystem.js       # 3D 粒子封面引擎（Three.js）
├── demos/
│   ├── demo1-gallery.html           # 摄影画廊 Demo
│   ├── demo2-profile.html           # 个人主页 Hero Demo
│   └── demo3-mic.html               # 麦克风实时驱动 Demo
├── scripts/
│   ├── dev_server.mjs               # 仅本机编辑服务、原子 JSON 写入
│   └── inject_component.py          # 旧组件注入脚本（校验 + 写入）
└── references/
    └── component-json-spec.md       # 组件 JSON 格式规范
```

## 核心能力

**素材库（library/component-library.html）** 是可静态发布的单页应用。默认 80 个条目均可运行，其中 74 个内置、6 个存于项目 JSON；不虚构社区规模或云端账号。新增能力包括：

- 紧凑的分类侧栏、等宽预览卡片、深链详情与手机抽屉导航
- React／独立代码／链接的分类型添加、项目 JSON 持久保存、收藏、修改和可撤销删除
- 搜索覆盖名称／来源／备注／标签，分类、来源、最近添加和名称排序
- Preview / Code、桌面／手机尺寸、重播、全屏、代码与集成说明复制
- 可见区域延迟启动预览，离开区域销毁；新增效果响应减少动态效果设置

**注入脚本（scripts/inject_component.py）** 自动将新组件写入素材库，内置设计规范校验（背景色、字号白名单、文字颜色层次等），防止风格不一致。

该命令仍接受 HTML 入口，但现在会定位并更新相邻的 `legacy-components.js`；写前保留 `.bak`，写后需要 `npm run build`。这属于开发者维护默认内容，与浏览器里“我添加的”本机资料不同。历史预览规范不用于约束整个新版页面 UI。

**粒子引擎（engine/ParticleCoverSystem.js）** 是从 Mineradio 项目提取的可复用 3D 粒子系统，基于 Three.js，支持图片粒子化、音频驱动、鼠标交互、Bloom 辉光等。三个 demo 展示了不同的应用场景。

## 原有组件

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

原仓库声明为 MIT；第三方收录素材、字体、图标、Three.js 与图片分别遵循其来源许可。不能用根目录许可替代第三方授权核查。
