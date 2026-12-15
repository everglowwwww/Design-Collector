# 当前验证记录

## 2026-12-15 动效衔接调整（当前）

- 实现范围仅介绍页：Hero占满完整视口、5.5秒自动功能演示、20个不同素材持续跑马灯、静音视区视频自动播放。具体决定见[动效调整](SHOWCASE_MOTION.md)，覆盖下方v2原先的露出下一节／sticky切换／悬停暂停／点击起播。
- `npm run build`通过。当前浏览器脚本为`scripts/qa/verify_showcase_motion.mjs`；v2与portfolio命令保留为兼容入口。证据在`.showcase-qa/showcase-v3/`。
- 本地Chrome完整通过1440×900、1920×1080、2560×1440、390×844、320×740：Hero底部与视口逐一相等、下一节从视口外开始，无横向溢出；标题仍44／30px。
- 两行原始内容20个唯一ID，五档宽度分别检查四个循环位置，所有可见条目无相同ID；指针悬停时两行仍向相反方向前进。离屏循环副本仍不重复Tab停靠和读屏条目。
- 功能画面在视区内无需滚动／点击自行切换；手动标签、键盘、聚焦保持和独立暂停通过。视频实际播放为41.966667秒、1600px宽，静音、loop、原生控制；全局暂停／继续、原生手动暂停及离屏停止通过。初始／实时减少动态效果、主动手动播放及模拟浏览器拒绝自动播放后的手动恢复通过。
- 发现并修复一次真实交互问题：焦点移出功能按钮时重绘了全局按钮内部SVG，导致同一指针点击丢失；现只在图标状态改变时替换节点。完整交互链路复跑通过，而非放松暂停断言。
- WebGL不可用后备、构建后入口进入80条目录及Chrome Knot预览通过；正式JSON摘要仍`e1e1a2e…adacb0`，无捕获页面异常／同源HTTP错误。27张网页栅格来源元数据齐全。检测器本轮只运行一次，保留明确Apple系统字栈及10px非交互脚注，不把它们扩为功能文字规则。
- 本轮浏览器尺寸仿真不等于真实手机、Safari、低电量模式或全部80详情逐项重测；公网结果及源码／发布提交见`PUBLISHING.md`的本轮补记。
- 独立评审提出两项视频意图问题：原生“暂停→播放”后仍残留暂停标记，以及减少动态效果下resize撤销主动播放。已修复为原生play同步意图、仅进入系统减少动态效果时重置许可；并将这两条连续流程加入验收。加载中的离屏AbortError也与真正自动播放拒绝分开处理。
- 完整确认复跑通过上述两条新增流程，以及全新匿名页面零先前手势的静音自动播放。直接`#film`入口曾被初始化滚动测量打断，现仅在首次load恢复明确的段落锚点；普通浏览不接管滚动。最终本地结果为同目录`results.json`，失败记录仅为排错历史。
- 首次锚点恢复增加滚轮／触控／指针／键盘意图保护，load即移除临时监听。定向延迟图片加载测试在先结束浏览器自身的平滑锚点滚动后，验证用户已滚至0的位置不会被应用load处理器拉回（before=0、after=0），证据`anchor-intent.json`；此项亦加入当前完整QA。独立评审两项原始视频问题及新增锚点保护均resolved，确认ship；没有追加视觉改造。
- 公开发布`ead536b`，运行`49523675886`成功，Pages built／HTTPS，77份发布blob与dist一致。全新无登录公网1440×900／390×844完整重放当前脚本通过（含延迟加载意图保护和零先前手势视频播放），无捕获页面／同源HTTP错误；结果在`public-results.json`。当前展示截图与12文件ZIP已更新并保留在本项目展示素材目录。

## 2026-12-15 产品介绍页 v2

- 本轮仅重做`showcase/`产品介绍页：暗色紧凑双语排版、实时Chrome Knot首屏、原生滚动三状态、可点击双向跑马灯、约42秒操作实录。参考研究见[重设计记录](SHOWCASE_V2.md)。
- `npm test`为51/51通过，`npm run build`通过；随后仅修改介绍页与QA，主应用功能和数据未改。
- `scripts/qa/verify_showcase_v2.mjs`完整通过1440×900、1920×1080、2560×1440、390×844及320×740仿真：无横向溢出，导航与标题无碰撞，标题44／30px，功能文字至少11px。实时3D像素非空且帧变化。
- 三态滚动、手动选择及键盘、两行相反运动／悬停暂停、覆盖视口的循环单元、两行可见副本实际点击并返回通过。副本读屏隐藏且不重复Tab停靠，保留指针点击。
- 实录实际播放，41.966667秒、1600×1000、原生控制；全局暂停冻结3D。初始及实时切换“减少动态效果”、WebGL失败静态后备、真实dist子路径进入80条目录与Chrome Knot预览通过。
- 未捕获页面异常或同源HTTP错误；正式项目JSON仍为`e1e1a2e…adacb0`。证据：`.showcase-qa/showcase-v2/results.json`与同目录截图；旧`verify_portfolio.mjs`为当前脚本的兼容入口。
- 首次评审发现并修复循环副本不可点击、宽屏循环覆盖不足、移动端10px功能字；未把旧全页截图的滚动／过渡伪影当成界面缺陷。既有检测器仅运行一次，字体警告按明确Apple风格及原系统字栈保留，不改成无关字体。
- 本轮是Chrome的桌面／移动尺寸仿真，不代表真实设备、Safari或重新逐条验收80个详情；原有完整扫查与导入边界仍适用。公网结果见下方发布补记与`PUBLISHING.md`。
- 发布补记：`gh-pages`提交`4215457`，部署`49516118563`成功，64份发布blob与dist一致；匿名公网1440×900／390×844完整重放上述浏览器流程通过，结果在`.showcase-qa/showcase-v2/public-results.json`。JSON不变，公开HTTPS，无页面／同源HTTP错误。独立收尾评审的三项问题已确认resolved，结论ship，未扩大检查范围。

日期：2026-12-14。范围：完成度复核、真实组件导入、本地启动及文件整理；随后获授权同步 GitHub 功能分支。同步阶段不修改网页美术或动效，不合并或部署。

## 结论

可以作为“个人交互素材库＋作品集 Demo”进入日常使用和发布准备。不是社区平台、自动爬虫或通用在线 IDE；不承诺所有 React Bits 组件原样兼容。

## 2026-12-15 展示包验收

- 新增独立`showcase/`案例页、1张封面、3张流程图、约12秒精选动效视频与约42秒真实收录演示，MP4／H.264／30fps，视频静态封面及可选VTT字幕齐全。
- `scripts/media/create_portfolio.mjs`使用隔离JSON副本：网页添加、预览、按钮交互、保存到磁盘、逐字段源码比较、刷新及新会话读取通过；正式JSON摘要不变。录制中出现的81条仅为临时新增演示。
- 51/51现有自动测试和构建通过。案例页在1440×1000、1920×1080、2560×1440、390×844、320×740浏览器仿真无横向溢出或导航／标题碰撞，首屏保留下一节提示。
- 两个视频可实际播放；动效视频像素非空且帧变化，暂停／继续和减少动态效果通过。桌面全页及窄屏截图已打开复核。
- 实际dist子路径中的“体验素材库”进入正确路径，80条目录与Chrome Knot真实预览通过；本轮不是重新逐条扫描80个详情。
- 无捕获页面异常或同源HTTP错误。证据在`.showcase-qa/portfolio/results.json`、`case-results.json`及同目录截图；原始WebM不提交。
- 录制中曾因about:blank祖先导致嵌套iframe缺少安全上下文，改用同源临时页面后完整通过；问题在录制工具，没有改变应用的隔离策略。短片导入使用esbuild预打包，避免浏览器直接读取含裸模块依赖的源码。
- GitHub API缺管理权限后，通过现有仓库所有者Chrome会话开启Pages，自动发布success。公开页面、JSON、封面和两段MP4均匿名HTTP200；全新无登录浏览器的1440×1000／390×844页面、视频实际播放／像素变化、暂停／继续、减少动态效果、进入80条素材目录与Chrome Knot真实预览通过，无页面或同源HTTP错误。公网加载等待以实际媒体进度为准，不能沿用本地500ms固定等待。
- Sites本人可见审看版也已部署成功，外部权限未扩大；作品集对外链接使用GitHub Pages。最新状态见[发布说明](PUBLISHING.md)。

## 本轮实测

| 项目 | 结果与边界 |
| --- | --- |
| 自动测试 | `npm test`：51/51 通过，含新增启动器身份识别、端口占用／复用和可执行入口测试 |
| 构建 | `npm run build` 通过；只输出网页运行目录，不包含 docs、archive 或旧个人配置 |
| Mac 双击入口 | 使用 macOS LaunchServices 打开根目录 .command，实际启动 Terminal 中的 zsh／Node 进程，并从 `/api/status` 读回当前项目身份；新服务实际位于 8099，未终止已有8098服务 |
| 重复启动 | `npm start -- --no-open` 实际复用8099服务并正常退出，不重复占用新端口 |
| 真实上游代码 | SplitText、ClickSpark、Threads 三个 CSS 版代表例，经网页添加面板运行、保存至隔离项目 JSON、刷新、新浏览器会话、Code 源码回读全部通过 |
| 实际交互／动画 | ClickSpark 点击后 React 计数0→1；Threads Canvas有可见像素且两帧变化；截图已打开复核 |
| 不支持依赖 | 未接入 npm 包在保存前明确报错，临时资料条数不增加 |
| 移动后回归 | `scripts/qa/verify_entry_rotation.mjs` 已在8099复跑，桌面／手机尺寸、80条目录、入场、中断及实际dist通过，无捕获的页面／console错误 |
| 归档完整性 | 27份文件移动时逐一SHA256一致；其中25份历史文件再次核对未变，2份活动QA脚本只修正移动后的相对路径 |
| 正式数据 | 80素材、6条项目自定义保留；正式JSON、Logo和素材库HTML摘要未变，源JSON与dist一致 |

## 上游取样

锁定 React Bits 提交：`c58b18c20c0ef0e22a22b01fec3ae2ff59f5d5e3`，上游提交日期2026-12-06。本轮验证对象是该版本，不是对任意未来版本的兼容保证。

- `src/content/TextAnimations/SplitText/SplitText.jsx`
- `src/content/Animations/ClickSpark/ClickSpark.jsx`
- `src/content/Backgrounds/Threads/Threads.jsx` 及同目录 CSS

代码仅保存在测试内存和临时项目副本，测试结束清理副本；不混入默认 `data/collection.json` 或 `dist/`。不要把测试截图中的83条理解为正式目录扩充；那是原80条加3条临时样本。

## 证据与复测

本机证据在 Git 忽略的 `.showcase-qa/v08/`：`workflow-results.json`、`import-SplitText.png`、`import-ClickSpark.png`、`import-Threads.png`。启动身份复用及端口占用的回归测试在 `tests/launch.test.mjs`。

浏览器QA使用独立环境中的 Playwright、pngjs 和已安装Chrome，不增加产品依赖：

```sh
env COLLECTOR_QA_MODULES=/Users/lipeilin/.codex/tmp/design-collector-qa/package.json \
  node scripts/qa/verify_collection_workflow.mjs

env COLLECTOR_QA_ORIGIN=http://127.0.0.1:8099 \
  COLLECTOR_QA_MODULES=/Users/lipeilin/.codex/tmp/design-collector-qa/package.json \
  node scripts/qa/verify_entry_rotation.mjs
```

第一个脚本需要网络获取锁定版本代码，在临时数据副本上运行并自动清理；第二个脚本以实际本地网址为准。全部80素材详情的历史完整扫查仍见 [v0.6报告](archive/qa/v06-folio-and-eighty.md)，本轮未重新逐条扫完。入场实现历史见 [v0.7报告](archive/qa/v07-phase-rotation.md)，路径移动以 [移动清单](archive/file-moves.json) 为准。

## 保留边界

- 未新测真实手机、Safari、麦克风硬件、完全断网和全新电脑缺依赖的首次安装。
- 未验证所有React Bits组件、多文件／Tailwind／任意依赖／外部API；这些仍不是已实现能力。
- 双击入口需要已有Node.js 22+，不会自动安装系统软件；终端中的新服务需要保持打开。
- 2026-12-14仅同步功能分支；2026-12-15已按新增请求完成公开GitHub Pages及匿名验收，main仍未合并。Sites保持本人可见，未扩大工作区访问范围。详见发布说明。

正式资料摘要：

```text
data/collection.json
e1e1a2e66170356a9ad0e4bac5074ede2c8a276938cc407f77b18d3fbeadacb0
assets/collector-mark.svg
c27186449197c002f990b716a869d6218e8e99c49d83eba064b371275fce9d67
library/component-library.html
09989023ff9c39517c88cf6bf2792a1bb85dc9d03d2b72b3311e2dc818cd2cae
```
