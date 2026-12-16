# 素材归类与本地动效补齐

日期：2026-12-14（Asia/Shanghai）

范围：`codex/showcase-web` 的本地修改与验收。未提交、推送、更新旧 PR、合并或部署公网；个人主页运行资源未改。

## 本轮结果

- 删除“链接参考”集合，导航仅保留全部素材、我的收藏、我添加的。自定义链接与代码同属“我添加的”，格式不再充当收藏归属。
- Split Text、Circular Gallery、Threads、Pixel Card 四个默认链接条目改为独立实现的可运行习作，完整 HTML/CSS/JS 保存到 `data/collection.json`。来源链接保留，说明明确不是上游原组件，也不承诺完全一致。没有复制 React Bits 组件源码。
- 加上已有 Focus Rail、Word Study，项目 JSON 共 6 条自定义素材；22 条内置素材保留，总计 28 条可运行预览，收藏 0。
- 普通链接没有代码时显示紧凑“待补预览”，详情可“添加预览代码”升级原条目。四个精确匹配的官方 HTTPS URL 可在添加表单“载入本地复现”，不是网页抓取或任意 URL 转代码。
- 旧 `ref-*` 深链和收藏 ID 映射为新 `user-*`，重复收藏去重。来源和许可仍是素材信息，不单独成为集合。
- 保持已认可的暗色、小字号和紧凑排版。画廊在低于 250px 的缩略图里隐藏控件和标题，详情保留完整操作。

## 实际浏览器检查

通过 CUA 中的 Playwright 接口操作本地编辑服务，不以构建成功代替运行检查。

| 检查 | 实测结果 |
| --- | --- |
| 旧深链与导航 | `ref-threads` 跳到 `user-threads`；28 条全部素材、6 条我添加的，无链接参考集合。 |
| 六条项目素材 | 最终刷新后六个 iframe 均收到 `ready`；目录截图逐项可见真实内容。 |
| Threads | Canvas 实际显示线束，保留两帧截图；未单独量化帧间差异或指针响应。 |
| Circular Gallery | 桌面与应用内手机预览按钮均从 01/06 切换到 02/06；六张图片加载完成，截图中画面与控件可见。窄幅 iframe 实际宽 373px，DPR 2。拖动、滚轮、键盘分支仅源码检查，未逐项操作验收。 |
| Split Text / Pixel Card | 点击重播可响应；像素卡片点击后 `aria-pressed=true`。 |
| 已知链接载入 | 输入 Threads 官方 URL 后出现载入按钮；点击填入实际代码并切换 HTML/JS，可运行预览。 |
| 普通链接补代码 | 添加临时 `https://example.com/interaction`，在我添加的内打开待补状态；添加 React 代码后 ID 不变，计数按钮从 0 到 1。最终通过页面删除，磁盘确认无临时条目。 |
| 控制台 | 本轮读取的 error/warn 为空。 |

截图：`.showcase-qa/v04/mine-final.jpg`、`gallery-desktop.jpg`、`gallery-narrow.jpg`、`threads-a.jpg`、`threads-b.jpg`。这些本地验收文件被 Git 忽略，不属于发布资产。

手机外壳 390x844 的 clientWidth 与 scrollWidth 同为 379，无横向溢出。不过本轮 IAB viewport override 令父页面 DPR 1、子 iframe DPR 2，子布局出现双倍宽高；该仿真下的动效触控不作通过结论。重置后采用应用内手机预览检查窄幅 iframe，画廊按钮与构图通过；不声称真实手机全流程已验。

## 自动与文件验证

- `npm test`：33/33 通过。新增覆盖独立示例及来源、官方 URL 严格匹配、旧 ID 与收藏迁移、仅三类集合导航；既有 React 编译、sandbox、实际 HTTP 原子写入和版本冲突测试继续通过。
- `npm run build`：通过；`git diff --check`：通过。
- 重启本机 8098 编辑服务后，`/api/collection` 为 HTTP 200、writable=true；API 数据、磁盘 `data/collection.json` 和 `dist/data/collection.json` 结构一致。
- 四个保存习作的 HTML/CSS/JS 与预设逐字段一致；6 条自定义、0 收藏、0 临时 QA 条目。

## 边界

- 本轮四个效果是本项目独立习作，不是原版 React Bits 组件。若需要原版表现，仍需手动复制 Usage、组件源码和 CSS，并核对公开再分发许可。
- 任意链接不会自动变成可运行预览；仅保存 URL 时明确缺少代码，不冒充已采集。
- 本地保存写项目 JSON，不自动提交或同步 Git。另一台电脑及公开站点读取更新仍依赖同步文件与重新发布。静态模式草稿边界沿用 v0.3，本轮未重复全部静态草稿浏览器验收。
- 照片依赖 Unsplash 网络；真实手机、麦克风、系统全屏及公网 HTTPS 不在本轮通过范围。减少动态效果分支未专项浏览器验收。
- 已运行视觉检测器一次；小字号／常见字体／边框等通用提示未触发重设计，保留用户已认可样式。
