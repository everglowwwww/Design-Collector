# Design Collector v0.3: React 与项目保存

日期：2026-12-11（Asia/Shanghai）。独立仓库 `codex/showcase-web`，本地未提交改动。没有推送、更新旧草稿 PR、合并或公网部署。

## 本轮范围

用户认可既有暗色紧凑样式，授权补齐 React Bits 手动复制后的实际运行、随项目保存的 JSON、预览状态与短入场。本轮没有重新设计视觉，也没有修改个人主页运行代码。

## 使用流程

1. 在 React Bits 的组件 Code 页选择 JavaScript/TypeScript + CSS 版本，取得 Install、Usage、组件源码和 CSS。Usage 保留原站配置后的参数；只复制安装命令不包含组件实现。
2. 本项目点“添加素材 → React”，分别粘贴对应字段，运行预览，再保存到项目。
3. 详情 Code 页可分别查看和复制 Install / Usage / Component / CSS；Preview 页“复制素材包”与“复制集成说明”提供完整内容。
4. 本地运行 `npm run dev`，保存直接写入 `data/collection.json`。项目同步到其他电脑后即可读取，不依赖原浏览器缓存。保存不会自动提交或推送 Git。
5. 静态托管只读取项目 JSON。访客修改为明确标记的浏览器草稿；导出后在本地编辑器导入、同步并重新发布，才会成为公共项目数据。无需为展示购买服务器。

参考：React Bits [Split Text](https://reactbits.dev/text-animations/split-text) 实际 Code 页，核对了 Manual/CLI、使用示例、源码、CSS 和 Copy for AI 的分项操作。本项目实现手动代码输入，不执行安装命令，不自动抓取原站。

## 实现位置

| 位置 | 作用 |
| --- | --- |
| `library/react-compiler.mjs` | Sucrase 转换 JSX/TSX，Acorn 检查静态依赖，组合单个组件、Usage 和 CSS。 |
| `assets/preview-runtime.mjs` | 打包 React/ReactDOM、GSAP、Motion、OGL、Three.js；错误边界和完成通知。 |
| `library/preview.mjs` | opaque sandbox iframe、限定 runtime 的 CSP、加载/错误/超时状态及移除后的清理。 |
| `library/project-store.mjs` | 项目 JSON 基线、作用域隔离草稿、旧收藏迁移、版本冲突和损坏数据保护。 |
| `scripts/dev_server.mjs` | 仅 loopback 的本地编辑 API；固定目标路径、校验、序列化版本检查和临时文件原子替换。 |
| `data/collection.json` | 自定义素材、源码、样式、依赖说明和收藏。内置条目仍在原注册表。 |
| `scripts/build_showcase.mjs` | 构建时校验数据和 React，复制 JSON 及自托管依赖到 `dist/`。 |

支持 React/ReactDOM、GSAP 的 ScrollTrigger/SplitText/Observer/Draggable、`@gsap/react`、`motion/react`/`framer-motion`、OGL、Three.js。不支持任意 npm 包、多个本地源码文件、资源导入、动态 import、Tailwind 编译或服务端/API 项目。使用未知依赖会报错，而不是保存成假预览。

用户代码不在宿主运行。iframe 只有 `allow-scripts`，无 `allow-same-origin`/`unsafe-eval`，禁用 fetch、其他外部脚本、子框架和表单提交。不提供对无限循环等资源耗尽的防御；只导入可信代码，不保存密钥。

## 自动测试

`npm test`：30/30 通过。包含 JSX/TSX 与表达式 Usage、未知依赖、脚本终止符、CSP、源码 JSON 往返、真实 HTTP 原子保存、新客户端读取、过期/跨站/格式错误写入拒绝、损坏资料保护、草稿隔离与清理、同实例重读状态和 fetch receiver 回归。

测试不要求自定义素材永远是两条 React 示例，也不限制后续用户添加 HTML/链接或编辑、删除默认自定义条目。

`npm run build`：通过。此处是本地构建，不代表公网部署。

`npm audit --omit=optional`：0 vulnerabilities；`git diff --check`：通过。最终磁盘 JSON 与发布包 JSON 一致。

## 实际浏览器验证

| 检查 | 观察结果 |
| --- | --- |
| 原创 React / Motion 示例 | Focus Rail 正常渲染；点击 03 Make、02 Collect 后文案与选中状态变化。 |
| 真实 React Bits 兼容性 | 从官方仓库取得未改动的 SplitText 源码，经真实添加表单输入 Usage、源码和 CSS，页面显示逐字动画后的文本。只证明该组件路径，不推断所有 React Bits 组件兼容。 |
| 写回磁盘 | 保存后读回 `data/collection.json`，确认临时 SplitText 源码逐字一致；刷新与另一 origin（localhost 相对 127.0.0.1）仍能读取。 |
| 编辑/收藏/删除撤销 | 重命名、收藏写入 JSON；删除、撤销恢复同一条，再清理临时条目。最终项目仅两条原创 React 自定义素材、收藏 0。 |
| 导出 | 真实下载并解析 JSON，确认临时条目、收藏及完整源码，不只查看 toast。 |
| 并发保护 | 另一个旧版本编辑页写入时收到冲突提示，未覆盖较新文件。 |
| 运行错误 | 将临时预览改为抛出 QA runtime error，预览显示错误；取消编辑，未污染保存源码。 |
| 静态 `dist/` | 子路径打开，React 运行与点击可用；不连接编辑 API。收藏变成本机草稿，刷新仍在，导出读回 2 个素材与 1 个收藏。放弃测试草稿并刷新后，收藏为 0，无草稿提示。 |
| 手机 | 390×844 下 React 详情、添加窗口与固定保存按钮可用。文档 clientWidth/scrollWidth 均为 379，未见横向溢出。最终截图复核侧栏关闭且无内容遮挡。 |
| 控制台 | 静态验证页未见 error/warn；首轮干净 React 详情也未见异常。 |
| 代码复制 | 分项内容正确、复制按钮显示成功提示；本轮 IAB 剪贴板读回为空，未完成剪贴板内容独立读回验证，不沿用 v0.2 的结论。 |

最终复核截图位于 Git 忽略的 `.showcase-qa/v03/`：`final-catalog-desktop.jpg`、`final-react-desktop.jpg`、`final-react-mobile.jpg`、`final-react-add-mobile.jpg`。已逐张实际查看。早期 `reactbits-running-desktop.jpg` 捕捉到动画起始空帧，`reactbits-mobile.jpg` 处于布局过渡，不作为最终排版样本。

## 入场与设计检查

新增约 0.8 秒的标记、外壳与前三张卡片分拍入场，无阻塞开屏；每 session 一次，减少动态效果设置下不启用。本轮该分支为源码核验，未单独录制时间轴或执行 reduced-motion 浏览器仿真。

保持已认可的字体、暗色和紧凑尺度。设计检测器单次扫描仍提示既有的 8–10px 次级字、Inter、边框/阴影及对话框启发式警告，未为消除通用规则而改掉用户已确认风格。桌面与手机最终截图未发现重叠或溢出。设计工具提示现有 PRODUCT 元数据格式较旧，仅记录，未擅自迁移。

## 交付边界

默认共 28 条：24 个可运行预览、4 个明确的原站参考。两条新增自定义示例 Focus Rail / Word Study 为独立实现。真实 React Bits 测试条目已移除，忽略目录的临时源码不进入构建；默认参考入口未批量改为上游组件镜像。自行导入外部源码在公开同步前仍应保留来源并核对许可。

本地编辑地址 `http://127.0.0.1:8098/`；旧 `8097` 只是静态服务，不支持写回项目 JSON。真实麦克风、全屏目标浏览器、公网 HTTPS、最终来源授权和正式发布不在本轮已验证范围。
