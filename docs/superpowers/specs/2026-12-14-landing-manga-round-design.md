# Landing round: manga, minimal, professional

## Intent
A recruiter places Juan in seconds and contacts him; a tech lead can dig deeper. One coherent manga system:
minimal, professional, elegant.

## Non-goals
No new framework, no new content claims, no testimonials or metrics, no change to URLs or anchors, no CI changes.

## Constraints
Astro static, ES/EN/PT parity, mobile first, works without JS and with reduced motion, zero CLS.
Branch `feat/landing-manga-round`, one PR, no merge and no push to master.

## Black belt approaches
- **A. Manga double spread (chosen):** NodoFit as the main panel, three systems beside it. All readable at once.
- B. One chapter per project: more spectacle, much more scroll.
- C. Touch-up: cheap, same feel.

## Requirements

### 1 + 7. Belt selector replaces the "How to read the diagram" popover
- Remove the legend popover and its strings.
- Desktop (>= 64rem): six belt marks in the header, each a link to its chapter, current one marked (`aria-current`).
- Below 64rem: the header grade button opens a panel listing the six belts (name and years).
- Belt colour only as drawn ink, outlined; targets >= 44px; keyboard operable; plain anchors without JS.

### 3. Opening splash
- Plays on every load of the three home pages (drop the once-per-session flag). Not on `/cv`.
- About 3 s; any tap, key or wheel fast-forwards it. The page loads underneath; it never waits on the network.
- Manga panel treatment: belt drawn, six belts fill white to black, name revealed.
- None with reduced motion or without JS.
- Accepted tradeoff: it works against PRODUCT.md "instant on mobile"; the skip is the mitigation.

### 4. Icons
- One family: Phosphor, regular weight, inlined at build time (`@phosphor-icons/core`, no client JS), through one
  `Icon.astro`. The belt mark stays custom.

### 5. Availability copy
- ES "Abierto a propuestas · Rosario", EN "Open to work · Rosario", PT "Aberto a propostas · Rosário".
- Close title: ES "Hablemos de tu próximo desafío.", EN "Let's talk about your next challenge.",
  PT "Vamos conversar sobre o seu próximo desafio."
- CV meta description and the NodoSur timeline entry drop the "available right away / full-time" sentence.
- One CV button on the mobile hero: "Ver CV" goes to the `/cv` page (which offers the PDF); "CV en 30 s" is removed.

### 6. Hero 3D book
- Cover: portrait and belt colours, without repeating the name and role already on screen.
- Depth: spine shadow and page shading in the shader, screentone in the drawings.
- Shorter scroll on phones (figure 340svh -> about 220svh). Check the half-cropped portrait seen at 375px.
- Portrait fallback unchanged.

### 8. Black belt (approach A)
- Remove the pinned title page, the empty stretches, the sound effect and any reveal that leaves text faded.
  Text is always at full opacity; an entrance may move once (<= 400 ms).
- Header: title, lede and the black belt mark visible on black at every width.
- Desktop: two columns (about 7/5). Left, NodoFit: problem, system diagram, result, production link.
  Right, NodoSur, Satori Dojo and Don Pizza as three stacked panels.
- Phone: one column, NodoFit first, the three others compact.
- Stack list closes the chapter. Gold marks only results.

### 2. Design system and cleanup
- Rewrite DESIGN.md to describe the manga system that actually ships; no 3D belt, tatami or floor diagram.
- Delete unused code and its tests: TulChapter, FloorDiagram, TatamiIso (+ tatamiIso.ts), ExperiencePanel
  (+ experiencePanel.ts), Principles, TechSheet.
- No em or en dashes in visible copy; QR modal uses system radius and colours.

## Verification
`bun run check`, `bun run test`, `bun run build`, `bun test` (master already has 5 failures there; the round
ends with 0), and a desktop + 375px browser pass.

## Order of commits
1. Copy, icons, belt selector (1, 4, 5, 7)
2. Splash and hero book (3, 6)
3. Black belt, then cleanup and DESIGN.md (8, 2)
