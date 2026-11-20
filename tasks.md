# Keeper Scout — Tasks (Phase 3)

Each phase ends with exactly one commit (see plan.md §4).

## Phase 1 — Scaffold · `chore(scaffold)`
- [x] Check latest versions and peer deps (`npm view`) for vite, react@18, react-router, zustand, tailwindcss, @tailwindcss/vite, vite-plugin-pwa, vitest
- [x] Create Vite React-TS project files (package.json, tsconfig strict, vite.config.ts, index.html)
- [x] Pin exact versions; React 18
- [x] Tailwind v4 via `@tailwindcss/vite`; `src/index.css`
- [x] ESLint with `no-console` and the TS rule for unused vars
- [x] Vitest configured (`npm test`)
- [x] HashRouter + Layout (top bar, gear, tab bar) + placeholder routes
- [x] `npm run build` / `lint` / `test` all green

## Phase 2 — Storage · `feat(storage)`
- [x] `src/types.ts` (final model + const arrays)
- [x] `lib/ids.ts`, `lib/date.ts`
- [x] `store/useStore.ts`: teams/players/matches/shots CRUD, activeMatchId, lastBackupAt, replaceAll, clearAll
- [x] persist middleware (key `keeper-scout`, version 1, migrate stub)
- [x] Unit tests for store actions (cascade on player delete, match delete guard)

## Phase 3 — Chart · `feat(chart)`
- [x] `lib/prng.ts` (FNV-1a hash + mulberry32)
- [x] `lib/zones.ts` (labels, camera-view column mirroring)
- [x] `lib/chartGeometry.ts` (frame constants, cellRect, shotPosition)
- [x] `lib/stats.ts` (filter, counts, situation breakdown)
- [x] `GoalChart.tsx`, `Counters.tsx`, `SituationChips.tsx`
- [x] Tests: 0 / 1 / 200 shots in bounds, stable positions, mirroring

## Phase 4 — CMS · `feat(cms)`
- [x] `SettingsHome`, `TeamsAdmin` (add/rename, no delete)
- [x] `PlayersAdmin`, `PlayerForm` (name, #, team, positions multi-select, delete w/ confirm; notes are edited on Player Detail only)
- [x] `lib/image.ts` downscale → photo upload/replace/remove
- [x] `MatchesAdmin` (add/edit; delete only if no shots)
- [x] `Modal`, `ConfirmDialog`, `PositionPicker`

## Phase 5 — Players · `feat(players)`
- [x] `PlayersList`: grouped by team, search, empty state
- [x] `PlayerDetail`: header + photo viewer, chart, chips, counters
- [x] Notes autosave (300ms debounce, flush on unmount)

## Phase 6 — Log shot · `feat(log-shot)`
- [x] `LogShotModal` (3 taps, optional note) + `EditShotModal` (split from planned ShotFormModal to stay under 200 lines)
- [x] `ZonePicker` (camera view), `MatchPicker` (select / quick-create, active match chip)
- [x] `ShotRow` swipe-to-delete + tap-to-edit + mouse delete button
- [x] `UndoToast` (5s) restores the same shot id

## Phase 7 — Teams · `feat(teams)`
- [x] `TeamsList`, `TeamDetail` (aggregate chart + chips + player list)

## Phase 8 — Match Prep · `feat(prep)`
- [x] `MatchPrep` team picker + `PlayerCard` (mini-chart, counters, notes, breakdown)

## Phase 9 — Backup · `feat(backup)`
- [x] `lib/backup.ts` (build, validate, filename) + round-trip test
- [x] `lib/storage.ts` (requestPersist, status, stateBytes)
- [x] `DataAdmin`: export, import (confirm), clear all (double confirm), storage, persist status, last backup
- [x] `BackupBanner` (never / > 7 days, snooze for session)

## Phase 10 — PWA · `chore(pwa)`
- [x] `public/icon.svg`, generate PNG icons
- [x] Manifest fields, apple-touch-icon, theme colour
- [x] Verify production preview: service worker registered, offline reload

## Phase 11 — Docs · `docs`
- [x] README (run / build / install / export / deploy)
- [x] `.github/workflows/deploy.yml`
- [x] FINAL CHECK pass, results in final message
