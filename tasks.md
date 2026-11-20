# Keeper Scout — Tasks (Phase 3)

Each phase ends with exactly one commit (see plan.md §4).

## Phase 1 — Scaffold · `chore(scaffold)`
- [ ] Check latest versions and peer deps (`npm view`) for vite, react@18, react-router, zustand, tailwindcss, @tailwindcss/vite, vite-plugin-pwa, vitest
- [ ] Create Vite React-TS project files (package.json, tsconfig strict, vite.config.ts, index.html)
- [ ] Pin exact versions; React 18
- [ ] Tailwind v4 via `@tailwindcss/vite`; `src/index.css`
- [ ] ESLint with `no-console` and the TS rule for unused vars
- [ ] Vitest configured (`npm test`)
- [ ] HashRouter + Layout (top bar, gear, tab bar) + placeholder routes
- [ ] `npm run build` / `lint` / `test` all green

## Phase 2 — Storage · `feat(storage)`
- [ ] `src/types.ts` (final model + const arrays)
- [ ] `lib/ids.ts`, `lib/date.ts`
- [ ] `store/useStore.ts`: teams/players/matches/shots CRUD, activeMatchId, lastBackupAt, replaceAll, clearAll
- [ ] persist middleware (key `keeper-scout`, version 1, migrate stub)
- [ ] Unit tests for store actions (cascade on player delete, match delete guard)

## Phase 3 — Chart · `feat(chart)`
- [ ] `lib/prng.ts` (FNV-1a hash + mulberry32)
- [ ] `lib/zones.ts` (labels, camera-view column mirroring)
- [ ] `lib/chartGeometry.ts` (frame constants, cellRect, shotPosition)
- [ ] `lib/stats.ts` (filter, counts, situation breakdown)
- [ ] `GoalChart.tsx`, `Counters.tsx`, `SituationChips.tsx`
- [ ] Tests: 0 / 1 / 200 shots in bounds, stable positions, mirroring

## Phase 4 — CMS · `feat(cms)`
- [ ] `SettingsHome`, `TeamsAdmin` (add/rename, no delete)
- [ ] `PlayersAdmin`, `PlayerForm` (name, #, team, positions multi-select, notes, delete w/ confirm)
- [ ] `lib/image.ts` downscale → photo upload/replace/remove
- [ ] `MatchesAdmin` (add/edit; delete only if no shots)
- [ ] `Modal`, `ConfirmDialog`, `PositionPicker`

## Phase 5 — Players · `feat(players)`
- [ ] `PlayersList`: grouped by team, search, empty state
- [ ] `PlayerDetail`: header + photo viewer, chart, chips, counters
- [ ] Notes autosave (300ms debounce, flush on unmount)

## Phase 6 — Log shot · `feat(log-shot)`
- [ ] `ShotFormModal` log mode (3 taps, optional note) + edit mode
- [ ] `ZonePicker` (camera view), `MatchPicker` (select / quick-create, active match chip)
- [ ] `ShotRow` swipe-to-delete + tap-to-edit + mouse delete button
- [ ] `UndoToast` (5s) restores the same shot id

## Phase 7 — Teams · `feat(teams)`
- [ ] `TeamsList`, `TeamDetail` (aggregate chart + chips + player list)

## Phase 8 — Match Prep · `feat(prep)`
- [ ] `MatchPrep` team picker + `PlayerCard` (mini-chart, counters, notes, breakdown)

## Phase 9 — Backup · `feat(backup)`
- [ ] `lib/backup.ts` (build, validate, filename) + round-trip test
- [ ] `lib/storage.ts` (requestPersist, status, stateBytes)
- [ ] `DataAdmin`: export, import (confirm), clear all (double confirm), storage, persist status, last backup
- [ ] `BackupBanner` (never / > 7 days, snooze for session)

## Phase 10 — PWA · `chore(pwa)`
- [ ] `public/icon.svg`, generate PNG icons
- [ ] Manifest fields, apple-touch-icon, theme colour
- [ ] Verify production preview: service worker registered, offline reload

## Phase 11 — Docs · `docs`
- [ ] README (run / build / install / export / deploy)
- [ ] `.github/workflows/deploy.yml`
- [ ] FINAL CHECK pass, results in final message
