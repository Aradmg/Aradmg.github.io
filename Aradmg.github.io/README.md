# The Room: an interactive 3D CV

A dark, lamp-lit 3D room where every corner is a part of my CV. Click a station (or use the bar at the bottom) and the camera flies over while the details slide in from the side.

| Station | What's there |
|---|---|
| **Desk** | About me, core skills, contact details and the CV on the desk (click it to open the PDF). |
| **Study** | BEng Engineering with Business at City, University of London. A bookshelf, a drafting table, a gear train you can spin, and a break-even calculator in the panel. |
| **Dubai Desk** | Client Advisor, Dubai. A chart table with a container ship sailing London ⇄ Jebel Ali via Suez, live London and Dubai clocks, and a three-question client role-play. |
| **Shop Floor** | Store Expert & Supervisor, Kensington. A live simulation: customers walk in, queue and get served. Hit *Rush hour*, then open the second till. |
| **Gym** | Gym Manager, 3 years. Somebody didn't rerack: swap dumbbells to sort them from 6 kg to 16 kg in the fewest moves. |
| **Fight Corner** | Amateur MMA. Hit the heavy bag: jabs, hooks, body shots and kicks, combos and 30-second rounds. |

There's also a **List view** (a plain, readable version of the whole CV), a 4-step **tour**, keyboard support (← → to move between stations, Esc to go back) and a **lighter mode** that switches on automatically on slow devices (or add `?lite` to the address).

## Editing your details

**Everything you need to change is in [`js/content.js`](js/content.js).**

Any text that starts with `✎` is a placeholder. The site shows placeholders with a dashed gold outline so they're easy to spot. Replace the whole string (including the `✎`) and the outline disappears. Start with:

- `name` and `firstName`
- `email`, `phone`, and `linkedin` (optional)
- `languages`, `certifications`
- your graduation year (Study), your Dubai dates (Dubai Desk), the gym's name (Gym), modules or projects (Study)

**CV:** replace `cv/CV.pdf` with your final CV and keep the same file name.

**Fight photo (optional):** put a photo in `photos/` and set `fightPhoto: "photos/fight.jpg"` in `content.js`. It appears in the frame in the fight corner.

## Publishing on GitHub Pages

This folder is a complete static site: no build step, no npm.

1. Delete the old files in the `Aradmg.github.io` repository (keep `.git` if you're working locally).
2. Copy everything in this folder into the repo, including the hidden `.nojekyll` file.
3. Commit and push to `main`. GitHub Pages serves it at **https://aradmg.github.io/** within a minute or two.

If Pages isn't switched on yet: repo **Settings → Pages → Build and deployment → Source: Deploy from a branch**, branch `main`, folder `/ (root)`.

## Previewing on your computer

The site uses JavaScript modules, so it needs a local web server (double-clicking `index.html` won't work). From this folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## How it's built

Plain HTML, CSS and JavaScript with [three.js](https://threejs.org) r170 (bundled in `vendor/three`, MIT licence). All geometry and textures are drawn in code, so there are no 3D model files to download. Post-processing: bloom and AgX tone mapping.

```
index.html          page structure
css/style.css       all styling
js/content.js       ← your text lives here
js/main.js          renderer, camera, clicks, keyboard
js/ui.js            panel, tour, labels, list view
js/room.js          floor, walls, lights, plants
js/stations/*.js    one file per station
js/core/*.js        camera rig, sound effects, people, helpers
vendor/three/       three.js
```
