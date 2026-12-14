# Design Collector v0.5

日期：2026-12-14（Asia/Shanghai）。范围：本地可审看的作品 Demo；不是公网发布或真实设备兼容性承诺。

## 交付

- 保留已认可暗色紧凑 UI、原 12 条素材与全部用户资料。新增 12 个独立实现置顶：Mercury Flow、Chrome Knot、Ripple Cut、Prism Interference、Foil Pass、ASCII Landscape、Pixel Dispersal、Glyph Scan、Drift Atlas、Halftone Print、Silk Trail、Liquid Letter。
- 共 40 个可运行条目：34 内置（原 12 + 基础 10 + 新增 12），项目 JSON 6；分类为背景 9、文字 8、组件 13、动效 10。内置效果随代码仓库走，自定义素材和收藏仍以 `data/collection.json` 为准。
- 三个 Three.js 预览：两套原创着色器与真实镀铬 TorusKnot。反射环境程序化生成，无外部模型/HDR。其余为独立 Canvas/CSS/SVG 实现，复制导出含所需本地辅助逻辑，没有隐藏宿主 helper。
- 自定义 C 形档案框/卡片 Logo、同形 favicon、1120ms 非阻塞入场和顶栏重播。每标签页会话一次；减少动态效果时跳过；中途 resize/hidden 清理。
- JS 动画在文档隐藏时停止，新增预览含减少动态效果分支；可见区域 iframe 生命周期沿用已有策略。摄影仍依赖原项目 Unsplash 网络图片，没有下载并重新分发。

## 验证

- `npm test`：38/38。新增内容覆盖 12 个素材生成/编译、现有素材保留、导出完整性、资源状态、Logo/favicon 一致、入场会话/重播/清理/减少动态效果，以及零尺寸画布和波纹 overscan 回归。存储、编译、隔离及编辑 API 既有测试仍通过。
- `npm run build` 成功。真实浏览器打开 `/dist/library/component-library.html#material/chrome-knot`，新 Three.js 组件 ready，画布 1678 x 819，证明构建包可运行而非仅 HTTP 成功。
- 实际逐项打开 12 个详情，全部 ready。五个摄影效果成功载入；桌面截图逐张审看。交互验证包括：金属/光谱色调、环结形态、波纹强度、箔面、ASCII 原片、粒子散开、字形切换、图集方向键、印刷色和液态文字配色。Silk Trail 确认画布渲染，未单独验证跟手手感；图集拖拽受测试输入坐标限制未验，不将方向键通过冒充拖拽通过。
- 390 x 844、DPR2 浏览器仿真：父页面 clientWidth/scrollWidth 均 379，无横向溢出；3D 正确取景，Change form 实际切换 aria-pressed。已恢复默认浏览器视口。仅仿真，不是实体手机测试。
- 3D 截图 BMP 像素检查：桌面样本区域有 144 个量化颜色，两帧变化约 1.14%；移动端同区域形态切换变化约 19.15%，144 色。桌面为连续帧，移动端为交互前后，不混称两者都是自转测速。结合实际截图确认几何非空、非静止占位、没有被 UI 遮挡。
- 入场真实重播观察到临时标记，结束后残留元素为 0；首次/会话分支与减少动态效果由单元测试覆盖。浏览器父页减少动态效果分支跳过动画；opaque 子 iframe 未继承该媒体仿真，因此不声称子框架 reduced-motion 已浏览器验证。
- 本轮修复浏览器缩放/捕获发现的零尺寸 Canvas drawImage 异常，增加非零 guard 和回归测试；波纹采用垂直 overscan 消除顶边空带。最后确认预览 ready、无新增控制台 error。旧错误日志仍有历史条目，不称整个会话从未报错。
- “复制代码”显示成功反馈，但本轮 IAB 剪贴板读取为空，未把此次剪贴板内容读回列为通过；保留既有导出单元测试，不用旧浏览器结果替代新验证。
- Impeccable detector 运行一次，提示既有小字号、Inter、弹窗阴影及 width transition 等。保留用户认可的字体和紧凑框架，不因通用风格提示再次重设计；不宣称无告警。

## 资料与发布边界

- `data/collection.json` 本轮未改：6 个自定义、0 收藏；SHA256 `e1e1a2e66170356a9ad0e4bac5074ede2c8a276938cc407f77b18d3fbeadacb0`。新增内容没有灌入用户资料。
- v0.3 的保存/导入/编辑链路未改，本轮运行其自动测试；未重复进行新增用户素材到磁盘的完整 UI 流程。跨电脑需要同步项目，保存不自动提交 Git。
- 新增代码是独立实现，不含 React Bits 组件源码。三方图片、字体、引擎及旧素材分别遵循来源许可；原收录授权仍待发布前审核。
- 目录：`library/signature-materials.mjs`、`library/entry.mjs`、`assets/collector-mark.svg`；构建产物 `dist/`。截图/交互记录位于忽略目录 `.showcase-qa/v05/`，最终目录图 `catalog-final.jpg`；零尺寸修复后详情 `ripple-final.jpg`。
- 用户明确选择先本地确认。预览 `http://127.0.0.1:8098/`；没有提交、推送、更新旧 PR、合并或公网部署，没有付费。仅同步个人主页项目台账，不修改主页运行资源。
