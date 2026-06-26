# Design-Collector

用于收集并复现网页的动态效果。

Design-Collector（又名 Aura Collector / 组件收集器）是一个动效组件采集工具。它能从任意网站、GitHub 仓库、CodePen、截图或代码片段中识别视觉动效，将其拆解为独立可复用的代码组件，并自动注入到 Aura Component Library 素材库中。

## 项目结构

```
Design-Collector/
├── SKILL.md                         # CatPaw Skill 主文件（定义完整工作流）
├── config.json                      # 配置文件（素材库路径）
├── library/
│   └── component-library.html       # Aura Component Library 素材库主页面
├── engine/
│   └── ParticleCoverSystem.js       # 3D 粒子封面引擎（Three.js）
├── demos/
│   ├── demo1-gallery.html           # 摄影画廊 Demo
│   ├── demo2-profile.html           # 个人主页 Hero Demo
│   └── demo3-mic.html               # 麦克风实时驱动 Demo
├── scripts/
│   └── inject_component.py          # 组件注入脚本（校验 + 写入）
└── references/
    └── component-json-spec.md       # 组件 JSON 格式规范
```

## 核心能力

**素材库（library/component-library.html）** 是一个自包含的单页面应用，目前收录了 12 个动效组件，涵盖 CSS 动画、Canvas 2D、SVG 滤镜、WebGL 等技术栈。页面特性包括：

- Bento Grid 混合布局（hero 大卡 / wide 宽卡 / 标准卡）
- 实时预览——每张卡片内嵌可运行的动效 demo
- 标签筛选 + 搜索
- 一键复制代码 + 代码弹窗查看
- Atmosphere 氛围层（noise 纹理 + 漂浮光球）
- 鼠标 spotlight 追踪、交错入场动画
- `prefers-reduced-motion` 无障碍兼容

**注入脚本（scripts/inject_component.py）** 自动将新组件写入素材库，内置设计规范校验（背景色、字号白名单、文字颜色层次等），防止风格不一致。

**粒子引擎（engine/ParticleCoverSystem.js）** 是从 Mineradio 项目提取的可复用 3D 粒子系统，基于 Three.js，支持图片粒子化、音频驱动、鼠标交互、Bloom 辉光等。三个 demo 展示了不同的应用场景。

## 已收录组件

| 组件 | 技术 | 来源 |
|------|------|------|
| 3D 粒子封面系统 | Three.js / GLSL | Mineradio |
| CRT 显示器效果 | CSS | MyChill |
| 点阵字体渲染器 | Canvas 2D | MyChill |
| SVG 玻璃色散滤镜 | SVG Filter | Mineradio |
| 玻璃拟态系统 | CSS | Mineradio |
| EQ 均衡器动画 | CSS | MyChill |
| 3D 呼吸悬浮 | CSS | MyChill |
| 音频频谱柱状图 | Canvas / Web Audio | Both |
| 页面过渡动画 | CSS | MyChill |
| 背景纹理叠加 | CSS | MyChill |
| 渐变发光边框 | CSS | External |
| 脉冲呼吸点 | CSS | External |

## 添加新组件

准备一个组件 JSON 文件（格式见 `references/component-json-spec.md`），然后运行：

```bash
python3 scripts/inject_component.py \
  --library library/component-library.html \
  --component /path/to/your-component.json
```

批量注入整个目录：

```bash
python3 scripts/inject_component.py \
  --library library/component-library.html \
  --component-dir /path/to/components/
```

查看已有组件列表：

```bash
python3 scripts/inject_component.py \
  --library library/component-library.html \
  --list
```

## 作为 CatPaw Skill 使用

本项目同时是一个 CatPaw Desk AI Skill。安装后，对 AI 说"帮我提取这个网站的动效"、"把这个效果加到素材库"、"组件收集器"等即可触发自动采集流程。

## License

MIT
