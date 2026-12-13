# HONS 102 – Fall 2026 · "A Journey Through My Universe"

An interactive pixel-art space adventure that presents my HONS 102 (Introduction to Honors) portfolio.
Visitors press **START**, walk a pixel avatar around a small universe and open six levels:

| # | Level | Content |
|---|---|---|
| 01 | Meet the Player | Character sheet + dialogue terminals (from the Manifesto, CV and Course Reflection) |
| 02 | The Inner Universe | The personal manifesto as a constellation of six stars |
| 03 | Five Worlds, Five Perspectives | Five class reflections, each with its own photo gallery |
| 04 | Beyond the Classroom | The entrepreneurial interview as a 3D flipbook |
| 05 | Player Profile | The complete CV as one page (zoom, large view, PDF download) |
| 06 | What I Take With Me | The overall course reflection as a final flight → **MISSION COMPLETE** |

Built with React 18 + TypeScript + Vite, HTML5 Canvas for the game world, Web Audio for the sound effects
(no audio files), and local fonts. No backend: the build is a static site.

---

## Run it on your computer

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build → dist/
npm run preview    # serve the production build locally
```

Requires Node.js 18 or newer.

## Controls

- **Move:** arrow keys / WASD, the on-screen D-pad on phones, or click/tap the ground
- **Interact:** Space / Enter, the **A** button, or click/tap an object
- **M** star map (progress + quick travel) · **H** help · **Esc** close a window
- **Explorer mode** (in the star map) unlocks every level at once for visitors in a hurry.

Progress is saved in the visitor's browser (localStorage).

---

## Publish it (get a public URL)

The project is a plain static site, so any static host works. `vercel.json` and `netlify.toml` are included.

### Option A — Vercel (recommended)
1. Push this folder to a GitHub repository.
2. Go to <https://vercel.com/new>, sign in with GitHub, and import the repository.
3. Vercel detects Vite automatically (build `npm run build`, output `dist`). Click **Deploy**.
4. You get a URL like `https://hons102-universe.vercel.app`. Every push to GitHub redeploys it.

### Option B — Netlify
1. Push to GitHub, then go to <https://app.netlify.com/start> and pick the repository
   (build command `npm run build`, publish directory `dist`; both come from `netlify.toml`).
2. Or, with no GitHub: run `npm run build` and drag the `dist` folder onto <https://app.netlify.com/drop>.

### Option C — GitHub Pages (set up)
Live URL: **https://habiba-sb.github.io/HONS-portfolio-/**

`.github/workflows/deploy-pages.yml` builds the site on every push to `main` and publishes `dist/` to the
`gh-pages` branch. One-time setting: GitHub → repo **Settings → Pages → Build and deployment → Source:
"Deploy from a branch"**, branch **gh-pages**, folder **/ (root)** → Save. The build uses relative paths,
so it works from the `/HONS-portfolio-/` sub-folder.

---

## Update the content

All text lives in `src/content/` and is separate from the game code.

| What | File |
|---|---|
| Title screen, welcome and ending text | `src/content/site.ts` |
| Level names, descriptions, planet colours, **order** | `src/content/levels.ts` (array order = level order; also reorder the hub portals in `src/game/rooms.ts`) |
| Level 01 character sheet and dialogue lines | `src/content/player.ts` |
| Level 03 class reflections | `src/content/class-reflections.json` |
| Level 04 interview pages | `src/content/interview.ts` |
| Level 02 manifesto | `src/content/manifesto.json` |
| Level 06 final reflection | `src/content/final-reflection.json` (+ chapter labels in `content.ts`) |
| CV | replace `public/cv/cv-page.png` (image shown in game) and `public/cv/Habiba_Balboul_CV.pdf` |

The JSON files were generated from the original `.txt` documents by
`python3 scripts/extract-content.py <manifesto.txt> <classes.txt> <course.txt>`. You can edit the JSON directly
or re-run the script after editing the text files.

To re-render the CV image after changing the PDF:
`pdftoppm -png -r 220 -singlefile your-cv.pdf public/cv/cv-page`

## Add photos to Five Worlds, Five Perspectives (Level 03)

1. Put image files (`.jpg`, `.png`, `.webp`) into the class folder:

   ```
   src/assets/gallery/class-1/   Debate
   src/assets/gallery/class-2/   Guest Speaker Session: Dr. Yousri
   src/assets/gallery/class-3/   Honors Marketplace
   src/assets/gallery/class-4/   Media Literacy (currently text only: remove 4 from textOnlyClasses in gallery.ts to show photos)
   src/assets/gallery/class-5/   Intercultural Potluck
   ```
2. That's it: they appear automatically, sorted by file name (name them `01-...`, `02-...` to set the order).
   The empty pixel frames disappear for that class as soon as it has at least one photo.
3. Optional captions: add lines to `captions` in `src/content/gallery.ts`, e.g.
   `'class-3/01-basbousa.jpg': 'My basbousa at the Honors Marketplace',`
4. Rebuild / redeploy (on Vercel or Netlify, just push to GitHub).

Keep photos under ~500 KB each (resize to about 1600 px wide) so the game loads quickly on phones.

## Change the colours

The palette comes from the two reference images in `docs/references/`.
Game colours: `src/engine/palette.ts`. Interface colours: `src/styles/theme.css`.

## Project structure

```
src/
  content/     all portfolio text, level metadata, gallery config
  engine/      palette, pixel sprites, drawing, pixel font, input, audio, progress storage
  game/        rooms (layouts) and the World (movement, camera, collisions, rendering)
  components/  reusable UI: windows, dialogue box, HUD, D-pad, warp transition, star map
  levels/      the six level panels (CV viewer, reflections, flipbook, constellation, final flight)
  screens/     title screen, game screen, mission complete
  assets/      interview photos, class gallery folders
public/cv/     CV image + PDF
docs/          reference palettes and the original source documents
```
