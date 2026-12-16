// The only scroll engine of the tul world. Native scroll, no smooth-scroll library.
//
// Contract for chapters (T4+):
//   [data-tul-scene]   element whose scroll span (top of element at viewport top, to its
//                      bottom at viewport bottom) writes `--p` (0..1) and `--draw`.
//   data-p-from/to     optional range (default 0..1) that --p is mapped onto for `--draw`.
//   data-q-end         optional: --q (0..1) runs over scene progress 0..q-end (the hero's portrait
//                      turning into the path).
//   data-draw-start    optional: --draw starts moving once the scene progress passes this value.
//   data-scene-span    "enter": the span starts when the element's top enters at the viewport bottom (a
//                      one-screen scene that is never pinned, e.g. the close: it draws while it scrolls in).
//                      "settle": the same start, but the span ends when the element's centre reaches 55% of the
//                      viewport, so a short figure (the lead-case flow) draws over about half a screen of scroll
//                      instead of its own height, and is complete a little past mid-view.
//                      "reveal": the same span as "settle", but it also runs in the lite mode (phones). For a light
//                      effect of a few elements that only moves transform and clip-path (the black belt wall).
//   data-scrub         optional: seconds of scrub smoothing (default 0.4); the black belt panels follow a little
//                      slower so they glide instead of tracking the wheel step by step.
//   --draw             0..1 line drawing progress: stroke-dashoffset.
//   main section[data-belt]  the section at mid-viewport sets html[data-active-belt] and the header
//                      grade indicator ([data-grade-gup], [data-grade-form]). The belt never changes the
//                      page background: the field is white up to the red belt and flips to black once, at 1st
//                      dan (see [data-tul-passage]). The belt only drives the header belt mark (a short
//                      clip-path wipe from the previous belt) and accent colours. Sections after the black belt (principles, sheet,
//                      close) carry data-belt="negro" as their accent, so the header keeps showing 1st dan.
//   data-form-label    optional on a sub-scene (black belt passages): the header's form text shows
//                      this label while the sub-scene sits at mid-viewport.
//   [data-tul-passage] spacer between two chapters (InkPassage.astro): `--p` (0..1) while it crosses the
//                      viewport (top at the bottom edge to bottom at the top edge). The belt drawing inside
//                      ([data-belt-drawing]) unties and ties with it. The one that arrives at 1st dan also
//                      drives the black flood and sets html[data-field="dark"] at p >= 0.5.
// With reduced motion nothing is scrubbed: --p and --draw are 1, everything is drawn.
// Only GSAP's ticker schedules frames here; only CSS-driven transform, opacity, clip-path
// and stroke-dashoffset react to the variables.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { playSplash } from './splash';
import { playTitleReveal } from './titleReveal';
import { buildBeltTimeline } from './beltDrawing';
import { FLOOD_FULL } from './passage';

type Grade = { gup: string; form: string };

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Phones and low-power devices (html.lite, set by TulLayout's inline script): the settle panels land without a
// scrubbed wipe, the passage belt is not re-drawn and the titles skip SplitText.
const lite = root.classList.contains('lite');

// GSAP's formerly paid plugins ship free in the `gsap` package: SplitText for the title reveal and DrawSVG for the belt drawing.
gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);

type Grades = Record<string, Grade>;

const indicator = document.querySelector<HTMLElement>('[data-grade-indicator]');
const gupEl = document.querySelector<HTMLElement>('[data-grade-gup]');
const formEl = document.querySelector<HTMLElement>('[data-grade-form]');

let grades: Grades = {};
try {
  grades = JSON.parse(indicator?.dataset.grades ?? '{}') as Grades;
} catch {
  grades = {};
}

const swatchPrev = document.querySelector<HTMLElement>('[data-swatch-prev]');
const swatchFill = document.querySelector<HTMLElement>('[data-swatch-fill]');

/** Belt whose grade the indicator currently shows. */
let shownGrade = '';

/** Line hand-off: the new belt's fill wipes over the previous one (instant with reduced motion). */
function wipeSwatch(from: string, key: string): void {
  if (reduced || !swatchFill || !swatchPrev || !swatchFill.animate) return;
  swatchPrev.style.setProperty('--belt-fill', from);
  swatchPrev.style.setProperty('--belt-key', key);
  swatchFill.animate(
    [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }],
    { duration: 450, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
  );
}

function setBelt(belt: string): void {
  if (shownGrade === belt) return;
  const header = swatchFill?.closest<HTMLElement>('.tul-header');
  const style = header ? getComputedStyle(header) : undefined;
  const from = style?.getPropertyValue('--belt-fill').trim() ?? '';
  const key = style?.getPropertyValue('--belt-key').trim() ?? '';
  const first = shownGrade === '';
  shownGrade = belt;
  root.dataset.activeBelt = belt;
  if (!first && from) wipeSwatch(from, key);
  for (const link of document.querySelectorAll('[data-belt-link]')) {
    if (link.getAttribute('data-belt-link') === belt) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
  const grade = grades[belt];
  if (grade && gupEl) gupEl.textContent = grade.gup;
  if (grade && formEl) formEl.textContent = grade.form;
  if (grade) indicator?.setAttribute('aria-label', `${indicator.dataset.label}: ${grade.gup}. ${indicator.dataset.action}`);
}

function readRange(el: HTMLElement): [number, number] {
  const from = parseFloat(el.dataset.pFrom ?? '0');
  const to = parseFloat(el.dataset.pTo ?? '1');
  return [Number.isFinite(from) ? from : 0, Number.isFinite(to) ? to : 1];
}

const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));

function write(el: HTMLElement, p: number, from: number, to: number): void {
  const qEnd = parseFloat(el.dataset.qEnd ?? '');
  const drawStart = parseFloat(el.dataset.drawStart ?? '0') || 0;
  el.style.setProperty('--p', p.toFixed(4));
  if (Number.isFinite(qEnd) && qEnd > 0) el.style.setProperty('--q', clamp01(p / qEnd).toFixed(4));
  const d = clamp01((p - drawStart) / (1 - drawStart));
  el.style.setProperty('--draw', (from + (to - from) * d).toFixed(4));
}

/** A panel waiting behind a sliding door: being on screen does not reveal it while the door is there. */
function behindDoor(el: HTMLElement): boolean {
  const door = el.closest('[data-door-open]')?.querySelector<HTMLElement>('[data-door]');
  return !!door && getComputedStyle(door).display !== 'none';
}

/**
 * The panel behind the door is drawn by the scroll: once the leaves are fully open (`data-door-open`) its CSS
 * animations are held paused and sought with the progress up to `data-ink-end`, so scrolling back up takes the
 * drawing back stroke by stroke. Keyboard focus inside takes the door away, so it shows the finished drawing.
 */
function initDoor(scene: HTMLElement): (p: number) => void {
  const doorOpen = parseFloat(scene.dataset.doorOpen ?? '');
  const inkEnd = parseFloat(scene.dataset.inkEnd ?? '');
  const panel = scene.querySelector<HTMLElement>('[data-enter]');
  if (!Number.isFinite(doorOpen) || !Number.isFinite(inkEnd) || !panel) return () => {};

  let inked: Animation[] = [];
  let end = 0;
  let last = 0;
  const seek = (p: number, focused = scene.matches(':focus-within')): void => {
    last = p;
    // No door (phones): the panel plays by itself when it enters the screen.
    if (!behindDoor(panel)) return;
    if (!inked.length) {
      panel.classList.add('is-in');
      // Held from the start: a finished animation without a fill would drop out of the list.
      inked = panel.getAnimations({ subtree: true });
      for (const animation of inked) {
        animation.pause();
        end = Math.max(end, Number(animation.effect?.getComputedTiming().endTime ?? 0));
      }
    }
    const at = focused ? 1 : clamp01((p - doorOpen) / (inkEnd - doorOpen));
    for (const animation of inked) animation.currentTime = at * end;
  };
  scene.addEventListener('focusin', () => seek(last));
  // On focusout :focus-within still matches: where focus is going says whether it stays inside.
  scene.addEventListener('focusout', (event) => seek(last, scene.contains(event.relatedTarget as Node | null)));
  return seek;
}

function initScenes(): void {
  const scenes = document.querySelectorAll<HTMLElement>('[data-tul-scene]');

  for (const el of scenes) {
    if (reduced) {
      // A scene with a portrait phase stays in its static state (portrait shown, line undrawn).
      if (el.dataset.qEnd) continue;
      el.style.setProperty('--p', '1');
      el.style.setProperty('--draw', '1');
      continue;
    }

    const enter = el.dataset.sceneSpan === 'enter';
    const reveal = el.dataset.sceneSpan === 'reveal';
    const settle = el.dataset.sceneSpan === 'settle' || reveal;
    if (lite && settle && !reveal) {
      el.style.setProperty('--p', '1');
      el.style.setProperty('--draw', '1');
      continue;
    }

    const [from, to] = readRange(el);
    const scrub = parseFloat(el.dataset.scrub ?? '');
    const state = { p: 0 };
    const openDoor = initDoor(el);
    write(el, 0, from, to);

    gsap.to(state, {
      p: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: el,
        start: enter || settle ? 'top bottom' : 'top top',
        end: settle ? 'center 55%' : 'bottom bottom',
        scrub: Number.isFinite(scrub) && scrub > 0 ? scrub : 0.4
      },
      onUpdate: () => {
        write(el, state.p, from, to);
        openDoor(state.p);
      }
    });
  }
}

// [data-tul-passage]  an in-flow spacer between two chapters. It writes its own `--p` (the CSS of the flood
//                     reads it) and scrubs the belt drawing inside it (beltDrawing.ts) with the same value.
//                     With reduced motion nothing is written and the CSS shows a static gap with the
//                     finished drawing.
// The passage that arrives at 1st dan (data-belt="negro") is the red-to-black moment (passage.ts). It overlaps the
// tail of the manga ([data-manga-tail], MangaBelts.astro), so its span is its top at the viewport bottom to its bottom
// there, while the red belt of the tail stays pinned. It also:
//   - hands its progress to the tail as `--pass` (the drawn red belt soaks up the ink from its knot);
//   - publishes where that knot sits on the pinned tail stage (`--ink-ox` / `--ink-oy`, px), the origin of the
//     flood; measured on refresh;
//   - owns the field flip: once its progress passes FLOOD_FULL the black flood covers the whole view, so the page
//     tokens are switched to the dark field underneath it (html[data-field="dark"], tokens.css) and switched back when
//     scrolling up past it. Both read the same scrubbed `p`, so the flip always happens while the flood is fully
//     opaque. FLOOD_FULL comes from passage.ts, which InkPassage.astro passes to its CSS as well.

function setField(dark: boolean): void {
  if (dark) {
    if (root.dataset.field !== 'dark') root.dataset.field = 'dark';
    // The header names the black belt as soon as the page is black.
    if (shownGrade !== 'negro') setBelt('negro');
  } else if (root.dataset.field) {
    delete root.dataset.field;
    if (shownGrade === 'negro') setBelt('rojo');
  }
}

function initPassages(): void {
  if (reduced) return;
  for (const el of document.querySelectorAll<HTMLElement>('[data-tul-passage]')) {
    const flips = el.dataset.belt === 'negro';
    const state = { p: 0 };
    el.style.setProperty('--p', '0');
    const stage = flips ? document.querySelector<HTMLElement>('[data-manga-tail]') : null;
    if (stage) {
      const pinned = stage.querySelector<HTMLElement>('[data-manga-tail-stage]');
      const knot = stage.querySelector<HTMLElement>('[data-manga-knot]');
      // The knot of the drawn belt (60, 31 of 120 x 88) on the pinned stage (sticky at top 0).
      const origin = (): void => {
        if (!pinned || !knot || knot.offsetWidth === 0) return;
        const box = knot.getBoundingClientRect();
        const top = box.top - pinned.getBoundingClientRect().top;
        el.style.setProperty('--ink-ox', `${(box.left + box.width / 2).toFixed(1)}px`);
        el.style.setProperty('--ink-oy', `${(top + box.height * (31 / 88)).toFixed(1)}px`);
      };
      origin();
      ScrollTrigger.addEventListener('refresh', origin);
    }

    // The belt drawing of the spacer unties and ties again with the same `p`. DrawSVG needs the drawing
    // to be rendered, so the timeline is built the first time it is (it is hidden on desktop once the 3D
    // belt is ready, and may only show after a resize).
    const drawing = el.querySelector<SVGSVGElement>('[data-belt-drawing]');
    let belt: gsap.core.Timeline | null = null;
    let tried = false;
    const ensureDrawing = (): void => {
      if (lite) return;
      if (tried || !drawing || drawing.getClientRects().length === 0) return;
      tried = true;
      belt = buildBeltTimeline(drawing);
      belt?.progress(state.p);
    };
    ensureDrawing();
    if (flips) root.dataset.passage = 'on';

    gsap.to(state, {
      p: 1,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: flips ? 'bottom bottom' : 'bottom top', scrub: flips ? 0.5 : 0.4 },
      onUpdate: () => {
        el.style.setProperty('--p', state.p.toFixed(4));
        stage?.style.setProperty('--pass', state.p.toFixed(4));
        ensureDrawing();
        belt?.progress(state.p);
        if (flips) setField(state.p >= FLOOD_FULL);
      }
    });
  }
}

function initChapters(): void {
  const sections = document.querySelectorAll<HTMLElement>('main section[data-belt]');
  if (!sections.length) return;

  // A thin band at the middle of the viewport decides the active chapter.
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const target = entry.target as HTMLElement;
        // The black chapter lies under the pinned red belt until the flood covers it: setField names it then.
        if (target.id === 'primer-dan' && !reduced && root.dataset.field !== 'dark') continue;
        const belt = target.dataset.belt ?? 'blanco';
        setBelt(belt);
      }
    },
    { rootMargin: '-50% 0px -50% 0px', threshold: 0 }
  );

  for (const section of sections) observer.observe(section);

  // Black belt passages: the header's form text follows the sub-scene at mid-viewport and falls
  // back to the chapter's own text when none is there.
  const passages = document.querySelectorAll<HTMLElement>('[data-form-label]');
  if (!passages.length || !formEl) return;

  const passageObserver = new IntersectionObserver(
    (entries) => {
      // Exits first, so moving from one passage to the next never ends on the fallback.
      for (const entry of entries) {
        if (entry.isIntersecting) continue;
        const fallback = grades[shownGrade]?.form;
        if (fallback) formEl.textContent = fallback;
      }
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const label = (entry.target as HTMLElement).dataset.formLabel;
        if (label) formEl.textContent = label;
      }
    },
    { rootMargin: '-50% 0px -50% 0px', threshold: 0 }
  );

  for (const passage of passages) passageObserver.observe(passage);
}

// The entrance is pure CSS keyed on html.tul-intro (set by the layout's inline script).
// Clear it once it has played so the frame returns to solid strokes.
function endIntro(): void {
  if (!root.classList.contains('tul-intro')) return;
  gsap.delayedCall(2.4, () => root.classList.remove('tul-intro'));
}

// Entrances, once per element. Without motion, or without IntersectionObserver, nothing is
// hidden: the CSS "from" states exist only under html.js with motion allowed, and the plain
// state (visible title, full-opacity words) is what is left when this does not run.
//   [data-split-title]  chapter title reveal (titleReveal.ts): `.is-in` once the entrance has been built and starts
//                       (letters rise out of a SplitText mask), `.is-done` when
//                       it has finished and the real h2 is back.
//   [data-words]        build-time word spans (`--i`): `.is-in` lets them settle, staggered by CSS.
//   [data-rise]         a block that rises with opacity: `.is-in`.
//   [data-belt-mark]    chapter belt mark: `.is-in` draws the outline in (700 ms), then fades the fill.
function initEntrances(): void {
  const titles = document.querySelectorAll<HTMLElement>('[data-split-title]');
  const reveals = document.querySelectorAll<HTMLElement>('[data-words], [data-rise], [data-belt-mark], [data-enter]');
  if (!titles.length && !reveals.length) return;

  const finish = (el: HTMLElement): void => {
    el.classList.add('is-in', 'is-done');
  };
  if (lite) for (const el of titles) finish(el);
  if (reduced || !('IntersectionObserver' in window)) {
    for (const el of titles) finish(el);
    for (const el of reveals) el.classList.add('is-in');
    return;
  }

  const titleObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        titleObserver.unobserve(el);
        if (!playTitleReveal(el, () => el.classList.add('is-done'))) finish(el);
      }
    },
    { threshold: 0.4 }
  );
  if (!lite) for (const el of titles) titleObserver.observe(el);

  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        revealObserver.unobserve(entry.target);
        entry.target.classList.add('is-in');
      }
    },
    { threshold: 0.4 }
  );
  for (const el of reveals) {
    if (behindDoor(el)) continue;
    revealObserver.observe(el);
  }
}

function initHeaderAutohide(): void {
  const header = document.querySelector<HTMLElement>('.tul-header');
  if (!header) return;

  const hero = document.querySelector<HTMLElement>('section.hero');
  let hideTimer: ReturnType<typeof setTimeout> | undefined;
  let isHovered = false;

  const clearTimer = (): void => {
    if (hideTimer !== undefined) {
      clearTimeout(hideTimer);
      hideTimer = undefined;
    }
  };

  const getHeroBottom = (): number => {
    if (!hero) return window.innerHeight;
    return hero.offsetTop + hero.offsetHeight;
  };

  // From 64rem the header carries the belt selector, so it stays on screen.
  const wide = window.matchMedia('(min-width: 64rem)');
  const isPastHero = (): boolean => {
    return !wide.matches && window.scrollY >= getHeroBottom() - 100;
  };

  const showHeader = (autoHideAfterMs?: number): void => {
    clearTimer();
    header.classList.remove('is-hidden');
    if (autoHideAfterMs && isPastHero() && !isHovered) {
      hideTimer = setTimeout(() => {
        if (isPastHero() && !isHovered) {
          header.classList.add('is-hidden');
        }
      }, autoHideAfterMs);
    }
  };

  const hideHeader = (): void => {
    clearTimer();
    if (isPastHero() && !isHovered) {
      header.classList.add('is-hidden');
    }
  };

  // Hover management: entering header or sensor strip keeps it visible
  header.addEventListener('pointerenter', () => {
    isHovered = true;
    showHeader();
  });

  header.addEventListener('pointerleave', () => {
    isHovered = false;
    if (isPastHero()) {
      // Autohide a few seconds after mouse leaves
      showHeader(2200);
    }
  });

  // Top region mouse trigger: moving pointer within top 40px summons header
  window.addEventListener('pointermove', (e) => {
    if (e.clientY <= 40 && isPastHero()) {
      showHeader(3000);
    }
  }, { passive: true });

  let lastY = window.scrollY;

  window.addEventListener('scroll', () => {
    const currentY = window.scrollY;
    const diff = currentY - lastY;

    if (!isPastHero()) {
      // Still inside or near hero: header remains naturally visible
      showHeader();
    } else {
      // Past hero: scrolling automatically hides header unless cursor is directly hovering it
      if (!isHovered) {
        if (diff > 5) {
          hideHeader();
        } else if (diff < -8) {
          // Responsive flick/scroll up immediately reveals it on mobile/desktop, auto-hiding after 2.8s
          showHeader(2800);
        }
      }
    }

    lastY = currentY;
  }, { passive: true });
}

initScenes();
initPassages();
initChapters();
initEntrances();
initHeaderAutohide();
// The opening splash plays first (once per session); the hero entrance is timed under it by CSS.
void playSplash().then(endIntro);
