// Preserved registry extracted from the original library.
export const COMPONENTS = [
{
  id: 'particle-cover',
  name: '3D 粒子封面系统',
  desc: '将任意图片粒子化为 121×121 的 3D 网格，支持 Simplex Noise 形变、音频驱动、鼠标交互、Bloom 辉光、封面 crossfade。',
  source: 'mineradio',
  tags: ['three.js', 'glsl', 'audio', '3d'],
  status: 'ready',
  bento: 'hero',
  file: 'ParticleCoverSystem.js',
  preview: function(container) {
    const cv = document.createElement('canvas');
    cv.style.cssText = 'width:100%;height:100%';
    container.appendChild(cv);
    const ctx = cv.getContext('2d');
    let t = 0, w, h;
    function resize() { w = cv.width = container.clientWidth * 2; h = cv.height = container.clientHeight * 2; }
    resize();
    const img = new Image(); img.crossOrigin = 'anonymous';
    img.src = 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=256&h=256&fit=crop';
    let pixels = null;
    img.onload = () => {
      const tc = document.createElement('canvas'); tc.width = tc.height = 64;
      tc.getContext('2d').drawImage(img, 0, 0, 64, 64);
      pixels = tc.getContext('2d').getImageData(0, 0, 64, 64).data;
    };
    (function draw() {
      if (!cv.isConnected) return;
      requestAnimationFrame(draw); t += 0.016;
      ctx.fillStyle = 'rgba(8,8,13,0.15)'; ctx.fillRect(0, 0, w, h);
      const G = 48, S = Math.min(w, h) * 0.7;
      for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
        const px = (i / G - 0.5) * S + w / 2;
        const py = (j / G - 0.5) * S + h / 2;
        const n = Math.sin(i * 0.15 + t * 1.2) * Math.cos(j * 0.15 + t * 0.8) * 8;
        let r = 120, g = 90, b = 200;
        if (pixels) { const di = (j * 64 / G | 0) * 64 * 4 + (i * 64 / G | 0) * 4; r = pixels[di]; g = pixels[di + 1]; b = pixels[di + 2]; }
        const a = 0.5 + Math.sin(t + i * 0.1) * 0.3;
        ctx.fillStyle = `rgba(${r},${g},${b},${a})`;
        ctx.beginPath(); ctx.arc(px + n, py + n * 0.6, 2.5, 0, Math.PI * 2); ctx.fill();
      }
    })();
  },
  code: `// 引入 Three.js 和 ParticleCoverSystem.js 后：
const ps = new ParticleCoverSystem(document.getElementById('container'), {
  grid: 121,        // 粒子密度 (121×121 = 14,641 个粒子)
  intensity: 0.85,  // 音频响应强度
  speed: 1,         // 动画速度
  bloomStrength: 0.62,  // Bloom 辉光强度
  mouseInteraction: true, // 鼠标悬停推力
  orbitControl: true,     // 拖拽旋转
  idleMotion: true        // 无音频时缓慢呼吸
});

ps.loadCover('图片URL');           // 加载并粒子化
ps.updateAudio(bass, mid, treble); // 喂音频数据 (0~1)
ps.triggerBurst(0.2);              // 爆裂效果
ps.setTint('#ff6a8e', 0.15);      // 色调叠加

// 文件：ParticleCoverSystem.js (328行)`
},

{
  id: 'crt-screen',
  name: 'CRT 显示器效果',
  desc: '纯 CSS 模拟老式 CRT 扫描线 + RGB 子像素 + 中心发光，无需 Canvas 或 WebGL，即插即用。',
  source: 'mychill',
  tags: ['css', '复古', '滤镜'],
  status: 'ready',
  preview: function(container) {
    container.innerHTML = `
      <div style="position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#0a1a0a;overflow:hidden;border-radius:8px">
        <div style="color:#33ff33;font-family:monospace;font-size:22px;font-weight:bold;text-align:center;text-shadow:0 0 10px #33ff33,0 0 30px #33ff3355;z-index:1;letter-spacing:2px">
          <div>SIGNAL OK</div>
          <div style="font-size:12px;margin-top:8px;opacity:0.6">22:47:35</div>
        </div>
        <div style="position:absolute;inset:0;background:repeating-linear-gradient(transparent,transparent 2px,rgba(0,0,0,0.15) 2px,rgba(0,0,0,0.15) 4px);pointer-events:none;z-index:2"></div>
        <div style="position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(255,0,0,0.04) 0px,transparent 1px,rgba(0,255,0,0.02) 1px,transparent 2px,rgba(0,0,255,0.04) 2px,transparent 3px);pointer-events:none;z-index:3"></div>
        <div style="position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 50%,rgba(0,0,0,0.5) 100%);pointer-events:none;z-index:4"></div>
      </div>`;
  },
  code: `/* CRT 显示器效果 — 纯 CSS */
.crt-screen {
  position: relative;
  background: #0a1a0a;
  overflow: hidden;
  border-radius: 12px;
}

/* 水平扫描线 */
.crt-screen::before {
  content: "";
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    transparent, transparent 2px,
    rgba(0, 0, 0, 0.15) 2px,
    rgba(0, 0, 0, 0.15) 4px
  );
  pointer-events: none;
  z-index: 2;
}

/* RGB 子像素 */
.crt-screen::after {
  content: "";
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(90deg,
    rgba(255,0,0,0.06) 0px, transparent 1px,
    rgba(0,255,0,0.02) 1px, transparent 2px,
    rgba(0,0,255,0.06) 2px, transparent 3px
  );
  pointer-events: none;
  z-index: 3;
}

/* 中心发光 (用额外元素或包裹层) */
.crt-glow {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at center,
    transparent 50%, rgba(0,0,0,0.5) 100%);
  pointer-events: none;
  z-index: 4;
}

/* CRT 文字样式 */
.crt-text {
  color: #33ff33;
  font-family: monospace;
  text-shadow: 0 0 10px #33ff33, 0 0 30px rgba(51,255,51,0.3);
}`
},

{
  id: 'dot-matrix',
  name: '点阵字体渲染器',
  desc: '5×3 二进制矩阵定义字符，Canvas 逐像素绘制点阵文字，熄灭点极低透明度，复古 LED 风格。',
  source: 'mychill',
  tags: ['canvas', '复古', '字体'],
  status: 'ready',
  preview: function(container) {
    const cv = document.createElement('canvas');
    cv.style.cssText = 'width:100%;height:100%';
    container.appendChild(cv);
    const ctx = cv.getContext('2d');
    function resize() { cv.width = container.clientWidth * 2; cv.height = container.clientHeight * 2; }
    resize();
    const CHARS = {
      '0':[7,5,5,5,7],'1':[2,6,2,2,7],'2':[7,1,7,4,7],'3':[7,1,7,1,7],'4':[5,5,7,1,1],
      '5':[7,4,7,1,7],'6':[7,4,7,5,7],'7':[7,1,1,1,1],'8':[7,5,7,5,7],'9':[7,5,7,1,7],
      ':':[0,2,0,2,0],' ':[0,0,0,0,0],'A':[7,5,7,5,5],'U':[5,5,5,5,7],'R':[7,5,7,6,5]
    };
    let t = 0;
    (function draw() {
      if (!cv.isConnected) return;
      requestAnimationFrame(draw); t += 0.016;
      const w = cv.width, h = cv.height;
      ctx.fillStyle = '#0a1a0a'; ctx.fillRect(0, 0, w, h);
      const now = new Date();
      const text = String(now.getHours()).padStart(2,'0') + ':' + String(now.getMinutes()).padStart(2,'0') + ':' + String(now.getSeconds()).padStart(2,'0');
      const dot = 6, gap = 2, charW = 3 * (dot + gap) + gap;
      const totalW = text.length * charW;
      const ox = (w - totalW) / 2, oy = (h - 5 * (dot + gap)) / 2;
      for (let ci = 0; ci < text.length; ci++) {
        const ch = CHARS[text[ci]] || CHARS[' '];
        for (let row = 0; row < 5; row++) for (let col = 0; col < 3; col++) {
          const on = (ch[row] >> (2 - col)) & 1;
          const x = ox + ci * charW + col * (dot + gap);
          const y = oy + row * (dot + gap);
          ctx.fillStyle = on ? '#33ff33' : 'rgba(51,255,51,0.05)';
          ctx.beginPath();
          ctx.roundRect(x, y, dot, dot, 1);
          ctx.fill();
          if (on) { ctx.shadowColor = '#33ff33'; ctx.shadowBlur = 8; ctx.fill(); ctx.shadowBlur = 0; }
        }
      }
    })();
  },
  code: `// 点阵字体渲染器 — Canvas 实现
const CHARS = {
  '0':[7,5,5,5,7], '1':[2,6,2,2,7], '2':[7,1,7,4,7],
  '3':[7,1,7,1,7], '4':[5,5,7,1,1], '5':[7,4,7,1,7],
  '6':[7,4,7,5,7], '7':[7,1,1,1,1], '8':[7,5,7,5,7],
  '9':[7,5,7,1,7], ':':[0,2,0,2,0], ' ':[0,0,0,0,0],
  'A':[7,5,7,5,5], 'B':[6,5,6,5,6], 'C':[7,4,4,4,7],
  // 每个字符 5行×3列，每行 3 bit (bit2=左, bit0=右)
};

function drawDotMatrix(ctx, text, x, y, opts = {}) {
  const dot = opts.dotSize || 4;
  const gap = opts.gap || 2;
  const onColor = opts.activeColor || '#33ff33';
  const offColor = opts.dimColor || 'rgba(51,255,51,0.03)';
  const charW = 3 * (dot + gap) + gap * 2;

  for (let ci = 0; ci < text.length; ci++) {
    const ch = CHARS[text[ci].toUpperCase()] || CHARS[' '];
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 3; col++) {
        const on = (ch[row] >> (2 - col)) & 1;
        const px = x + ci * charW + col * (dot + gap);
        const py = y + row * (dot + gap);
        ctx.fillStyle = on ? onColor : offColor;
        ctx.beginPath();
        ctx.roundRect(px, py, dot, dot, 1);
        ctx.fill();
      }
    }
  }
}`
},

{
  id: 'glass-dispersion',
  name: 'SVG 玻璃色散滤镜',
  desc: 'SVG feDisplacementMap 对 RGB 三通道施加不同位移，模拟棱镜折射效果，鼠标移动时产生色散偏移。',
  source: 'mineradio',
  tags: ['svg', 'css', '滤镜', '玻璃'],
  status: 'ready',
  bento: 'wide',
  preview: function(container) {
    container.innerHTML = `
      <svg style="position:absolute;width:0;height:0"><defs>
        <filter id="chromatic-demo" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="0.5" result="blur"/>
          <feColorMatrix in="blur" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="red"/>
          <feColorMatrix in="blur" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="green"/>
          <feColorMatrix in="blur" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="blue"/>
          <feOffset in="red" dx="-3" dy="0" result="red-shift"/>
          <feOffset in="blue" dx="3" dy="0" result="blue-shift"/>
          <feBlend in="red-shift" in2="green" mode="screen" result="rg"/>
          <feBlend in="rg" in2="blue-shift" mode="screen"/>
        </filter>
      </defs></svg>
      <div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#12121a,#1a1a2e)">
        <div style="padding:28px 48px;border-radius:24px;background:rgba(255,255,255,0.06);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,0.08);filter:url(#chromatic-demo);font-size:24px;font-weight:700;letter-spacing:0.02em;color:white">
          Chromatic Glass
        </div>
      </div>`;
  },
  code: `<!-- SVG 玻璃色散滤镜 -->
<svg style="position:absolute;width:0;height:0">
  <defs>
    <filter id="chromatic-dispersion" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="0.5" result="blur"/>
      <!-- 分离 RGB 三通道 -->
      <feColorMatrix in="blur" type="matrix"
        values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="red"/>
      <feColorMatrix in="blur" type="matrix"
        values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="green"/>
      <feColorMatrix in="blur" type="matrix"
        values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="blue"/>
      <!-- 不同通道不同偏移量 (模拟波长差异) -->
      <feOffset in="red" dx="-3" dy="0" result="red-shift"/>
      <feOffset in="blue" dx="3" dy="0" result="blue-shift"/>
      <!-- Screen 混合 -->
      <feBlend in="red-shift" in2="green" mode="screen" result="rg"/>
      <feBlend in="rg" in2="blue-shift" mode="screen"/>
    </filter>
  </defs>
</svg>

<!-- 使用方式 -->
<div style="filter: url(#chromatic-dispersion)">
  任何内容都会产生色散效果
</div>

/* 动态效果：鼠标移动时改变 dx/dy */
element.addEventListener('mousemove', (e) => {
  const dx = (e.offsetX / el.offsetWidth - 0.5) * 6;
  redOffset.setAttribute('dx', -Math.abs(dx));
  blueOffset.setAttribute('dx', Math.abs(dx));
});`
},

{
  id: 'glassmorphism',
  name: '玻璃拟态系统',
  desc: '多层 inset 阴影 + backdrop-filter 构建的通透玻璃 UI，包含面板级和按钮级两种规格。',
  source: 'mineradio',
  tags: ['css', '玻璃', 'ui'],
  status: 'ready',
  preview: function(container) {
    container.innerHTML = `
      <div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;gap:16px;background:linear-gradient(135deg,#1a0533,#0a1628,#0d2818);padding:20px">
        <div style="padding:20px 28px;border-radius:20px;background:linear-gradient(112deg,rgba(255,255,255,0.08) 0%,rgba(255,255,255,0.02) 50%,rgba(255,255,255,0.06) 100%);backdrop-filter:blur(12px) saturate(1.8) brightness(1.16);box-shadow:inset 0 1px 0 rgba(255,255,255,0.12),inset 0 -1px 0 rgba(0,0,0,0.1),0 8px 32px rgba(0,0,0,0.3);border:1px solid rgba(255,255,255,0.08);font-size:14px;font-weight:500;color:rgba(255,255,255,0.9)">
          Glass Panel
        </div>
        <div style="padding:10px 20px;border-radius:12px;background:linear-gradient(112deg,rgba(255,255,255,0.1) 0%,rgba(255,255,255,0.04) 100%);backdrop-filter:blur(8px) saturate(1.5);box-shadow:inset 0 1px 0 rgba(255,255,255,0.15),0 4px 16px rgba(0,0,0,0.2);border:1px solid rgba(255,255,255,0.1);font-size:12px;color:rgba(255,255,255,0.8);cursor:pointer">
          Glass Button
        </div>
      </div>`;
  },
  code: `/* 玻璃拟态系统 — 面板级 */
.glass-panel {
  background: linear-gradient(112deg,
    rgba(255,255,255,0.08) 0%,
    rgba(255,255,255,0.02) 50%,
    rgba(255,255,255,0.06) 100%
  );
  backdrop-filter: blur(12px) saturate(1.8) brightness(1.16);
  -webkit-backdrop-filter: blur(12px) saturate(1.8) brightness(1.16);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 20px;
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,0.12),  /* 顶部高光 */
    inset 0 -1px 0 rgba(0,0,0,0.1),        /* 底部暗边 */
    0 8px 32px rgba(0,0,0,0.3);             /* 外部阴影 */
}

/* 按钮级 */
.glass-button {
  background: linear-gradient(112deg,
    rgba(255,255,255,0.10) 0%,
    rgba(255,255,255,0.04) 100%
  );
  backdrop-filter: blur(8px) saturate(1.5);
  border: 1px solid rgba(255,255,255,0.10);
  border-radius: 12px;
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,0.15),
    0 4px 16px rgba(0,0,0,0.2);
  transition: all 0.2s ease;
}
.glass-button:hover {
  background: linear-gradient(112deg,
    rgba(255,255,255,0.14) 0%,
    rgba(255,255,255,0.06) 100%
  );
  transform: translateY(-1px);
}`
},

{
  id: 'eq-indicator',
  name: 'EQ 均衡器动画',
  desc: '多柱形 scaleY 交替动画，每柱独立时长，产生音频均衡器的节奏视觉。纯 CSS，极轻量。',
  source: 'mychill',
  tags: ['css', '动画', '音频'],
  status: 'ready',
  preview: function(container) {
    container.innerHTML = `
      <div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;gap:24px;background:#101018">
        <div style="display:flex;align-items:flex-end;gap:3px;height:40px">
          ${[.35,.55,.4,.65,.3,.45,.6,.35,.5].map((d,i) => `<div style="width:4px;border-radius:2px;background:linear-gradient(to top,#7c6aff,#3ecfb2);animation:eqBar ${d}s ease-in-out ${i*.08}s infinite alternate;transform-origin:bottom"></div>`).join('')}
        </div>
        <div style="display:flex;align-items:flex-end;gap:3px;height:40px">
          ${[.4,.3,.55,.35,.65,.4,.5,.55,.35].map((d,i) => `<div style="width:4px;border-radius:2px;background:linear-gradient(to top,#ef4444,#f59e0b);animation:eqBar ${d}s ease-in-out ${i*.08}s infinite alternate;transform-origin:bottom"></div>`).join('')}
        </div>
        <div style="display:flex;align-items:flex-end;gap:3px;height:40px">
          ${[.55,.45,.35,.6,.4,.35,.55,.45,.3].map((d,i) => `<div style="width:4px;border-radius:2px;background:linear-gradient(to top,#06b6d4,#8b5cf6);animation:eqBar ${d}s ease-in-out ${i*.08}s infinite alternate;transform-origin:bottom"></div>`).join('')}
        </div>
      </div>
      <style>@keyframes eqBar{0%{height:15%;opacity:.5}100%{height:100%;opacity:1}}</style>`;
  },
  code: `/* EQ 均衡器动画 — 纯 CSS */
.eq-bars {
  display: flex;
  align-items: flex-end;
  gap: 3px;
  height: 32px; /* 调整整体高度 */
}

.eq-bar {
  width: 3px;         /* 柱宽 */
  border-radius: 2px;
  background: linear-gradient(to top, #7c6aff, #3ecfb2);
  animation: eqPulse var(--duration, 0.5s) ease-in-out
             var(--delay, 0s) infinite alternate;
  transform-origin: bottom;
}

@keyframes eqPulse {
  0%   { height: 15%; opacity: 0.5; }
  100% { height: 100%; opacity: 1; }
}

/* 使用：每个柱形设置不同 duration 和 delay */
<div class="eq-bars">
  <div class="eq-bar" style="--duration:.35s;--delay:0s"></div>
  <div class="eq-bar" style="--duration:.55s;--delay:.08s"></div>
  <div class="eq-bar" style="--duration:.40s;--delay:.16s"></div>
  <div class="eq-bar" style="--duration:.65s;--delay:.24s"></div>
  <div class="eq-bar" style="--duration:.30s;--delay:.32s"></div>
</div>`
},

{
  id: 'breathing-float',
  name: '3D 呼吸悬浮',
  desc: '基于 CSS perspective 的周期性 rotateX + translateY 动画，模拟物体在空中轻微呼吸悬浮。',
  source: 'mychill',
  tags: ['css', '动画', '3d'],
  status: 'ready',
  preview: function(container) {
    container.innerHTML = `
      <div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#101018;perspective:800px">
        <div style="width:120px;height:80px;border-radius:16px;background:linear-gradient(135deg,rgba(124,106,255,.2),rgba(62,207,178,.15));border:1px solid rgba(255,255,255,.08);display:flex;align-items:center;justify-content:center;font-size:13px;color:rgba(255,255,255,.7);animation:breathFloat 4.5s ease-in-out infinite;transform-style:preserve-3d;box-shadow:0 12px 40px rgba(0,0,0,.3)">
          Floating Card
        </div>
      </div>
      <style>@keyframes breathFloat{0%,100%{transform:rotateX(0deg) translateY(0px)}50%{transform:rotateX(6deg) translateY(-8px)}}</style>`;
  },
  code: `/* 3D 呼吸悬浮动画 */
.float-container {
  perspective: 800px;
}

.float-element {
  transform-style: preserve-3d;
  animation: breathFloat 4.5s ease-in-out infinite;
}

/* 快速模式 (活泼) */
@keyframes breathFloat {
  0%, 100% { transform: rotateX(0deg) translateY(0px); }
  50%      { transform: rotateX(6deg) translateY(-8px); }
}

/* 慢速模式 (Chill) */
@keyframes breathFloatSlow {
  0%, 100% { transform: rotateX(0deg) translateY(0px); }
  50%      { transform: rotateX(4deg) translateY(-6px); }
}
.chill .float-element {
  animation: breathFloatSlow 8s ease-in-out infinite;
}`
},

{
  id: 'spectrum-bars',
  name: '音频频谱柱状图',
  desc: 'Web Audio API 实时分析 + Canvas 绘制频谱柱状图，支持交替透明度和颜色渐变。',
  source: 'both',
  tags: ['canvas', 'audio', '可视化'],
  status: 'ready',
  preview: function(container) {
    const cv = document.createElement('canvas');
    cv.style.cssText = 'width:100%;height:100%';
    container.appendChild(cv);
    const ctx = cv.getContext('2d');
    let t = 0;
    function resize() { cv.width = container.clientWidth * 2; cv.height = container.clientHeight * 2; }
    resize();
    (function draw() {
      if (!cv.isConnected) return;
      requestAnimationFrame(draw); t += 0.025;
      const w = cv.width, h = cv.height;
      ctx.fillStyle = '#101018'; ctx.fillRect(0, 0, w, h);
      const bars = 48, bw = w / bars * 0.7, gap = w / bars * 0.3;
      for (let i = 0; i < bars; i++) {
        const v = (Math.sin(t * 2.5 + i * 0.2) * 0.5 + 0.5) * (Math.sin(t * 1.3 + i * 0.15) * 0.3 + 0.7);
        const bh = v * h * 0.75;
        const hue = 240 + i * 3;
        const a = i % 2 === 0 ? 0.8 : 0.5;
        ctx.fillStyle = `hsla(${hue},70%,60%,${a})`;
        ctx.fillRect(i * (bw + gap) + gap / 2, h - bh, bw, bh);
      }
    })();
  },
  code: `// 音频频谱柱状图
// 1. 初始化 Web Audio
const audioCtx = new AudioContext();
const analyser = audioCtx.createAnalyser();
analyser.fftSize = 2048;
const dataArray = new Uint8Array(analyser.frequencyBinCount);

// 连接音源
const source = audioCtx.createMediaElementSource(audioElement);
source.connect(analyser);
analyser.connect(audioCtx.destination);

// 2. 绘制频谱
function drawSpectrum(ctx, w, h) {
  analyser.getByteFrequencyData(dataArray);
  ctx.clearRect(0, 0, w, h);

  const bars = 48;
  const barW = w / bars * 0.7;
  const gap = w / bars * 0.3;

  for (let i = 0; i < bars; i++) {
    const value = dataArray[Math.floor(i * dataArray.length / bars)] / 255;
    const barH = value * h * 0.8;
    const hue = 240 + i * 3;
    const alpha = i % 2 === 0 ? 0.8 : 0.5; // 交替透明度

    ctx.fillStyle = \`hsla(\${hue}, 70%, 60%, \${alpha})\`;
    ctx.fillRect(i * (barW + gap), h - barH, barW, barH);
  }
  requestAnimationFrame(() => drawSpectrum(ctx, w, h));
}`
},

{
  id: 'page-transition',
  name: '页面过渡动画',
  desc: '视图切换时的退出缩小+位移+透明 → 进入滑入+缩放恢复，支持弹簧物理缓动。',
  source: 'mychill',
  tags: ['css', '动画', '过渡'],
  status: 'ready',
  preview: function(container) {
    let state = 0;
    container.innerHTML = `
      <div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#101018;cursor:pointer;position:relative;overflow:hidden" id="transDemo">
        <div id="transA" style="position:absolute;padding:16px 32px;border-radius:16px;background:rgba(124,106,255,.12);border:1px solid rgba(124,106,255,.2);font-size:14px;color:#a78bfa;transition:all .45s cubic-bezier(.25,.46,.45,.94)">Page A</div>
        <div id="transB" style="position:absolute;padding:16px 32px;border-radius:16px;background:rgba(62,207,178,.12);border:1px solid rgba(62,207,178,.2);font-size:14px;color:#6ee7b7;transition:all .45s cubic-bezier(.25,.46,.45,.94);transform:translateX(100%) scale(.98);opacity:0">Page B</div>
        <div style="position:absolute;bottom:8px;font-size:10px;color:rgba(255,255,255,.2)">点击切换</div>
      </div>`;
    container.querySelector('#transDemo').onclick = () => {
      state = 1 - state;
      const a = container.querySelector('#transA'), b = container.querySelector('#transB');
      if (state) {
        a.style.cssText += ';transform:translateX(-100%) scale(.96);opacity:0';
        b.style.cssText += ';transform:translateX(0) scale(1);opacity:1';
      } else {
        a.style.cssText += ';transform:translateX(0) scale(1);opacity:1';
        b.style.cssText += ';transform:translateX(100%) scale(.98);opacity:0';
      }
    };
  },
  code: `/* 页面过渡动画系统 */

/* 退出动画 */
.page-exit {
  animation: pageOut 0.45s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
}
@keyframes pageOut {
  to {
    opacity: 0;
    transform: translateX(-24px) scale(0.985);
  }
}

/* 进入动画 */
.page-enter {
  animation: pageIn 0.45s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
}
@keyframes pageIn {
  from {
    opacity: 0;
    transform: translateX(100%) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateX(0) scale(1);
  }
}

/* 弹簧版本 (更有弹性) */
.page-enter-spring {
  animation: pageInSpring 0.55s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
}
@keyframes pageInSpring {
  from {
    opacity: 0;
    transform: translateX(80px) scale(0.96) skewX(-3deg);
  }
  to {
    opacity: 1;
    transform: translateX(0) scale(1) skewX(0deg);
  }
}`
},

{
  id: 'bg-texture',
  name: '背景纹理叠加',
  desc: '极低不透明度的噪点纹理 + 环境发光球，为纯色背景增加质感深度，纯 CSS 实现。',
  source: 'mychill',
  tags: ['css', '背景', '质感'],
  status: 'ready',
  preview: function(container) {
    container.innerHTML = `
      <div style="width:100%;height:100%;position:relative;background:#141420">
        <div style="position:absolute;inset:0;background:radial-gradient(circle at 30% 40%,rgba(124,106,255,0.08) 0%,transparent 50%);filter:blur(40px)"></div>
        <div style="position:absolute;inset:0;background:radial-gradient(circle at 70% 60%,rgba(62,207,178,0.06) 0%,transparent 45%);filter:blur(50px)"></div>
        <div style="position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,0.08) 0.5px,transparent 0.5px);background-size:16px 16px;opacity:0.3"></div>
        <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:13px;color:rgba(255,255,255,.3)">噪点 + 环境光球</div>
      </div>`;
  },
  code: `/* 背景纹理叠加系统 — 纯 CSS */

.textured-bg {
  position: relative;
  background: #141420;
}

/* 噪点纹理 */
.textured-bg::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image: radial-gradient(
    rgba(255,255,255,0.08) 0.5px,
    transparent 0.5px
  );
  background-size: 16px 16px;
  opacity: 0.3;
  pointer-events: none;
}

/* 环境发光球 (用额外元素) */
.ambient-glow-1 {
  position: absolute;
  width: 400px; height: 400px;
  top: 20%; left: 20%;
  background: radial-gradient(circle,
    rgba(124,106,255,0.08) 0%, transparent 70%);
  filter: blur(60px);
  pointer-events: none;
}

.ambient-glow-2 {
  position: absolute;
  width: 350px; height: 350px;
  bottom: 20%; right: 15%;
  background: radial-gradient(circle,
    rgba(62,207,178,0.06) 0%, transparent 65%);
  filter: blur(50px);
  pointer-events: none;
}`
},

{
  id: 'gradient-border',
  name: '渐变发光边框',
  desc: 'conic-gradient 旋转实现的动态渐变边框，@property 驱动，纯 CSS。',
  source: 'external',
  tags: ["css", "动画", "边框"],
  status: 'ready',
  preview: function(container) {
    container.innerHTML = `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#101018"><div style="position:relative;width:160px;height:100px;border-radius:16px;overflow:hidden"><div style="position:absolute;inset:-3px;background:conic-gradient(from var(--a,0deg),#7c6aff,#3ecfb2,#ef4444,#fbbf24,#7c6aff);animation:gbSpin 3s linear infinite;border-radius:inherit"></div><div style="position:absolute;inset:2px;background:#101018;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:13px;color:rgba(255,255,255,.7)">Gradient Border</div></div></div><style>@keyframes gbSpin{to{transform:rotate(360deg)}}</style>`;
  },
  code: `/* 渐变发光边框 — 纯 CSS */

@property --border-angle {
  syntax: '<angle>';
  initial-value: 0deg;
  inherits: false;
}

.gradient-border {
  position: relative;
  border-radius: 16px;
  overflow: hidden;
}

/* 旋转的渐变伪元素 */
.gradient-border::before {
  content: '';
  position: absolute;
  inset: -3px; /* 边框宽度 */
  background: conic-gradient(
    from var(--border-angle),
    #7c6aff, #3ecfb2, #ef4444, #fbbf24, #7c6aff
  );
  border-radius: inherit;
  animation: rotateBorder 3s linear infinite;
}

/* 内部遮罩 (保留边框可见) */
.gradient-border::after {
  content: '';
  position: absolute;
  inset: 2px;
  background: var(--bg, #101018);
  border-radius: calc(16px - 2px);
}

@keyframes rotateBorder {
  to { --border-angle: 360deg; }
}

/* 使用方式 */
<div class="gradient-border" style="width:200px;height:120px">
  <!-- 内容放在 z-index 更高的子元素中 -->
  <div style="position:relative;z-index:1;padding:20px">
    你的内容
  </div>
</div>`
},

{
  id: 'pulse-dot',
  name: '脉冲呼吸点',
  desc: 'scale + opacity 交替的圆形呼吸灯，纯 CSS keyframes 实现。',
  source: 'external',
  tags: ["css", "动画"],
  status: 'ready',
  preview: function(container) {
    container.innerHTML = `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#101018"><div style="width:16px;height:16px;border-radius:50%;background:#7c6aff;animation:pulse 2s ease-in-out infinite"></div></div><style>@keyframes pulse{0%,100%{transform:scale(1);opacity:.6}50%{transform:scale(1.8);opacity:1}}</style>`;
  },
  code: `/* 脉冲呼吸点 — 纯 CSS */

/* ─── 核心结构 ─── */
.pulse-dot {
  width: 12px;           /* 可调参数: 8~24px */
  height: 12px;
  border-radius: 50%;
  background: #7c6aff;   /* 可调参数: 任意颜色 */
  animation: pulse 2s ease-in-out infinite; /* 可调参数: 1~4s */
}

/* ─── 动画 ─── */
@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 0.6; }
  50%      { transform: scale(1.8); opacity: 1; }
}

/* ─── 使用方式 ─── */
/* <div class="pulse-dot"></div> */`
}


];
