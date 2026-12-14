# Black belt section: the belt ties itself

Status: approved and built.

## Intent
The current section (five identical scrolls) reads as basic, unoriginal and vague. Recruiters hiring for IT support,
IT-literate admin work or development must see real strengths in seconds, with nothing that reads as a weakness.

## Goals, non-goals, anti-goals
- Goal: one black belt ties itself as the visitor scrolls; each step reveals one principle in large type.
- Non-goals: Three.js, new libraries, new illustrations, changes to the project wall or the NodoFit case.
- Anti-goals: text that depends on the animation to be read; a second belt drawing right before the scene;
  a long pin that traps a recruiter on a phone.

## Constraints
Design system (tokens, square corners, no shadows or gradients), ES/EN/PT from data files, complete without JS and
with reduced motion, no layout shift, repo tests green, impeccable review on phone and desktop.

## Approaches considered
| Approach | Trade-off |
|---|---|
| Belt tying (picked) | Original and light, reuses the existing belt art; needs a good tying sequence |
| Manga chapter, five illustrations | Very visual, but weak drawings would show |
| 3D dojang | Most striking, heaviest, needs an FPS test on a real phone first |

## Design
1. Opening: "Cinturón negro", 1º dan, years, and the entry line. This replaces today's belt plate and the five scrolls.
2. Pinned scene, five steps, one per principle. Belt: laid flat, crossed, wrapped, knotted, tightened with tails;
   the gold dan embroidery appears on the last step.
3. Phone: belt in the upper part, principle below. Desktop: belt on one side, principle on the other.
4. Without JS or with reduced motion: the tied belt once, then the five principles as a plain list.

## Copy (Spanish, approved verbatim)
- Entry: "El cinturón negro no es saberlo todo. Es resolver, aprender lo que falta y responder por el resultado."
- Cortesía: "Antes de proponer, escucho. Quien hace la tarea todos los días conoce detalles que no figuran en ninguna planilla, y de ahí sale una solución que se usa."
- Integridad: "Informo con claridad qué está listo, qué está probado y qué falta. Así se puede confiar en lo que digo y decidir a tiempo."
- Perseverancia: "Cuando la respuesta no está a la vista, divido el problema, descarto causas una por una y sigo hasta cerrarlo."
- Autocontrol: "Ante una urgencia, primero ordeno qué falló, a quién afecta y qué se puede resolver en el momento. Con calma y de a una cosa por vez."
- Espíritu indomable: "Pasé de la administración pública al software, aprendí una profesión nueva y hoy entiendo tanto el trámite como el sistema."

EN and PT are translated from these, pending Juan's review.

## Left to the builder
The drawing of each tying step, scroll length and timing, type sizes. Screenshots go to Juan before publishing.
