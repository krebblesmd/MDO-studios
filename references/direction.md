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
- 2026-12-07 — Round 4: Timber/Pillar columns liked but "not speaking". Fewer images. Main element should already be in the hero and reveal itself more on scroll; not only vertical shapes; striking, with personality.
  - Approved: hero name "Minh Do" on one line, bigger (up to 14rem), allowed to overlap the art (masthead feel). Applied to the real hero.
  - Built `ScrollWorld` (reusable fixed background, no new libraries): scroll-scrubbed sky colour interpolation (dusk → night → deep night → pre-dawn, tokens `--w0…--w3` in global.css), stars brighten with the night, two B&W photo layers crossfade with ≤1.06× camera drift, horizon glow travels, constant grade + vignette for readability. Native scroll, reverses naturally, reduced-motion = no drift/inertia.
  - Built `Monument` (Three.js) with 3 shapes × 2 hero modes at `/concepts/world/{gate,orbit,stair}-{front,blend}`:
    - Moon gate: feng-shui garden portal — 7 timber arcs (one per Work entry) framing the moon; turns to bring the active entry to the top.
    - Orbit: timber slabs orbit the moon on a tilted champagne ring.
    - Spiral stair: timber steps rise through a shaft of light toward the moon.
    - front = element stands in the hero ~70% assembled; blend = hero collage pulls inward and dissolves as the element assembles in its place.
  - Only 2 photo fragments in the element + 2 in the background.
  - Decision pending: shape + mode.
- 2026-12-07 — Round 5 feedback: none of the monument shapes. Rejected: the moon (remove it), anything revolving around a centre. New rule: show barebones mockups in chat before building.
  - Background direction: simple like jaspreetsingh.xyz, few subjects, peaceful with an aura. One camera journey: sunset, Minh overlooking the city → tilt up into the sky → night sky → tilt back down to Minh overlooking the city at night.
  - Main element: organic, bold, previews/highlights the actual works on hover. Reference: Pablo Escudero-style meandering trail of prints + scattered category words. Options sketched in chat: A Drift (river of prints), B Flock (murmuration of work tiles), C Index (oversized off-axis names with photo on hover); each in hero or emerging on scroll.
- 2026-12-07 — v0.6-austin (published as the simple first version): main element on hold. Homepage back to the v0.5 structure (Hero → About → Work → Contact) with the collage (moon removed; collage hidden below 860px to keep the scene clean). Name now Bodoni Moda, one line, slightly smaller. Background = the approved storyboard, set in Austin: UT Tower, Texas Capitol, Frost Bank Tower, Austonian, Independence Tower; Minh on a hill with a soft aura; sun sets, camera tilts up into the stars, then down to the lit city at night.
- 2026-12-07 — v0.7-austin-3d: background rebuilt in Three.js after jaspreetsingh.xyz (his is a Three.js scene with GLB models of himself + bike, shader sky, city-light valley). Ours is built from primitives (no downloaded models): shader sunset sky with sun glow and soft cloud bands, layered hazy hills, Austin skyline (UT Tower, Capitol, 360 Condos, Frost Bank Tower crown, Austonian, Independence "Jenga"), valley of twinkling lights, grassy crest. Minh: 6'3" lean figure in a dark suit, short dark hair, hands in pockets, poised, back to camera, ~10% of screen height (like Jaspreet), soft champagne aura so the silhouette reads. Scroll: sunset → tilt up into the stars → back down to the lit city at night. Hero collage switched off on the homepage so the scene is the hero visual (component kept).

## v0.8-austin-photo (Dec 2026)
- Minh: the primitive 3D city didn't feel real; wants a realistic, higher-angle view that is unmistakably Austin (ref: suited man on a rooftop ledge over a golden-hour city).
- Chose "Real photos (A)": two free Unsplash-License photos — sunset aerial over Congress Ave (Ryan Duffy, 8mbWSDki9so) and night rooftop view of Frost Bank Tower (Lewis Guapo, VpA86aEQM4M). Placeholders until Minh shoots his own.
- Scene: photo plane fills the view and fades into the sky dome at its top; swap to night happens while the camera looks up; rooftop ledge + suited figure in the foreground give parallax depth.
