# LOKI_FEAST testing report

Run on 2026-11-25 in headless Chromium (Playwright) against the built `index.html`.

| Suite | File | Checks | Result |
|---|---|---|---|
| Logic unit tests (scaling, unit-safe merging, pantry matching, recommender, nutrition, filters, delete cleanup, storage round trip) | tests/logic.test.js | 26 | all pass |
| Core browser flows | tests/e2e-core.js | 51 | all pass, no console errors, no horizontal scroll at 360, 390, 768, 1024 and 1440 px on all 8 pages |
| Deep browser flows | tests/e2e-deep.js | 81 | all pass |
| Offline install | tests/pwa.test.js | 7 | all pass (service worker, manifest, icons, opens offline, browses recipes offline) |

## Checklist from the brief
- Starts without errors, homepage renders, navigation works (desktop and mobile menu): pass
- Search, category, ingredient, time and difficulty filters, sorting, favourites filter, collection filter, combined filters, empty state: pass
- Recipe details, serving scaling (2 to 4 servings doubles quantities, fractions shown as ½ ¼ and so on): pass
- Create, edit and delete a recipe with validation, duplicate-title check, photo upload and removal, delete confirmation that cleans favourites, collections, plans and cooking session: pass
- Cooking mode: previous and next, arrow keys, jump to step, progress, checklist, servings change, per-step timer, pause, resume, reset, custom minutes with range check, finish alert with sound and vibration, completion screen, resume after refresh: pass
- Shopping list: manual add with validation, add from recipe (all or missing only), combine several recipes with their own servings, same-unit merging, incompatible units kept apart, category groups, tick, edit quantity and unit, delete, clear completed, progress bar, persistence: pass
- Meal planner: assign by dialog and drag-and-drop, move and swap by drag, edit servings, remove, week navigation, copy to next week, save, load and delete plans, build shopping list from the real ingredients (everything, or only what the pantry lacks): pass
- Pantry: add, merge, edit, expiry flags, delete, recipe match percentage and missing list, use-it-up suggestions: pass
- Recommendations with visible weights, Surprise me: pass
- Family stories: add, edit, remove, story photos; collections: create, edit, delete, view: pass
- About page fully editable, photo upload with initials fallback: pass
- Light and dark theme, persistence, body contrast ratio above 7: pass
- Backup copy, restore with validation, reset with confirmation: pass
- Blocked browser storage (app keeps working and warns), reduced motion: pass
- Refresh keeps data: pass

## Not covered
- Real phones and Safari or Firefox. Chromium was used.
- Touch drag-and-drop (the plus buttons are the touch route).
- Screen readers beyond labels, roles and focus handling.

## Known limitations
- Single file app, not React, TypeScript, Tailwind or Framer Motion.
- Data lives in the browser (localStorage). Clearing site data erases it, so use the backup on the About page.
- Photos are resized to 900 px and stored in the browser, so a large number of photos can fill browser storage. The app warns if saving fails.
- Nutrition values are estimates from typical ingredient data.
