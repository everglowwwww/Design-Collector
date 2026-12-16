// Local studies of the interaction ideas, not copies of React Bits components.
const script = fn => `(${fn.toString()})();`;
const material = (slug, name, category, path, desc, html, css, js) => ({
  id: `user-${slug}`, name, category, kind: 'code', html, css, js,
  source: 'Collector Lab', author: 'Design Collector',
  sourceUrl: `https://reactbits.dev/${path}`,
  desc: `${desc} 本项目独立复现，灵感来自 React Bits；不是上游原组件。`,
  license: 'MIT - independently implemented study; no React Bits source included',
  tags: ['local study', 'React Bits inspired'], addedAt: 1797206400000, updatedAt: 1797206400000
});

const threads = material('threads', 'Threads', 'backgrounds', 'backgrounds/threads',
  '缓慢流动的细线束，指针改变波峰位置。', '<canvas aria-label="交互线束背景"></canvas>',
  'body{background:#0b1012}canvas{display:block;width:100%;height:100%;touch-action:none}', script(function () {
    const canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w, h, time = 0, mx = .58, my = .5;
    function resize() {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth; h = innerHeight; canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    resize(); addEventListener('resize', () => { resize(); if (reduced) draw(); });
    addEventListener('pointermove', e => { mx = e.clientX / w; my = e.clientY / h; if (reduced) draw(); });
    function draw() {
      ctx.fillStyle = '#0b1012'; ctx.fillRect(0, 0, w, h);
      for (let line = 0; line < 48; line++) {
        ctx.beginPath();
        for (let point = 0; point <= 150; point++) {
          const u = point / 150;
          const envelope = Math.exp(-Math.pow((u - mx) * 2.5, 2));
          const wave = Math.sin(u * 7 - time + line * .038) * envelope;
          const y = h * (.28 + line * .009) + wave * h * (.19 + my * .22);
          point ? ctx.lineTo(u * w, y) : ctx.moveTo(u * w, y);
        }
        ctx.strokeStyle = `rgba(${160 + line},${193 + line * .65},${190 + line},${.12 + line / 140})`;
        ctx.lineWidth = .75; ctx.stroke();
      }
      time += .012; if (!reduced) requestAnimationFrame(draw);
    }
    draw();
  }));

const split = material('split-text', 'Split Text', 'text', 'text-animations/split-text',
  '逐字错峰入场，点击文字重播。', '<button class="split" aria-label="重播逐字入场"><span class="line">Collect what</span><span class="line">moves you.</span></button>',
  'body{background:#17201d}.split{border:0;background:none;color:#d4e5bf;text-align:left;padding:24px;max-width:100%;cursor:pointer}.line{display:block;font:500 42px/1.2 Georgia,serif;white-space:nowrap}.letter{display:inline-block;animation:letter-in .85s cubic-bezier(.16,1,.3,1) both;animation-delay:calc(var(--order)*28ms)}@keyframes letter-in{from{opacity:0;transform:translateY(32px) rotate(6deg);filter:blur(5px)}to{opacity:1;transform:none;filter:none}}@media(max-width:400px){.line{font-size:30px}}@media(max-width:250px){.line{font-size:23px}}@media(prefers-reduced-motion:reduce){.letter{animation:none}}',
  script(function () {
    let order = 0;
    document.querySelectorAll('.line').forEach(line => {
      const text = line.textContent; line.textContent = '';
      for (const character of text) {
        const span = document.createElement('span'); span.className = 'letter';
        span.textContent = character === ' ' ? '\u00a0' : character;
        span.style.setProperty('--order', order++); line.append(span);
      }
    });
    document.querySelector('button').onclick = () => document.querySelectorAll('.letter').forEach(letter => {
      for (const animation of letter.getAnimations()) { animation.cancel(); animation.play(); }
    });
  }));

const photos = ['photo-1506905925346-21bda4d32df4', 'photo-1518837695005-2083093ee35b', 'photo-1470071459604-3b5ec3a7fe05'];
const gallery = material('circular-gallery', 'Circular Gallery', 'components', 'components/circular-gallery',
  '环形摄影画廊，可拖动、滚轮或按方向键切换。照片沿用项目 Unsplash 来源。',
  `<div class="gallery" tabindex="0" role="region" aria-label="环形画廊"><div class="ring">${Array.from({length:6}, (_, i) => `<figure style="--i:${i}"><img src="https://images.unsplash.com/${photos[i % 3]}?w=480&h=600&fit=crop" alt="${['Alpine peaks','Ocean waves','Forest hills'][i % 3]}" draggable="false"><figcaption>Study 0${i + 1}</figcaption></figure>`).join('')}</div><div class="gallery-controls"><button aria-label="上一张">Prev</button><output aria-label="当前照片">01 / 06</output><button aria-label="下一张">Next</button></div></div>`,
  'body{background:#16191a}.gallery{width:100%;height:100%;position:relative;perspective:850px;overflow:hidden;touch-action:pan-y;cursor:grab}.gallery:active{cursor:grabbing}.ring{position:absolute;left:50%;top:45%;width:130px;height:170px;transform-style:preserve-3d;translate:-50% -50%;transition:transform .7s cubic-bezier(.16,1,.3,1)}figure{position:absolute;inset:0;margin:0;backface-visibility:hidden;transform:rotateY(calc(var(--i)*60deg)) translateZ(190px);border-radius:5px;background:#26312d;overflow:hidden}img{width:100%;height:100%;object-fit:cover;pointer-events:none}figcaption{position:absolute;inset:auto 0 0;padding:9px;background:#1119;color:#fff;font:10px Arial,sans-serif}.gallery-controls{position:absolute;bottom:17px;left:50%;translate:-50% 0;display:flex;align-items:center;gap:24px;color:#b8c5bf;font:10px Arial,sans-serif}.gallery-controls button{padding:7px 0;color:#d4e5da;background:none;border:0;font:inherit;cursor:pointer}.gallery-controls output{min-width:44px;text-align:center}@media(max-width:400px){.ring{width:105px;height:145px}figure{transform:rotateY(calc(var(--i)*60deg)) translateZ(145px)}}@media(prefers-reduced-motion:reduce){.ring{transition:none}}',
  script(function () {
    const gallery = document.querySelector('.gallery'), ring = document.querySelector('.ring');
    const compact = document.createElement('style');
    compact.textContent = '@media(max-height:250px){.ring{top:50%;width:86px;height:116px}figure{transform:rotateY(calc(var(--i)*60deg)) translateZ(130px)}figcaption,.gallery-controls{display:none}}';
    document.head.append(compact);
    let index = 0, startX = null, moved = false;
    function show(next) {
      index = next; ring.style.transform = `rotateY(${-index * 60}deg)`;
      document.querySelector('output').textContent = `0${((index % 6) + 6) % 6 + 1} / 06`;
    }
    document.querySelector('[aria-label="上一张"]').onclick = () => show(index - 1);
    document.querySelector('[aria-label="下一张"]').onclick = () => show(index + 1);
    gallery.onkeydown = e => {
      if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault(); show(index + (e.key === 'ArrowRight' ? 1 : -1));
    };
    gallery.onpointerdown = e => { if (e.target.closest('button')) return; startX = e.clientX; moved = false; gallery.setPointerCapture(e.pointerId); };
    gallery.onpointermove = e => {
      if (startX === null || moved || Math.abs(e.clientX - startX) < 32) return;
      show(index + (e.clientX < startX ? 1 : -1)); moved = true;
    };
    gallery.onpointerup = gallery.onpointercancel = () => { startX = null; };
    let lastWheel = 0;
    gallery.addEventListener('wheel', e => {
      e.preventDefault(); if (Date.now() - lastWheel < 300) return;
      lastWheel = Date.now(); show(index + (e.deltaY + e.deltaX > 0 ? 1 : -1));
    }, {passive:false});
    show(0);
  }));

const pixel = material('pixel-card', 'Pixel Card', 'components', 'components/pixel-card',
  '像素点亮的交互卡片，悬停、聚焦或点击切换状态。',
  '<button class="pixel-card" aria-label="点亮像素卡片" aria-pressed="false"><canvas aria-hidden="true"></canvas><span>Keep a little<br>curiosity.</span></button>',
  'body{background:#101316}.pixel-card{position:relative;width:220px;height:245px;max-width:82%;max-height:88%;border:1px solid #3e4a47;border-radius:7px;background:#141c1a;color:#e3eddf;cursor:pointer;overflow:hidden}.pixel-card canvas{position:absolute;inset:0;width:100%;height:100%}.pixel-card span{position:relative;font:500 27px/1.1 Georgia,serif;pointer-events:none}.pixel-card:focus-visible{outline:2px solid #c9dc9a;outline-offset:5px}@media(max-height:250px){.pixel-card{width:165px;height:160px}.pixel-card span{font-size:21px}}',
  script(function () {
    const card = document.querySelector('.pixel-card'), canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w, h, phase = 0, hovered = false, focused = false, pinned = false, frame = 0;
    function resize() { w = canvas.width = card.clientWidth; h = canvas.height = card.clientHeight; draw(); }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (let y = 5; y < h; y += 10) for (let x = 5; x < w; x += 10) {
        const seed = Math.abs(Math.sin(x * 1.7 + y * 2.3)), edge = Math.abs(x / w - .5) + Math.abs(y / h - .5);
        const strength = Math.max(0, seed * .8 + edge * .5 - .5 + phase * .55);
        ctx.fillStyle = `rgba(${120 + seed * 90},${155 + seed * 75},${115 + seed * 70},${strength})`;
        const size = 1.5 + phase * seed * 4; ctx.fillRect(x, y, size, size);
      }
    }
    function animate() {
      const target = hovered || focused || pinned ? 1 : 0;
      phase = reduced ? target : phase + (target - phase) * .1; draw();
      if (Math.abs(target - phase) > .002) frame = requestAnimationFrame(animate); else frame = 0;
    }
    function update() { if (!frame) frame = requestAnimationFrame(animate); }
    card.onpointerenter = () => { hovered = true; update(); };
    card.onpointerleave = () => { hovered = false; update(); };
    card.onfocus = () => { focused = true; update(); };
    card.onblur = () => { focused = false; update(); };
    card.onclick = () => { pinned = !pinned; card.setAttribute('aria-pressed', String(pinned)); update(); };
    resize(); addEventListener('resize', resize);
  }));

export const COLLECTED_EXAMPLES = [split, gallery, threads, pixel];
export const MATERIAL_ALIASES = Object.fromEntries(COLLECTED_EXAMPLES.map(m => [m.id.replace('user-', 'ref-'), m.id]));
export function matchingStudy(url) {
  try {
    const input = new URL(url);
    if (input.protocol !== 'https:' || input.username || input.password || input.port) return undefined;
    return COLLECTED_EXAMPLES.find(m => new URL(m.sourceUrl).hostname === input.hostname && new URL(m.sourceUrl).pathname.replace(/\/$/, '') === input.pathname.replace(/\/$/, ''));
  } catch { return undefined; }
}
