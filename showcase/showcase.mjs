import { createElement, Pause, Play } from 'lucide';

const film = document.querySelector('.hero-film');
const toggle = document.querySelector('.motion-toggle');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
let manuallyPaused = false;
function update() {
  const paused = manuallyPaused || preference.matches || document.hidden;
  if (paused) film.pause();
  else film.play().catch(() => {});
  toggle.setAttribute('aria-pressed', String(manuallyPaused));
  toggle.setAttribute('aria-label', manuallyPaused ? '播放背景动效' : '暂停背景动效');
  toggle.title = toggle.getAttribute('aria-label');
  const icon = createElement(manuallyPaused ? Play : Pause);
  icon.setAttribute('width', '15');
  icon.setAttribute('height', '15');
  toggle.firstElementChild.replaceChildren(icon);
  toggle.disabled = preference.matches;
}
toggle.addEventListener('click', () => { manuallyPaused = !manuallyPaused; update(); });
preference.addEventListener('change', update);
document.addEventListener('visibilitychange', update);
update();

