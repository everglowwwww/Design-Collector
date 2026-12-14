import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { parseHTML } from 'linkedom';

const { Resvg } = createRequire(import.meta.url)(process.argv[2]);
const { document } = parseHTML(readFileSync(new URL('./logo-directions.html', import.meta.url), 'utf8'));
const colors = { bg: '#100f15', panel: '#17151d', line: '#34303e', ink: '#f0eef5', accent: '#b18af7', dim: '#aaa6b4' };
const options = [
  ['A', '归档匣', 'archive', '一张素材卡，放进自己的收藏匣。', '最直观；工具感更强，品牌独特性稍弱。'],
  ['B', 'C 形藏夹', 'c-pocket', 'Collector 的 C，接住一块素材。', '延续当前方向；更简洁，但语义稍抽象。'],
  ['C', '收藏叠片', 'layers', '层叠卡片与书签，表达留下值得复用的素材。', '贴近素材库；小尺寸细节相对更多。'],
  ['D', 'DC 连字', 'monogram', 'Design / Collector 首字母组合。', '品牌感直接；无法仅凭图形理解收藏功能。']
];
function logo(id, x, y, size, mono = false, light = false) {
  const symbol = document.getElementById(id).cloneNode(true);
  const ink = light ? '#19171e' : colors.ink, bg = light ? '#e9e8ed' : colors.panel;
  for (const path of symbol.querySelectorAll('path')) {
    for (const attr of ['fill', 'stroke']) {
      const value = path.getAttribute(attr);
      if (value === 'currentColor') path.setAttribute(attr, ink);
      if (value === 'var(--accent)') path.setAttribute(attr, mono ? ink : colors.accent);
      if (value === '#100f15' || value === 'var(--paper,#100f15)') path.setAttribute(attr, bg);
    }
  }
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${symbol.getAttribute('viewBox')}">${symbol.innerHTML}</svg>`;
}
const text = (x, y, content, size = 13, fill = colors.dim, weight = 400) => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${weight}">${content}</text>`;
const plates = options.map(([letter, title, id, explanation, risk], i) => {
  const x = 32 + i % 2 * 578, y = 94 + Math.floor(i / 2) * 326;
  return `<g transform="translate(${x} ${y})">
    <rect width="558" height="306" rx="8" fill="${colors.panel}" stroke="${colors.line}"/>
    ${text(20, 31, letter, 13, colors.accent, 550)}${text(48, 32, title, 17, colors.ink, 550)}
    ${logo(id, 68, 64, 92)}${logo(id, 253, 78, 64, true)}
    <rect x="420" y="70" width="76" height="76" rx="4" fill="#e9e8ed"/>${logo(id, 432, 82, 52, true, true)}
    <path d="M20 183H538M20 231H538" stroke="${colors.line}"/>
    ${logo(id, 21, 195, 23)}${text(53, 212, 'Design Collector', 13, colors.ink, 550)}
    ${logo(id, 459, 198, 16)}${logo(id, 500, 194, 24)}
    ${text(20, 259, explanation, 13, '#c9c4d2')}${text(20, 283, risk, 12)}
  </g>`;
}).join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="790" viewBox="0 0 1200 790">
<rect width="1200" height="790" fill="${colors.bg}"/>
<g font-family="Inter, PingFang SC, sans-serif" letter-spacing="0">
${text(32, 45, 'Design Collector · Logo 方向', 23, colors.ink, 550)}
${text(32, 70, '同一配色与字标，比较图形、单色和小尺寸；当前网页暂不替换。', 13)}
${plates}
${text(32, 767, '每组上方：彩色 / 深底单色 / 浅底单色；下方：顶栏字标 / 16px / 24px。', 12)}
</g></svg>`;
writeFileSync(new URL('./logo-directions.svg', import.meta.url), svg);
const image = new Resvg(svg, { fitTo: { mode: 'width', value: 1800 }, font: { loadSystemFonts: true } });
writeFileSync(new URL('./logo-directions.png', import.meta.url), image.render().asPng());
console.log('Wrote logo-directions.svg and logo-directions.png; application assets unchanged.');
