# Design direction log

Record each design decision here: what was approved or rejected, and why.

## References (received 2026-12-07)

| Reference | What Minh likes | What we take from it |
|---|---|---|
| jaspreetsingh.xyz | Layout, peaceful, "student-like" vibe | Calm pacing; warm personal voice; sticky section title on the left with text scrolling on the right; numbered work list ("01.") |
| juliecate.com | Chic, "pretentious in a good way" | Editorial whitespace; small serif type; museum-style `FIG. 1.1` captions with dates; asymmetric image placement; quiet index counter (01 / 09) |
| bizar.ro | Hover details in the home section | On hover: pixel/mosaic image reveal, live x/y coordinate readouts, crosshair lines, tiny technical labels (title · client · year). Recreate lightly (CSS/canvas), not with heavy 3D |
| inspiration/Home inspo 1.jpg | Art style; chic, artistic | Research-board collage: pinned fragments linked by thin red and blue lines with a legend; small annotations; page numbers |
| inspiration/Home Inspo 2.jpg | Art style; chic, artistic | Cream paper; monospace "typewriter" notes; `WORK // ABOUT` nav; split panel (fixed card left, imagery right); B&W halftone with sudden bursts of bold color |

## Common thread (draft, not yet approved)
"An annotated archive": the site as Minh's studio notebook. Editorial calm, gallery-style
captions, technical annotations, and hover moments that reveal detail.

## Open decisions
- Light (paper) vs dark (night) base
- Balance between creative studio and professional profile

## Decisions
- 2026-12-07 — Hero exploration: try both light (paper) and dark (night) bases.
- 2026-12-07 — Focus: explore "balanced" and "professional first" homepages.
- 2026-12-07 — Public contact: UT email, LinkedIn, résumé PDF (phone removed). Never show phone.
- Source of truth for facts: Minh's résumé (Dec 2026). Nothing beyond it without asking.
- 2026-12-07 — Round 1 feedback: prefers the darker vibe (B, C). Hero text placement and readability like Jaspreet's (left, calm). Remove connector lines and hover crosshair lines (done everywhere). Right side of hero = blended architectural photo-collage: B&W photo fragments, translucent planes, rust/terracotta timber, stepped cut-out edges, sand-coloured moon with light beam. Built as Concept D.
- Collage fragments will use Minh's own photography (rendered B&W); procedural textures are placeholders only.
- 2026-12-07 — Round 2: Concept D layout approved as the base ("decent"). Whole site simplified to Jaspreet-style structure: Hero → About → Work → Contact, sticky numbered section titles. Previous font rejected; direction is more pretentious / chic / slightly editorial. Display font on trial: Bodoni Moda (default), Cormorant Garamond, Italiana; UI text Inter. Restrained palette: ivory, mute, champagne accent.
- 2026-12-07 — Font chosen: Italiana for display (name, section titles); Bodoni Moda italic for italic accents; Inter for UI. Hero text raised; name thickened with a subtle stroke for a chic, bolder masthead feel.
- 2026-12-07 — Round 3 (sections after the hero): Minh wants the section after the hero to rise out of the background as a vertical, bizar.ro-style element (bizar.ro = vertical stack of 3D cassettes, one per project, rolling on scroll, cursor-tilted). Also likes the "ALET" Pinterest layout (mixed-size photo strip with tiny corner labels). Site should feel alive, with feng-shui calm: cursor-reactive rotation/perspective, idle floating, smooth inertia, hover-triggered reveals, 3D hover.
  - Approved: the vertical element holds the Work entries → new order Hero → 01 Work → 02 About → 03 Contact (the plain work list retires once a column is picked).
  - Built three concepts at `/concepts/column/{timber,pillar,totem}` (switcher bottom-right), each pairing with one library option so both choices can be compared:
    - Timber column: hero rust slabs stacked into a 3D drum (Three.js, lazy-loaded only near the section; ~150 KB).
    - Light pillar: moon beam becomes a light shaft, glass panes spiral around it (CSS 3D, no library).
    - Photo totem: ALET strip turned upright on a curved drum (CSS 3D + Lenis inertial scroll, ~4 KB).
  - Feng-shui motion rules used in all three: slow curved easing (no darting), ~7 s idle "breath", balanced centred axis, five elements from the hero (wood = rust timber, fire = moonlight, earth = sand/floor, metal = champagne hairlines, water = night gradient and flowing motion), spiral/drum paths for chi flow.
  - Decision pending: which concept, and which libraries to keep.
