# Belt Ink Transition Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the large manga chapter belt richer cloth detail, and change the belt between two pages with an ink seep from the knot instead of shrink-to-nothing.

**Architecture:** New geometry is exported from `beltMarkShape.ts`. The existing exports stay untouched because the WebGL hero book uses them. `BeltMark.astro` draws that geometry behind an opt-in `detail="rich"` prop. `.mb__tie` in `MangaBelts.astro` becomes a tall scroll span with a sticky knot. The next mark is clipped by `seepPolygon` (from `src/scripts/passage.ts`), driven by the scene's `--p`, in CSS only.

**Tech Stack:** Astro 7, CSS clip-path and custom properties, `bun test` with source-string tests (the existing style of `tests/tul-beltmark.test.ts`).

**Spec:** `docs/superpowers/specs/2026-12-16-belt-ink-transition-design.md`

## Global Constraints

These apply to every task:

- **Colours:**
  - Use only the belt tokens `--belt-fill`, `--ink` and `--belt-key`.
  - No shadows, glows or gradients.
  - `BeltMark.astro` must not match `/gradient|filter|feTurbulence/i`. This is an existing test.
- **Out of scope:**
  - The mini belt (`size="mini"`).
  - Header, hero, `KyongYe`, `InkSplash`, the hero book.
  - The red to black passage.
- **Hero book geometry:** existing exports of `beltMarkShape.ts` (`MARK_TAILS`, `MARK_BAND`, `MARK_KNOT_PART`, `MARK_TIP`, `DETAIL_STROKE`) are not modified.
- **Still state:** without JS or with reduced motion, the next belt shows complete and still. The from mark stays hidden.
- **Lite mode:** `html.lite` (phones) keeps today's behaviour. Settle scenes land without scrubbing.
- **Animated properties:** only transform, clip-path and opacity animate. No new rAF loop, no new JS file.
- **Checks:** `bun run check`, `bun run build`, `bun test` and `bun run lhci` stay green.

## Review Focus

1. **Several rich marks on one page.**
   - Risk: every chapter page and every tie renders a rich mark. Duplicate `<pattern>` ids would make every mark use the first one's pattern.
   - Expected: each instance has its own id.
   - Pinned in Task 1 by the test `rich weave pattern id is unique per instance`.
2. **Black belt.** If a rich mark is ever rendered black, its detail must still read: detail strokes use `--bm-detail`, which turns light on black. Pinned in Task 1.
3. **Reduced motion and no JS.** The tie shows only the next belt, unclipped. Pinned in Task 2: the clip rules live only under `html.js` with `prefers-reduced-motion: no-preference`.
4. **Fast scroll or jump links.** The index links (`#mb-<belt>`) jump past ties. A tie scrolled past must end fully on the next belt: `--p` reaches 1, the seep covers the mark, the knot scale is 1. Pinned in Task 2 by the end-state test of the seep variables.
5. **Phones (390 px).** The taller tie must not leave a large empty band on lite phones. The tall height applies only under `html.js:not(.lite)` with motion allowed. Pinned in Task 2.

---

### Task 1: Rich chapter belt

**Files:**
- Modify: `src/components/tul/beltMarkShape.ts`
- Modify: `src/components/tul/BeltMark.astro`
- Modify: `src/components/tul/MangaBelts.astro` (the `.mb__mark` usage only)
- Test: `tests/tul-beltmark.test.ts`

**Interfaces:**
- Produces:
  - In `beltMarkShape.ts`: `export const MARK_RICH: { weave: string; edge: string; stitches: string; cuts: string }`. Each value is a path `d` in the 120 × 88 box.
  - In `BeltMark.astro`: the prop `detail?: 'plain' | 'rich'`, default `'plain'`.
  - Rich instances get unique pattern ids from a per-render counter, in the form `bm-weave-${n}`.

- [ ] **Step 1: Write the failing tests** in `tests/tul-beltmark.test.ts`, in a new `describe('rich detail')`:
  - `rich detail is opt-in and never on the mini`:
    - `expect(mark).toMatch(/detail\?: 'plain' \| 'rich'/)`.
    - The rich branch is guarded by `!mini`: `expect(mark).toMatch(/rich && !mini|!mini && rich/)`.
  - `rich weave pattern id is unique per instance`:
    - `expect(mark).toMatch(/bm-weave-\$\{/)`.
    - `expect(mark).toContain('<pattern')`.
  - `rich detail strokes use the detail colour, so they read on black`:
    - The CSS rule for `.bm__r` contains `stroke: var(--bm-detail)`.
  - `hero book geometry is unchanged`:
    - Read `beltMarkShape.ts`.
    - `MARK_BAND.fill === 'M0 24H120V38H0Z'`.
    - `MARK_KNOT_PART.outline` starts with `'M48.5 20.5Q60 17.6 71.5 20.5'`.
    - `MARK_RICH` is exported with four non-empty strings.
  - `chapter mark uses the rich detail, the index stays mini`:
    - Read `MangaBelts.astro`.
    - It contains `<BeltMark beltKey={page.key} detail="rich" />`.
    - It contains `<BeltMark beltKey={page.key} size="mini" />`.

- [ ] **Step 2: Run the tests and check that they fail**

  Run: `bun test tests/tul-beltmark.test.ts`

  Expected: the 5 new tests FAIL, the existing ones PASS.

- [ ] **Step 3: Implement**
  - **Shape (`beltMarkShape.ts`).** Add `MARK_RICH`:
    - `edge`: a stroke along the band's top edge, just inside `y=24`, from x 1 to 45 and from 75 to 119. It skips the knot.
    - `stitches`: extra stitch rows on the tails, parallel to the existing ones.
    - `cuts`: diagonal cut lines at both tail ends.
    - `weave`: the cell path of a small crosshatch, 3 × 3 user units, for the pattern.
  - **Drawing (`BeltMark.astro`).**
    - Add the prop.
    - When `detail === 'rich' && !mini`, render a `<defs><pattern id={weaveId} width="3" height="3" patternUnits="userSpaceOnUse">` with the weave path.
    - Inside each part, after the fills, add an overlay `<path class="bm__w" fill={`url(#${weaveId})`} d={part.fill}>`.
    - Add `<path class="bm__r">` paths for edge, stitches and cuts.
  - **CSS.**
    - `.bm__w`: low opacity, for example `opacity: 0.18`.
    - `.bm__r`: `fill: none; stroke: var(--bm-detail); stroke-width: 0.6`.
    - Edge highlight: stroke `color-mix(in srgb, var(--belt-fill) 55%, <paper token>)`, using the light paper token from `src/styles/tul/tokens.css` (no literal colour).
  - **Usage (`MangaBelts.astro`).** Pass `detail="rich"` on the `.mb__mark` `BeltMark`.

- [ ] **Step 4: Run the tests and check that they pass**

  Run: `bun test tests/tul-beltmark.test.ts && bun run check`

  Expected: all PASS, 0 errors.

- [ ] **Step 5: Commit**

  ```bash
  git add src/components/tul/beltMarkShape.ts src/components/tul/BeltMark.astro src/components/tul/MangaBelts.astro tests/tul-beltmark.test.ts
  git commit -m "feat(manga): richer cloth detail on the chapter belt"
  ```

### Task 2: Ink seep between belts

**Files:**
- Modify: `src/components/tul/MangaBelts.astro` (the `.mb__tie` markup and CSS, and the doc comment at lines 25–26)
- Test: `tests/tul-manga-tie.test.ts` (new)

**Interfaces:**
- Consumes:
  - `seepPolygon(o: SeepPolygonOptions): string` from `src/scripts/passage.ts`. It is already imported in `MangaBelts.astro`.
  - `BeltMark` `detail="rich"` from Task 1.
- Produces: nothing used elsewhere.

- [ ] **Step 1: Write the failing tests** in `tests/tul-manga-tie.test.ts`. Each one reads `MangaBelts.astro` as a string, the same way `tests/tul-beltmark.test.ts` does.
  - `tie marks use the rich detail`: both tie `BeltMark`s carry `detail="rich"`.
  - `the next belt seeps in from the knot`:
    - The source has a second `seepPolygon({ v: '--tie-seep', cx: '50%', cy: '35.2%'` call.
    - The `.mb__tie-to` rule sets `clip-path` from it.
  - `the knot never disappears`: no tie rule contains `scale(calc(1 - var(--ka)))` or `scaleX(calc(1 - var(--ba)))`. These are the old shrink-to-zero rules.
  - `the seep is complete at the end of the span`:
    - `--tie-seep` is computed with a smoothstep of `--p` that reaches 1 at `--p: 1`.
    - Check it with a regex on `clamp(0, calc((var(--p, 1) -`.
  - `the knot loosens and tightens back to 1`:
    - The knot part scale has the form `calc(1 + <k> * var(--tie-bump))`.
    - `--tie-bump` is 0 at both ends of the span. Use a sine-like `4 * x * (1 - x)` of the seep progress.
  - `motion rules only with JS, motion allowed and not lite`:
    - Every `--tie-seep` and `position: sticky` rule sits inside `@media (prefers-reduced-motion: no-preference)`.
    - Each one has the selector prefix `:global(html.js:not(.lite))`.
  - `still state is the next belt alone`: outside the media query, `.mb__tie-from` keeps `display: none`.

- [ ] **Step 2: Run the tests and check that they fail**

  Run: `bun test tests/tul-manga-tie.test.ts`

  Expected: FAIL.

- [ ] **Step 3: Implement in `MangaBelts.astro`**
  - **Markup.** Pass `detail="rich"` to both tie marks.
  - **Clip.** Build `tieClip = seepPolygon({ v: '--tie-seep', cx: '50%', cy: '35.2%', rx: 140, ry: 140, unit: '%', seed: 4, points: 48 })` and put it inline on `.mb__tie-knot` as `--tie-clip`, the same way `soakClip` is done.
  - **Motion CSS.** Replace the old motion block at lines 501–550. Everything sits under `:global(html.js:not(.lite)) .mb__tie` with motion allowed:
    - `min-height: 65svh`.
    - The knot is sticky with `top: calc(50svh - <half knot>)`.
    - `--tie-x: clamp(0, calc((var(--p, 1) - 0.15) / 0.7), 1)`.
    - `--tie-seep`: the smoothstep of `--tie-x`.
    - `--tie-bump: calc(4 * var(--tie-x) * (1 - var(--tie-x)))`.
    - `.mb__tie-to { clip-path: var(--tie-clip) }`.
    - The knot part of both marks: `scale(calc(1 + 0.08 * var(--tie-bump)))` about (60px, 31px).
    - `.mb__tie-from` is visible and unclipped underneath.
  - **Doc comment.** Update the comment at lines 25–26 to describe the seep.

- [ ] **Step 4: Run the tests and check that they pass**

  Run: `bun test && bun run check`

  Expected: all PASS, 0 errors. The rest of the manga tests (`tests/tul-manga-round.test.ts`, `tests/tul-ink.test.ts`) still pass.

- [ ] **Step 5: Commit**

  ```bash
  git add src/components/tul/MangaBelts.astro tests/tul-manga-tie.test.ts
  git commit -m "feat(manga): the next belt seeps in from the knot between pages"
  ```

### Task 3: Visual tuning and full checks

**Files:** only the tuning values in the files from Tasks 1 and 2.

- [ ] **Step 1: Look at the page in a browser**
  - Run `bun run build && bun run preview`.
  - With Playwright at 1440 × 900 and 390 × 844, scroll through white → yellow → green ties.
  - Take screenshots at `--p` ≈ 0.2, 0.5 and 0.8 of one tie.
  - Pass: the knot is always visible, colour grows outward from the knot, there is no blank frame, and the detail reads on yellow and white.
- [ ] **Step 2: Tune the values if a screenshot fails**
  - Values to tune: weave opacity, `min-height`, the smoothstep bounds, the seep `seed`.
  - Rerun `bun test`.
- [ ] **Step 3: Check reduced motion**
  - Emulate `prefers-reduced-motion: reduce` and reload.
  - Pass: each tie shows only the next belt, still and complete.
- [ ] **Step 4: Full checks**

  Run: `bun run check && bun run build && bun test && bun run lhci`

  Expected: 0 errors, 0 fails, and all four Lighthouse categories at or above the thresholds on `/`, `/en/`, `/pt/`.
- [ ] **Step 5: Commit the tuning, if any**

  ```bash
  git commit -am "style(manga): tune the belt seep and weave"
  ```
