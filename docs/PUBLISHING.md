# 发布与来源

## 当前状态

2026-12-14的源码同步已完成。2026-12-15，项目所有者进一步要求制作作品集展示素材和在线Showcase，正在按此范围交付；不需要购买服务器或域名。

两个入口随同一静态包交付：根目录为可体验的素材库，`showcase/`为项目案例页，包含图片、视频和“体验素材库”入口。

`npm run build` 生成 `dist/`，它是可静态托管的发布目录，不提交生成文件。现有 GitHub Pages 工作流仅在推送 `main` 或手动触发时测试、构建并上传该目录；发布配置见 `.github/workflows/pages.yml`。推送当前功能分支不会触发此工作流，工作流存在也不代表线上已发布成功。

静态站可以读素材 JSON，但不能直接改仓库文件。访客改动会作为明确标记的浏览器草稿；需要导出并在本机编辑模式导入，再重新构建发布。不具备账号、多用户协作或自动云同步。

## 当前托管权限

2026-12-15核对：当前GitHub连接对`everglowwwww/Design-Collector`有push权限，没有admin或maintain；仓库尚未开启Pages。可推送生成后的`gh-pages`分支，首次启用Pages需要仓库所有者完成设置。

1. 用仓库所有者账号打开 [Settings → Pages](https://github.com/everglowwwww/Design-Collector/settings/pages)。
2. 在 Build and deployment 中，将 Source 设为 **Deploy from a branch**。
3. 选择 **gh-pages** 分支、**/ (root)**，点击 Save。
4. 等待GitHub完成首次发布，以设置页实际显示的地址为准，再复核案例、视频和素材预览。

不必合并main。`gh-pages`仅存构建后的公开网页，不含本机编辑API、旧配置、历史设计资料或依赖目录。将来更新时重新构建并更新该分支。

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
