// Bends the tying belt to follow the scroll: reads the `--p` the scroll engine writes on the scene (tul.ts),
// eases towards it and redraws the two ends. Runs only while the scene is on screen.
import { curveD, knotAmount, stageAt, strapsAt, tipAt, KNOT } from '../components/tul/beltTie';
import { follow, type FollowProfile } from './follow';

const EASE: FollowProfile = { ease: 0.12, maxRate: 0.7 };

function draw(root: HTMLElement, p: number): void {
  const s = stageAt(p);
  // Which principle the phone layout shows.
  root.dataset.at = String(Math.round(s));
  const straps = strapsAt(s);
  const width = Number(root.dataset.width);
  for (const end of ['a', 'b'] as const) {
    const tip = tipAt(straps[end], width);
    root.querySelector(`[data-curve="${end}"]`)?.setAttribute('d', curveD(straps[end]));
    root.querySelector(`[data-cap="${end}"]`)?.setAttribute('d', tip.cap);
    root.querySelector(`[data-fray="${end}"]`)?.setAttribute('d', tip.fray);
    if (end === 'b') {
      root.querySelector('[data-dan]')?.setAttribute('transform', `translate(${tip.x} ${tip.y}) rotate(${tip.angle})`);
    }
  }
  const knot = knotAmount(s);
  // The knot starts loose and large and is pulled tight.
  const scale = knot * (1.35 - 0.35 * knot) * (1 - 0.05 * Math.max(0, s - 3));
  root
    .querySelector('[data-tie="knot"]')
    ?.setAttribute('transform', `translate(${KNOT.x} ${KNOT.y}) scale(${scale.toFixed(3)}) translate(${-KNOT.x} ${-KNOT.y})`);
  // The gold and the concentration lines arrive as the knot is tightened.
  root.style.setProperty('--burst', Math.min(1, Math.max(0, s - 3)).toFixed(3));
}

export function bootBeltTie(): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (const root of document.querySelectorAll<HTMLElement>('[data-belt-tie]')) {
    const target = (): number => Number(root.style.getPropertyValue('--p') || 0);
    let current = target();
    let frame = 0;
    let last = 0;
    draw(root, current);
    const tick = (now: number): void => {
      const next = follow(current, target(), Math.min(64, now - last || 16.7), EASE);
      last = now;
      if (next !== current) draw(root, (current = next));
      frame = requestAnimationFrame(tick);
    };
    new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    }).observe(root);
  }
}
