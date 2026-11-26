# Keeper Scout — Plan (Phase 2)

## Reasoning behind this plan (read first)

- **Get data in before building the views.** Every chart and list needs
  teams, players and matches to exist, so the CMS comes before Players and
  Teams.
- **The chart is pure math plus one SVG component.** The tricky parts are
  seeded jitter, mirroring for camera view, and stable dot positions. These
  live in plain functions in `src/lib/` with unit tests. The React component
  only maps positions to `<circle>` elements. The "0 / 1 / 200 shots" check
  in FINAL CHECK becomes an automated test.
- **One store, one persisted key.** A single Zustand store holds
  `{ version, teams, players, matches, shots, activeMatchId, lastBackupAt }`
  and is persisted to localStorage. Export, import and clear all operate on
  exactly that object, so the round-trip check is a deep-equal.
- **One modal for logging and editing.** Log mode is a 3-step wizard. Edit
  mode shows the same three pickers on one screen. This keeps the code in
  one place and under the 200-line limit.
- **Keep it boring:**
  - No form library.
  - No gesture library: swipe-to-delete is about 40 lines of pointer
    events.
  - No date library: dates are stored as ISO `YYYY-MM-DD` strings.
- **Testing:** I'm adding **Vitest** (dev-only) for the `src/lib` tests. It
  isn't in the brief's stack list. It's the boring default for Vite and it
  doesn't ship to users. Tell me if you'd rather not have it.

---

## Open questions from your last answers

**P1 — "Shots have a match & date."** My reading of this:
- Add a `Match` entity: name (e.g. "Al Ahly vs Zamalek") plus date.
- Every shot links to one match.
- You pick the **active match** once, then every shot you log goes to it.
  It shows as a chip at the top of the Log Shot screen ("Logging: Al Ahly
  vs Zamalek · 12 Oct") and you can tap the chip to change it. Logging
  stays 3 taps.
- The shot log shows each shot's match and date.

Not included: filtering the chart by match (e.g. "last match only"). Say
the word and I'll add a match filter next to the situation chips.

If you meant something simpler, say so. For example, just a date on each
shot, or a free-text match note.

`// TODO(confirm)`: going with the Match entity unless you object.

**P2 — Printing.** You said "no need for print format", so Match Prep is
**screen-only**: pick a team, then scroll through the player cards. No
Print button and no `print.css`. This removes a FINAL CHECK item ("print
view fits one player per card"). Confirm.

---

## 1. Final data model

These are changes from the brief, all approved by you in `spec.md`:
- `Outcome` no longer has `'Missed'`.
- `Situation` is replaced with your list.
- `bodySide` is removed.
- `position` becomes `positions[]`.
- `Match` is added (P1).

```ts
// v2 (2026-11-27): situations are user-editable data, not a fixed union.
export type Situation = string; // must be in AppData.situations
export const DEFAULT_SITUATIONS = ['Breakthrough Left','Breakthrough Middle','Breakthrough Right',
  '6m Left','6m Middle','6m Right','9m Left','9m Middle','9m Right','7m','Left Wing','Right Wing','Pivot','Fastbreak'];
export type Zone     = 'TL'|'TC'|'TR'|'ML'|'MC'|'MR'|'BL'|'BC'|'BR'; // keeper POV names
export type Outcome  = 'Goal' | 'Saved';
export type Position = 'LW' | 'LB' | 'CB' | 'RB' | 'RW' | 'P';

export interface Team   { id: string; name: string; createdAt: number; }
export interface Player { id: string; teamId: string; name: string; number?: number;
                          positions: Position[]; photoDataUrl?: string; notes?: string;
                          situationNotes?: Partial<Record<Situation, string>>; // Match Prep notes
                          createdAt: number; }
export interface Match  { id: string; name: string; date: string /* YYYY-MM-DD */;
                          createdAt: number; }
export interface Shot   { id: string; playerId: string; matchId: string;
                          situation: Situation; zone: Zone; outcome: Outcome;
                          notes?: string; createdAt: number; }
```

### Persisted state (localStorage key `keeper-scout`)

```ts
interface PersistedState {
  version: 1;
  teams: Team[]; players: Player[]; matches: Match[]; shots: Shot[];
  activeMatchId: string | null;   // P1
  lastBackupAt: number | null;    // Q15 reminder
}
```

### Not persisted (in memory only)

- The undo buffer for the last deleted shot.
- Toast state.
- The current situation filter.

Notes on the data rules:
- **Arrays, not maps.** At this scale (hundreds of shots) arrays are fine
  and make export/import trivial. Selectors use `useMemo`.
- **Deletes:**
  - Deleting a player also deletes their shots, after a confirm that shows
    the shot count.
  - Teams can't be deleted (Q11).
  - A match can only be deleted if it has no shots. Otherwise the button is
    disabled with the reason shown.
- **Migrations:** Zustand persist `version: 1` and `migrate` are wired in
  now, so a future model change won't wipe your data.

## 2. Architecture

```
React (screens, components)
   │  read: selectors (useStore(s => …) + useMemo)
   │  write: store actions (addShot, updateShot, deleteShot, …)
   ▼
Zustand store ──persist middleware──► localStorage["keeper-scout"]
   ▲
   │ pure helpers (no React, no store):
src/lib: prng · zones · chartGeometry · stats · backup · image · storage · ids · date
```

### Routing (`HashRouter`)

| Route | Screen |
|---|---|
| `#/` | redirects to `#/players` |
| `#/players` | Players list |
| `#/players/:playerId` | Player detail (chart, chips, notes, shot log, FAB) |
| `#/teams` | Teams list |
| `#/teams/:teamId` | Team detail (aggregate chart, chips, players) |
| `#/prep` | Match Prep: pick a team (`?team=<id>`) |
| `#/settings` | CMS home: Teams · Players · Matches · Data |
| `#/settings/teams` | Add or rename teams |
| `#/settings/players` | Player list → `#/settings/players/new`, `/:playerId` (form + photo) |
| `#/settings/matches` | Add, edit, or delete (empty) matches |
| `#/settings/data` | Export · Import · Clear all · Storage used · Persist status · Last backup |

The layout has a top bar (title, back button, and a gear icon labelled
"Settings & data") and a bottom tab bar (Players / Teams / Match Prep).
The backup reminder banner sits under the top bar.

### Chart geometry (pure, `src/lib/chartGeometry.ts`)

- `viewBox` is `0 0 360 250`. The goal interior is x 30→330 and y 25→225,
  i.e. 300×200, which is the 3:2 shape of a handball goal (3m × 2m).
- The ground line runs x 0→360 at y = 225.
- Posts and crossbar are about 10 units thick, gray `#9CA3AF`.
- The inner 3×3 grid is drawn in `#E5E7EB` at 1 unit.
- **Camera view (Q1):** zone names follow the keeper's point of view, so
  columns are drawn **mirrored**. Keeper-left (`TL`, `ML`, `BL`) goes in
  the screen-right column, and keeper-right goes screen-left. Rows are not
  mirrored.

`shotPosition(shot, dotR) → {x, y}`:
1. Look up the cell rectangle for the zone after mirroring.
2. Shrink it by `dotR + 2` so dots stay inside their cell and don't touch
   the frame.
3. Seed the PRNG with `hash32(shot.id)` (FNV-1a), then run `mulberry32`.
4. Take `x = left + r1·w` and `y = top + r2·h`.

The same id always gives the same position. Nothing calls `Math.random()`.

Dots:
- Goal: `fill #FFD400` with a thin darker stroke so it shows on white.
- Saved: `fill none`, stroke `#374151`, width 1.5.
- Radius 7, or 5 on the mini chart.
- Saves are drawn first, goals on top.

The SVG has `role="img"` and an `aria-label` such as "24 shots, 15 goals,
9 saves". Under it sits a small "Camera view" caption.

### Other mechanics

- **Autosave notes:** a `useDebouncedCallback(fn, 300)` hook. It flushes on
  unmount so the last keystrokes are never lost, and shows "Saved ✓" after
  writing.
- **Swipe-to-delete:**
  - Pointer events on `ShotRow`. Dragging past −80px shows a red Delete
    button.
  - Tapping Delete removes the shot and shows an **Undo toast** for 5s.
  - Undo re-inserts the shot, with its original id, so its dot position is
    unchanged.
  - A tap without a drag opens Edit.
  - A labelled delete icon button is shown on devices with a precise
    pointer, using `@media (pointer: fine)`, so it works with a mouse.
- **Photo upload:** `<input type="file" accept="image/*">`, then
  `createImageBitmap` or `<img>`, then draw to a canvas with longest side
  800px, then `toDataURL('image/jpeg', 0.8)`. A failed decode, for example
  HEIC on some desktop browsers, shows an error.
  **TBC by dev:** which formats each browser can decode.
- **Storage durability (Q15):**
  - `requestPersist()` calls `navigator.storage.persist()` when it exists.
    It runs once on first launch and again when the first shot is logged.
  - The result (granted / denied / unsupported) is shown on the Data screen.
  - **How Safari and iOS handle this is TBC by dev on a real device.** I
    won't claim it works until it's been tested.
- **Storage used:** the byte length of the serialized persisted state. This
  is exact for our data and doesn't depend on
  `navigator.storage.estimate()`.
- **Backup reminder:** the banner shows when there's at least one shot
  **and** either no backup has ever been made (`lastBackupAt` is null) or
  the last one was more than 7 days ago.
  - It has an "Export now" button.
  - It can be snoozed for the current visit only. It isn't dismissable
    permanently, on purpose.
  - Only export sets `lastBackupAt`.
- **Export:**
  - Format: `{ app: 'keeper-scout', version: 1, exportedAt, data: PersistedState }`.
  - The filename is `keeper-scout-backup-YYYY-MM-DD.json`, using the local
    date.
  - Downloaded with a Blob and `<a download>`.
  - **TBC by dev:** how iOS standalone PWAs handle `<a download>`. On iOS I
    may need `navigator.share({ files })` as a fallback. I'll test it and
    report rather than assume.
- **Import:**
  - Read the file, then run `validateBackup(unknown)`. This is a
    hand-written type guard (no zod) that checks every field and enum
    value.
  - Show a confirm: "Replace ALL data? This file has N teams, N players,
    N shots."
  - Then replace the store state.
- **Clear all:** two confirmations. The second asks you to type `DELETE`.
  It resets to empty state; `lastBackupAt` is cleared too.
- **Match Prep:** pick a team, then a player card for each player
  (photo thumbnail, name, #, positions, mini-chart, counters, notes, a
  one-line breakdown by situation). All situations are included, and there
  is no print layout (P2).

## 3. File tree

```
keeper-scout/
├── .github/workflows/deploy.yml     # GitHub Pages deploy (build → upload dist)
├── .gitignore
├── README.md
├── spec.md · plan.md · tasks.md · OPEN_QUESTIONS.md
├── index.html
├── package.json
├── eslint.config.js                 # from Vite template + no-console rule
├── tsconfig.json · tsconfig.app.json · tsconfig.node.json   # strict
├── vite.config.ts                   # react, tailwind, VitePWA, base './'
├── pwa-assets.config.ts             # icon generation from public/icon.svg
├── public/
│   ├── icon.svg                     # goal frame + yellow dot
│   └── (generated) pwa-64x64.png, pwa-192x192.png, pwa-512x512.png,
│       maskable-icon-512x512.png, apple-touch-icon-180x180.png, favicon.ico
└── src/
    ├── main.tsx                     # mount, HashRouter, requestPersist()
    ├── App.tsx                      # routes
    ├── index.css                    # @import "tailwindcss"; base tokens
    ├── types.ts                     # model types + const arrays (SITUATIONS, ZONES, …)
    ├── store/
    │   ├── useStore.ts              # state + actions + persist(version, migrate)
    │   └── useToast.ts              # tiny non-persisted store for undo toast
    ├── hooks/
    │   └── useDebouncedCallback.ts
    ├── lib/
    │   ├── ids.ts                   # newId(): randomUUID w/ fallback
    │   ├── prng.ts                  # hash32 (FNV-1a), mulberry32
    │   ├── zones.ts                 # labels ("Top-Left"), grid order, camera mirroring
    │   ├── chartGeometry.ts         # frame constants, cellRect, shotPosition
    │   ├── stats.ts                 # filterShots, countShots, situationBreakdown
    │   ├── backup.ts                # buildBackup, validateBackup, backupFilename
    │   ├── image.ts                 # downscaleImage(file) → dataURL
    │   ├── storage.ts               # requestPersist, persistStatus, stateBytes
    │   ├── date.ts                  # todayISO, formatShortDate, daysSince
    │   └── *.test.ts                # vitest: prng, geometry (0/1/200), stats, backup
    ├── components/
    │   ├── Layout.tsx               # top bar + outlet + tab bar + banner + toast
    │   ├── TabBar.tsx
    │   ├── BackupBanner.tsx
    │   ├── UndoToast.tsx
    │   ├── GoalChart.tsx            # pure SVG render from shots
    │   ├── Counters.tsx             # three pills
    │   ├── SituationChips.tsx
    │   ├── Modal.tsx                # accessible dialog shell
    │   ├── ConfirmDialog.tsx
    │   ├── ShotFormModal.tsx        # log (wizard) + edit (single screen)
    │   ├── ZonePicker.tsx           # 3×3 goal-shaped buttons, camera view
    │   ├── MatchPicker.tsx          # select / quick-create match
    │   ├── ShotRow.tsx              # swipe-to-delete, tap-to-edit
    │   ├── PlayerRow.tsx
    │   ├── PlayerCard.tsx           # Match Prep card
    │   └── PositionPicker.tsx       # multi-select LW/LB/CB/RB/RW/P
    └── screens/
        ├── PlayersList.tsx
        ├── PlayerDetail.tsx
        ├── TeamsList.tsx
        ├── TeamDetail.tsx
        ├── MatchPrep.tsx
        └── settings/
            ├── SettingsHome.tsx
            ├── TeamsAdmin.tsx
            ├── PlayersAdmin.tsx
            ├── PlayerForm.tsx       # incl. photo upload/replace/remove
            ├── MatchesAdmin.tsx
            └── DataAdmin.tsx        # export, import, clear, storage, persist
```

## 4. Phases (each one ends with one commit)

| # | Commit | Scope | Done when |
|---|---|---|---|
| 1 | `chore(scaffold): vite + react 18 + ts + tailwind v4 + router + pwa plugin` | Scaffold, pin versions, strict TS, ESLint no-console, Vitest, empty Layout + tabs + routes | `npm run build`, `lint` and `test` are all green; tabs navigate |
| 2 | `feat(storage): typed zustand store with localStorage persist` | `types.ts`, `useStore` actions, `ids`, `date`, persist and migrate | Unit test: actions; a reload keeps data |
| 3 | `feat(chart): seeded-jitter SVG goal-zone chart` | `prng`, `zones`, `chartGeometry`, `stats`, `GoalChart`, `Counters` | Tests for 0, 1 and 200 shots (all inside the frame, positions stable across calls, mirrored columns correct) |
| 4 | `feat(cms): teams, players, matches admin + photo upload` | Settings screens except Data; `image.ts`; `PositionPicker` | You can create a team, a player with 2 positions and a photo, and a match; the photo survives a reload |
| 5 | `feat(players): list + detail + notes autosave + situation chips` | `PlayersList` (search, grouped), `PlayerDetail` without logging | Notes save 300ms after typing stops and survive a reload |
| 6 | `feat(log-shot): log/edit modal, swipe-delete with undo` | `ShotFormModal`, `ZonePicker`, `MatchPicker`, `ShotRow`, `UndoToast` | 3-tap logging; tap to edit; delete then undo restores the same dot position |
| 7 | `feat(teams): team list + aggregate chart` | `TeamsList`, `TeamDetail` | The team chart equals the union of its players' shots |
| 8 | `feat(prep): match prep player cards` | `MatchPrep`, `PlayerCard` | Cards render for a team, including players with 0 shots |
| 9 | `feat(backup): export/import/clear + persist request + reminder` | `backup.ts`, `storage.ts`, `DataAdmin`, `BackupBanner` | Round-trip test (export → clear → import is deep-equal); banner logic tested |
| 10 | `chore(pwa): manifest, icons, offline` | Icon SVG, generated PNGs, manifest fields, Workbox precache | A production preview installs; reload works with the network off |
| 11 | `docs: readme + github pages deploy` | `README.md`, `deploy.yml`, FINAL CHECK pass | FINAL CHECK results listed in my final message |

### Dependencies, all TBC by dev at scaffold

I'll run `npm view <pkg> version` and check peer dependencies before
installing, then pin exact versions in `package.json`:

- `react@18`, `react-dom@18`, `@types/react@18`
- `react-router` (for `HashRouter`)
- `zustand`
- `tailwindcss` + `@tailwindcss/vite` (v4)
- `vite-plugin-pwa` + `@vite-pwa/assets-generator`
- `vitest`

If vite-plugin-pwa doesn't support the current Vite major version, I'll
pin Vite to the newest major it does support, tell you, and won't use
`--force` or `--legacy-peer-deps`. I'll report Node 26 compatibility
problems the same way, as soon as they appear.

## 5. Risks

1. **iOS behaviour:** storage eviction, `persist()` support, and
   `<a download>` in standalone mode. None of these can be verified from
   this Mac without a device, so they're all **TBC by dev on a real
   iPhone**.
2. **Camera-view mirroring in the zone picker:** you tap where the ball
   went *as seen on video*, but the stored name is from the keeper's view.
   One unit test plus a visible label in the picker guard this.
3. **Swipe vs scroll conflicts on touch:** horizontal swipe gestures inside
   a vertically scrolling list. I'll use `touch-action: pan-y` and lock to
   the axis once the drag direction is clear.
