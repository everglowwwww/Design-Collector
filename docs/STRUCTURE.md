# 目录与维护入口

```text
Design-Collector/
  README.md                       日常入口
  启动 Design Collector.command   Mac 双击启动
  PRODUCT.md / DESIGN.md           产品与设计约定
  package.json / package-lock.json 构建、依赖与命令
  index.html                      HTTP 下的素材库跳转入口
  data/collection.json            你的自定义素材和收藏
  library/                        页面、素材注册表、预览和存储逻辑
  assets/                         页面交互源码、样式、当前 Logo
  showcase/                       独立作品案例页
    media/                        真实界面封面、流程图、MP4与字幕
      studies/                    20张不同的真实效果截图与来源清单
  展示素材/                       当前交付版、素材说明与 ZIP，见 docs/PORTFOLIO.md
  engine/                         原有粒子引擎
  demos/                          三个仍可访问的应用示例
  scripts/                        本机服务、启动、构建
    media/                        可复做的隔离副本录制工具
    qa/                           可运行的浏览器验收脚本
  tests/                          自动化单元与集成测试
  docs/                           当前使用说明与 QA
    design/showcase/              仅介绍页适用的设计系统与开发侧元数据
    archive/
      branding/                   历轮 Logo 试稿、概念板和生成脚本
      qa/                         历史验收报告
      project/                    整理前的完整 README
      file-moves.json             移动清单与移动时的字节摘要
  archive/
    展示素材/                     历史候选与本机试样，排除在交付包外
    agent-skill/                  原 Skill、配置、注入工具和格式规范
    qa/                           旧界面浏览器测试快照
  dist/                           可重新生成的静态发布目录
  vendor/                         第三方依赖与许可文件
  node_modules/                   本机安装依赖
  .showcase-qa/                    本机截图与测试结果，不提交
  .publish/                       部署源副本、静态分支副本与打包文件，不提交
```

## 日常修改

| 需要改什么 | 从哪里改 |
| --- | --- |
| 收录、编辑、收藏素材 | 网页操作，保存到 `data/collection.json` |
| 内置素材 | `library/materials.mjs`、`signature-materials.mjs`、`extended-materials.mjs` 等注册表 |
| 页面排版／样式 | `library/component-library.html`、`assets/library.css` |
| 页面交互 | `assets/library-app.mjs`，修改后重新构建 |
| 代码隔离预览 | `library/preview.mjs`、`react-compiler.mjs`、`assets/preview-runtime.mjs` |
| 品牌入场 | `library/entry.mjs`，当前 Logo 在 `assets/collector-mark.svg` |
| 作品案例／图片视频 | `showcase/`；用途和制作方法见 `docs/PORTFOLIO.md` |
| 本机写入与启动 | `scripts/dev_server.mjs`、`launch.mjs` |
| 构建发布产物 | `npm run build`，不要手改 `dist/` 或生成的 `assets/*.js` |

## 本轮整理原则

只移动历史资料和旧工具，不为了目录外观重排运行代码。素材库、引擎、Demo 和资源 URL 保持原位置，避免破坏素材里的集成路径。27 份旧文件在移动时按 SHA256 核对字节一致；其中两个仍可运行的 QA 脚本在移动后只调整相对路径。

旧报告中的路径记录的是当时状态，不批量改写历史证据。按移动清单查找现位置；当前命令和结果以 README 与 `docs/QA.md` 为准。

保留根目录 PRODUCT / DESIGN 是为了继续开发时直接读取约定。它们不是启动依赖。`dist/`、`node_modules/` 和 `.showcase-qa/` 中内容不应混入自定义素材备份。
