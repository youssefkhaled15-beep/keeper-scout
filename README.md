# Keeper Scout

An offline web app for a handball goalkeeper. Log opponent shots (situation → zone → outcome) while
watching match video, then review each player's goal-zone chart before the match.

Everything is stored **on your device only** (localStorage). There is no account and no server.
**Export a backup regularly.**

## Requirements

- Node.js **22.12+** (tested on Node 26.7)
- npm 10+

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173 (no offline/service worker in dev)
```

## Build, test and preview

```bash
npm test           # unit tests (chart geometry, data ops, backup round-trip, reminder)
npm run lint       # ESLint (no-console, no-explicit-any)
npm run build      # type-check + production build → dist/
npm run preview    # serve dist/ at http://localhost:4173 (service worker active)
```

To regenerate the app icons after editing `public/icon.svg`, run `npm run generate-pwa-assets`.

## Deploy to GitHub Pages

Install and offline mode need **HTTPS**. Opening `dist/index.html` from a file runs the app, but it can't be installed and won't work offline.

1. Create a GitHub repo and push this project to `main`.
2. In the repo: **Settings → Pages → Source: GitHub Actions**.
3. Each push to `main` runs `.github/workflows/deploy.yml`: test, build, publish.
4. The app is served at `https://<your-username>.github.io/<repo-name>/`.

The build uses a relative base (`./`), so the same `dist/` folder also works on Netlify
(drag `dist/` onto app.netlify.com/drop), Cloudflare Pages or any static HTTPS host.

## Install on your phone

- **iPhone (Safari):** open the URL → Share → **Add to Home Screen**.
- **Android (Chrome):** open the URL → menu ⋮ → **Install app** (or **Add to Home screen**).

After the first load, the app works with no internet connection. New versions install themselves
the next time you open the app while online.

## Using it

1. **Settings (gear) → Teams:** add the opponent team.
2. **Settings → Players:** add players with number, positions (LW, LB, CB, RB, RW, P; more than one allowed)
   and an optional reference photo. Photos are shrunk to 800px automatically.
3. **Players → pick a player → +:** the first time, pick or create the match you're watching
   (it stays active until you change it). Then tap **situation → zone → Goal/Saved**: 3 taps.
   To log several shots at once, tick more than one zone. **Goal ×N / Saved ×N** logs one shot per zone.
   An optional note can be typed before tapping the outcome.
4. Tap a shot in the log to **edit** it. Swipe left to **delete**; **Undo** appears for 5 seconds.
   With a mouse, use the trash icon.
5. **Teams:** combined chart of a whole team. **Match Prep:** one card per player of the opponent.
6. **Settings → Situations:** add your own situations, rename them (every shot and note is updated),
   reorder them with the arrows, or delete ones that no shot or note uses.

The chart is drawn from the **camera's side** (like TV). Zone names are from the **keeper's** point of view,
so "Top-Left" appears top-**right** on screen.

## Backup, restore and clearing data

All in **Settings → Backup & data**:

- **Export backup** downloads `keeper-scout-backup-YYYY-MM-DD.json`. On phones that support it,
  **Share backup…** lets you save to Files, Drive or email.
- **Import backup** checks the file, then offers:
  - **Merge into my data:** for a file a friend sent you. Their teams, players and matches are matched to yours
    by name and their shots are added. Your own notes, numbers and photos win; theirs only fill gaps.
    Importing the same file again adds nothing.
  - **Replace all my data:** to restore your own backup (asks again before deleting).

### Sharing with friends
There is no live sync. To share, each person taps **Export backup** (or **Share backup…**) and sends the
file, over WhatsApp for example. The other person imports it with **Merge into my data**.
- **Clear all data** asks twice; the second step requires typing `DELETE`.
- A yellow banner appears if you have shots and have never backed up, or your last backup is 7+ days old.
- The app asks the browser to keep its data (`navigator.storage.persist()`). The result is shown on
  this screen. The browser may refuse, so the backup file is the real safety net.

## Project layout

```
src/
  types.ts          data model
  store/            zustand store (persisted) + toast store
  lib/              pure helpers: prng, zones, chart geometry, stats, backup, image, storage
  components/       UI pieces (GoalChart, pickers, modals, rows)
  screens/          routed pages (+ settings/)
```

Docs: `spec.md` (requirements and answers), `plan.md` (architecture), `tasks.md` (checklist),
`OPEN_QUESTIONS.md` (things still to verify on a real phone).
