import { createElement, Github, Pause, Play, ArrowUpRight, ChevronDown, Download } from 'lucide';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createSculpture } from './hero-scene.mjs';

gsap.registerPlugin(ScrollTrigger);
const icons = { github: Github, pause: Pause, play: Play, 'arrow-up-right': ArrowUpRight, 'chevron-down': ChevronDown, download: Download };
document.querySelectorAll('[data-icon]').forEach(node => {
  const svg = createElement(icons[node.dataset.icon]);
  svg.setAttribute('aria-hidden', 'true'); node.replaceWith(svg);
});

const preference = matchMedia('(prefers-reduced-motion: reduce)');
const desktop = matchMedia('(min-width: 851px) and (min-height: 700px)');
const hero = document.querySelector('.hero');
const toggle = document.querySelector('.motion-toggle');
const story = document.querySelector('.product-scroll');
const slides = [...document.querySelectorAll('.product-slide')];
const tabs = [...document.querySelectorAll('[data-step]')];
const captions = ['让真正的效果，成为你的目录。', '在自己的页面里，试试它的手感。', '留下代码，也留下下一次创作的起点。'];
const marquee = document.querySelector('.marquee-window');
let manualPause = false, heroVisible = true, collectionVisible = false, marqueeHover = false, marqueeFocus = false;
let sculpture, storyTrigger, sceneMotion, marqueeTweens = [], activeStep = 0;
try { sculpture = createSculpture(document.querySelector('.hero-art')); }
catch { document.querySelector('.hero-art').classList.remove('is-live'); }

function updateMotion() {
  const paused = manualPause || preference.matches || document.hidden;
  sculpture?.setPaused(paused || !heroVisible);
  marqueeTweens.forEach(tween => tween.paused(paused || !collectionVisible || marqueeHover || marqueeFocus));
  toggle.setAttribute('aria-pressed', String(manualPause));
  toggle.setAttribute('aria-label', manualPause ? '继续自动动效' : '暂停自动动效');
  toggle.title = preference.matches ? '已遵循系统减少动态效果设置' : toggle.getAttribute('aria-label');
  toggle.disabled = preference.matches;
  const svg = createElement(manualPause ? Play : Pause); svg.setAttribute('aria-hidden', 'true'); toggle.replaceChildren(svg);
}

function selectStep(index) {
  if (index === activeStep) return;
  activeStep = index;
  slides.forEach((slide, i) => { slide.classList.toggle('is-active', i === index); slide.setAttribute('aria-hidden', String(i !== index)); });
  tabs.forEach((tab, i) => { tab.setAttribute('aria-selected', String(i === index)); tab.tabIndex = i === index ? 0 : -1; });
  document.querySelector('#product-panel').setAttribute('aria-labelledby', tabs[index].id);
  document.querySelector('.story-caption').textContent = captions[index];
}

function activateStep(index) {
  selectStep(index);
  if (storyTrigger) {
    const target = storyTrigger.start + (index + .45) / 3 * (storyTrigger.end - storyTrigger.start);
    window.scrollTo({ top: target, behavior: preference.matches ? 'instant' : 'smooth' });
  }
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => activateStep(i));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight') next = (i + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (i + tabs.length - 1) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next === undefined) return;
    event.preventDefault(); activateStep(next); tabs[next].focus({ preventScroll: true });
  });
});

function hiddenCopy(node) {
  const copy = node.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  if (copy.matches('a')) copy.tabIndex = -1;
  copy.querySelectorAll('a').forEach(link => { link.tabIndex = -1; });
  copy.querySelectorAll('img').forEach(img => { img.alt = ''; });
  return copy;
}

function sizeMarquees() {
  document.querySelectorAll('.marquee-track').forEach(track => {
    const group = track.firstElementChild;
    [...track.children].slice(1).forEach(node => node.remove());
    group.querySelectorAll('[data-loop-extra]').forEach(node => node.remove());
    const originals = [...group.children];
    // Fill one complete viewport before duplicating the seamless loop unit.
    while (group.getBoundingClientRect().width < innerWidth) {
      originals.forEach(node => {
        const copy = hiddenCopy(node); copy.dataset.loopExtra = ''; group.append(copy);
      });
    }
    track.append(hiddenCopy(group));
  });
}

function configureMotion() {
  storyTrigger?.kill(); storyTrigger = undefined;
  sceneMotion?.revert(); sceneMotion = undefined;
  marqueeTweens.forEach(tween => { tween.kill(); gsap.set(tween.targets(), { clearProps: 'transform' }); });
  marqueeTweens = [];
  sizeMarquees();
  story.classList.remove('is-scroll-story');
  if (preference.matches) { sculpture?.setProgress(0); selectStep(activeStep); updateMotion(); return; }
  document.querySelectorAll('.marquee-track').forEach(track => {
    marqueeTweens.push(gsap.fromTo(track, { xPercent: track.dataset.direction === 'reverse' ? -50 : 0 },
      { xPercent: track.dataset.direction === 'reverse' ? 0 : -50, duration: 46, repeat: -1, ease: 'none', paused: true }));
  });
  sceneMotion = gsap.context(() => {
    gsap.to('.hero-art', { y: -42, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .6, onUpdate: self => sculpture?.setProgress(self.progress) } });
    gsap.to('.hero-copy', { y: -18, opacity: .35, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: '65% top', scrub: .5 } });
  }, hero);
  if (desktop.matches) {
    story.classList.add('is-scroll-story');
    storyTrigger = ScrollTrigger.create({ trigger: story, start: 'top top+=74', end: 'bottom bottom', onUpdate: self => selectStep(Math.min(2, Math.floor(self.progress * 3))) });
  }
  ScrollTrigger.refresh(); updateMotion();
}

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.target === hero) heroVisible = entry.isIntersecting;
    if (entry.target === marquee) collectionVisible = entry.isIntersecting;
  }
  updateMotion();
}, { rootMargin: '60px' });
observer.observe(hero); observer.observe(marquee);
toggle.addEventListener('click', () => { manualPause = !manualPause; updateMotion(); });
marquee.addEventListener('mouseenter', () => { marqueeHover = true; updateMotion(); });
marquee.addEventListener('mouseleave', () => { marqueeHover = false; updateMotion(); });
marquee.addEventListener('focusin', () => { marqueeFocus = true; updateMotion(); });
marquee.addEventListener('focusout', event => { marqueeFocus = marquee.contains(event.relatedTarget); updateMotion(); });
preference.addEventListener('change', configureMotion);
desktop.addEventListener('change', configureMotion);
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer); resizeTimer = setTimeout(configureMotion, 150);
});
document.addEventListener('visibilitychange', updateMotion);
configureMotion();

const video = document.querySelector('.walkthrough');
const play = document.querySelector('.film-play');
const player = document.querySelector('.film-player');
const filmError = document.querySelector('.film-error');
play.addEventListener('click', async () => {
  play.disabled = true; filmError.hidden = true;
  try { video.controls = true; await video.play(); }
  catch { play.disabled = false; filmError.hidden = false; }
});
video.addEventListener('play', () => { player.classList.add('has-started'); play.hidden = true; });
video.addEventListener('ended', () => { play.hidden = false; play.disabled = false; });
video.addEventListener('error', () => { filmError.hidden = false; play.disabled = false; });
window.addEventListener('pagehide', event => {
  if (event.persisted) {
    sculpture?.setPaused(true); marqueeTweens.forEach(tween => tween.pause()); video.pause(); return;
  }
  observer.disconnect(); storyTrigger?.kill(); sceneMotion?.revert(); marqueeTweens.forEach(tween => tween.kill()); sculpture?.dispose();
  clearTimeout(resizeTimer);
});
window.addEventListener('pageshow', event => { if (event.persisted) { ScrollTrigger.refresh(); updateMotion(); } });
