# Design Collector 产品介绍页 v2

日期：2026-12-15。范围：`showcase/`产品介绍页的重设计；产品名统一为 **Design Collector**。

本页保留v2首轮设计与研究过程。用户随后要求完整首屏、持续不重样的跑马灯、自动功能演示和视频自动播放；这些已由[后续动效调整](SHOWCASE_MOTION.md)覆盖下方原先的露出下一节／sticky三态／悬停暂停／点击播放决定。当前实现与验收以新记录为准。

## 参考案例

本轮通过浏览器实际检索并查看了以下产品网站的真实页面与截图：

| 案例 | 采用的原则 | 本项目落地 |
| --- | --- | --- |
| [Apple MacBook Pro](https://www.apple.com/macbook-pro/proled-xdr-display/) | 单一产品焦点、紧凑导航、短文案与充足负空间 | 银黑底的真实Three.js环结、44／30px品牌标题、直接体验入口 |
| [Linear](https://linear.app/) | 中性暗色、细分层、实际应用画面承担说明 | 三种真实应用画面与原生滚动进度联动，减少说明段落 |
| [Raycast](https://www.raycast.com/) | 深色内容展示、少量强调色、按场景展示产品 | 点击即可进入真实效果的双向作品跑马灯、简短实录段落 |

参考的是排版与展示方法，不复制对方图片、标识、产品数据或宣传口径。Apple产品名称／网页会持续更新，以上为本轮实际访问路径。

## 新版结构

1. **Design Collector**：品牌与一句中英定位、即时体验入口、真实实时渲染的银色环结。
2. **A place for your good bits.**：Discover／Preview／Collect三状态产品画面；桌面随原生滚动切换，移动端保留手动按钮和键盘操作。
3. **Good bits. On repeat.**：两行方向相反的精选效果跑马灯，每一张都通往对应的实际效果详情。
4. **See it in action.**：真实录制的约42秒流程，点击播放后使用原生视频控制。
5. **Make it yours.**：保留FOLIO标志与产品入口，来源和技术边界转到Credits文档。

主标题由64px缩至桌面44px／窄屏30px，分节标题28px／24px；英文标题配简短中文，移除原先文章式的大段叙事。没有添加虚构用户数、好评或商业数据。

## 运行与素材

- `showcase/hero-scene.mjs`使用项目已安装的Three.js，按Chrome Knot原有程序化摄影棚反射／几何进行介绍页适配。不是外部模型或生成图片，保留明确的单个视觉焦点。
- `showcase/media/hero-sculpture.jpg`为该场景的实际渲染静态后备；WebGL不可用时仍可看到产品图与体验入口。
- `showcase/media/studies/`中的8张图是本项目真实运行效果的浏览器截图，来自`scripts/media/create_showcase_studies.mjs`。来源清单为同目录`origins.json`。
- 已有三张应用截图及约42秒操作视频继续使用。渲染截图只补充来源元数据，不改变像素内容。
- GSAP／ScrollTrigger负责滚动状态、轻微位移和跑马灯；不拦截滚轮或触控滚动。
- 自动动效可暂停；离开视区或切换后台时停止不必要的渲染；遵循初始及实时系统“减少动态效果”。
- 跑马灯悬停或键盘聚焦时暂停；无障碍树和Tab顺序不重复克隆条目。

## 归属与边界

源码、研究记录、素材与验收证据全部保留在Design-Collector项目中。日常成果入口为根目录`展示素材/`，网页正式资源仍由`showcase/media/`维护；不复制到个人主页项目。

主应用的80条素材、项目JSON、原选FOLIO与B入场、收录保存逻辑不在本次重设计范围内。在线静态版新增内容仍是浏览器草稿，本地编辑版写项目JSON。

本轮浏览器验收脚本为`scripts/qa/verify_showcase_v2.mjs`，证据保存在忽略的`.showcase-qa/showcase-v2/`。完整运行与正式上线结果以当前`docs/QA.md`及`docs/PUBLISHING.md`的本轮补记为准。
