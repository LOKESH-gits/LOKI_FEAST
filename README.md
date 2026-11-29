<p align="center">
  <img src="./assets/loki-feast-hero.svg" width="100%"
       alt="LOKI_FEAST. Plan Better. Cook Smarter. Enjoy Every Bite. Created by LOKESH B">
</p>

# LOKI_FEAST — Created by LOKESH B

Family recipe app with a weekly planner, pantry matching, shopping lists and a step-by-step cooking mode.
One self-contained page. No install, no API keys, works offline.

## Run locally
- Fastest: open `index.html` in a browser.
- With a server (needed for install-as-app and offline caching): `python3 -m http.server 8080` then open http://localhost:8080
  or `npm start`.

## Deploy
Upload the folder to any static host. `netlify.toml` and `vercel.json` are included. Drag the folder into Netlify, or run `vercel` in it.
GitHub Pages: push the folder and enable Pages on the main branch (`.nojekyll` is included).
After deploying, open the site and use the browser's Install option. It will then open offline.

## Folder
- `index.html` built app (PWA build)      - `sw.js`, `manifest.webmanifest`, `icons/` offline install
- `src/logic.js` data, storage service, scaling, merging, pantry matching, recommender, nutrition
- `src/ui-core.js` helpers, drawn food art, modals, home, recipes, recipe detail
- `src/ui-views.js` cooking mode, recipe form, stories, planner, shopping, pantry, collections, about, boot
- `src/head.html` colours, fonts, all CSS   - `src/extra.html` extra CSS   - `src/body.html` page shell
- `build.py` joins `src/` into `index.html` (`python3 build.py pwa`)
- `tests/` and `TESTING.md`

## Customize
- Recipes and sample data: `seedRecipes()` and `seedState()` in `src/logic.js`.
- Colours, type and brand text: `:root` tokens in `src/head.html`, wordmark and footer in `src/ui-core.js`.
- Ingredient nutrition and categories: the `ING` table in `src/logic.js`.
- After editing `src/`, run `python3 build.py pwa`. If you change `index.html`, raise `VERSION` in `sw.js` so installed copies update.

## Move to a database later
All reads and writes go through `Store` (load and save) and `persist()` in `src/logic.js`. Replace those with Supabase calls and the rest of the app does not change.

## Run the tests
`npm i playwright` then `npm run test:logic`, `npm run test:e2e`, `node tests/pwa.test.js`.
