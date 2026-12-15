export const ENTRY_SESSION_KEY = 'collector-entered-v07-phase';
export const ENTRY_DURATION = 1800;
let stopEntry;

export function playArchiveEntry({ force = false } = {}) {
  stopEntry?.();
  const motion = matchMedia('(prefers-reduced-motion:reduce)');
  if (motion.matches) return false;
  try { if (!force && sessionStorage.getItem(ENTRY_SESSION_KEY)) return false; } catch {}
  const mark = document.querySelector('.brand-mark');
  if (!mark || typeof mark.animate !== 'function') return false;
  const target = mark.getBoundingClientRect();
  if (!target.width || !target.height) return false;

  const arrival = document.createElement('div');
  arrival.className = 'brand-arrival'; arrival.setAttribute('aria-hidden', 'true');
  const copy = mark.cloneNode(true); arrival.append(copy);
  const veil = document.createElement('div');
  veil.className = 'brand-veil'; veil.setAttribute('aria-hidden', 'true');
  document.body.append(veil, arrival);
  const size = Math.min(140, innerWidth * .29, innerHeight * .24);
  arrival.style.width = `${size}px`; arrival.style.height = `${size}px`;
  document.body.classList.add('folio-enter');
  const animations = [];
  const track = (element, frames, options) => {
    if (element) animations.push(element.animate(frames, { fill: 'both', ...options }));
    return animations.at(-1);
  };
  let timer, finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    clearTimeout(timer); animations.forEach(animation => animation.cancel());
    arrival.remove(); veil.remove(); document.body.classList.remove('folio-enter');
    removeEventListener('resize', finish); document.removeEventListener('visibilitychange', hidden);
    document.removeEventListener('pointerdown', finish, true); document.removeEventListener('keydown', finish, true);
    motion.removeEventListener?.('change', finish);
    if (stopEntry === finish) stopEntry = undefined;
  };
  const hidden = () => { if (document.hidden) finish(); };
  stopEntry = finish;
  try {
    // One shared pivot, a small phase lag, then a held silhouette before the dissolve.
    const entrance = track(arrival, [
      { opacity: 0, offset: 0, easing: 'ease-out' },
      { opacity: 1, offset: .1 },
      { opacity: 1, offset: .79, easing: 'ease-in-out' },
      { opacity: 0, offset: .92 },
      { opacity: 0, offset: 1 }
    ], { duration: ENTRY_DURATION });
    track(veil, [
      { opacity: 1 }, { opacity: 1, offset: .81, easing: 'ease-in-out' }, { opacity: 0 }
    ], { duration: ENTRY_DURATION });
    copy.querySelectorAll('.mark-leaf').forEach((leaf, i) => {
      track(leaf, [{ transform: 'rotate(-330deg)' }, { transform: 'rotate(0deg)' }],
        { duration: 1100, delay: 80 + i * 44, easing: 'cubic-bezier(.3,0,.12,1)' });
    });
    entrance.finished.then(finish, finish);
    try { sessionStorage.setItem(ENTRY_SESSION_KEY, '1'); } catch {}
    timer = setTimeout(finish, ENTRY_DURATION + 180);
    addEventListener('resize', finish, { once: true });
    document.addEventListener('visibilitychange', hidden);
    document.addEventListener('pointerdown', finish, { once: true, capture: true });
    document.addEventListener('keydown', finish, { once: true, capture: true });
    motion.addEventListener?.('change', finish, { once: true });
    return true;
  } catch {
    finish(); return false;
  }
}
