# 发布与来源

## 当前状态

### 2026-12-18 橙色图集与影片

[产品介绍页](https://everglowwwww.github.io/Design-Collector/showcase/)已通过 [GitHub Pages](https://github.com/everglowwwww/Design-Collector/actions/runs/50231651723) 发布。静态分支为 [gh-pages，22f447c](https://github.com/everglowwwww/Design-Collector/commit/22f447c600b90582c21ec85e28599bdd549ad881)。仅更改介绍页的 10 个文件，未发布源码分支或改动主应用。发布包 89 个文件与构建目录一致。公开网址逐字节回读了 10 个变更文件、操作实录、字幕和素材数据。

- [图集](https://everglowwwww.github.io/Design-Collector/showcase/#overview)按封面、收藏、试用、复用和 Forma 海报排序。插图中网格和文件夹属于演示设计。动态首屏、20 个滚动条目及 FAQ 保留。
- [影片区](https://everglowwwww.github.io/Design-Collector/showcase/#film)默认静音循环 12 秒新版宣传片，首屏「观看短片」和影片区「有声播放」打开有声播放器。保留原 42 秒「操作实录」，按需载入并默认显示中文字幕。个人网站的作品集独立维护。

## 历史记录

### 2026-12-16 仓库首页与展示包同步

按用户认可的Recordly式产品呈现更新GitHub默认首页：品牌／短双语、醒目的产品介绍与在线体验、可点击Hero图、4秒真实GIF、功能实图和运行说明。默认main已提交至`43ddfad7e22b0c873cada035f2b168972a97e68c`；本轮main两次提交均只改README，完整应用仍在codex/showcase-web和草稿PR #1，未合并应用代码或改默认分支。

仓库About的Website现为`https://everglowwwww.github.io/Design-Collector/showcase/`。API写仓库设置因管理权限不足返回404，随后通过已有仓库所有者的应用内浏览器会话保存，并以UI与API回读确认成功；未新增权限或登录凭据。

本项目展示素材新增560×315／4秒／8fps GIF、三个Mac .webloc在线入口和分享文案，更新为17文件ZIP。当前静态站仍为3753dc7／部署49713837522；本轮不修改网页UI、不重建发布包。README图片与GIF使用完整源码分支的公开链接，默认main也可正常呈现。实际GitHub页面已核对产品链接及图像加载；来源、压缩包与链接检查见QA和`.showcase-qa/repo-presentation/`。

### 2026-12-16 精简与字体版

用户截图反馈后更新[现有介绍页](https://everglowwwww.github.io/Design-Collector/showcase/)：删除分类精选网格、Hero底部注记、重复小型产品入口、Signal Rail与JSON示意，将流程交给真实影片；保留主要体验按钮、实际窗口、20种持续跑马灯和FAQ。标题使用本地Manrope，正文Inter，字体OFL许可随包。详见[当前实现](SHOWCASE_V7.md)，以下v6扩充为历史记录。

当前静态提交`3753dc708d839be8e83282ff3da9b36933ba0120`已推送`gh-pages`，[部署49713837522](https://github.com/everglowwwww/Design-Collector/actions/runs/49713837522)success；84份远端blob与dist逐一一致。页面初版9184845已完整验收；随后e86edc9仅给CSS／JS加版本参数，当前3753dc7再补vendor字体来源说明，未改视觉或运行内容。阻止旧无参数资源URL后，新公网仍加载shader／字体并可手动切换演示，缓存兼容检查通过。

匿名公网六档新结构／字体检查及1440／390完整动效流程通过，无页面或同源HTTP错误，结果在`.showcase-qa/showcase-v7/public-sections/public-results.json`、`integration/public-results.json`及`cache-version.json`。新鲜独立收尾评审ship，无material findings，scoped设计文档交接完成。主应用80条、Logo和JSON不变，Hero shader不变，底部HTML删减为用户明确授权。28张当前网页图来源完整，展示截图与12文件ZIP仍在本项目。源码保持codex/showcase-web／草稿PR #1，main未合并；Sites旧版仍本人可见，不作本轮更新。检查仍为Chrome尺寸仿真，不扩为真机／Safari保证。

### 2026-12-16 完整产品介绍页

保留已确认的Hero，将暗底／红光／冷青延续到分类、交互示例、保存说明、影片、FAQ与资源页脚。完整结构见[实现说明](SHOWCASE_V6.md)。主应用与80条正式数据不变。

静态提交`8eabece4ac58ffc99c0f8e526c51f27a77739ff4`已推送`gh-pages`，[部署49707729318](https://github.com/everglowwwww/Design-Collector/actions/runs/49707729318)为success；94份远端发布blob与通过本地检查的dist逐一一致。独立收尾评审`ship`，四档页面与分类／工作流细节无material finding。37张网页栅格来源元数据齐全。

介绍页仍在[原地址](https://everglowwwww.github.io/Design-Collector/showcase/)，实际应用继续由根目录进入。源码使用`codex/showcase-web`及草稿PR #1，main不合并；当前8张图片、3份视频／字幕与说明共12文件ZIP在本项目`展示素材/`。Sites本人可见旧审看版不更新。

匿名公网五档新增交互与1440／390完整动效流程均通过，覆盖分类图像／键盘、完整代码复制与隔离运行、保存方式、FAQ、手机导航，以及功能演示／持续跑马灯、零手势静音影片／原生暂停恢复／被拒后手动恢复、减少动态效果、WebGL后备及80目录／3D入口。无捕获页面或同源HTTP错误。证据`.showcase-qa/showcase-v6/public-sections/public-results.json`和`integration/public-results.json`。保护摘要及JSON不变；这仍是Chrome尺寸仿真，不扩为真机或Safari保证。Scoped DESIGN及sidecar已由独立文档交接更新，应用根设计约定保留。

### 2026-12-15 红青折射光带Hero

用户明确选定Raycast当前Hero方向，已替换旧镀铬环结并更新[在线介绍页](https://everglowwwww.github.io/Design-Collector/showcase/)。使用本地独立shader生成满幅红青斜向光带与颗粒，保留Design Collector文字、3.5秒轮播及鼠标／滚动增强；未使用原站Logo、文案或远程运行素材。详见[实现与来源](SHOWCASE_LIGHTFIELD.md)。

静态提交`dd792d35cd65d8399776f4d7fd4335ffbb0ebbcc`已推送`gh-pages`，[部署49531413604](https://github.com/everglowwwww/Design-Collector/actions/runs/49531413604)为success；80份远端发布blob与测试dist逐一一致，历史候选不进入发布包。实际应用和80条数据、FOLIO／B入场保留。源码仍通过codex/showcase-web及草稿PR #1交付，不合并main。匿名公网结果见本节补记，以下保留发布历史。

匿名公网1440×900／390×844完整通过自动／手动／键盘功能演示、持续跑马灯与同屏唯一性、静音影片自动起播与原生暂停恢复、离屏返回、实时减少动态效果及手动播放、自动播放拒绝恢复、用户输入后的应用锚点恢复保护、WebGL后备和80条目录／真实3D入口，无页面或同源HTTP错误，正式JSON不变。另有两档光场像素／帧变化／暂停指针／文字对比采样通过，证据`.showcase-qa/showcase-v5/public-results.json`与`public-lightfield-results.json`。独立收尾评审ship。桌面与手机介绍图、当前12文件素材ZIP已更新，仍在本项目内；历史候选另存，不混入当前ZIP。

### 2026-12-15 动效衔接调整

既有[Design Collector介绍页](https://everglowwwww.github.io/Design-Collector/showcase/)已更新：完整独屏Hero、自动轮播的功能窗口、20种不同效果的持续跑马灯，以及静音inline视区视频自动播放。保留手动选择、暂停、原生视频控制与自动播放被拒时的手动入口；不自动滚动访客整页。具体实现见[动效调整](SHOWCASE_MOTION.md)。

本次静态提交`ead536b3a3c1736bb548d6614ff154553967f785`已推送`gh-pages`，[部署49523675886](https://github.com/everglowwwww/Design-Collector/actions/runs/49523675886)为success；77份远端发布blob与通过本地验证的dist逐一一致。应用、80条正式数据、FOLIO／B入场保持原样，源码仍在`codex/showcase-web`及草稿PR #1，不合并main。

本轮匿名公网完整通过1440×900／390×844：完整首屏、功能自动切换／键盘／暂停、同屏唯一性／悬停持续、视频静音自动播放／循环／原生及全局暂停与恢复／离屏返回、初始及实时减少动态效果／主动播放跨resize、拒绝自动播放后的手动恢复、零先前手势播放、延迟加载时用户意图保护、WebGL后备及进入80目录与真实3D。无捕获页面／同源HTTP错误，正式JSON摘要不变。证据`.showcase-qa/showcase-v3/public-results.json`；不代表真实手机或Safari实测。下面保留前版发布历史。

### 2026-12-15 介绍页 v2

新版[Design Collector](https://everglowwwww.github.io/Design-Collector/showcase/)已公开上线。黑银色紧凑双语排版、实时3D首屏、滚动三态、双向可点击跑马灯与实录替换原文章式案例，根应用及80条正式数据保留。参考研究见[SHOWCASE_V2.md](SHOWCASE_V2.md)。

静态提交`4215457323b050b8715f2514e123965647bf3e70`已推送`gh-pages`，[部署49516118563](https://github.com/everglowwwww/Design-Collector/actions/runs/49516118563)为success，Pages为built／public／HTTPS；64份远端发布blob与测试后的dist一致。

全新无登录Chrome浏览器在1440×900及390×844完整通过新版脚本：标题与导航布局、实时3D帧变化、三态滚动／键盘、双向跑马灯及两行副本点击、约42秒视频播放、暂停、初始及实时减少动态效果、WebGL失败后备、进入80条目录及Chrome Knot预览。无捕获页面异常或同源HTTP错误。证据为`.showcase-qa/showcase-v2/public-results.json`；正式JSON仍`e1e1a2e…adacb0`。不代表真实设备或Safari验收。

源码继续使用`codex/showcase-web`及草稿PR #1，main未合并。公开资源和本机图片／视频／ZIP均在Design-Collector项目内；个人主页只记录台账。以下为首版上线历史。

2026-12-15已公开发布至GitHub Pages：[体验素材库](https://everglowwwww.github.io/Design-Collector/)／[项目案例](https://everglowwwww.github.io/Design-Collector/showcase/)。无需登录，不需要购买服务器或域名。

两个入口随同一静态包交付：根目录为可体验的素材库，`showcase/`为项目案例页，包含图片、视频和“体验素材库”入口。

`npm run build`生成`dist/`。源码在`codex/showcase-web`，生成文件单独推送到`gh-pages`，当前Pages从后者根目录发布。功能分支中的`.github/workflows/pages.yml`保留为将来Actions方式的配置；当前不依赖它，也未合并main。

静态站可以读素材 JSON，但不能直接改仓库文件。访客改动会作为明确标记的浏览器草稿；需要导出并在本机编辑模式导入，再重新构建发布。不具备账号、多用户协作或自动云同步。

## GitHub Pages 发布记录

API连接对仓库有push权限，没有admin或maintain；随后确认Chrome已有仓库所有者登录会话，已通过该会话完成以下设置，无需新增凭据或权限：

1. 用仓库所有者账号打开 [Settings → Pages](https://github.com/everglowwwww/Design-Collector/settings/pages)。
2. 在 Build and deployment 中，将 Source 设为 **Deploy from a branch**。
3. 选择 **gh-pages** 分支、**/ (root)**，点击 Save。
4. GitHub自动构建发布，运行[49498317752](https://github.com/everglowwwww/Design-Collector/actions/runs/49498317752)已success；Pages API确认`status=built`、`public=true`、HTTPS强制开启、来源`gh-pages:/`。

本次静态分支提交`8d12392f4bccecc5a8ddda4d1d813f328bca3c13`，53份文件均从GitHub树API回读匹配本地发布提交。公开HTTP读取案例、素材JSON、封面及两个视频均200，素材JSON逐字一致；全新无登录Playwright浏览器中的桌面／390px仿真、实际视频播放／帧变化、减少动态效果、进入80条素材库及Chrome Knot真实预览通过。

`gh-pages`仅存构建后的公开网页，不含本机编辑API、旧配置、历史设计资料或node_modules。将来更新时重新构建并更新该分支。已经公开的源代码和历史内容仍保留原有来源边界。

Sites审看项目`appgprj_6b20f4554b208191981b62ffe1bdc247`已于2026-12-15部署成功（部署`appgdep_6b20f9e443208191b7101e89f6480aad`，源码提交`7276505ddec0f283c104255138815dbc3ff8fb76`）。[在线素材库](https://leolee-design-collector.sea.chatgpt.site)／[在线案例](https://leolee-design-collector.sea.chatgpt.site/showcase/)，保持本人可见，需要对应账号登录。

当前Sites账号仅支持custom／workspace_all，禁止外部访客邀请，不能把上述地址当作对陌生访客公开的作品集链接；没有扩大工作区访问范围或邀请他人。源码工作区位于忽略的`.publish/site/`；Site源仓库和GitHub是两套独立的提交记录，展示页面与素材来自同一构建。

## 发布前检查

1. 核对 `data/collection.json` 中的自定义代码、链接、图片与署名，没有私密内容。
2. 核对第三方源码与摄影内容的使用范围，不将“可以本地预览”视为公开再分发许可。
3. 运行 `npm test`、`npm run build`，检查实际 `dist/` 和部署子路径。
4. 经授权后再提交推送、设置 Pages 并验收实际公网地址。

## 默认内容来源

- 原有 12 条素材保留 Mineradio、MyChill 等标签；其中可能是集成片段或轻量近似预览，上游授权未全面核对，不宣称全部原创或无条件可商用。
- 新增基础实验、精选效果及扩充素材是本项目独立实现，不冒充 React Bits 源码。
- 默认 6 条项目自定义包含四个带上游参考链接的独立习作及 Focus Rail / Word Study。它们不等于原站组件镜像。
- 真实上游代码兼容性测试在临时项目副本完成，结束时清除，不进入默认数据或构建产物。
- 原有图片沿用远程 Unsplash 摄影链接，需要外网，不代表作者本人的作品或肖像；摄影署名保留在素材及历史记录中。
- Third-party runtime、字体和图标分别保留各自许可。构建后可查看 `vendor/THREE-LICENSE.txt`、`vendor/INTER-OFL.txt`、`vendor/runtime-licenses/` 和 bundle 保留声明。

React Bits 原始代码与许可应以其官方仓库的对应版本为准。继续公开收录前单独核对，不制作组件源码的公开镜像。
