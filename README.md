# Design Collector

个人 VibeCoding 交互素材库，也是一份可本地体验、可静态发布的作品 Demo。

目前收录 80 个可运行素材。可以浏览、搜索、分类、收藏，也可以添加自己的 React 或 HTML/CSS/JS 代码，预览后保存到项目文件。

作品介绍在 [Showcase 案例页](showcase/index.html)，与素材库一样通过 HTTP 打开。封面、三张流程截图、12秒动效预览和约42秒演示视频在 [showcase/media/](showcase/media/)，制作与贡献说明见 [作品集展示包](docs/PORTFOLIO.md)。

介绍页采用独立的黑银色产品展示设计：完整视口的实时3D首屏、自动轮播的真实界面、20个不同效果的双向跑马灯和静音自动播放的操作短片。[参考案例](docs/SHOWCASE_V2.md)／[本轮动效调整](docs/SHOWCASE_MOTION.md)。

**在 Finder 中查看成果：打开本项目根目录的 [展示素材](展示素材/)。** 图片、视频、完整压缩包和说明集中放在这里，均保留在 `Design-Collector` 内。

**在线访问：[项目案例](https://everglowwwww.github.io/Design-Collector/showcase/) · [体验素材库](https://everglowwwww.github.io/Design-Collector/)**。GitHub Pages公开托管，无需登录。

最新Hero已按Raycast的红青斜向折射光带方向完成替换，搭配3.5秒功能演示与鼠标／滚动交互，见[实现与来源](docs/SHOWCASE_LIGHTFIELD.md)。三个早期候选作为历史保留在`展示素材/Hero选项/`；实际发布状态见[发布说明](docs/PUBLISHING.md)。

## 打开项目

**Mac：双击根目录的 [启动 Design Collector.command](启动%20Design%20Collector.command)。**

需要 Node.js 22 或更新版本。启动器会准备依赖、构建页面、启动本机服务并打开浏览器；首次准备依赖需要网络。已经启动过同一项目时会复用服务，端口占用时自动换一个，不会停止其他应用。新建服务时保持终端窗口打开，按 Ctrl+C 停止。

也可以在本目录运行：

```sh
npm start
```

**不要直接双击 `index.html`。** 页面使用模块和项目 JSON，需要通过本地 HTTP 服务打开，不是自包含的单文件网页。不需要购买服务器。

## 收录素材

React Bits 类素材需要选择 **CSS 版本**，将组件源码、Usage、CSS 和安装说明分别粘贴到“添加素材 → React”，运行预览，再保存。

- 支持单组件 JSX/TSX、独立 HTML/CSS/JS，以及已打包的 React、GSAP、Motion、OGL、Three.js 依赖。
- 只填链接会收录为待补预览，**不会自动抓取动效**；安装命令只保存为说明，不会执行。
- 不是任意 React 项目的在线 IDE。Tailwind 编译、多文件项目、任意 npm 包和服务端接口暂不支持。
- 自定义素材和收藏保存在 [data/collection.json](data/collection.json)。它跟随项目走，不自动提交 GitHub 或云同步。

详细步骤与兼容边界见 [导入素材](docs/IMPORTING.md)。

## 文件放在哪里

| 目录／文件 | 用途 |
| --- | --- |
| `data/` | 你的素材与收藏，优先备份 |
| `library/` | 素材库入口、默认素材、预览与存储逻辑 |
| `assets/` | 页面样式、交互源码、Logo |
| `showcase/` | 项目案例页及可用于作品集的真实截图、视频 |
| `engine/`、`demos/` | 原有粒子引擎和三个应用示例，仍可从素材详情访问 |
| `scripts/`、`tests/` | 启动、构建、维护和验证工具 |
| `docs/` | 当前使用说明；`docs/archive/` 保存历史验收和设计试稿 |
| `archive/` | 旧 Agent Skill、旧配置和旧界面测试，不属于网页启动链路 |
| `PRODUCT.md`、`DESIGN.md` | 继续开发时使用的产品与设计约定 |
| `dist/`、`vendor/`、`node_modules/` | 构建产物与依赖，不是日常编辑入口 |

完整职责与整理记录见 [目录说明](docs/STRUCTURE.md)。原文件本轮归档而非删除；原路径、现路径及移动时的校验摘要见 [移动清单](docs/archive/file-moves.json)。

## 开发与发布

```sh
npm test       # 自动测试
npm run build  # 生成可静态部署的 dist/
npm run dev    # 仅启动本机编辑服务，不自动打开浏览器
```

源码没有热更新；修改 JavaScript 后重新构建并刷新，CSS 和项目 JSON 可直接刷新。公开静态站无法写回仓库，修改会明确标为本机草稿，须导出再导入本地项目。

- [本地运行与常见问题](docs/LOCAL_RUN.md)
- [导入素材与兼容边界](docs/IMPORTING.md)
- [发布和来源说明](docs/PUBLISHING.md)
- [本轮验证记录](docs/QA.md)

当前源码同步至 GitHub 的 `codex/showcase-web` 分支；作品展示与在线访问按2026-12-15新增请求推进，托管权限及实际状态见 [发布说明](docs/PUBLISHING.md)。第三方素材和依赖遵循各自许可，继续公开收录前应核对来源；历史工具不代表网页具备自动采集能力。
