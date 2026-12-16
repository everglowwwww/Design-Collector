<h1 align="center">
  <img src="https://raw.githubusercontent.com/everglowwwww/Design-Collector/codex/showcase-web/assets/collector-mark.svg" width="56" alt=""><br>
  Design Collector
</h1>

<p align="center">
  <strong>Interaction, collected.</strong><br>
  把值得留下的交互，收进自己的创作日常。
</p>

<p align="center">
  <a href="https://everglowwwww.github.io/Design-Collector/showcase/"><strong>产品介绍 · Website</strong></a>
  &nbsp; · &nbsp;
  <a href="https://everglowwwww.github.io/Design-Collector/"><strong>在线体验 · Live demo</strong></a>
  &nbsp; · &nbsp;
  <a href="https://github.com/everglowwwww/Design-Collector/tree/codex/showcase-web">完整源码</a>
  &nbsp; · &nbsp;
  <a href="https://github.com/everglowwwww/Design-Collector/tree/codex/showcase-web/%E5%B1%95%E7%A4%BA%E7%B4%A0%E6%9D%90">展示素材</a>
</p>

<a href="https://everglowwwww.github.io/Design-Collector/showcase/">
  <img src="https://raw.githubusercontent.com/everglowwwww/Design-Collector/codex/showcase-web/%E5%B1%95%E7%A4%BA%E7%B4%A0%E6%9D%90/%E5%9B%BE%E7%89%87/%E4%BA%A7%E5%93%81%E4%BB%8B%E7%BB%8D%E9%A1%B5-%E6%A1%8C%E9%9D%A2.jpg" width="100%" alt="Design Collector 产品介绍页，点击打开在线网站">
</a>

Design Collector 是一个个人 VibeCoding 交互收藏工具。浏览80个可运行效果，收录自己的 React 或 HTML/CSS/JS 代码，预览、分类、收藏，并在下次创作时再次使用。

A personal collection of runnable interactions. Find a detail, try it, and keep it close to your next project.

## See it in motion

<p align="center">
  <a href="https://everglowwwww.github.io/Design-Collector/showcase/media/motion-reel.mp4">
    <img src="https://raw.githubusercontent.com/everglowwwww/Design-Collector/codex/showcase-web/%E5%B1%95%E7%A4%BA%E7%B4%A0%E6%9D%90/%E5%8A%A8%E5%9B%BE/%E9%A1%B9%E7%9B%AE%E9%A2%84%E8%A7%88.gif" width="640" alt="Design Collector 真实效果的4秒循环预览，点击观看12秒MP4">
  </a>
</p>

[观看42秒真实收录演示](https://everglowwwww.github.io/Design-Collector/showcase/media/walkthrough.mp4) · [打开在线介绍页](https://everglowwwww.github.io/Design-Collector/showcase/)

## What it does

- **Browse & discover** — 搜索、分类和收藏80个交互条目。
- **Collect & preview** — 添加支持的单组件 JSX/TSX、CSS、Usage 或 HTML/CSS/JS，在隔离环境中运行预览。
- **Keep & reuse** — 本地编辑写入项目 JSON，保留源码、来源和收藏，支持导出与导入。

<table>
  <tr>
    <td width="50%"><img src="https://everglowwwww.github.io/Design-Collector/showcase/media/02-preview.jpg" alt="真实交互预览与代码入口" width="100%"></td>
    <td width="50%"><img src="https://everglowwwww.github.io/Design-Collector/showcase/media/03-collect.jpg" alt="代码收录与运行预览" width="100%"></td>
  </tr>
</table>

在线版可直接体验，无需安装。改动存为当前浏览器草稿；本地版保存到项目文件。换设备需要导出／导入或同步项目，当前没有账号云同步。

## Run locally

当前完整网页源码在 [codex/showcase-web](https://github.com/everglowwwww/Design-Collector/tree/codex/showcase-web)。使用 Node.js 22+：

```sh
git clone --branch codex/showcase-web https://github.com/everglowwwww/Design-Collector.git
cd Design-Collector
npm start
```

Mac 也可以在该分支项目内双击 `启动 Design Collector.command`。首次准备依赖需要网络；通过启动器给出的 HTTP 地址打开。

## Resources

[运行说明](https://github.com/everglowwwww/Design-Collector/blob/codex/showcase-web/docs/LOCAL_RUN.md) · [收录与兼容](https://github.com/everglowwwww/Design-Collector/blob/codex/showcase-web/docs/IMPORTING.md) · [展示包与分享文案](https://github.com/everglowwwww/Design-Collector/blob/codex/showcase-web/docs/PORTFOLIO.md) · [验证与边界](https://github.com/everglowwwww/Design-Collector/blob/codex/showcase-web/docs/QA.md)

支持指定依赖的单组件导入；不提供任意 npm、多文件项目或 Tailwind 编译，也不会仅凭链接自动抓取动效。目录包含原有收录、参考习作和独立实验，80条不等于全部原创；使用代码和素材时遵循各自的来源与许可。

Created by **LEOLEE** · Personal VibeCoding project
