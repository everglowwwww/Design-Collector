(() => {
  'use strict';
  let message = '';
  function setStatus(text) {
    message = text;
    const el = document.getElementById('showcaseStatus');
    if (el) { el.textContent = text; el.hidden = !text; }
  }
  window.addEventListener('error', event => {
    if (/THREE|WebGL|ParticleCoverSystem/.test(event.message || '')) {
      setStatus('3D 场景未能启动，请检查浏览器的图形加速设置后刷新。');
    }
  });
  window.addEventListener('particlecovererror', () => setStatus('图片暂时无法加载，请切换另一张图片或稍后刷新。'));
  window.addEventListener('particlecoverload', () => setStatus(''));
  document.addEventListener('DOMContentLoaded', () => {
    const entries = [
      ['library', '../library/component-library.html', '组件库'],
      ['gallery', '../demos/demo1-gallery.html', '摄影画廊'],
      ['profile', '../demos/demo2-profile.html', '粒子名片'],
      ['mic', '../demos/demo3-mic.html', '声音实验']
    ];
    const active = document.body.dataset.demo || 'library';
    const nav = document.createElement('nav');
    nav.className = 'showcase-nav';
    nav.setAttribute('aria-label', 'Design Collector');
    for (const [key, href, title] of entries) {
      const link = document.createElement('a');
      link.href = href; link.textContent = title;
      if (key === active) link.setAttribute('aria-current', 'page');
      nav.append(link);
    }
    const source = document.createElement('a');
    source.href = 'https://github.com/everglowwwww/Design-Collector';
    source.textContent = 'GitHub'; source.className = 'source-link';
    source.target = '_blank'; source.rel = 'noopener noreferrer'; nav.append(source);
    document.body.prepend(nav);
    const status = document.createElement('div');
    status.id = 'showcaseStatus'; status.className = 'showcase-status'; status.setAttribute('role', 'status');
    document.body.append(status); setStatus(message);
  });
})();
