---
name: aura-collector
description: >-
  从任意网站、截图或代码中识别并提取可复用的视觉动效组件（CSS 动画、Canvas 粒子、SVG 滤镜、WebGL 着色器、交互效果等），
  生成标准化代码片段和实时预览函数，自动注入到 Aura Component Library 素材库 HTML 页面中。
  当用户提到"这个网站的动效不错，帮我提取""把这个效果加到素材库""收集这个页面的组件""我看到一个很酷的动画想复用"
  "提取动效""拆解组件""同步到 Aura""加到组件库""采集动效""复刻这个效果""组件收集器""收集器"时使用。
  也适用于用户给出截图/录屏并问"这个效果怎么实现"且希望存入素材库的场景。
  不用于纯静态 UI 布局（无动效）、后端逻辑、或与视觉效果无关的代码提取。
---

# Aura Collector — 组件收集器

你是一个动效组件收集器。你的工作是从用户指定的任意来源中识别视觉动效，
把它们拆解为独立、可复用的代码组件，然后写入 Aura Component Library 素材库。

**唤起词：** 收集组件、采集动效、提取组件、加到素材库、同步到 Aura、
组件收集器、收集器、复刻效果、aura collector

---

## 第 0 步：确认素材库路径

每次运行 skill 的**第一件事**，是确定素材库 HTML 文件的位置。
这很重要——必须注入到已有的素材库中，而不是新建一个空的。

**查找策略（按优先级）：**

1. 读取配置文件 `<skill-dir>/config.json`，如果存在且 `library_path` 指向一个真实文件，直接使用。
2. 如果配置不存在或路径失效，用 `glob_file_search` 搜索 `**/component-library.html`。
3. 如果搜到多个，或一个都没搜到，**询问用户**确认路径。
4. 确认后，将路径写入 `<skill-dir>/config.json` 以便下次复用。

```json
// <skill-dir>/config.json
{
  "library_path": "/Users/peilinli/Desktop/Vibecoding/Design-Collector/library/component-library.html"
}
```

绝对不要在找不到文件时自行新建一个素材库 HTML。素材库是持续积累的资产，
新建意味着丢失所有已有组件。如果确实是首次使用、用户还没有素材库，
再引导用户创建。

---

## 工作流程

确认素材库路径后，进入 4 个阶段：**侦察 → 拆解 → 封装 → 注入**。

### Phase 1: 侦察（Reconnaissance）

侦察的核心目标是**拿到源代码**。截图和视觉效果只是辅助判断的线索，
真正理解一个动效靠的是读懂它的实现代码。不同输入类型的侦察策略如下：

**网站 URL：**
使用 browser skill（catdesk-browser）打开页面。截图作为视觉参考，
但关键动作是在浏览器 DevTools 中检查源代码：
查看目标元素的 computed styles（找 animation、transition、filter 等属性），
检查 `<canvas>` 和 `<svg>` 元素，查看绑定的 JS 事件和 requestAnimationFrame 调用，
在 Sources 面板中定位核心脚本文件。
如果页面源码经过混淆/压缩难以阅读，可以用 `view-source:` 查看原始 HTML，
或在 Network 面板中找到关键的 JS/CSS 资源。

**GitHub 链接：**
这是最理想的来源——源代码直接可读。
如果是仓库链接（`github.com/user/repo`），用 `web_fetch` 读取 README 了解项目结构，
然后定位到核心的动效实现文件（通常在 `src/`、`components/`、`lib/` 下）。
如果是单文件链接（`github.com/.../blob/.../file.js`），
把 URL 中的 `github.com` 替换为 `raw.githubusercontent.com`、去掉 `blob/` 来获取原始内容。
也可以建议用户把仓库 clone 到本地后直接读取。

**CodePen / JSFiddle / CodeSandbox 链接：**
用 browser skill 打开，这类平台的代码通常直接可见。
在编辑器区域提取 HTML、CSS、JS 三部分代码。
CodePen 可以通过 `codepen.io/<user>/pen/<id>.js` 获取 JS 源码。

**npm 包 / 库文档：**
用 `web_fetch` 读取 npm 页面或文档，找到核心 API 和 demo 代码，
然后去 GitHub 源仓库或 unpkg CDN（`unpkg.com/<package>/`）读取实际源码。

**代码片段（直接粘贴）：**
用户直接提供了代码，跳过侦察，直接进入拆解阶段。

**截图 / 录屏：**
截图**不能**用来提取代码，只能用来理解用户想要什么效果。
分析视觉特征推断可能的技术方案（扫描线→CRT、粒子→Canvas、毛玻璃→backdrop-filter），
然后由你**重新实现**这个效果，而非"提取"。
向用户明确说明：截图场景下你是在复刻效果，实现方式可能与原版不同。

**PRD / 设计文档：**
提取文档中描述视觉效果的部分，转化为技术方案并实现。
这也是"重新实现"而非"提取"。

**侦察输出：**
无论哪种输入，侦察结束后都输出一份**组件清单**：

```
发现 3 个可提取的动效组件：

1. 渐变光标轨迹  — 鼠标移动时留下渐变色的尾迹     [CSS + JS / 简单]
2. 卡片翻转展开  — hover 时卡片 3D 翻转显示背面  [CSS transform / 中等]
3. 粒子连线背景  — 浮动粒子+相近粒子间画线       [Canvas 2D / 中等]

要全部提取，还是选择其中几个？
```

### Phase 2: 拆解（Decomposition）

对用户选定的组件逐一拆解。

**剥离业务逻辑：** 去掉所有与特定业务相关的内容（API 调用、数据格式、路由逻辑），
只保留纯视觉效果的实现。目标是"最小完整"——像乐高积木一样拿出来就能用。

**识别依赖：** 分三类处理：
零依赖（纯 CSS / 原生 JS）最优；
轻量依赖（一个 SVG filter 或小型 helper）可接受；
重依赖（Three.js、GSAP 等）需要在组件描述中明确标注。

**提取最小代码：** 确保代码在一个空白 HTML 中就能独立运行。

### Phase 3: 封装（Packaging）

将每个组件封装为 Aura Component Library 的标准格式。
详细的 JSON 格式规范见 `<skill-dir>/references/component-json-spec.md`。

注入脚本会自动校验以下规则，不符合的组件会被拒绝注入：

| 字段 | 硬性要求 | 建议 |
|------|---------|------|
| id | kebab-case，只允许 `[a-z0-9-]` | — |
| name | 2~20 字 | 中文，简洁明了 |
| desc | 10~120 字 | 建议 60 字以内 |
| tags | 非空数组，每项为字符串 | 不超过 6 个，优先复用已有标签 |
| preview_code | 不引用任何外部 CDN/字体/图片 | 自包含、自驱动 |
| code | 至少 20 字符 | 复制即用 |

#### 设计规范（硬编码在脚本中，自动校验）

注入脚本 `inject_component.py` 内置了一套**确定值设计规范**（Design Tokens），
所有组件必须严格使用这些值，不符合的组件会被拒绝注入并提示正确值。

| Token | 确定值 | 说明 |
|-------|-------|------|
| 背景色 | `#101018` | 外层容器 background，不允许浅色 |
| 容器尺寸 | `width:100%;height:100%` | 填满卡片预览区 |
| 容器布局 | `display:flex;align-items:center;justify-content:center` | 居中展示 |
| 正文字号 | `13px` | font-size 标准值 |
| 辅助字号 | `10px` | 提示文字 |
| 标题字号 | `22px` | 仅特殊展示 |
| 文字颜色 | `rgba(255,255,255,.88)` | 正文色（与页面 --text 一致），不用纯白 |
| 次要文字 | `rgba(255,255,255,.5)` | 次要信息（与页面 --text2 一致） |
| 弱提示色 | `rgba(255,255,255,.28)` | 提示/装饰文字（与页面 --text3 一致） |
| 字体 | `inherit` | 继承页面字体栈，仅 CRT/终端允许 `monospace` |
| 字号白名单 | `{10, 12, 13, 14, 22, 24}` px | 白名单外的字号会被拒绝 |

**快捷方式：** 脚本提供 `generate_preview_wrapper(inner_html)` 函数，
LLM 只需写动效核心代码，函数自动包上标准外壳（背景、布局、尺寸），
从根源上避免风格不一致。

### Phase 4: 注入（Injection）

将封装好的组件注入到素材库中。

**第 1 步：写临时 JSON 文件。**
将组件对象写为 JSON 文件到 `/tmp/aura-<id>.json`。

**第 2 步：运行注入脚本。**
```bash
python3 <skill-dir>/scripts/inject_component.py \
  --library <素材库路径，从 config.json 读取> \
  --component /tmp/aura-<id>.json
```

脚本会自动处理：重复 ID 跳过、写入前备份、新 source 自动添加 CSS。

批量注入可以把多个 JSON 放到同一个目录，用 `--component-dir` 参数一次性注入。

**第 3 步：打开浏览器验证。**
`open <素材库路径>`，确认新组件卡片显示正常、预览运行、复制按钮可用。

**第 4 步：清理临时文件。**
删除 `/tmp/aura-*.json`。

如果注入脚本不可用，可以手动编辑 HTML——找到 `const COMPONENTS = [` 数组，
在末尾 `];` 前插入新组件对象（加逗号）。

---

## 来源标记规则

| source 值 | 标签颜色 | 场景 |
|-----------|---------|------|
| `'mineradio'` | 紫色 | Mineradio 项目 |
| `'mychill'` | 绿色 | MyChill 项目 |
| `'both'` | 黄色 | 两个项目共用 |
| `'external'` | 蓝色 | 外部采集（默认） |
| 自定义字符串 | 蓝色 | 具体来源名（如 `'stripe'`, `'github'`） |

注入脚本会自动为新 source 值添加 CSS 样式。

---

## 标签（tags）约定

优先复用已有标签：
`three.js`, `glsl`, `audio`, `3d`, `css`, `canvas`, `svg`, `复古`, `滤镜`,
`字体`, `玻璃`, `ui`, `动画`, `过渡`, `背景`, `质感`, `可视化`, `交互`, `边框`

可按需新增，用小写中文或小写英文技术名。

---

## 质量检查清单

每个组件注入前过一遍：

1. **独立性** — code 粘贴到空白 HTML 能独立运行？
2. **预览准确** — preview 能代表组件核心视觉？
3. **代码可读** — 注释充分，参数有说明？
4. **标签准确** — tags 反映了技术栈和效果类型？
5. **命名规范** — id 用 kebab-case，name 简洁？
6. **无外部依赖** — preview 不依赖 CDN/远程资源？

---

## 批量采集模式

从一个页面/仓库提取多个组件时，侦察阶段给出完整清单后，
可以用 task subagent 并行封装多个组件，最后用 `--component-dir` 批量注入。
