# Design Collector · 作品展示与分享

2026-12-18 更新。推荐分享[产品介绍](https://everglowwwww.github.io/Design-Collector/showcase/)，也可以直接打开[在线体验](https://everglowwwww.github.io/Design-Collector/)。

## 现在从哪里找

- **选成品**　[交付目录](../展示素材/)只放当前版本。按[作品图集](../展示素材/01-作品图集/)、[宣传片与 GIF](../展示素材/02-宣传片/)、[操作实录与字幕](../展示素材/03-操作实录/)、[界面截图](../展示素材/04-界面截图/)、[在线入口](../展示素材/05-在线入口/)查找。封面跟对应图集或影片放在一起。
- **复用方法**　[产品展示 SOP · V2.0](PRODUCT_SHOWCASE_SOP.md) · [制作与验收模板](PRODUCT_SHOWCASE_TEMPLATE.md)。Chrome Knot 从一张收藏卡片变成 Forma 海报，是本项目的主线。
- **找旧版**　见[历史方案和试样](../archive/展示素材/README.md)。归档和新试渲染分开保存，均不打包。
- **更新 GitHub 时**　现有公开 GIF 和 ZIP 固定在整理前的 `2172861`。下次授权发布时，先提交新包，核实新 GIF 的路径为 `展示素材/02-宣传片/项目预览.gif`，再用该提交的链接同步两份 README。ZIP 的文件名保持不变。

## 发布位置

[GitHub 首页](https://github.com/everglowwwww/Design-Collector)和[源码分支](https://github.com/everglowwwww/Design-Collector/tree/codex/showcase-web)使用同一份 README。完整应用、[展示素材](../展示素材/)与[分享包](../展示素材/Design-Collector-素材包.zip)保存在源码分支。README 中的 GIF 和 ZIP 使用素材提交的固定链接，跨分支更新时应同时更换两处 README 的版本。产品介绍页单独发布，见[发布记录](PUBLISHING.md)。

## 作品集、介绍页和 GitHub

[封面](../showcase/media/01-cover.webp)、[收藏](../showcase/media/02-archive.webp)、[试用](../showcase/media/03-preview.webp)、[复用](../showcase/media/04-package.webp)和[应用示例](../showcase/media/05-forma.webp)均为 1920 × 1200。图集和[12 秒宣传片](../showcase/media/motion-reel.mp4)用 Chrome Knot 讲述从收藏到创作 Forma 海报的过程。网格、文件夹和指针是宣传设计。宣传片含原创合成音乐和音效，GIF 从第 2.8 秒的收藏界面开始，片尾接回片头，全部 150 帧静音循环。

[42 秒操作实录](../showcase/media/walkthrough.mp4)在隔离项目副本中录制，搭配[中文字幕](../showcase/media/walkthrough.zh.vtt)。录制时临时添加的第 81 条不在默认目录中。三张应用截图用于说明界面和真实操作。对外介绍可直接参考[分享文案](../展示素材/分享文案.md)与[素材说明](../展示素材/素材说明.md)。

## 复做和校验

在项目根目录运行以下命令。仅在更换宣传片时需要用 FFmpeg 重新生成 GIF。

```sh
ffmpeg -y -i 展示素材/02-宣传片/宣传片-12秒-高清.mp4 \
  -vf 'fps=12.5,scale=640:-1:flags=lanczos:in_color_matrix=bt709,format=rgb24,split[x][y];[x]trim=start_frame=35,setpts=PTS-STARTPTS[tail];[y]trim=end_frame=35,setpts=PTS-STARTPTS[head];[tail][head]concat=n=2:v=1:a=0,fps=12.5,split[a][b];[a]palettegen=stats_mode=full:max_colors=88[p];[b][p]paletteuse=dither=none:diff_mode=rectangle' \
  -loop 0 展示素材/02-宣传片/项目预览.gif
python3 scripts/media/build_presskit.py
```

[打包脚本](../scripts/media/build_presskit.py)按清单打包 28 个文件，检查五张 WebP、网页宣传片、实录与字幕是否和介绍页资源一致，校验 ZIP 后再替换旧包。历史主视觉、样机和试稿留在包外。

旧版录制工具 `scripts/media/create_portfolio.mjs` 将无声影片和界面录制写入 `.showcase-qa/portfolio/media/`。[新版制作工具与命令](../scripts/media/collector-film/README.md)将样片与图集写入 `.showcase-qa/作品集试样/`。确认选片后再分别更新交付文件和网页资源。历史验证记录见 [QA](QA.md)。
