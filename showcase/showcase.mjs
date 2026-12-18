import { createElement, Github, Pause, Play, ArrowUpRight, Search, Bookmark, Plus, Menu } from 'lucide';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createSculpture } from './hero-scene.mjs';
import { createPointerMotion } from './pointer-motion.mjs';
import { setupProductSections } from './product-sections.mjs';

gsap.registerPlugin(ScrollTrigger);
let initialAnchorInterrupted = false;
const anchorIntentEvents = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
const interruptInitialAnchor = () => { initialAnchorInterrupted = true; };
anchorIntentEvents.forEach(type => window.addEventListener(type, interruptInitialAnchor, { passive: true }));
const icons = { github: Github, pause: Pause, play: Play, 'arrow-up-right': ArrowUpRight, search:Search, bookmark:Bookmark, plus:Plus, menu:Menu };
document.querySelectorAll('[data-icon]').forEach(node => {
  const svg = createElement(icons[node.dataset.icon]);
  svg.setAttribute('aria-hidden', 'true'); node.replaceWith(svg);
});
const productSections = setupProductSections();
const preference = matchMedia('(prefers-reduced-motion: reduce)');
const hero = document.querySelector('.hero');
const toggle = document.querySelector('.motion-toggle');
const story = document.querySelector('.product-scroll');
const storyPlayback = document.querySelector('.story-playback');
const slides = [...document.querySelectorAll('.product-slide')];
const tabs = [...document.querySelectorAll('[data-step]')];
const cinema = document.querySelector('.cinema');
const feature = cinema.querySelector('video');
const marquee = document.querySelector('.marquee-window');
const video = document.querySelector('.walkthrough');
const play = document.querySelector('.film-play');
const player = document.querySelector('.film-player');
const filmError = document.querySelector('.film-error');
let manualPause = false, storyPause = false, storyFocus = false;
let heroVisible = true, storyVisible = false, collectionVisible = false, filmVisible = false;
let sculpture, sceneMotion, storyTween, pointerMotion, marqueeTweens = [], activeStep = 0, resizeTimer;
let userPausedVideo = false, managedVideoPause = false, filmManual = false, videoRequest = null;
let autoplayBlocked = false;
video.muted = true;
try { sculpture = createSculpture(document.querySelector('.hero-art')); }
catch { document.querySelector('.hero-art').classList.remove('is-live'); }

function iconButton(button, paused, pausedLabel, playingLabel) {
  button.setAttribute('aria-pressed', String(paused));
  button.setAttribute('aria-label', paused ? playingLabel : pausedLabel);
  const iconName = paused ? 'play' : 'pause';
  // Keep pointer targets stable when focus changes during a click.
  if (button.dataset.motionIcon === iconName) return;
  button.dataset.motionIcon = iconName;
  const svg = createElement(paused ? Play : Pause); svg.setAttribute('aria-hidden', 'true');
  button.replaceChildren(svg);
}
function pauseVideo() {
  if (!video.paused) { managedVideoPause = true; video.pause(); }
}
async function startVideo(explicit = false) {
  if (videoRequest) return;
  if (explicit) { video.muted = false; filmManual = true; userPausedVideo = false; autoplayBlocked = false; }
  videoRequest = video.play();
  try {
    await videoRequest;
    if (cinema.open || !filmVisible || document.hidden || ((manualPause || preference.matches) && !filmManual)) pauseVideo();
  } catch (error) {
    // Scrolling away while media loads may abort play; this is not a policy denial.
    autoplayBlocked = error.name !== 'AbortError';
    play.hidden = false; play.disabled = false;
  } finally { videoRequest = null; }
}
function updateVideo() {
  if (cinema.open || !filmVisible || document.hidden || ((manualPause || preference.matches) && !filmManual)) { pauseVideo(); return; }
  if (!userPausedVideo && !autoplayBlocked && video.paused) {
    video.muted = true;
    void startVideo();
  }
}
function updateMotion() {
  const paused = manualPause || preference.matches || document.hidden || cinema.open;
  sculpture?.setPaused(paused || !heroVisible);
  // Pointer hover does not interrupt the owner's continuous moving collection.
  marqueeTweens.forEach(tween => tween.paused(paused || !collectionVisible));
  storyTween?.paused(paused || storyPause || storyFocus || !storyVisible);
  if (paused) pointerMotion?.reset();
  iconButton(toggle, manualPause, '暂停自动动效', '继续自动动效');
  toggle.title = preference.matches ? '已遵循系统减少动态效果设置' : toggle.getAttribute('aria-label');
  toggle.disabled = preference.matches;
  iconButton(storyPlayback, storyPause, '暂停功能演示', '继续功能演示');
  storyPlayback.disabled = preference.matches;
  updateVideo();
}
function selectStep(index) {
  activeStep = index;
  slides.forEach((slide, i) => { slide.classList.toggle('is-active', i === index); slide.setAttribute('aria-hidden', String(i !== index)); });
  tabs.forEach((tab, i) => { tab.setAttribute('aria-selected', String(i === index)); tab.tabIndex = i === index ? 0 : -1; });
  document.querySelector('#product-panel').setAttribute('aria-labelledby', tabs[index].id);
  document.querySelector('.story-caption').textContent = slides[index].querySelector('img').alt;
}
function restartStory() {
  storyTween?.kill(); gsap.set(tabs, { '--step-progress': 0 });
  if (preference.matches) { gsap.set(tabs[activeStep], { '--step-progress': 1 }); storyTween = null; return; }
  storyTween = gsap.to(tabs[activeStep], { '--step-progress': 1, duration: 3.5, ease: 'none', paused: true,
    onComplete() { selectStep((activeStep + 1) % tabs.length); restartStory(); updateMotion(); }
  });
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => { selectStep(i); restartStory(); updateMotion(); });
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight') next = (i + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (i + tabs.length - 1) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next === undefined) return;
    event.preventDefault(); storyFocus = true; selectStep(next); restartStory();
    tabs[next].focus({ preventScroll: true }); updateMotion();
  });
});
story.addEventListener('focusin', event => { storyFocus = event.target.matches(':focus-visible'); updateMotion(); });
story.addEventListener('focusout', event => { if (!story.contains(event.relatedTarget)) { storyFocus = false; updateMotion(); } });
story.addEventListener('pointerdown', () => { storyFocus = false; updateMotion(); });
storyPlayback.addEventListener('click', () => { storyPause = !storyPause; updateMotion(); });

function sizeMarquees() {
  document.querySelectorAll('.marquee-track').forEach(track => {
    const group = track.firstElementChild;
    [...track.children].slice(1).forEach(node => node.remove());
    // Ten genuinely different studies in each row; never fill with repeated cards.
    const copy = group.cloneNode(true); copy.setAttribute('aria-hidden', 'true');
    copy.querySelectorAll('a').forEach(link => { link.tabIndex = -1; });
    copy.querySelectorAll('img').forEach(img => { img.alt = ''; });
    track.append(copy);
  });
}
function configureMotion() {
  pointerMotion?.dispose(); pointerMotion = undefined;
  sceneMotion?.revert(); sceneMotion = undefined;
  marqueeTweens.forEach(tween => { tween.kill(); gsap.set(tween.targets(), { clearProps: 'transform' }); });
  marqueeTweens = []; sizeMarquees(); restartStory();
  pointerMotion = createPointerMotion({ preference, paused: () => manualPause || document.hidden });
  if (preference.matches) { sculpture?.setProgress(0); updateMotion(); return; }
  document.querySelectorAll('.marquee-track').forEach(track => {
    const distance = track.firstElementChild.getBoundingClientRect().width;
    marqueeTweens.push(gsap.fromTo(track, { xPercent: track.dataset.direction === 'reverse' ? -50 : 0 },
      { xPercent: track.dataset.direction === 'reverse' ? 0 : -50, duration: distance / 34, repeat: -1, ease: 'none', paused: true }));
  });
  sceneMotion = gsap.context(() => {
    gsap.to('.hero-art', { y: -56, scale: .96, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .65, onUpdate: self => sculpture?.setProgress(self.progress) } });
    gsap.to('.hero-copy', { opacity: .25, ease: 'none', scrollTrigger: { trigger: hero, start: '35% top', end: 'bottom top', scrub: .5 } });
    gsap.fromTo('.product-sticky', { y: 42 }, { y: 0, ease: 'none', scrollTrigger: { trigger: story, start: 'top bottom', end: 'top 18%', scrub: .65 } });
    gsap.fromTo('.product-window', { clipPath: 'inset(5% 3% 0% 3% round 6px)' }, { clipPath: 'inset(0% 0% 0% 0% round 4px)', ease: 'none', scrollTrigger: { trigger: story, start: 'top 90%', end: 'top 12%', scrub: .65 } });
    gsap.fromTo('.film-content', { y: 36, scale: .96 }, { y: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.film-section', start: 'top bottom', end: 'top 12%', scrub: .65 } });
    gsap.fromTo('.closing>img', { scale: .8 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.closing', start: 'top bottom', end: 'center 70%', scrub: .6 } });
  }, document.body);
  ScrollTrigger.refresh(); updateMotion();
}
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.target === hero) heroVisible = entry.isIntersecting;
    if (entry.target === marquee) collectionVisible = entry.isIntersecting;
    if (entry.target === document.querySelector('.product-window')) storyVisible = entry.isIntersecting && entry.intersectionRatio >= .3;
    if (entry.target === player) filmVisible = entry.isIntersecting && entry.intersectionRatio >= .25;
  }
  updateMotion();
}, { threshold: [0, .25, .3, .6] });
[hero, marquee, document.querySelector('.product-window'), player].forEach(node => observer.observe(node));
toggle.addEventListener('click', () => { manualPause = !manualPause; if (manualPause) filmManual = false; updateMotion(); });
preference.addEventListener('change', event => {
  if (event.matches) filmManual = false;
  configureMotion();
});
window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(configureMotion, 150); });
document.addEventListener('visibilitychange', updateMotion);
play.addEventListener('click', () => { play.disabled = true; filmError.hidden = true; void startVideo(true); });
video.addEventListener('play', () => {
  managedVideoPause = false; userPausedVideo = false;
  if (preference.matches && !videoRequest) filmManual = true;
  player.classList.add('has-started'); play.hidden = true;
});
video.addEventListener('pause', () => {
  if (managedVideoPause) { managedVideoPause = false; return; }
  if (filmVisible && !document.hidden && !manualPause && (!preference.matches || filmManual)) userPausedVideo = true;
});
video.addEventListener('error', () => { filmError.hidden = false; play.hidden = false; play.disabled = false; });
// Keep the inline preview silent on scroll. Full films start only on a user gesture.
const unavailable = cinema.querySelector('p');
document.querySelectorAll('[data-cinema]').forEach(link => {
  link.addEventListener('click', event => {
    if (!cinema.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    document.querySelector('#cinema-title').textContent = link.dataset.cinema;
    unavailable.hidden = true;
    unavailable.querySelector('a').href = link.href;
    cinema.showModal();
    updateMotion();
    if (link.dataset.captions) {
      const track = document.createElement('track');
      Object.assign(track, { kind: 'captions', label: '中文', srclang: 'zh', default: true, src: link.dataset.captions });
      feature.append(track);
    }
    feature.src = link.href;
    feature.play().catch(() => { /* Native controls remain available. */ });
  });
});
feature.addEventListener('error', () => { unavailable.hidden = false; });
cinema.addEventListener('click', event => {
  if (event.target === cinema) cinema.close();
});
cinema.addEventListener('close', () => {
  feature.pause();
  feature.replaceChildren();
  feature.removeAttribute('src');
  feature.load();
  updateMotion();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) feature.pause(); });
configureMotion();
// ScrollTrigger measures the hero during boot; restore a direct section URL once
// browser layout is settled, without animating or taking over subsequent scroll.
window.addEventListener('load', () => {
  anchorIntentEvents.forEach(type => window.removeEventListener(type, interruptInitialAnchor));
  if (!initialAnchorInterrupted && ['#overview', '#collection', '#film', '#faq'].includes(location.hash)) {
    document.querySelector(location.hash)?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }
}, { once: true });
window.addEventListener('pagehide', event => {
  sculpture?.setPaused(true); marqueeTweens.forEach(tween => tween.pause()); storyTween?.pause(); pauseVideo();
  if (event.persisted) return;
  observer.disconnect(); sceneMotion?.revert(); pointerMotion?.dispose(); productSections.dispose(); marqueeTweens.forEach(tween => tween.kill()); storyTween?.kill(); sculpture?.dispose(); clearTimeout(resizeTimer);
});
window.addEventListener('pageshow', event => { if (event.persisted) { ScrollTrigger.refresh(); updateMotion(); } });
