# Design Collector · 作品展示与分享

日期：2026-12-18。项目定位：个人VibeCoding交互收藏工具，可在线体验。

## 对外入口

| 入口 | 用途 |
| --- | --- |
| [产品介绍](https://everglowwwww.github.io/Design-Collector/showcase/) | 推荐放在作品集卡片、简历和聊天分享中 |
| [在线体验](https://everglowwwww.github.io/Design-Collector/) | 直接进入实际应用 |
| [GitHub仓库](https://github.com/everglowwwww/Design-Collector) | 查看产品介绍、实图、动图与源码入口 |
| [完整源码](https://github.com/everglowwwww/Design-Collector/tree/codex/showcase-web) | 当前可本地启动的完整实现 |

仓库默认分支README与当前源码分支README使用相同的展示内容：产品名／短双语、介绍页与体验链接、可点击Hero封面、4秒真实GIF、操作影片、功能与运行说明。图片／GIF使用当前完整源码分支的公开地址，因此默认分支展示不依赖旧main中的素材目录。完整应用仍在codex/showcase-web，草稿PR保留；本轮同步默认README不等于合并应用代码。

参考[Recordly](https://github.com/webadderallorg/recordly)的“品牌＋官网入口＋真实预览＋功能说明”组织方式，不使用其品牌、素材或产品声称。

## 2026-12-18 作品集与介绍页

两处使用相同的五张 1920 × 1200 WebP，见[封面](../showcase/media/01-cover.webp)、[收藏](../showcase/media/02-archive.webp)、[试用](../showcase/media/03-preview.webp)、[复用](../showcase/media/04-package.webp)和[海报](../showcase/media/05-forma.webp)。[宣传片](../showcase/media/motion-reel.mp4)为 12 秒、1440 × 900、60 fps，包含原创合成音乐和音效。金属结来自项目里的 Chrome Knot，网格、文件夹和模拟指针为宣传设计。真实操作请看[42 秒实录](../showcase/media/walkthrough.mp4)。

介绍页发布方式见[发布记录](PUBLISHING.md)。旧录制脚本会写入同名 motion-reel.mp4，复做旧片时请另存，避免替换新版宣传片。

## 2026-12-16 原版素材包

Finder入口为项目根目录[展示素材](../展示素材/)，所有成果保留在本项目，不另存到个人主页。

- `图片/`：当前产品介绍页桌面／手机图、应用封面、浏览／预览／添加实图及视频封面，共8张。
- `动图/项目预览.gif`：4秒、560×315、8fps，来自原12秒真实动效影片，可在GitHub自动循环。
- `视频/`：12秒MP4、42秒真实收录演示与VTT字幕。
- `在线入口/`：产品介绍、实际体验、GitHub三个.webloc快捷方式，Mac可双击打开。
- [分享文案](../展示素材/分享文案.md)：短介绍、英文简介、角色说明及作品集卡片建议。
- [素材说明](../展示素材/素材说明.md)：当前17文件清单和使用方式。
- `Design-Collector-素材包.zip`：上述17文件的可分享压缩包，排除历史Hero候选。

网页运行用的图片和视频仍在`showcase/media/`。GIF与展示说明只用于对外资料，不改变已确认的介绍页UI。当时视觉实现见[SHOWCASE_V7.md](SHOWCASE_V7.md)，早期扩充和候选记录作为历史保留。

## 作品叙事

**Interaction, collected. 把值得留下的交互，收进自己的创作日常。**

寻找动效时，反复在外部站点间切换，收藏链接之后仍需要重新寻找代码。Design Collector将收录、隔离预览、分类搜索、收藏和再次使用串成一条流程。

个人实践可表述为产品定义、界面与动效设计、AI辅助开发、实际操作验证和静态部署。技术重点是支持单组件React与指定依赖、隔离执行用户代码、项目JSON与浏览器草稿的区别，以及不依赖付费服务器的公开展示。没有用户规模、节省时间或商业成果的虚构数据。

80是目录条数，包含原有收录、参考习作和独立实验，不等于80份全部原创；上游兼容性验证也不等于公开再分发许可。在线改动保存在当前浏览器草稿，本地编辑写入项目JSON；没有账号云同步、任意npm或自动URL抓取能力。

## 素材来源与复做

三张流程截图、12秒效果影片、42秒收录演示均由实际浏览器和应用生成。收录演示使用隔离项目副本，不改正式JSON；影片中的临时第81条不属于默认正式数据。

`scripts/media/create_portfolio.mjs`保留原录制与截图工具，运行方式和原始证据见QA。新GIF从现有12秒影片节选，命令：

```sh
ffmpeg -i 展示素材/视频/精选动效-12秒.mp4 -t 4 \
  -vf 'fps=8,scale=560:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=96[p];[s1][p]paletteuse=dither=bayer:bayer_scale=4' \
  -loop 0 展示素材/动图/项目预览.gif
```

对外分享优先使用介绍页。直接体验、GitHub、截图、动图和影片是同一项目的不同入口；主个人网站中的作品选编仍由WEB-032单独处理。公网部署、来源和实测边界见[PUBLISHING](PUBLISHING.md)与[QA](QA.md)。
