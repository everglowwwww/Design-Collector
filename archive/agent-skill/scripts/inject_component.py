#!/usr/bin/env python3
"""
Aura Component Library — 组件注入脚本

用法:
  python3 inject_component.py --library <素材库HTML> --component <组件JSON>
  python3 inject_component.py --library <素材库HTML> --component-dir <组件目录>
  python3 inject_component.py --library <素材库HTML> --list
  python3 inject_component.py --config <config.json>  --component <组件JSON>
  python3 inject_component.py --config <config.json>  --list

功能:
  1. 将组件 JSON 文件注入到 Aura Component Library HTML 的 COMPONENTS 数组中
  2. 自动检测新的 source 值并添加对应的 CSS 样式
  3. 支持批量注入（指定目录则注入目录下所有 .json 文件）
  4. --list 模式列出素材库中已有的所有组件

组件 JSON 格式:
  {
    "id": "my-component",
    "name": "组件名称",
    "desc": "一句话描述",
    "source": "external",
    "tags": ["css", "动画"],
    "preview_code": "function(container) { ... }",
    "code": "/* 用户复制的代码 */"
  }

注意: preview_code 是函数体字符串 (不含 function(container) 包裹)，
      脚本会自动包裹为 function(container) { ... }。
      如果提供的是完整函数字符串 (以 "function" 开头)，则原样使用。
"""

import argparse
import json
import os
import re
import sys
from pathlib import Path
from html.parser import HTMLParser


# ─── 已有 source 值及对应的 CSS 类名 ───
KNOWN_SOURCES = {
    'mineradio': ('source-mineradio', 'Mineradio'),
    'mychill': ('source-mychill', 'MyChill'),
    'both': ('source-both', 'Both'),
    'external': ('source-external', 'External'),
}

# 新 source 的默认颜色 (蓝色系)
NEW_SOURCE_CSS_TEMPLATE = """.source-{slug}{{background:rgba(59,130,246,.12);color:#60a5fa}}"""


def read_library(path: str) -> str:
    """读取素材库 HTML 文件"""
    with open(path, 'r', encoding='utf-8') as f:
        return f.read()


def write_library(path: str, content: str):
    """写回素材库 HTML 文件 (先备份)"""
    backup = path + '.bak'
    if os.path.exists(path):
        with open(path, 'r', encoding='utf-8') as f:
            with open(backup, 'w', encoding='utf-8') as fb:
                fb.write(f.read())
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f"  备份已保存: {backup}")


def list_components(html: str):
    """列出已有组件"""
    # 匹配 id: 'xxx' 和 name: 'xxx'
    ids = [x[1] for x in re.findall(r"\bid:\s*(['\"])(.*?)\1", html)]
    names = [x[1] for x in re.findall(r"\bname:\s*(['\"])(.*?)\1", html)]
    sources = [x[1] for x in re.findall(r"\bsource:\s*(['\"])(.*?)\1", html)]
    print(f"\n已有 {len(ids)} 个组件:\n")
    for i, (cid, name, src) in enumerate(zip(ids, names, sources)):
        print(f"  {i+1:2d}. [{src:10s}] {cid:24s} {name}")
    print()


KNOWN_TAGS = [
    'three.js', 'glsl', 'audio', '3d', 'css', 'canvas', 'svg',
    '复古', '滤镜', '字体', '玻璃', 'ui', '动画', '过渡', '背景',
    '质感', '可视化', '交互', '边框', 'webgl', 'shader', '粒子',
]

# ══════════════════════════════════════════════════════════════════════
#  Aura 设计规范常量 (Design Tokens)
#  所有值都是确定值，不是范围。组件的 preview 必须严格使用这些值。
#  脚本同时提供 generate_preview_wrapper() 来自动包裹标准外壳，
#  LLM 只需提供动效核心代码即可。
# ══════════════════════════════════════════════════════════════════════

# ── 容器 ──
DESIGN_BG_COLOR = '#101018'           # 标准背景色（12 个组件中 8 个使用）
DESIGN_CONTAINER_LAYOUT = 'display:flex;align-items:center;justify-content:center'
DESIGN_CONTAINER_SIZE = 'width:100%;height:100%'

# ── 文字 ──
DESIGN_FONT_SIZE = '13px'             # 正文字号（最高频）
DESIGN_FONT_SIZE_LG = '22px'          # 大标题（仅特殊展示用）
DESIGN_FONT_SIZE_SM = '10px'          # 辅助提示
DESIGN_TEXT_COLOR = 'rgba(255,255,255,.88)'    # 正文色（对齐 HTML --text）
DESIGN_TEXT_COLOR_SUB = 'rgba(255,255,255,.5)'   # 次要色（对齐 HTML --text2）
DESIGN_TEXT_COLOR_DIM = 'rgba(255,255,255,.28)'  # 弱提示色（对齐 HTML --text3）
DESIGN_FONT_FAMILY = 'inherit'        # 继承页面系统字体栈
DESIGN_FONT_MONO = 'monospace'        # 代码/终端风格专用

# ── 主题强调色 ──
DESIGN_ACCENT_PURPLE = '#7c6aff'          # 对齐 HTML --accent
DESIGN_ACCENT_GREEN = '#3ecfb2'           # 对齐 HTML --accent2
DESIGN_ACCENT_CRT = '#33ff33'

# ── 允许的背景色亮度上限 (用于渐变等非标准背景的兜底校验) ──
DESIGN_MAX_BG_LUMINANCE = 40

# ── 允许的字号 (px) 白名单 ──
DESIGN_ALLOWED_FONT_SIZES = {10, 12, 13, 14, 22, 24}

# ── 禁止规则 ──
EXTERNAL_RESOURCE_PATTERNS = [
    r'https?://fonts\.googleapis\.com',
    r'https?://cdn\.',
    r'https?://unpkg\.com',
    r'https?://cdnjs\.',
    r'https?://.*\.gstatic\.com',
]
GLOBAL_SIDE_EFFECTS = [
    r'document\.body\.',
    r'\balert\s*\(',
    r'\bconfirm\s*\(',
    r'\bprompt\s*\(',
]
CODE_TITLE_PATTERN = r'/\*\s*.+\s*—\s*.+\s*\*/'


def _hex_luminance(hex_color: str) -> float:
    """计算 hex 颜色的感知亮度 (ITU-R BT.601)"""
    h = hex_color.lstrip('#').lower()
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    return 0.299 * r + 0.587 * g + 0.114 * b


def generate_preview_wrapper(inner_html: str, bg: str = None) -> str:
    """
    自动包裹标准预览外壳。
    LLM 只需提供动效核心 HTML/CSS/JS（inner_html），
    此函数负责加上统一的容器背景、布局、尺寸。

    用法:
      comp['preview_code'] = generate_preview_wrapper('<canvas id="c"></canvas><script>...</script>')

    参数:
      inner_html: 动效核心代码（div/canvas/svg/script 等）
      bg: 可选自定义背景色，不传则使用标准色 #101018
    """
    background = bg or DESIGN_BG_COLOR
    return (
        f"container.innerHTML = `"
        f"<div style=\"{DESIGN_CONTAINER_SIZE};{DESIGN_CONTAINER_LAYOUT};"
        f"background:{background};overflow:hidden;position:relative\">"
        f"{inner_html}"
        f"</div>`;"
    )


def get_design_tokens_comment() -> str:
    """返回设计规范常量的可读摘要，可嵌入错误信息中帮助 LLM 修正"""
    return (
        f"设计规范: 背景={DESIGN_BG_COLOR}, "
        f"布局={DESIGN_CONTAINER_LAYOUT}, "
        f"容器={DESIGN_CONTAINER_SIZE}, "
        f"字号={DESIGN_FONT_SIZE}(正文)/{DESIGN_FONT_SIZE_SM}(辅助)/{DESIGN_FONT_SIZE_LG}(标题), "
        f"文字色={DESIGN_TEXT_COLOR}, "
        f"次要色={DESIGN_TEXT_COLOR_SUB}, "
        f"弱提示={DESIGN_TEXT_COLOR_DIM}"
    )


def validate_component(comp: dict, filename: str) -> list:
    """校验组件的格式 + 视觉设计规范一致性，返回 (errors, warnings)"""
    errors = []
    warnings = []

    # ── 必填字段 ──
    required = ['id', 'name', 'desc', 'source', 'tags', 'preview_code', 'code']
    missing = [k for k in required if k not in comp]
    if missing:
        errors.append(f"缺少必填字段: {', '.join(missing)}")
        return errors, warnings

    # ── id: kebab-case ──
    cid = comp['id']
    if not re.match(r'^[a-z0-9]+(-[a-z0-9]+)*$', cid):
        errors.append(f"id '{cid}' 不符合 kebab-case (只允许小写字母、数字、中划线)")

    # ── name: 2~20 字 ──
    name = comp['name']
    if len(name) < 2:
        errors.append(f"name 太短 ({len(name)} 字)，至少 2 字")
    if len(name) > 20:
        warnings.append(f"name 较长 ({len(name)} 字)，建议 ≤20 字")

    # ── desc: 10~120 字 ──
    desc = comp['desc']
    if len(desc) < 10:
        errors.append(f"desc 太短 ({len(desc)} 字)，至少 10 字")
    if len(desc) > 120:
        errors.append(f"desc 过长 ({len(desc)} 字)，上限 120 字")
    elif len(desc) > 80:
        warnings.append(f"desc 较长 ({len(desc)} 字)，建议 ≤60 字")

    # ── tags: 非空，≤6 ──
    tags = comp['tags']
    if not isinstance(tags, list) or len(tags) == 0:
        errors.append("tags 必须是非空数组")
    elif len(tags) > 6:
        warnings.append(f"tags 有 {len(tags)} 个，建议 ≤6 个")
    else:
        unknown = [t for t in tags if t not in KNOWN_TAGS]
        if unknown:
            warnings.append(f"新标签 {unknown}，将自动添加到筛选栏")

    # ── source: 非空字符串 ──
    source = comp['source']
    if not isinstance(source, str) or len(source) == 0:
        errors.append("source 必须是非空字符串")

    # ── preview_code: 设计规范校验 ──
    preview = comp['preview_code']
    if not isinstance(preview, str) or len(preview.strip()) < 10:
        errors.append("preview_code 过短，无法生成有效预览")
    else:
        # 禁止: 外部资源
        for pat in EXTERNAL_RESOURCE_PATTERNS:
            if re.search(pat, preview):
                errors.append(f"preview 引用了外部资源 (匹配: {pat})，预览必须自包含")
                break
        # 禁止: 全局副作用
        for pat in GLOBAL_SIDE_EFFECTS:
            if re.search(pat, preview):
                errors.append(f"preview 含全局副作用 (匹配: {pat})，禁止修改 body 或弹窗")
                break

        # 设计规范: 背景色
        bg_hex = re.findall(r'background\s*:\s*(#[0-9a-fA-F]{6})', preview)
        if bg_hex:
            for bg in bg_hex:
                lum = _hex_luminance(bg)
                if lum > DESIGN_MAX_BG_LUMINANCE:
                    errors.append(
                        f"preview 背景色 {bg} 亮度={lum:.0f}，超过上限 {DESIGN_MAX_BG_LUMINANCE}。"
                        f"请使用标准背景色 {DESIGN_BG_COLOR}"
                    )
                    break
        else:
            has_bg = 'background' in preview or 'background-color' in preview
            if not has_bg:
                errors.append(
                    f"preview 未设置背景色。"
                    f"请使用标准背景色 background:{DESIGN_BG_COLOR}"
                )

        # 设计规范: 字号白名单
        font_sizes = re.findall(r'font-size\s*:\s*(\d+)px', preview)
        for fs_str in font_sizes:
            fs = int(fs_str)
            if fs not in DESIGN_ALLOWED_FONT_SIZES:
                errors.append(
                    f"preview 字号 {fs}px 不在设计规范白名单 {sorted(DESIGN_ALLOWED_FONT_SIZES)} 中。"
                    f"正文用 {DESIGN_FONT_SIZE}，辅助用 {DESIGN_FONT_SIZE_SM}，标题用 {DESIGN_FONT_SIZE_LG}"
                )
                break

        # 设计规范: 文字颜色 (不允许纯 color:white / color:#fff / color:#ffffff)
        if re.search(r'color\s*:\s*(white|#fff(?:fff)?)[;"\s]', preview, re.I):
            warnings.append(
                f"preview 文字颜色建议使用 {DESIGN_TEXT_COLOR} 而非纯白，"
                f"保持与其他组件一致的透明度层次"
            )

        # 设计规范: 全宽容器
        flat = preview.replace(' ', '')
        if 'width:100%' not in flat:
            errors.append(
                f"preview 缺少 width:100%。"
                f"外层容器必须使用 {DESIGN_CONTAINER_SIZE}"
            )
        if 'height:100%' not in flat:
            errors.append(
                f"preview 缺少 height:100%。"
                f"外层容器必须使用 {DESIGN_CONTAINER_SIZE}"
            )

        # 设计规范: flex 居中布局
        if 'display:flex' not in flat and 'display: flex' not in preview:
            # Canvas 组件可能不用 flex，给警告而非错误
            if '<canvas' not in preview.lower():
                errors.append(
                    f"preview 缺少 flex 居中布局。"
                    f"请使用 {DESIGN_CONTAINER_LAYOUT}"
                )
            else:
                warnings.append(
                    f"Canvas 组件建议外层仍用 flex 居中包裹"
                )

        # 设计规范: 禁止声明 font-family (应继承页面字体栈)
        if re.search(r'font-family\s*:', preview):
            # 允许 monospace (终端/CRT 风格)
            ff_values = re.findall(r'font-family\s*:\s*([^;"]+)', preview)
            for ff in ff_values:
                if 'monospace' not in ff.lower():
                    errors.append(
                        f"preview 不应声明 font-family ('{ff.strip()}')，"
                        f"应继承页面系统字体栈。仅终端/CRT 风格允许使用 monospace"
                    )
                    break

    # ── code: 长度 + 标题注释 ──
    code = comp['code']
    if not isinstance(code, str) or len(code.strip()) < 20:
        errors.append("code 过短，无法作为可复用代码")
    else:
        if not re.search(CODE_TITLE_PATTERN, code):
            warnings.append(
                "code 开头建议用 /* 组件名 — 技术标签 */ 格式的标题注释"
            )

    return errors, warnings


def load_component_json(path: str) -> dict:
    """加载、校验组件 JSON，校验不通过则退出"""
    with open(path, 'r', encoding='utf-8') as f:
        comp = json.load(f)

    filename = os.path.basename(path)
    errors, warnings = validate_component(comp, filename)

    # 打印警告
    for w in warnings:
        print(f"  ⚠ 警告: {w}")

    # 有错误则中止
    if errors:
        for e in errors:
            print(f"  ✗ 错误: {e}")
        print(f"  组件 '{filename}' 校验未通过，请修正后重试。")
        sys.exit(1)

    if warnings:
        print(f"  校验通过 (有 {len(warnings)} 个建议)")
    else:
        print(f"  校验通过")

    return comp


def format_component_js(comp: dict) -> str:
    """将组件 dict 格式化为 JS 对象字符串"""
    # 处理 preview 函数
    preview = comp['preview_code']
    if not preview.strip().startswith('function'):
        preview = f"function(container) {{\n    {preview}\n  }}"

    # 转义 code 中的反引号
    code = comp['code'].replace('\\', '\\\\').replace('`', '\\`').replace('${', '\\${')

    # tags 数组
    tags_str = json.dumps(comp['tags'], ensure_ascii=False)

    js = f"""
{{
  id: {json.dumps(comp["id"], ensure_ascii=False)},
  name: {json.dumps(comp["name"], ensure_ascii=False)},
  desc: {json.dumps(comp["desc"], ensure_ascii=False)},
  source: {json.dumps(comp["source"], ensure_ascii=False)},
  tags: {tags_str},
  status: 'ready',
  preview: {preview},
  code: `{code}`
}}"""
    return js


def check_duplicate(html: str, comp_id: str) -> bool:
    """检查组件 ID 是否已存在"""
    return bool(re.search(r"\bid:\s*(['\"])" + re.escape(comp_id) + r"\1", html))


def registry_path(path: str) -> str:
    """Resolve the external registry without changing legacy HTML callers."""
    if Path(path).suffix.lower() not in ('.html', '.htm'):
        return path

    class RegistryParser(HTMLParser):
        source = None

        def handle_starttag(self, tag, attrs):
            attrs = dict(attrs)
            if tag == 'script' and 'data-component-registry' in attrs:
                self.source = attrs.get('src')

    parser = RegistryParser()
    parser.feed(read_library(path))
    if not parser.source:
        return path
    root = Path(path).resolve().parent
    candidate = (root / parser.source).resolve()
    if candidate.parent != root or candidate.suffix != '.js':
        raise ValueError('组件注册表必须是素材库目录中的 JS 文件')
    return str(candidate)


def inject_source_css(html: str, source: str) -> str:
    """如果是新的 source，添加 CSS 样式"""
    if source in KNOWN_SOURCES:
        # 检查 CSS 类是否已在 HTML 中
        css_class = KNOWN_SOURCES[source][0]
        if css_class in html:
            return html  # 已有样式

    slug = re.sub(r'[^a-z0-9]', '-', source.lower())
    css_class = f'source-{slug}'

    if css_class in html:
        return html  # 已有样式

    # 在 .source-both 后面添加新样式
    anchor = '.source-both{'
    if anchor not in html:
        anchor = '.source-mychill{'
    if anchor not in html:
        return html  # 找不到插入点，跳过

    # 找到 anchor 行的结尾
    idx = html.index(anchor)
    end = html.index('}', idx) + 1
    new_css = f"\n.{css_class}{{background:rgba(59,130,246,.12);color:#60a5fa}}"
    html = html[:end] + new_css + html[end:]

    # 同时在渲染逻辑中添加对新 source 的支持
    # 找到 sourceClass 和 sourceLabel 的三元运算
    # 原始: comp.source === 'both' ? 'source-both' : comp.source === 'mineradio' ? 'source-mineradio' : 'source-mychill'
    # 改为通用方案: 在末尾添加 fallback
    old_source_logic = "comp.source === 'mineradio' ? 'source-mineradio' : 'source-mychill'"
    new_source_logic = f"comp.source === 'mineradio' ? 'source-mineradio' : comp.source === 'mychill' ? 'source-mychill' : 'source-' + comp.source.toLowerCase().replace(/[^a-z0-9]/g, '-')"

    if old_source_logic in html:
        html = html.replace(old_source_logic, new_source_logic)

    old_label_logic = "comp.source === 'mineradio' ? 'Mineradio' : 'MyChill'"
    new_label_logic = "comp.source === 'mineradio' ? 'Mineradio' : comp.source === 'mychill' ? 'MyChill' : comp.source.charAt(0).toUpperCase() + comp.source.slice(1)"

    if old_label_logic in html:
        html = html.replace(old_label_logic, new_label_logic)

    print(f"  新增 source 样式: .{css_class}")
    return html


def inject_component(html: str, comp_js: str) -> str:
    """将组件 JS 对象插入到 COMPONENTS 数组末尾"""
    # 找到 COMPONENTS 数组的闭合 ];
    # 策略: 找到最后一个组件的 } 和 ]; 之间的位置
    # 匹配模式: 在 code: ` ... ` 之后的 } 和 ]; 之间
    pattern = r"(\ncode:\s*`[^`]*`\s*\n\})\s*\n\];"
    match = re.search(pattern, html)

    if not match:
        # 备用策略: 找 ]; 前最近的 }
        arr_end = html.rfind('];')
        if arr_end == -1:
            print("  错误: 找不到 COMPONENTS 数组的结尾")
            sys.exit(1)
        # 往前找最近的 }
        last_brace = html.rfind('}', 0, arr_end)
        if last_brace == -1:
            print("  错误: 找不到组件对象的结尾")
            sys.exit(1)
        # 在 } 后面插入 , + 新组件
        insert_pos = last_brace + 1
        html = html[:insert_pos] + ',\n' + comp_js + '\n' + html[insert_pos:]
    else:
        # 在最后一个 } 后插入
        end_pos = match.end() - 2  # 跳过 ];
        insert_point = html.rfind('}', 0, end_pos) + 1
        html = html[:insert_point] + ',\n' + comp_js + '\n' + html[insert_point:]

    return html


def resolve_library_path(args) -> str:
    """从 --library 或 --config 中解析素材库路径"""
    if args.library:
        return args.library
    if args.config:
        if not os.path.exists(args.config):
            print(f"错误: 配置文件不存在: {args.config}")
            sys.exit(1)
        with open(args.config, 'r', encoding='utf-8') as f:
            config = json.load(f)
        path = config.get('library_path')
        if not path:
            print("错误: config.json 中没有 library_path 字段")
            sys.exit(1)
        return path
    # 没有指定任何路径来源
    print("错误: 需要指定 --library 或 --config")
    sys.exit(1)


def main():
    parser = argparse.ArgumentParser(description='Aura Component Library 组件注入工具')
    parser.add_argument('--library', help='素材库 HTML 文件路径')
    parser.add_argument('--config', help='配置文件路径 (JSON, 含 library_path 字段)')
    parser.add_argument('--component', help='单个组件 JSON 文件路径')
    parser.add_argument('--component-dir', help='组件 JSON 文件所在目录（批量注入）')
    parser.add_argument('--list', action='store_true', help='列出已有组件')
    parser.add_argument('--dry-run', action='store_true', help='只检查不实际写入')
    args = parser.parse_args()

    if not args.library and not args.config:
        print("错误: 需要指定 --library 或 --config 来定位素材库文件")
        sys.exit(1)

    library_path = resolve_library_path(args)

    if not os.path.exists(library_path):
        print(f"错误: 素材库文件不存在: {library_path}")
        print("请确认路径正确。不要自行新建素材库，以免丢失已有组件。")
        sys.exit(1)

    library_path = registry_path(library_path)

    html = read_library(library_path)

    if args.list:
        list_components(html)
        return

    if not args.component and not args.component_dir:
        print("错误: 需要指定 --component 或 --component-dir")
        sys.exit(1)

    # 收集要注入的组件
    json_files = []
    if args.component:
        json_files.append(args.component)
    if args.component_dir:
        for f in sorted(Path(args.component_dir).glob('*.json')):
            json_files.append(str(f))

    if not json_files:
        print("没有找到组件 JSON 文件")
        return

    print(f"\n准备注入 {len(json_files)} 个组件到 {library_path}\n")

    injected = 0
    skipped = 0

    for jf in json_files:
        print(f"处理: {os.path.basename(jf)}")
        comp = load_component_json(jf)

        if check_duplicate(html, comp['id']):
            print(f"  跳过: 组件 '{comp['id']}' 已存在")
            skipped += 1
            continue

        # 添加 source CSS (如果需要)
        html = inject_source_css(html, comp['source'])

        # 格式化并注入
        comp_js = format_component_js(comp)
        html = inject_component(html, comp_js)
        print(f"  注入成功: {comp['name']} ({comp['id']})")
        injected += 1

    if not args.dry_run and injected > 0:
        write_library(library_path, html)

    print(f"\n完成: 注入 {injected} 个，跳过 {skipped} 个")
    if args.dry_run:
        print("(dry-run 模式，未实际写入)")


if __name__ == '__main__':
    main()
