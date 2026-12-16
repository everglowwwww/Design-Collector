# 作品集展示包

日期：2026-12-16。项目定位：个人交互动效素材库，兼可体验的 VibeCoding 作品 Demo。

当前介绍页以[精简与字体版](SHOWCASE_V7.md)为准：移除分类网格、抽象演示／JSON卡片与重复小型入口，真实窗口、20种持续跑马灯、42秒实录及FAQ构成主要内容。以下v6扩充说明保留历史；展示素材/图片与ZIP随当前版更新，实际应用仍80条。

本轮保留确认的Hero，将红光／冷青延续到整页，补齐分类精选、可操作代码示例、保存与迁移说明、FAQ及资源页脚，见[完整介绍页](SHOWCASE_V6.md)。分类区9张真实截图在`showcase/media/featured/`，与跑马灯20种条目不同；应用总数仍为80，没有用截图数量虚增素材。

最新Hero已采用[红青折射光带](SHOWCASE_LIGHTFIELD.md)，替换早期镀铬环结与三选项待选状态；3.5秒功能演示、鼠标／滚动交互一并保留。旧候选图只作为设计历史，当前介绍页截图在展示素材/图片。

## 入口与文件

Finder 中的可见成果入口是项目根目录 `展示素材/`，含中文命名的图片、视频、字幕、完整ZIP及素材说明。此目录从误放在个人主页中的副本整体移回，文件已逐一核对；网页正式资源仍由下列 `showcase/media/` 路径维护。项目成果统一保存在本项目内，不另复制到个人主页项目。

- `showcase/index.html`：独立项目案例页，通过 HTTP 打开。素材库首页仍由根 `index.html` 进入。
- `showcase/media/cover.jpg`：1600×1000 项目封面，真实界面排版。
- `showcase/media/01-browse.jpg`：1600×900 素材库全景。
- `showcase/media/02-preview.jpg`：1600×900 Chrome Knot 详情与真实 Three.js 预览。
- `showcase/media/03-collect.jpg`：1600×900 代码收录表单与运行预览。
- `showcase/media/motion-reel.mp4`：约12秒、1280×720、30fps、无声动效循环。
- `showcase/media/walkthrough.mp4`：约42秒、1600×1000、30fps、无声操作演示，带画面内章节字幕。
- `showcase/media/walkthrough.zh.vtt`：可选中文字幕轨。
- `showcase/media/reel-poster.jpg`、`film-poster.jpg`：视频静态封面。

应用页脚可进入介绍页；介绍页的“立即体验”／“Open app”进入真实应用。静态发布时两个页面及视频、字体、素材 JSON 一起构建。

2026-12-15介绍页以 **Design Collector** 为产品名，使用黑银色、44／30px标题与简短双语文案。完整视口的实时3D首屏、自动演示三态、两行持续运行的可点击效果跑马灯和静音实录构成主要展示。参考案例、素材来源与实现见[重设计记录](SHOWCASE_V2.md)及[后续动效调整](SHOWCASE_MOTION.md)；20张不同的真实效果截图在`showcase/media/studies/`，3D静态后备在`showcase/media/hero-sculpture.jpg`。新版介绍页桌面／手机截图放在`展示素材/图片/`，不复制到个人主页。

## 叙事与贡献

一句话：把交互灵感，收进自己的素材库。

1. 动机：寻找动效时反复切换网站，收藏链接后仍需重新寻找代码和确认效果。
2. 方案：把收录、预览、分类检索、收藏和再次使用接成完整流程。
3. 实现：单组件 React 的编译与指定依赖运行、隔离预览、本地项目 JSON、静态草稿，以及按需挂载。
4. 个人实践：产品定义、界面和交互取舍、AI 辅助开发、通过实际操作和自动检查修正问题。
5. 结果：已验证核心流程，默认80个可运行条目。没有用户规模、节省时间或商业成效的虚构数据。

80是目录条数，不表示80份全部由项目作者原创。原有12条、参考习作与新增实验分别保留来源。上游组件的兼容性验证不等于素材许可授权。

## 录制方法

使用真实浏览器和真实应用录制，不以 AI 生成图替代界面或伪造操作。

- 收录样本是默认的本项目原创 `Focus Rail`，以 `Studio Focus` 名称在临时副本演示，不复制上游受限制组件。
- 临时副本使用正式JSON的拷贝，录制期间保存、刷新及新会话读取均经过实际验证。
- 演示中新增1条后可出现81条或7条“我添加的”，正式项目始终保留原80条／6条自定义。
- 演示为本地编辑模式；在线静态版的改动是浏览器草稿，不能写回公共仓库。
- 动效短片依次实录 Mercury Flow、Chrome Knot、Velocity Tunnel；它是循环播放的剪辑，不承诺首尾逐像素无缝。
- 原始WebM、QA截图及结果位于Git忽略的 `.showcase-qa/portfolio/`。

复做需要独立的媒体工具环境，不增加网页运行依赖：

```sh
npm install --prefix /path/to/media-tools playwright pngjs ffmpeg-static
env COLLECTOR_MEDIA_MODULES=/path/to/media-tools/package.json \
  node scripts/media/create_portfolio.mjs
```

需要可用的 Chrome 与 ffmpeg-static 的原生二进制；脚本使用当前项目的 esbuild。录制脚本成功或失败都会关闭临时服务并清理数据副本。

## 进入个人作品集

推荐“项目封面／短循环 → 独立案例 → 体验素材库／GitHub”。独立案例先随本项目交付，不自动更改主个人网站的作品选编或其他作品。

外部公开访问的当前权限与设置步骤见 [发布说明](PUBLISHING.md)。Sites 的登录后预览与面向陌生访客的公开地址分别验收。
