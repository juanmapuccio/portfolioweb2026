---
name: Juan Manuel Puccio · Manga of the Belts
description: A career told as a short manga, one chapter per belt, ink on one field that turns black at 1st dan.
colors:
  field: "#f3f8fd"
  ink: "#0b1a2b"
  ink-soft: "#41546b"
  field-dark: "#0a0d11"
  ink-dark: "#f1eee8"
  ink-soft-dark: "#aab0b8"
  line-dark: "#c8c1b6"
  dan-gold: "#c9a227"
  belt-blanco: "#ffffff"
  belt-amarillo: "#f4c62b"
  belt-amarillo-line: "#8a6700"
  belt-verde: "#1d6a44"
  belt-azul: "#1d4a99"
  belt-rojo: "#b3312a"
  belt-negro: "#111418"
  belt-negro-key: "#cfd6de"
typography:
  display:
    fontFamily: "Archivo Variable, Archivo Fallback, system-ui, sans-serif"
    fontSize: "clamp(3.25rem, 2rem + 6vw, 6rem)"
    lineHeight: 1.02
    letterSpacing: "-0.03em"
    fontVariation: "'wght' calc(400 + 400 * var(--grade)), 'wdth' calc(112 - 37 * var(--grade))"
  headline:
    fontFamily: "Archivo Variable, Archivo Fallback, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 2rem + 3.75vw, 4.75rem)"
    lineHeight: 1.02
  title:
    fontFamily: "Archivo Variable, Archivo Fallback, system-ui, sans-serif"
    fontSize: "clamp(1.25rem, 1.15rem + 0.5vw, 1.5rem)"
    lineHeight: 1.02
  body:
    fontFamily: "Atkinson Hyperlegible Next Variable, Atkinson Fallback, system-ui, sans-serif"
    fontSize: "clamp(1rem, 0.95rem + 0.25vw, 1.125rem)"
    lineHeight: 1.55
    fontFeature: "'tnum' 1, 'lnum' 1"
  label:
    fontFamily: "Atkinson Hyperlegible Next Variable, Atkinson Fallback, system-ui, sans-serif"
    fontSize: "clamp(0.8125rem, 0.78rem + 0.15vw, 0.9rem)"
    fontWeight: 600
rounded:
  none: "0px"
spacing:
  3xs: "0.25rem"
  2xs: "0.5rem"
  xs: "0.75rem"
  s: "1rem"
  m: "1.5rem"
  l: "2.5rem"
  xl: "4rem"
  2xl: "6rem"
  3xl: "10rem"
  gutter: "clamp(1rem, 0.5rem + 2.5vw, 2.5rem)"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.field}"
    rounded: "{rounded.none}"
    padding: "0 1.5rem"
    height: "3rem"
  button-primary-hover:
    backgroundColor: "{colors.field}"
    textColor: "{colors.ink}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    height: "3rem"
  button-outline-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.field}"
---

# Design System: Juan Manuel Puccio · Manga of the Belts

## Overview

**Creative North Star: a short, quiet manga.** The career is read as a volume: an opening panel, a cover with the portrait, one chapter per belt, a last double page for the systems in production and the closing bow. Minimal, professional, elegant: the comic language comes from ink frames, screentone, speed and focus lines and balloons, never from noise. Short manga onomatopoeias punctuate key transitions and beats (book red page, belt tying, 1st dan production, case result, and closing door).

The page has one field and one change of field. From white to red it is a pale sheet with near black ink. At 1st dan an ink flood leaves the knot of the belt and flips the page to black (`html[data-field="dark"]`).

## Colors

Tokens live in `src/styles/tul/tokens.css`; a component never carries its own hex (the QR generator and the drawn belt's gold are the documented exceptions).

- **Ink and paper** (`ink`, `field`, and their black field pair `ink-dark`, `field-dark`), with `ink-soft` for metadata.
- **Belt inks** (`belt-*`): drawn details only (the belt mark, spine strips, grade type), always outlined in ink. A belt colour never paints a section. On the black field a belt mark sits on a paper chip so its outline reads.
- **Dan gold** (`dan-gold`): marks results only (the result frame and its link, the hub of the system flow, the gold page of the book).

## Typography

Archivo Variable for display (`.grade-type` takes weight and width from the grade) and Atkinson Hyperlegible Next for reading, both self hosted and preloaded. Numbers are tabular. Anything a recruiter reads on a phone is body size.

## Shapes and depth

Hard corners (0px) everywhere. A panel is an ink frame: thick (`--line-strong`) for manga panels, 1px for rules. No shadows, glows or CSS gradients. Depth is drawn: the book has a spine shadow and pages that darken while lifted.

## Icons

One family: Phosphor, regular weight, inlined at build time through `Icon.astro`. The belt mark (`BeltMark.astro`) is the only drawn glyph. No hand drawn icon paths.

## Components

- **Header:** current grade, the six belts as links (64rem and up, current one with `aria-current`), languages, CV, QR, contact. Below 64rem the grade button opens the belt panel. From 64rem the header stays on screen.
- **Splash** (`InkSplash.astro`): a manga panel with focus lines, once per session on desktop home pages (skipped on mobile/lite for instant QR entry), about three seconds; a tap, key or wheel fast forwards it, and it never outstays a slow device.
- **Hero:** name, role, one line, "View CV" (to the quick CV page) and WhatsApp, availability. Beside it a WebGL manga book: the cover is art (portrait, screentone, belt colours). The static portrait replaces it without WebGL or on low power.
- **Belt chapters** (`MangaBelts.astro`): panels per belt that settle as they are scrolled, balloons for the belt's thought.
- **Black belt, the dojang stops** (`BlackBeltWork.astro`): the threshold (belt, grade, years, name, "from student to master" and one line inside an ink door frame), one belt that ties itself (laid flat, crossed, wrapped, knotted, tightened) while the five ITF tenets and their work lines scroll past (BeltTying.astro; tied and static without JS or motion) (two columns from 40rem, five from 64rem; each unrolls once), then the project wall: NodoFit across the row with the only gold frame, NodoSur and Satori Dojo (pilot) below; one column on a phone. A project with a live site is linked by its whole panel; the pilot has none. No 3D.
- **NodoFit case** (`NodoFitCase.astro`): a manga page after the wall, with plain scroll: problem, system, result (gold frame) and the link (no stack until it is confirmed), using the copy the site already published. Uneven panels from 48rem; each frame inks once.
- **Close** (`KyongYe.astro`): one screen with the pitch, WhatsApp as the one button, the tied black belt and the channels (email among them). It arrives behind a sliding door: two paper leaves that part with the scroll. Without JS, with reduced motion or with keyboard focus inside, there is no door.

## Motion

GSAP and ScrollTrigger in `src/scripts/tul.ts` are the only scroll engine; no smooth scroll library. Animate transform, opacity, clip-path and stroke offset only. Text never stays faded: a panel may move into place once (400ms at most). With reduced motion or without JS everything is complete and static, and there is no splash.

## Do's and don'ts

- Do take colours from the tokens, keep corners square and keep targets at least 44px.
- Do keep copy in the i18n and data sources (es, en, pt), with plain punctuation: no em or en dashes.
- Don't paint a surface with a belt colour, add a second field change, or add shadows and glows.
- Don't turn the projects into a grid of equal cards.
