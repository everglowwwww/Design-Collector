# 组件 JSON 规范

注入脚本接受的 JSON 文件格式。每个 JSON 文件描述一个组件。

## 完整字段

```json
{
  "id": "ripple-click",
  "name": "点击涟漪效果",
  "desc": "点击时从触点扩散的圆形水波，Material Design 风格，纯 CSS + JS。",
  "source": "external",
  "tags": ["css", "交互", "动画"],
  "preview_code": "container.innerHTML = '...'; // 或 完整的 function(container) { ... }",
  "code": "/* 用户复制的完整代码 */"
}
```

## 字段说明

| 字段 | 类型 | 必填 | 说明 |
|-----|------|------|------|
| id | string | 是 | kebab-case 唯一标识，如 `ripple-click` |
| name | string | 是 | 中文展示名，简短 |
| desc | string | 是 | 一句话描述效果和技术，不超过 60 字 |
| source | string | 是 | 来源标记（见下表） |
| tags | string[] | 是 | 技术标签数组 |
| preview_code | string | 是 | 预览函数。两种写法都行：函数体字符串（脚本自动包裹 `function(container){...}`），或完整函数字符串 |
| code | string | 是 | 可复制的完整代码 |

## source 值对照

| 值 | 颜色 | 场景 |
|----|------|------|
| mineradio | 紫色 | Mineradio 项目 |
| mychill | 绿色 | MyChill 项目 |
| both | 黄色 | 两个项目共用 |
| external | 蓝色 | 外部网站 |
| 自定义 | 蓝色 | 具体来源名 |

## preview_code 编写要点

- 容器 `container` 是一个宽 100%、高 200px 的 div
- 不要依赖外部资源（CDN 字体、远程图片）
- 动画用 `requestAnimationFrame` 循环
- Canvas 的 DPR：`cv.width = container.clientWidth * 2`
- 需要交互触发的效果，用自动模拟代替

## 示例 JSON 文件

```json
{
  "id": "gradient-border",
  "name": "渐变发光边框",
  "desc": "conic-gradient 旋转 + 伪元素遮罩实现的动态渐变边框，纯 CSS。",
  "source": "external",
  "tags": ["css", "动画", "边框"],
  "preview_code": "container.innerHTML = '<div style=\"width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#101018\"><div style=\"position:relative;width:160px;height:100px;border-radius:16px;overflow:hidden\"><div style=\"position:absolute;inset:-2px;background:conic-gradient(from var(--a,0deg),#7c6aff,#3ecfb2,#ef4444,#7c6aff);animation:spin 3s linear infinite;border-radius:inherit\" id=\"gb\"></div><div style=\"position:absolute;inset:2px;background:#101018;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:13px;color:rgba(255,255,255,.7)\">Gradient Border</div></div></div><style>@keyframes spin{to{--a:360deg}}@property --a{syntax:\"<angle>\";initial-value:0deg;inherits:false}</style>';",
  "code": "/* 渐变发光边框 — 纯 CSS */\n\n@property --angle {\n  syntax: '<angle>';\n  initial-value: 0deg;\n  inherits: false;\n}\n\n.gradient-border {\n  position: relative;\n  border-radius: 16px;\n  overflow: hidden;\n}\n\n.gradient-border::before {\n  content: '';\n  position: absolute;\n  inset: -2px;\n  background: conic-gradient(from var(--angle), #7c6aff, #3ecfb2, #ef4444, #7c6aff);\n  border-radius: inherit;\n  animation: rotateBorder 3s linear infinite;\n}\n\n.gradient-border::after {\n  content: '';\n  position: absolute;\n  inset: 2px;\n  background: var(--bg, #101018);\n  border-radius: calc(16px - 2px);\n}\n\n@keyframes rotateBorder {\n  to { --angle: 360deg; }\n}"
}
```
