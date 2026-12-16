import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { parseHTML } from 'linkedom';

const { Resvg } = createRequire(import.meta.url)(process.argv[2]);
const ink = '#f0eef5', accent = '#b18af7', bg = '#100f15', panel = '#17151d', line = '#34303e';
const studies = [
  {
    id: 'b1-slot', label: 'B1', name: '嵌合',
    body: 'M24 3H14C6.2 3 2 8 2 16S6.2 29 14 29H24L30 23H14C10 23 8 20.5 8 16S10 9 14 9H30Z',
    card: 'M21 11H27L31 15V21H21Z',
    idea: '把素材嵌进 C 的缺口，轮廓与卡片共用切角。',
    detail: '更硬朗；卡片感更强，单色有 G 字误读风险。'
  },
  {
    id: 'b2-fold', label: 'B2', name: '折入',
    body: 'M24 3H12C5.5 3 2 7.5 2 14V18C2 24.5 5.5 29 12 29H25V23H13C9.5 23 8 21 8 18V14C8 11 9.5 9 13 9H24Z',
    card: 'M24 3L31 10V20L24 13Z',
    idea: '让 C 的末端折成素材卡，不再外挂一个方块。',
    detail: '一体轮廓；保留留白，强调纸片收拢的动作。'
  },
  {
    id: 'b3-turn', label: 'B3', name: '旋入',
    body: 'M27.5 7.8C24.8 3.6 20.9 1.5 15.6 1.5C7.1 1.5 1 7.7 1 16S7.1 30.5 15.6 30.5C20.9 30.5 24.9 28.3 27.5 24.2L22 20.5C20.5 23 18.4 24.2 15.6 24.2C10.9 24.2 7.8 20.8 7.8 16S10.9 7.8 15.6 7.8C18.4 7.8 20.5 9 22 11.5Z',
    card: 'M25.1 11.5L31.8 16L25.1 20.5L18.4 16Z',
    idea: '用对应斜切面包住旋转的素材切片。',
    detail: '弧线与锐角对照；更有动势，收藏语义较抽象。'
  }
];
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
const text = (x, y, value, size = 13, color = '#aaa6b4', weight = 400) => `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}">${escape(value)}</text>`;
function mark(study, x, y, size, mode = 'color') {
  const foreground = mode === 'light' ? '#19171e' : ink;
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 34 32"><path d="${study.body}" fill="${foreground}"/><path d="${study.card}" fill="${mode === 'color' ? accent : foreground}"/></svg>`;
}
const plates = studies.map((study, i) => {
  const x = 32 + 386 * i;
  return `<g transform="translate(${x} 126)">
    <rect width="364" height="540" rx="8" fill="${panel}" stroke="${line}"/>
    ${text(20, 34, study.label, 12, accent, 550)}${text(56, 35, study.name, 18, ink, 550)}
    ${mark(study, 109, 87, 146)}
    ${mark(study, 72, 270, 68, 'mono')}
    <rect x="215" y="265" width="78" height="78" rx="4" fill="#e9e8ed"/>
    ${mark(study, 227, 277, 54, 'light')}
    <path d="M20 371H344M20 460H344" stroke="${line}"/>
    ${mark(study, 20, 388, 25)}${text(53, 406, 'Design Collector', 14, ink, 550)}
    ${mark(study, 22, 429, 16)}${mark(study, 62, 425, 24)}${text(110, 443, '16px / 24px', 11)}
    ${text(20, 492, study.idea, 12, '#c9c4d2')}
    ${text(20, 517, study.detail, 11)}
  </g>`;
}).join('');
const { document } = parseHTML(readFileSync(new URL('./logo-directions.html', import.meta.url), 'utf8'));
const old = document.getElementById('c-pocket').innerHTML.replaceAll('currentColor', '#aaa6b4').replaceAll('var(--accent)', '#aaa6b4');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="724" viewBox="0 0 1200 724">
<rect width="1200" height="724" fill="${bg}"/>
<g font-family="Inter, PingFang SC, sans-serif" letter-spacing="0">
${text(32, 45, 'B / C 与素材的一体化精修', 25, ink, 550)}
${text(32, 76, '不加光效或装饰，重新设计缺口、转角与卡片的咬合关系。', 13)}
${text(1032, 42, '上一版 B', 11)}<svg x="1117" y="23" width="42" height="42" viewBox="0 0 32 32">${old}</svg>
${plates}
${text(32, 703, '上：主标记　中：深浅底单色　下：顶栏字标与小尺寸；均为候选，尚未替换当前网页。', 12)}
</g></svg>`;
writeFileSync(new URL('./logo-b-refinements.svg', import.meta.url), svg);
writeFileSync(new URL('./logo-b-refinements.png', import.meta.url), new Resvg(svg, {
  fitTo: { mode: 'width', value: 1800 }, font: { loadSystemFonts: true }
}).render().asPng());
for (const study of studies) {
  writeFileSync(new URL(`./logo-${study.id}.svg`, import.meta.url),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 32"><title>Design Collector ${study.label} ${study.name}</title><path d="${study.body}" fill="${ink}"/><path d="${study.card}" fill="${accent}"/></svg>\n`);
}
console.log('Rendered three B refinements; production logo and application files are unchanged.');
