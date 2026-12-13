# PROGRESS — HONS 102 · Fall 2026 · "A Journey Through My Universe"

Persistent progress log. **Read this first when resuming.** Update at the end of every major stage.

## Status: ALL FEATURES BUILT & TESTED — published as a claude.ai artifact; Vercel/Netlify deploy pending (needs the user's account)

| Stage | Description | Status |
|---|---|---|
| 1 | Project scaffold, content extraction, palette, PROGRESS.md | ✅ done |
| 2 | Engine: sprites, renderer, input, audio, rooms, progress store | ✅ done |
| 3 | Title screen, hub, HUD, tutorial, star map, transitions | ✅ done |
| 4 | Levels 1–3 (Meet the Player, CV viewer, Reflection Archive + galleries) | ✅ done |
| 5 | Levels 4–6 (Flipbook, Inner Universe constellation, Final journey + Mission Complete) | ✅ done |
| 6 | Testing, build, README, publish | ✅ tested (Playwright desktop + mobile, full playthrough, prod build); artifact published |

Published artifact (private until shared from claude.ai): https://claude.ai/artifact/LvphWwfBnwRbfjvkMHDzFn
(slug a161731a-e8cc-415e-9065-0f84e43972fd; now public, latest version 1797083202-30f1 with the new level order + photos). To republish: `npm run build`, then publish every file in dist/ EXCEPT the PDF.

## Completed
- **Audio (Dec 2026):** background music removed at the user's request (only sound effects, one "SFX" toggle).
  Sound effects now unlock on any first pointer/touch/mouse/key gesture (with an iOS silent-buffer unlock and
  `navigator.audioSession.type = 'playback'` so iPad/iPhone play even in silent mode), resume after the tab is hidden,
  and are louder (master gain 2.2 into a compressor). Tested with Chromium's strict autoplay policy: keyboard-only,
  mouse-only and iPad touch all start the audio and play effects.
- **Flipbook rebuilt (Dec 2026):** text used to overflow/clip on the fixed-ratio pages. Now every page is laid out at
  a fixed design size (420×594 px) and scaled to fit the screen, and the content in `src/content/interview.ts` is
  auto-paginated at runtime (`paginate()` in `src/levels/Flipbook.tsx`): numbered headings and the photo collage start
  new pages, headings stay with their text, long paragraphs / Q&A answers / lists continue on the next page, a picture
  alone on a page is shown large. Result: 18 pages (cover + 16 + back), zero overflow on desktop, laptop and phone.
  Running headers, page numbers matching the counter, end ornament on the conclusion page. Text is unchanged.
- **Update (Dec 2026):** levels re-ordered to 01 Meet the Player · 02 The Inner Universe · 03 Five Worlds, Five Perspectives ·
  04 Beyond the Classroom · 05 Player Profile (CV) · 06 What I Take With Me. Level numbers/tags in panels now come from
  `levels.ts` (no hard-coded "LEVEL 0x"); hub portals in `rooms.ts` re-ordered so the dotted path follows the new order.
  Dr. Yousri corrected to "psychology professor" in `class-reflections.json` (user's correction; the original source txt in
  docs/ is left as received). Class photos added: class-1 Debate (2), class-2 Guest Speaker (2), class-3 Marketplace (3),
  class-5 Potluck (3; the 3rd photo arrived separately); class-4 Media Literacy is TEXT ONLY at the user's
  request: no photo section (`textOnlyClasses` in `src/content/gallery.ts`). Instead it shows an animated pixel scene
  (`src/levels/MediaScene.tsx`: the avatar in front of a giant phone showing a "filtered" version of herself, hearts and
  a scrolling feed) beside the text, and a "MEMORY CRYSTAL 4 · LOGGED" end banner.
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

## Known issues / limits
- In the claude.ai artifact viewer, file downloads are blocked, so the CV "Download PDF" button hides itself there (works on Vercel/Netlify).
- Avatar can walk over floor crystal decorations (purely cosmetic).
- Media Literacy (class-4) is text-only by design; to give it a gallery again, remove 4 from `textOnlyClasses`.

## File map
- `src/engine/` palette, sprites (text grids), draw (sprite raster, stars, nebula, planets), pixelFont, input, audio (WebAudio synth), storage, progress (localStorage store + hook)
- `src/game/rooms.ts` room layouts · `src/game/world.ts` World class (movement, collision, camera, render)
- `src/components/` Window, DialogueBox, Hud(+SoundButtons), DPad, Warp, Tutorial, StarMap, PixelCanvas
- `src/screens/` TitleScreen, GameScreen (loop, interactions, panels), MissionComplete
- `src/levels/` PlayerIdPanel, CVPanel, ReflectionPanel, Flipbook, InnerUniverse, FinalJourney (+ levels.css)
- `src/content/` all text: site.ts, levels.ts, player.ts, interview.ts, gallery.ts, content.ts + JSON

## Testing notes
- Dev-only hook `window.__hons` (world, setPanel, travel) exists only in `npm run dev`, stripped from builds.
- Playwright scripts used: full playthrough (fresh save → Mission Complete), panel screenshots desktop + iPhone 13, prod smoke test (Pixel 7 D-pad). All passed with zero console errors.

## Next steps
1. Code is on GitHub: https://github.com/habiba-sb/HONS-portfolio- (branch `main`). Public site via GitHub Pages:
   https://habiba-sb.github.io/HONS-portfolio-/ (workflow `.github/workflows/deploy-pages.yml` → `gh-pages` branch;
   Settings → Pages must be set to "Deploy from a branch: gh-pages / root"). In a new session: clone it, read this file, continue.
2. (Optional) photo captions in src/content/gallery.ts.
3. Resolve the name question (Salem vs Balboul) if a change is wanted.
