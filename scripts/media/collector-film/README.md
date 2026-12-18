# Design Collector · 宣传片与图集制作

[展示 SOP](../../../docs/PRODUCT_SHOWCASE_SOP.md)记录创作方法，[交付说明](../../../docs/PORTFOLIO.md)记录选片、GIF 和打包。以下命令在项目根目录执行。输出进入 `.showcase-qa/`，同名试渲染会被替换。正式素材和归档目录独立保留。

## 橙色版

原制作环境为 macOS、Chrome、Node.js、Python 3（NumPy、Pillow）、FFmpeg，使用 Helvetica Neue、Menlo 和苹方。渲染依赖可放在独立目录，避免更改应用依赖。

```sh
tools_dir=$(mktemp -d)
npm install --prefix "$tools_dir" playwright-core@1.66.1 three@0.187.0 esbuild@0.28.2
export COLLECTOR_MEDIA_MODULES="$tools_dir/package.json"
export COLLECTOR_FFMPEG="$(command -v ffmpeg)"
```

1. 运行 `node scripts/media/collector-film/cut2/render.mjs --proof`，先看 `.showcase-qa/cut2/` 下每秒四帧的镜头小样。
2. 用 `score.py` 生成原创立体声轨，再按 60 fps 渲染 720 帧。下方命令保留原片音轨，另存网页规格。
3. 图集使用同一场景的灯光和几何。第 1 张来自封面，后 4 张由 `gallery/plates.js` 独立排版。只想复做图集时，可将定稿的两张 `01-cover` 分别复制成工作目录中的 `cover.png` 和 `cover.webp`，直接运行最后一行。

```sh
python3 scripts/media/collector-film/cut2/score.py
node scripts/media/collector-film/cut2/render.mjs
(
  cd .showcase-qa/作品集试样/橙色版 || exit 1
  "$COLLECTOR_FFMPEG" -y -i Design-Collector.mp4 -vf scale=1440:900:flags=lanczos \
    -c:v libx264 -crf 19 -preset medium -pix_fmt yuv420p -colorspace bt709 \
    -color_primaries bt709 -color_trc bt709 -movflags +faststart -c:a copy Design-Collector-web.mp4
  python3 -c "from PIL import Image; Image.open('cover.png').save('cover.webp', lossless=True, method=5)"
)
node scripts/media/collector-film/gallery/render.mjs
```

脚本从 Chrome Knot 的组件代码提取场景。若组件实现或目录数据变动，先核对形态、光照、条目数和相应文案，再审片和选图。

## 初版与 Forma

`node scripts/media/collector-film/render.mjs` 生成初版无声片及五张 JPG。`node scripts/media/collector-film/poster.mjs` 生成独立可交互的 Forma 海报。两者输出到 `.showcase-qa/作品集试样/`。离线携带时请把 `Forma.html` 和备用图 `05-remix.jpg` 放在一起。海报是基于组件独立制作的应用示例。
