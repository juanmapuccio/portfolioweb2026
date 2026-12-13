// The opening splash (InkSplash.astro): Joon-bi before the form. One GSAP timeline, scheduled by GSAP's ticker
// only, that moves transform, opacity, clip-path and stroke-dashoffset:
//   0.00  the belt mark's outline is drawn in ink, then its fills come in;
//   0.45  the rail fills belt by belt, white to black, and the mark takes each belt as its segment lands;
//   0.80  the name rises out of a mask (SplitText), then the ready stance line;
//   1.65  the sheet is pulled up off the hero (clip-path), and the hero's own entrance starts under it.
// A tap, a key or the wheel plays the rest four times faster. When it ends the block leaves the DOM.
// The hero entrance is CSS: html.tul-splash sets --splash-delay (1.65s), which the hero adds to its own delays,
// so the class stays on html for the life of the page and the hero needs no script to wait.
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';

const SKIP_EVENTS = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;

/** Resolves once the splash has left, or at once when there is none to play. */
export function playSplash(): Promise<void> {
  const root = document.documentElement;
  const el = document.querySelector<HTMLElement>('[data-splash]');
  if (!el || !root.classList.contains('tul-splash')) {
    el?.remove();
    root.classList.remove('tul-splash');
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    const mark = el.querySelector<SVGSVGElement>('.splash__mark');
    const outlines = el.querySelectorAll<SVGPathElement>('.bm__o');
    const fills = el.querySelectorAll<SVGPathElement>('.bm__f, .bm__s, .bm__k, .bm__d');
    const segs = [...el.querySelectorAll<HTMLElement>('.splash__seg')];
    const name = el.querySelector<HTMLElement>('[data-splash-name]');
    const ready = el.querySelector<HTMLElement>('.splash__ready');

    let split: SplitText | undefined;
    const finish = (): void => {
      for (const type of SKIP_EVENTS) window.removeEventListener(type, skip);
      split?.revert();
      el.remove();
      resolve();
    };

    const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: finish });
    // The CSS fallback hides the sheet at 4s; the timeline owns it from now on.
    el.style.animation = 'none';

    tl.to(outlines, { strokeDashoffset: 0, duration: 0.55, stagger: 0.05, ease: 'power2.inOut' }, 0);
    tl.to(fills, { opacity: 1, duration: 0.3 }, 0.35);

    segs.forEach((seg, i) => {
      const at = 0.45 + i * 0.09;
      tl.to(seg, { scaleX: 1, duration: 0.28 }, at);
      // The mark wears the belt whose segment just landed (the tokens follow data-belt).
      tl.call(() => mark?.setAttribute('data-belt', seg.dataset.belt ?? 'blanco'), undefined, at + 0.08);
    });

    if (name) {
      try {
        split = SplitText.create(name, { type: 'chars,words', mask: 'chars' });
        tl.set(name, { opacity: 1 }, 0.8);
        tl.fromTo(split.chars, { yPercent: 110 }, { yPercent: 0, duration: 0.7, stagger: 0.018 }, 0.8);
      } catch {
        tl.to(name, { opacity: 1, duration: 0.4 }, 0.8);
      }
    }
    if (ready) tl.fromTo(ready, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5 }, 1.15);

    // The sheet goes up like a page turned in a manual; the hero entrance plays underneath from here.
    tl.fromTo(
      el,
      { clipPath: 'inset(0% 0% 0% 0%)' },
      { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.75, ease: 'expo.inOut' },
      1.65
    );

    function skip(): void {
      tl.timeScale(4);
    }
    for (const type of SKIP_EVENTS) window.addEventListener(type, skip, { passive: true, once: true });
  });
}
