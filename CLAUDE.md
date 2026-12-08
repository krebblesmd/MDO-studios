@AGENTS.md

# MDO Studio — Minh Do portfolio

## Roles
Minh = creative director (final say on visuals and content; non-technical, so explain
steps plainly and run commands for them). Claude = engineer + designer.

## Stack
Astro, TypeScript, Tailwind v4, MDX content collections, free hosting on Vercel.
Add a dependency only when it clearly earns its place; ask before adding UI or motion libraries.

## Folders
- `references/` — design inspiration + `direction.md` decisions log (not deployed)
- `src/content/` — projects, experience, photography (the real facts live here)
- `src/assets/` — photos and images (optimized via astro:assets)
- `src/components/{ui,sections,layout}`, `src/layouts/`, `src/pages/`, `src/styles/`

## Rules
- Never invent accomplishments, roles, metrics or project details. Use `[TODO: …]` and ask.
- Approved designs are frozen: don't restyle approved sections during unrelated work.
- Design tokens live in `src/styles`; no hard-coded colors/fonts in components.
- Read `references/direction.md` before any design work: it is the full decision log.
- Token-efficient: targeted edits, one build, one small screenshot per change, short replies.

## Approved design (as of v0.8-austin-photo, Dec 2026) — preserve unless Minh says otherwise
- **Vibe:** dark, calm, chic, "pretentious in a good way", lightly editorial. Simple like jaspreetsingh.xyz.
- **Structure:** single page — Hero → 01 About → 02 Work → 03 Contact → footer. Sections use
  `Section.astro`: sticky numbered label + display title left, content right.
- **Hero:** text top-left ("Hello, I'm" / "Minh Do" on ONE line in Bodoni Moda, may overlap the art / two-line intro / small label);
  right side = architectural photo-collage (B&W photo fragments, translucent pane, rust timber
  slabs with stepped edges, perspective floor; NO moon), gentle mouse parallax. Currently OFF on the homepage (`<Hero art={false} />`) so the 3D scene is the hero visual.
  Collage textures are placeholders → replace with Minh's own photos (B&W).
- **Background:** `ScrollWorld` — Three.js scene (`scene3d.ts`) built on real Austin photos (Unsplash License: sunset over Congress Ave by Ryan Duffy; night rooftop view of Frost Bank Tower by Lewis Guapo, in `src/assets/photos`). High rooftop vantage; Minh (6'3", lean, dark suit, short hair) stands on the ledge seen from behind, soft aura. One scroll-scrubbed camera move: sunset city → tilt up into the stars (photo swaps to night while looking up) → back down to the city lit at night. Flat SVG = loading/no-WebGL fallback.
- **Type:** Bodoni Moda (upright) = the name; Italiana = section titles;
  Bodoni Moda italic = italic accents (`.accent`); Inter = nav/labels (uppercase, wide tracking).
- **Colour:** ivory text, muted grey, champagne accent, hairline dividers. No orange.
- **Interaction:** work list hover = de-pixelating preview card with x/y readout (`reveal.ts`).
- **Rejected:** crosshair lines, connector lines, light/paper base, monospace/typewriter text,
  Instrument Serif, Cormorant, the moon, anything revolving around a centre, monument/column concepts (main element on hold).
- **Process:** show a barebones mockup in chat before building any new design.
- **Facts:** only from Minh's résumé (`src/content/profile.ts`). Public contact = UT email,
  LinkedIn, résumé PDF. Never the phone number.

## Next up
About / Work / Contact content (Minh will direct), real photos into the collage, résumé PDF,
deploy to Vercel (free). Remaining About copy and section titles are drafts.
- Ask about consequential creative decisions; handle routine technical ones.
- Record design decisions in `references/direction.md`.

## Quality bar
- Verify UI changes with browser screenshots at 375, 768 and 1440 px.
- WCAG AA, keyboard navigation, respect `prefers-reduced-motion`.
- Lighthouse 95+; all images go through astro:assets.

## Workflow
- Small commits at each approved checkpoint (conventional messages), push to `main`.
- Tag each milestone `vX.Y-name` and push tags, so Minh can find past versions on GitHub (Tags page).
- Old explorations stay viewable at `/concepts`.
- Commands: `npm run dev`, `npm run build`, `npm run preview`.
