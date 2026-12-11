# PROGRESS — HONS 102 · Fall 2026 · "A Journey Through My Universe"

Persistent progress log. **Read this first when resuming.** Update at the end of every major stage.

## Status: STAGE 4 in progress (level panels) — engine & screens written, not yet compiled/tested

| Stage | Description | Status |
|---|---|---|
| 1 | Project scaffold, content extraction, palette, PROGRESS.md | ✅ done |
| 2 | Engine: sprites, renderer, input, audio, rooms, progress store | ✅ written (untested) |
| 3 | Title screen, hub, HUD, tutorial, star map, transitions | ✅ written (untested) |
| 4 | Levels 1–3 (Meet the Player, CV viewer, Reflection Archive + galleries) | ⏳ in progress |
| 5 | Levels 4–6 (Flipbook, Inner Universe constellation, Final journey + Mission Complete) | ⬜ |
| 6 | Testing (Playwright, desktop + mobile), build, deployment, README | ⬜ |

## Completed
- Read all source documents (copies in `docs/source-documents/`). Reference palettes in `docs/references/`.
- Vite + React 18 + TypeScript project, deps installed (`npm install`). `vercel.json`, `netlify.toml`, `vite.config.ts` (base `./`).
- `scripts/extract-content.py` → verbatim JSON: `src/content/manifesto.json`, `class-reflections.json`, `final-reflection.json`.
- CV: `public/cv/Habiba_Balboul_CV.pdf` (download) + `public/cv/cv-page.png` (220 dpi render shown in-game as one complete page).
- Interview photos extracted from the PDF → `src/assets/interview/*.jpg|png`.
- Gallery folders `src/assets/gallery/class-1..5/` (drop photos in; auto-detected via `import.meta.glob`).

## Design decisions
- **Palette** (from the two reference images the user supplied):
  `#0B1C3B` navy · `#131627` mirage · `#2140AB` ultramarine · `#7046A7`/`#7A4BA8` purple · `#C051A5` magenta ·
  `#D58BE8` orchid · `#EA9BBC` begonia pink · `#6EC9E8` cyan · `#C8D4F6` lavender-white · `#F6D48F` gold.
  Single source: `src/engine/palette.ts` + CSS vars in `src/styles/theme.css`.
- Fonts (local via @fontsource): Press Start 2P (titles/labels), VT323 (dialogue/UI), Lexend (long reading), Lora (flipbook magazine).
- Rendering: HTML5 canvas, low-res offscreen buffer scaled by an integer factor (crisp pixels). Sprites are text grids in `src/engine/sprites.ts`.
- World is top-down rooms: a hub with 6 planet portals, and one small room per level with interactable objects. Content opens in DOM panels (readable text, accessible).
- Progression: Level n+1 unlocks when Level n is completed (all its items read). "Explorer mode" in the Star Map unlocks everything. Saved in localStorage.
- Mobile: on-screen D-pad + A button, and tap-to-walk on the canvas.
- Content is kept verbatim from the documents; interview flipbook is hand-transcribed from the PDF in `src/content/interview.ts`.

## Open questions for the user
- Name: manifesto says **"Habiba Salem"**, CV/interview say **"Habiba Balboul"**. UI uses "Habiba Balboul"; manifesto text kept verbatim.
- Persistence: the cloud container is temporary — the project should be pushed to a GitHub repo to survive between sessions.

## Known issues
- none yet

## File map
- `src/engine/` palette, sprites (text grids), draw (sprite raster, stars, nebula, planets), pixelFont, input, audio (WebAudio synth), storage, progress (localStorage store + hook)
- `src/game/rooms.ts` room layouts · `src/game/world.ts` World class (movement, collision, camera, render)
- `src/components/` Window, DialogueBox, Hud(+SoundButtons), DPad, Warp, Tutorial, StarMap, PixelCanvas
- `src/screens/` TitleScreen, GameScreen (loop, interactions, panels), MissionComplete
- `src/levels/` PlayerIdPanel, CVPanel, ReflectionPanel, Flipbook, InnerUniverse, FinalJourney (+ levels.css)
- `src/content/` all text: site.ts, levels.ts, player.ts, interview.ts, gallery.ts, content.ts + JSON

## Next steps
- Write `src/levels/*` panels + `levels.css`, then `npm run build` and fix TS errors.
- Playwright screenshots (desktop + mobile) of every screen; fix visuals.
