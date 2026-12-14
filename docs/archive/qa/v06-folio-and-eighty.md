# v0.6 / FOLIO 与 80 个素材

日期：2026-12-14（Asia/Shanghai）

## 本轮结果

- 用户选定 `logo-v3-01-folio.png`，已沿该图四片流动曲面重绘原生SVG，不采用被否定的C加卡片方向。
- 顶栏、动态入场与 `assets/collector-mark.svg` 使用相同四条贝塞尔路径和viewBox；favicon与dist文件摘要一致。概念图是AI探索稿，运行资源是可缩放的单色SVG，不将位图当SVG嵌入。
- 入场总计1720ms：叠片展开、旋转聚合、Logo归位到实际顶栏坐标。遮罩不拦截鼠标/键盘，无假百分比；这是品牌过渡，不是网络进度。每标签页会话一次，可显式重播；resize、切后台和动态更改减少动态效果均有清理逻辑，动画API异常时内容仍可见。
- 新增40个独立实现，当前共80个可运行：74内置＋6个项目JSON自定义。原素材、全部/收藏/我添加的归属不变，不把只有URL的占位计入本次扩充。
- 当前分类：背景21、组件26、动效15、文字18。新增代码与原内置注册表一起随项目保存；自定义与收藏仍由项目JSON维护，不引入浏览器缓存作为唯一资料源。

## 新增内容

| 分组 | 数量 | 示例 |
| --- | --- | --- |
| Three.js光学着色器 | 8 | Brushed Alloy、Chladni Surface、Oil Film、Fractal Window、Caustic Net、Folded Strata、Aurora Curtain、Velocity Tunnel |
| Canvas生成与摄影 | 12 | Moire Lens、Woven Current、Wire Terrain、Rosette Plotter、Ribbon Vortex、Tessellated Wave、Elastic Crossfield、Orbital Drafting、Duotone Exposure、Kaleido Scope、Photo Accordion、Focus Loupe |
| 字体实验 | 10 | Type Echo、Redaction Reveal、Split Flap Type、Editorial Rotator、Cipher Decoder、Outline Engrave、Type Pressure、Circular Typeset、Editorial Underline、Letter Cutout |
| 交互组件 | 10 | Radial Selector、Elastic Tabs、Image Compare、Spotlight Index、Expanding Contact、Swatch Composer、Shutter Navigation、Liquid Checkbox、Peel Sticker、Aperture Control |

源码：`library/extended-materials.mjs`。复用现有Canvas与Three.js封装，生成的复制代码含完整运行代码，无隐藏宿主helper。没有复制或重新分发React Bits组件源码。摄影仍是Unsplash远程资源，需要联网；第三方图片及运行依赖不适用本项目新增代码的MIT声明。Logo未进行商标或唯一性检索。

## 实际验证

- `npm test`：41/41通过，包括新增40个条目的唯一性、源码解析、React编译、代码导出、减少动态效果与可访问控件；原存储/冲突/CSP/隔离回归保留。单元测试不限制用户后续增删自定义条目。
- `npm run build`、`git diff --check`通过。
- 安装的Chrome经Playwright本地逐项打开80个桌面详情，全部ready，图片无失效、Canvas图片状态无error；新增40项逐项截图并复核两张汇总板。8个新增着色器均检测到非空颜色与连续帧变化，点击切色状态也实测。
- 桌面1440×1000：80张卡片存在，首屏附近仅挂载12个iframe，保留滚出销毁逻辑，不同时运行80个效果。无横向溢出。
- 手机390×844、DPR1的浏览器仿真：新增40项均ready，逐项确认iframe宿主CSS宽度与子视口一致、外壳无横向溢出，目录及代表性详情截图复核。进一步对8个新着色器及Chrome Knot检查像素非空/两帧变化，9项均通过。真实手机和高分屏硬件未验。
- 10组明确交互实测：Tabs方向键、径向选择、图像对照滑块、菜单展开/Esc、复选框空格、贴纸翻面、快门滑块、联系卡展开、配色选择、翻牌换词。所有8个新增着色器另测点击切色。
- 入场实测：四片实际运动、遮罩pointer-events为none、完成后清理、刷新不重播、显式重播、resize清理、初始与动态减少动态效果、快速连续重播无旧清理干扰。减少动态效果下Velocity Tunnel两张截图像素一致。切后台清理有代码实现，本轮未单独做真实后台切换验收。
- 静态 `dist/library/component-library.html` 在子路径实际读取80个条目，Velocity Tunnel ready；没有写入项目资料。
- 源码与dist的 `data/collection.json` 字节摘要均为 `e1e1a2e66170356a9ad0e4bac5074ede2c8a276938cc407f77b18d3fbeadacb0`，保留原6个自定义、0收藏。本轮不重新宣称复制剪贴板读回或真实麦克风验收。

## 发现与处理

- 菜单关闭态最初只有按钮，已补真实照片及排版作为底层示例；展开时展示条带遮挡的真实过渡。
- 贴纸翻面补显式hidden规则；折角改为transform缩放，不再逐帧改变宽高。
- 当前机器Chrome的DPR2手机隔离iframe仿真出现宿主352 CSS像素、子视口176的异常，导致画面仅占左上部分。这组截图/像素不用于最终验收；DPR1实测352对352后完成全部手机检查。未向应用添加缩放hack，不宣称解决了真实设备问题。
- 机械设计检测已运行一次，仍提示现有已认可UI的Inter、较小的次要文字、旧预览宽度过渡及对话框边界/投影等警告；这些不是本轮Logo/素材的新设计，按范围未另改主题或字号。新贴纸的宽高动画警告已改为transform，不将检测描述为零警告。

## 产出与复验

- 品牌：`assets/collector-mark.svg`、`library/component-library.html`、`library/entry.mjs`、`assets/library.css`。
- 内容：`library/extended-materials.mjs`、`library/materials.mjs`；共享运行封装由 `library/signature-materials.mjs`导出。
- 测试：`tests/extended.test.mjs`、更新的`tests/signature.test.mjs`、可选` scripts/verify_v06.mjs`浏览器脚本。
- 证据：忽略目录`.showcase-qa/v06/`中的`results.json`、`mobile-pixels.json`、`review-0.png`、`review-20.png`、入场/目录/详情截图。最终手机证据为DPR1。
- 浏览器QA需另备Playwright、pngjs及Chrome；可将`COLLECTOR_QA_MODULES`指向独立QA目录的`package.json`后运行`node scripts/verify_v06.mjs`。可用`COLLECTOR_CHROME`和`COLLECTOR_QA_ORIGIN`覆盖浏览器路径与地址，不增加产品运行依赖。
- README、PRODUCT、DESIGN、历史QA入口已更新；历史Logo稿和v0.5报告保留。本地编辑服务仍是`http://127.0.0.1:8098/`，源码变更后需要构建并刷新，没有HMR。
- 独立仓库`/Users/lipeilin/Desktop/Design-Collector`，分支`codex/showcase-web`。仅本地实现与构建，未提交/推送/更新PR/合并/公网部署，未付费。个人主页只同步PROJECT_STATUS台账，其余任务运行资源不动。
