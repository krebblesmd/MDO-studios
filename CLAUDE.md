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
- No palette, typography or layout decisions until Minh provides references.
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
