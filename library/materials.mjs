import { COMPONENTS } from './legacy-components.js';
import { SIGNATURE_MATERIALS } from './signature-materials.mjs';
import { EXTENDED_MATERIALS } from './extended-materials.mjs';

export const CATEGORY_LABELS = { backgrounds: '背景', text: '文字', components: '组件', animations: '动效' };
const run = fn => `(${fn.toString()})();`;
const make = (id, name, category, desc, html, css, js = '', tags = []) => ({
  id, name, category, desc, html, css, js, tags, kind: 'code', source: 'Collector Lab',
  author: 'Design Collector', license: '项目内新增实现；非 React Bits 源码', addedAt: 0
});

const field = make('contour-field', 'Contour Field', 'backgrounds', '连续等高线随时间漂移，指针改变波纹中心。Canvas 2D，无额外依赖。', '<canvas></canvas>', 'canvas{display:block;width:100%;height:100%}', run(function () {
  const c = document.querySelector('canvas'), ctx = c.getContext('2d');
  let w, h, t = 0, mx = .5, my = .5;
  function size() { w = c.width = innerWidth * devicePixelRatio; h = c.height = innerHeight * devicePixelRatio; }
  size(); addEventListener('resize', size);
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth; my = e.clientY / innerHeight; });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function draw() {
    ctx.fillStyle = '#0d1518'; ctx.fillRect(0, 0, w, h);
    for (let j = 0; j < 42; j++) {
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const x = i / 100 * w, u = i / 100;
        const wave = Math.sin(u * 6 + t + j * .065) * Math.exp(-Math.pow((u - mx) * 2.7, 2));
        const y = h * (.09 + j / 48) + wave * h * (.15 + my * .12) + Math.sin(u * 12 - t * .6 + j * .2) * h * .026;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.strokeStyle = `hsla(${165 + j * 1.2},${35 + j / 3}%,${36 + j * .6}%,.65)`;
      ctx.lineWidth = devicePixelRatio * .65; ctx.stroke();
    }
    t += .009; if (!reduced) requestAnimationFrame(draw);
  } draw();
}), ['canvas', 'interactive']);

const kinetic = make('kinetic-type', 'Kinetic Type', 'text', '三行错向运动的排版循环；悬停暂停，尊重减少动态效果设置。', '<div class="type"><div>MAKE IT MOVE. MAKE IT MOVE.</div><div>MAKE IT MATTER. MAKE IT MATTER.</div><div>MAKE IT YOURS. MAKE IT YOURS.</div></div>', `
body{background:#d4e267;color:#172218}.type{width:100%;overflow:hidden;transform:rotate(-7deg) scale(1.15)}.type div{width:max-content;font:850 44px/1.08 Arial,sans-serif;white-space:nowrap;animation:drift 16s linear infinite}.type div:nth-child(2){color:transparent;-webkit-text-stroke:1px #172218;animation-direction:reverse;transform:translateX(-25%)}.type div:nth-child(3){color:#172218}.type:hover div{animation-play-state:paused}@keyframes drift{to{translate:-40% 0}}@media(prefers-reduced-motion:reduce){.type div{animation:none}}`, '', ['css', 'typography']);

const gallery = make('stack-gallery', 'Stack Gallery', 'components', '三张摄影卡片的错位展开。悬停或轻触照片切换焦点，图片来自 Unsplash。', `<div class="stack">${['photo-1506905925346-21bda4d32df4', 'photo-1518837695005-2083093ee35b', 'photo-1470071459604-3b5ec3a7fe05'].map((p,i) => `<button aria-label="照片 ${i+1}" style="--i:${i}"><img alt="${['Alpine peaks','Ocean waves','Forest hills'][i]}" src="https://images.unsplash.com/${p}?w=400&h=500&fit=crop"></button>`).join('')}</div>`, `
body{background:#151719}.stack{position:relative;width:230px;height:170px}.stack button{position:absolute;left:65px;top:10px;width:114px;height:148px;border:4px solid #e5e6e0;border-radius:3px;padding:0;background:#232627;transform:translateX(calc((var(--i) - 1)*53px)) rotate(calc((var(--i) - 1)*11deg));transition:transform .5s,z-index .1s;box-shadow:0 12px 22px #0005;cursor:pointer}.stack img{width:100%;height:100%;object-fit:cover}.stack button:hover,.stack button:focus{z-index:4;transform:translateY(-8px) scale(1.12) rotate(0deg)}`, '', ['css', 'gallery', 'Unsplash']);

const ribbons = make('signal-ribbons', 'Signal Ribbons', 'backgrounds', '彩色正弦波带，适合声音可视化的背景实验。当前是时间驱动，不读取音频。', '<canvas></canvas>', 'canvas{width:100%;height:100%;display:block}', run(function () {
  const c = document.querySelector('canvas'), x = c.getContext('2d'); let w,h,t=0;
  function resize(){w=c.width=innerWidth*devicePixelRatio;h=c.height=innerHeight*devicePixelRatio} resize();addEventListener('resize',resize);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function draw(){x.fillStyle='#111116';x.fillRect(0,0,w,h);for(let j=0;j<22;j++){x.beginPath();for(let i=0;i<=140;i++){const u=i/140;const y=h/2+Math.sin(u*9+t+j*.12)*Math.sin(u*Math.PI)*h*.29+Math.cos(u*5-t+j*.1)*h*.12; i?x.lineTo(u*w,y):x.moveTo(u*w,y)}x.strokeStyle=`hsla(${15+j*9},80%,65%,.65)`;x.lineWidth=devicePixelRatio*1.3;x.stroke()}t+=.013;if(!reduced)requestAnimationFrame(draw)}draw();
}), ['canvas', 'waves']);

const split = make('split-reveal', 'Split Reveal', 'text', '逐字上移的文字入场。点击文字可重播。', '<button aria-label="重播文字入场"><span>Less,</span><span>but better.</span><small>FORM FOLLOWS FEELING</small></button>', `
body{background:#21201e;color:#e8e6df}button{border:0;background:transparent;color:inherit;text-align:left;cursor:pointer}span{display:block;font:500 44px/.98 Georgia,serif;animation:reveal 1.4s cubic-bezier(.16,1,.3,1) both}span:nth-child(2){animation-delay:.12s}small{display:block;margin-top:22px;font:9px Arial,sans-serif;color:#afaca4}@keyframes reveal{from{clip-path:inset(100% 0 0);transform:translateY(35px)}to{clip-path:inset(0);transform:translateY(0)}}@media(prefers-reduced-motion:reduce){span{animation:none}}`, run(function () {
  document.querySelector('button').onclick=()=>{document.querySelectorAll('span').forEach(e=>{e.getAnimations().forEach(a=>{a.cancel();a.play()})})};
}), ['css', 'reveal']);

const magnetic = make('magnetic-button', 'Magnetic Button', 'components', '按钮随指针产生有界吸附，离开后回到中心。', '<button>Explore <span aria-hidden="true">↗</span></button>', `
body{background:#151a22}button{font:500 16px Arial,sans-serif;background:#dce8f3;border:0;color:#182536;padding:18px 28px;border-radius:50px;cursor:pointer;transition:transform .25s cubic-bezier(.2,.8,.2,1),background .2s}button:hover{background:#fff}button span{margin-left:28px}`, run(function () {
 const b=document.querySelector('button'); if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 b.onpointermove=e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.25}px,${(e.clientY-r.top-r.height/2)*.3}px)`};b.onpointerleave=()=>b.style.transform='';
}), ['interaction', 'pointer']);

const dots = make('wave-lattice', 'Wave Lattice', 'backgrounds', '有纵深感的点阵波面。Canvas 绘制，随预览尺寸缩放。', '<canvas></canvas>', 'canvas{width:100%;height:100%;display:block}', run(function () {
 const c=document.querySelector('canvas'),x=c.getContext('2d');let w,h,t=0;const r=devicePixelRatio;
 function resize(){w=c.width=innerWidth*r;h=c.height=innerHeight*r}resize();addEventListener('resize',resize);const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function draw(){x.fillStyle='#111015';x.fillRect(0,0,w,h);for(let j=0;j<30;j++)for(let i=0;i<50;i++){const u=i/49,v=j/29,z=Math.sin(u*9+t+v*3)*.055+Math.cos(v*7-t)*.04;const px=w*(.03+u*.94),py=h*(.15+v*.8+z);x.beginPath();x.fillStyle=`rgba(${145+v*70},${140+v*65},${160+v*60},${.16+v*.7})`;x.arc(px,py,(.5+v*.7)*r,0,Math.PI*2);x.fill()}t+=.018;if(!reduced)requestAnimationFrame(draw)}draw();
}), ['canvas', 'particles']);

const shutter = make('shutter-image', 'Shutter Image', 'animations', '照片通过条带依次展开。悬停或键盘聚焦可重播。', '<button aria-label="展开山脉照片">'+Array.from({length:7},(_,i)=>`<span style="--i:${i}"></span>`).join('')+'</button>', `
body{background:#1b1d1d}button{display:flex;width:72%;max-width:460px;height:72%;border:0;padding:0;background:transparent;cursor:pointer;overflow:hidden}span{flex:1;height:100%;background-image:url(https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=900&h=650&fit=crop);background-size:700% 100%;background-position:calc(var(--i)*100%/6) 50%;animation:open 1.8s cubic-bezier(.16,1,.3,1) both;animation-delay:calc(var(--i)*.08s)}button:hover span,button:focus span{animation:open-again 1.5s cubic-bezier(.16,1,.3,1) both;animation-delay:calc(var(--i)*.06s)}@keyframes open{from{clip-path:inset(100% 0 0)}to{clip-path:inset(0)}}@keyframes open-again{from{clip-path:inset(0 0 100%)}to{clip-path:inset(0)}}@media(prefers-reduced-motion:reduce){span,button:hover span{animation:none}}`, '', ['css', 'Unsplash']);

const menu = make('index-menu', 'Index Menu', 'components', '紧凑的作品目录交互，悬停与键盘焦点改变行内排版。', '<nav>'+['Selected work','Experiments','About the studio'].map((x,i)=>`<a href="#"><small>0${i+1}</small><span>${x}</span><b>↗</b></a>`).join('')+'</nav>', `
body{background:#19201f;color:#d5e5dc}nav{width:78%;max-width:420px}a{color:inherit;display:flex;align-items:center;gap:16px;text-decoration:none;border-bottom:1px solid #4e625b;padding:14px 0;font:500 14px Arial,sans-serif}small{font-size:9px;color:#90a49a}span{transition:translate .3s}b{margin-left:auto;font-size:17px;font-weight:400;transition:rotate .3s}a:hover span,a:focus span{translate:8px 0}a:hover b{rotate:45deg}`, run(function(){document.querySelectorAll('a').forEach(a=>a.onclick=e=>e.preventDefault())}), ['css', 'navigation']);

const loader = make('bar-sequence', 'Bar Sequence', 'animations', '错峰起落的条带循环，可用于等待状态或节奏反馈。', '<div class="bars">'+Array.from({length:19},(_,i)=>`<i style="--i:${i}"></i>`).join('')+'</div>', `
body{background:#1b1819}.bars{height:95px;display:flex;gap:5px;align-items:center}.bars i{display:block;width:6px;height:100%;background:#edb39d;transform:scaleY(.15);animation:beat 2s ease-in-out infinite;animation-delay:calc(var(--i)*.08s)}@keyframes beat{50%{transform:scaleY(1);background:#c9765c}}@media(prefers-reduced-motion:reduce){.bars i{animation:none;transform:scaleY(.5)}}`, '', ['css', 'loop']);

const categories = {'particle-cover':'backgrounds','crt-screen':'components','dot-matrix':'text','glass-dispersion':'components','glassmorphism':'components','eq-indicator':'animations','breathing-float':'animations','spectrum-bars':'animations','page-transition':'animations','bg-texture':'backgrounds','gradient-border':'components','pulse-dot':'animations'};
const names = {'particle-cover':'Particle Cover','crt-screen':'CRT Screen','dot-matrix':'Dot Matrix','glass-dispersion':'Glass Dispersion','glassmorphism':'Glass Panel','eq-indicator':'EQ Indicator','breathing-float':'Breathing Float','spectrum-bars':'Spectrum Bars','page-transition':'Page Transition','bg-texture':'Texture Layers','gradient-border':'Gradient Border','pulse-dot':'Pulse Dot'};
export const LAB_MATERIALS = [field, kinetic, gallery, ribbons, split, dots, magnetic, shutter, menu, loader];
export const LEGACY_MATERIALS = COMPONENTS.map(x => ({...x, name:names[x.id] || x.name, originalName:x.name, category:categories[x.id] || 'components', kind:'legacy', source:({mineradio:'Mineradio',mychill:'MyChill',both:'Mineradio / MyChill',external:'External'})[x.source] || x.source, license:'原仓库收录；上游授权待核对', addedAt:0}));
export const BUILTINS = [...SIGNATURE_MATERIALS, ...EXTENDED_MATERIALS, ...LAB_MATERIALS, ...LEGACY_MATERIALS];
