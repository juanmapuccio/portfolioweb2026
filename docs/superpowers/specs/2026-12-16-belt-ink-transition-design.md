# Richer chapter belt and a gradual ink belt change

Approved by the owner on 2026-12-16 ("Ármalo").

## Intent

The manga section (`MangaBelts.astro`) reads as a grade progression, white to red, and that progression is the core
of the portfolio. Two things work against it today:

- The chapter belt is flat and plain for the place it holds.
- The change between two pages (`.mb__tie`) shrinks the old belt to nothing and then grows the new one. For a moment
  there is no belt at all, and the whole change plays over a short scroll span, so it feels abrupt.

## Goals

- **Richer chapter belt.** Add cloth detail on the large chapter belt (`.mb__mark`) and on the tie between pages:
  - a fine weave texture on the cloth;
  - a light line along the top edge of the band, drawn as a stroke (no shadow, no gradient);
  - stitch rows that read more clearly;
  - tail ends cut on a diagonal.

  Colours come only from the existing belt tokens (`--belt-fill`, `--ink`, `--belt-key`).
- **Gradual change.**
  - The knot never disappears.
  - The next belt's colour seeps in as ink from the knot over the old belt, towards both ends of the band and the
    tails. It uses the same seep language as the red to black passage: `seepPolygon` in `src/scripts/passage.ts`, as
    `.mb__tail` already does.
  - While the colour seeps, the knot loosens slightly and tightens again.
  - The change runs over a longer scroll span, on a smooth curve, so it reads as gradual at any scroll speed.

## Non-goals

- No change to the mini belt (`size="mini"`, the index): at 28 px the extra detail does not read.
- No change to the header, hero, `KyongYe`, `InkSplash`, or the hero book. `beltMarkShape.ts` is shared with the
  WebGL hero book, so its existing exports do not change. New detail goes in new exports.
- No change to the red to black passage.

## Anti-goals

These would count as a failure even if the feature works:

- Shadows, glows or gradients. They break `DESIGN.md`.
- A belt that looks different from the other belts of the site, beyond the added detail.
- Text that depends on the animation to be read.
- A Lighthouse regression below the CI thresholds.

## Constraints

- **Still state.** Without JS or with reduced motion, the finished next belt shows, complete and still. This is the
  same rule as today.
- **Phones.** On phones in lite mode (`html.lite`), settle scenes land without scrubbing. The tie follows the same rule.
- **Motion technique.** Only transform, clip-path and opacity animate. Motion is CSS driven by the scene's `--p`, the
  same way it works today. Do not add a new rAF loop.
- **Pipeline.** Existing tests stay green, including `tests/tul-beltmark.test.ts`.

## Approaches

| Approach | Status | Tradeoff |
|---|---|---|
| 1. Ink seep from the knot (clip-path polygon, `seepPolygon`) over a tall tie with a sticky knot | **Chosen** | Reuses the passage's own visual language and helper, and stays CSS only. |
| 2. Crossfade of the two belts | Rejected | Simple, but a fade between two flat colours reads as a dissolve, not a grade earned. |
| 3. GSAP timeline per tie | Rejected | Needs more JS for something CSS already does with `--p`. |

## Design

- **`BeltMark` prop.** `BeltMark` gets an opt-in prop, `detail="rich"`. It adds a weave `<pattern>`, a highlight
  stroke on the top edge of the band, extra stitch rows and diagonal tail cuts.
  - The geometry goes in new exports of `beltMarkShape.ts`.
  - Only `.mb__mark` and both marks of `.mb__tie` use the prop.
  - Pattern ids must be unique per instance.
- **Tie layout.** `.mb__tie` gets a scroll height (around 60 to 70 svh). Its knot stays sticky in the viewport centre
  while the span plays.
  - The from mark sits underneath and stays whole.
  - The to mark sits on top, clipped by a `seepPolygon` centred on the knot (50%, 35.2% of the 120 × 88 box), with
    `--seep` taken from `--p` through a smoothstep.
  - The knot part of both marks scales 1 → about 1.08 → 1 over the middle of the span.
- **Still state.** The to mark is unclipped and the from mark is hidden, which is today's still state.

## Left to the builder

- The exact detail paths.
- The weave scale.
- The tie height.
- The smoothstep bounds and the seep seed.

These are tuned visually against the live page at 390 px and 1440 px.
