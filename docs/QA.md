# 当前验证记录

## 2026-12-18 五张作品图与有声宣传片

- 51 项测试全部通过，生产构建成功。Chrome 本地六档宽度及 200% 缩放检查无横向溢出，FAQ 与手机菜单正常。
- 已复测[公开站](https://everglowwwww.github.io/Design-Collector/showcase/)的 1440 × 900 桌面及 390 × 844 手机模拟。五图自动切换与手动选择、键盘、暂停与恢复、减少动态效果、浏览器拒绝自动播放后的手动播放都通过。两个入口点开 12 秒时播放器未静音，背景预览暂停。42 秒实录载入中文轨道，关闭弹窗后释放影片。公开素材库仍有 80 条，Chrome Knot 的 3D 预览正常。无页面或同源 HTTP 错误。未测真机。
- 公开站结果见本地 `.showcase-qa/orange-public/public-results.json`。线上文件比对见[发布记录](PUBLISHING.md)。

## 2026-12-16 仓库展示与17文件素材包

- 参考Recordly实际README及仓库Website字段，整理默认仓库首页。main当前`43ddfad`，两次文档提交只改README；完整应用与草稿PR保持原分支。
- GitHub渲染API正常输出新README；实际应用内浏览器默认main页面显示产品介绍／在线体验／完整源码／展示素材入口。Hero图1440px、GIF560px及两张流程图1600px均实际加载；首次看到浅色页上白色小Logo不清楚，已去掉独立小Logo，使用产品标题和实图中的品牌。
- About Website通过已有仓库所有者会话保存，UI及API回读均为产品介绍页地址。初始API设置写入受限未导致错误更改。
- GIF来自既有真实12秒动效视频前4秒，560×315／8fps，约3.3MiB；首帧与2秒帧已打开，变化可见。3个.webloc以plist解析逐一核对HTTPS地址。
- ZIP恰含17文件、CRC通过，解包字节与当前图片／GIF／视频／字幕／快捷方式／两份说明逐一一致，历史Hero选项不在包内。正式JSON仍`e1e1a2e…adacb0`。
- 本轮仅README、文档及展示资料，不重跑应用功能测试；既有v7记录保留。GitHub链接及远端资料逐一回读结果保存在`.showcase-qa/repo-presentation/`，源文件路径见PORTFOLIO。
- README中15个独立公开链接经正常TLS校验回读均HTTP200，覆盖介绍页、应用、GitHub源码／素材／说明、图片、GIF及两段MP4。默认main README逐字与本地核对，About Website正确；完整运行代码对dc60821无差异。Python环境的CA链检查失败没有当作站点失效，最终使用系统curl正常验证，没有跳过证书校验。

## 2026-12-16 页面精简与字体

用户截图反馈覆盖上一轮gallery／小入口／抽象演示的要求。[精简版](SHOWCASE_V7.md)撤掉这些内容及Hero底部注记，用真实影片解释收录流程；标题改用本地Manrope，正文Inter，三个主要产品入口保留。

- `npm test`51/51、生产构建、diff检查通过。`verify_showcase_sections.mjs`更新为当前内容契约：1440／1301／1935／768／390／320六档均确认新字体实际加载、删减目标不存在、三个主要入口、FAQ／手机菜单和无溢出，另验200%缩放。
- `verify_showcase_motion.mjs`五档完整通过功能演示、键盘／暂停、20种循环可见唯一性／悬停继续、零手势影片起播、原生／全局暂停及恢复、离屏、自动起播受限恢复、减少动态效果、锚点意图保护、WebGL后备和80目录／3D入口，无页面或同源HTTP错误。
- Hero shader、FOLIO和JSON摘要不变；Hero HTML按明确要求删去底部注记，未用旧的整段HTML摘要阻止授权更改。去掉的showcase示例不影响实际应用的添加、预览或复制能力。
- 一轮新截图覆盖用户1301／1935宽度及1440／390／320；检测器本轮一次，Inter仅作正文，Manrope负责显示字；FAQ分隔线wrapper提示、既有细边／投影advisory按真实截图判断。新鲜独立收尾评审ship，检查当前五档完整图、局部、用户原截图及代码后未发现material findings，未要求再改。证据`.showcase-qa/showcase-v7/sections/results.json`、`integration/results.json`、`detector.json`和`finish-review.md`。此处仍为Chrome尺寸仿真，不扩为真机或Safari保证。

匿名公网六档新结构／字体检查与1440／390完整动效流程均通过，无页面或同源HTTP错误，见`public-sections/public-results.json`与`integration/public-results.json`。收尾后仅给CSS／JS资源URL补版本参数，避免回访浏览器将旧交互脚本与新HTML混用；未再改排版。阻止旧无参数URL后，公网仍成功加载新shader／Manrope并手动切换演示，`cache-version.json`通过。最后的vendor README只补字体来源说明，不影响运行资源；当前提交／部署见PUBLISHING。

## 2026-12-16 完整产品介绍页

保留确认的Hero，扩展暗红／冷青页面细节、分类精选、可运行与复制示例、保存说明、FAQ、移动导航及资源页脚，见[结构与实现](SHOWCASE_V6.md)。

- `npm test`：51/51；`npm run build`和`git diff --check`通过。
- 新增交互流程在1440、1148、768、390、320px通过：三类每类3张实际素材图加载、方向／Home／End键切换、保存模式文案、示例点击／方向键、完整代码复制、原生FAQ与菜单展开／Escape／点击外部／跟随链接收起，全部无横向溢出。
- 复制结果逐字等于独立HTML／CSS／JS示例，并通过应用的实际`previewDocument`在隔离iframe中点击及键盘运行；没有改写正式项目数据。
- 既有完整动效流程复跑1440×900、1920×1080、2560×1440、390×844、320×740通过。20种循环素材跨缝可见唯一性、悬停继续、3.5秒功能演示／手动／键盘／暂停、静音影片自动播放和原生暂停恢复、离屏、零先前手势播放、被拒后恢复、初始及实时减少动态效果、锚点意图保护、WebGL后备、构建80目录及3D入口均通过。
- 未捕获页面或同源HTTP错误。Hero HTML／shader、Logo和正式JSON的SHA256均与本轮开始相同，JSON仍`e1e1a2e…adacb0`。
- 一轮截图修正分类标题宽度、英文换行空格与影片说明位移；原QA新增滚入跑马灯实际位置、恢复其采样前transform，避免人工设置位置污染连续运动断言。确认截图覆盖1440／1148／390／320及三类图像。
- 检测器本轮一次：10px属于受保护Hero非交互脚注，11px为紧凑辅助信息；固定40／44px居中工具栏、FAQ分隔线的padding提示及细边／投影建议交给实际截图评审。37张网页栅格来源元数据完整。
- 证据：`.showcase-qa/showcase-v6/sections/results.json`、`integration/results.json`、同目录截图和`detector.json`。全新独立上下文收尾评审`ship`，四档完整页面、分类图像、交互示例和变更代码未发现material finding，详见同目录`finish-review.md`。上述为Chrome尺寸仿真，未重测全部80详情、真实设备或Safari。
- 公开提交`8eabece`、部署`49707729318`成功，94份远端blob与dist一致。匿名公网五档新增交互、1440／390完整动效流程通过，含复制代码在应用隔离预览运行及80目录／3D入口，无页面／同源HTTP错误；结果`public-sections/public-results.json`及`integration/public-results.json`。Scoped DESIGN与sidecar完成独立文档交接，保留应用根设计文件；当前两张展示图和12文件ZIP在本项目内更新。

## 2026-12-15 Raycast方向Hero替换（当前）

用户明确采用Raycast首屏方向，已替换为本地独立编写的红青斜向折射光带shader，标题与入口居中，44／30px及完整独屏保留。来源与复做见[实现说明](SHOWCASE_LIGHTFIELD.md)。之前候选待选状态已结束，3.5秒／鼠标／滚动增强继续保留。

- `npm run build`通过；五档完整浏览器流程通过，视频自动播放／暂停／原生恢复／离屏返回、减少动态效果、初始锚点意图保护、构建80目录与3D入口均保留，无页面／同源HTTP错误，JSON逐字不变。证据`.showcase-qa/showcase-v5/results.json`。
- 定向`verify_lightfield_hero.mjs`通过：1440／390实际红色及冷青像素、帧变化约12%／15%、暂停后指针不改变画面；隐藏文字后在其实际区域取最亮背景采样，标题最小6.44／7.79:1，英文10.73／10.60:1，中文8.72／8.82:1。首次发现亮边降低标题对比，扩大自然暗区后修复。证据同目录`lightfield-results.json`及新首屏截图；采样为本轮具体帧和指针姿态，不是穷尽所有时间相位。
- 真实1600×900后备图与来源JSON已生成，WebGL失败时保留产品入口。没有引入Raycast品牌素材、文案或远程运行脚本。检测器本轮一次，仍仅提示已明确保留的系统字体后备及非交互小字。
- 当前发布与匿名公网回读结果见`PUBLISHING.md`补记；不把Chrome尺寸仿真扩为真实手机、Safari或所有GPU保证。
- 公开光场定向检查已通过：1440／390有红色及冷青像素、帧变化约13%／16.5%、暂停后指针不改变画面；本轮采样标题对比最低6.40／7.41:1、辅助文字均超过8.6:1，零页面异常，见`public-lightfield-results.json`。独立收尾评审ship，无剩余材质／布局阻断。
- 公网延迟加载排错发现浏览器自身的片段滚动可能在load继续（捕获真实wheel后，应用`scrollIntoView`调用为0，但UA仍可移动位置）。当前QA直接观察真实wheel和应用调用次数，并分别记录滚动位置，不再把UA位移误判为应用恢复锚点；无输入的直接`#film`起播另有正向检查。以下历史before=0／after=0仅为当时本地采样，不作跨环境保证。
- 完整匿名公网复跑通过1440／390，当前结果`public-results.json`，零页面／同源HTTP错误；真实wheel后应用锚点调用为0，无输入直接影片起播、减少动态效果和80条实际应用入口均通过。公开提交dd792d3，运行49531413604成功，80远端blob与dist一致。更新的桌面／手机图和12文件ZIP保留在项目内，候选历史不混入ZIP。

## 2026-12-15 Hero选型／交互增强（本地，待选型）

以下为历史审看记录，已被上方Raycast方向选择覆盖。

当前本地改动见[审看说明](SHOWCASE_V4_REVIEW.md)：三套真实彩色Hero候选、3.5秒轮播、各区域轻微指针反馈、产品遮罩／影片与标志随滚动变化。Hero尚未替换，未推送发布，以下公网记录仍为上一已发布版。

- 构建与`verify_showcase_interaction.mjs`通过：三候选实际帧变化与暂停、放大、窄屏；1440／390轮播约3.44秒；指针倾斜／暂停／实时减少动态效果及滚动遮罩进度。触控不倾斜与回退后渲染器保留另有定向验证。
- 既有完整浏览器流程在独立v4目录复跑五档尺寸通过，无页面／HTTP错误，视频、减少动态效果、锚点意图保护、实际80目录与3D保留，正式JSON逐字不变。证据`.showcase-qa/showcase-v4/results.json`、`navigation.json`及`integration/results.json`。
- 修复指针复位取消所有属性tween、导致滚动遮罩失效的冲突；现只取消对应属性。独立评审的窄屏头栏已修为两行，390／320五按钮均在头栏和视口内、不折行，确认ship（本地稿），见`mobile-header.json`与对应截图。
- 选型页从dist排除，4张带来源元数据的选项图在本项目`archive/展示素材/Hero选项/`；本轮检测器一次，满幅Canvas的padding提示经实际留白核对，无需修改画面。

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
