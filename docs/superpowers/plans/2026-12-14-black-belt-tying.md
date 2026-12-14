# Black belt tying Implementation Plan

**Spec:** docs/superpowers/specs/2026-12-14-black-belt-tying-design.md
**Method:** inline in this session (one component, no subagents).

- [x] Task 1: copy. `principlesData[lang]` gets `entry`; each item's `work` becomes the approved sentence (ES verbatim, EN/PT translated).
- [x] Task 2: `src/components/tul/BeltTying.astro` (new): `data-tul-scene`, sticky SVG belt with layers
  `data-tie="band|cross|wrap|knot|tails"` driven by `--p` (default 1), five `li[data-step]` in normal flow.
- [x] Task 3: `BlackBeltWork.astro`: header keeps frame, meta, title and shows `entry`; plate, threshold step,
  old lede and scrolls removed; `<BeltTying />` in their place. Tests, DESIGN.md, screenshots.

Review focus: phone sticky belt hiding text; reduced motion; no JS; long PT/ES words; landscape phone.
