# Keeper Scout — Spec (Phase 1)

> Status: **Answered (2026-11-20).** The answers table below overrides the original question text and the sections after it. plan.md is the source of truth for the final data model.

## Answers received (2026-11-20)

| Q | Answer |
|---|--------|
| Q1 | **Camera/shooter view (like BBC).** Zone codes stay keeper-POV, so the keeper's left is drawn on the **screen's right**: TL appears top-right, TR top-left. The Log Shot zone picker uses the same orientation, and a small "Camera view" caption sits under the chart. |
| Q2, Q3 | **No longer apply.** "Missed" is removed as an outcome (see the data model change below). Nothing is drawn outside the frame. |
| Data model change | **`Outcome = 'Goal' \| 'Saved'`**. Approved by you, and it overrides the "exact" model in the brief. The third counter becomes `( N ) saves`. |
| Q13 | Up to about 10 photos in total. **The app downscales on upload** (longest side 800px, JPEG ~0.8), so you don't have to resize them yourself. |
| Q14 | Your call → I decided: **GitHub Pages** (free, HTTPS, and you already use git). Vite `base: './'` keeps the build portable, so it also works if dropped onto Netlify or any other static HTTPS host. README will cover both. |
| Q4 | OK: optional note before the outcome tap. Still 3 taps if skipped. |
| Q5 | **BodySide dropped** from the model. |
| Q6 | **Tap a shot to edit it** (situation, zone, outcome, note, match). |
| Q7 | Swipe to delete, then an **Undo** toast (~5s). |
| Q8 + situations | **No "Other".** Situations are replaced by the user's list: Breakthrough, 9m Left, 9m Middle, 9m Right, 7m, Left Wing, Right Wing, Pivot, Fastbreak. Any player can shoot from any situation. |
| Q10 | **Shots have a match and a date.** Interpreted as a `Match` entity (name + date) that every shot links to. See plan.md open question P1. |
| Q11 | **No team delete.** Teams can only be renamed. Players can still be deleted. |
| Q12 | **Positions: LW, LB, CB, RB, RW, P, multi-select.** `position?: string` becomes `positions: Position[]`. |
| Q15 | **Important.** Request `navigator.storage.persist()`, plus a backup reminder banner (never backed up, or more than 7 days since the last backup). The browser can refuse persistence, so the export file is the real safety net. |
| Q16 | Tailwind v4, React 18 pinned. |
| Q17, Q18 | **No print format.** Match Prep is screen-only (no Print button, no print.css). See plan.md open question P2. |
| Situations (2026-11-20, later) | **Added `6m`** (after Breakthrough). 10 situations in total. |
| Match Prep notes (2026-11-20, later) | Each prep card shows **goals/saves per situation** with a **free-text note per situation** (new optional `Player.situationNotes`), plus the player's **general notes**, editable on the card. All autosave after 300ms. |
| Multi-shot logging (2026-11-20, later) | After the situation, **tick one or more zones**, then tap Goal ×N or Saved ×N to log one shot per zone with that outcome. One zone is still 3 taps. Undo removes the whole batch. You can't mix outcomes or log the same zone twice in one batch (user's choice). |
| Sharing with friends (2026-11-20, later) | **Live sharing stays a non-goal** (no server or accounts). The user chose **file-based sharing**: Import now offers **Merge into my data** (adds a friend's backup next to yours; teams, players and matches are matched by name, shots by id, so a repeat import adds nothing) or **Replace all**. This changes the earlier Q22 rule that import never merges. |
| Situations v2 (2026-11-27) | **Breakthrough** and **6m** split into **Left / Middle / Right**. Existing shots and notes convert automatically: Breakthrough → Breakthrough Middle, 6m → 6m Middle (on app open, and when importing old backup files). Situations are now an **editable list in Settings**: add, rename (updates every shot and note), reorder, and delete (only when no shot or note uses it). "All" is reserved. Merging a friend's file combines both lists. Schema version → 2. |
| Q19 | Yes: Team Detail has the same situation chips. |
| Q20–Q24 | Defaults OK. |

> No plan.md, no code until these are answered.

## Reasoning behind this spec (read first)

- The app's job is one loop: **log a shot fast while watching video → read a
  player's pattern at a glance before a match.** Everything is judged by
  whether it makes logging faster or match-day scanning clearer.
- Your "decisions already made" and the exact data model are treated as
  fixed. Where the brief contradicts itself or the data model, I list it as
  an open question rather than changing the model.
- The biggest risks I see are not code. They are: **(a) left/right
  orientation of the chart** (one wrong assumption makes every chart
  backwards for a keeper), **(b) localStorage size limits with base64 photos**,
  and **(c) where the app is hosted**, because PWA install and offline need
  HTTPS, not `file://`.
- Each open question has a **default**. If you reply "defaults OK" to any
  of them, I go with the default.

---

## Open questions (please answer)

### Chart and orientation

**Open Q1 — Which way is the chart drawn?** Zones are named from the
keeper's point of view: "TL" is the keeper's top-left. The BBC graphic is
drawn from the camera/shooter side, so the keeper's left is on the
**right** of the screen. Options:
- (a) **Keeper view:** the keeper's left is on the screen's left, as if
  standing in goal looking at the court. "TL" is drawn top-left.
- (b) **Shooter/camera view, like BBC:** the keeper's left is on the
  screen's right, so "TL" is drawn top-right.

Default: **(a) keeper view.** It matches how he thinks ("it goes to my
left"), and zone names match where they appear on screen. I will put a
small "Keeper's view" caption under the chart. That is a label, not a
legend. Confirm, because this choice flips every chart.

**Open Q2 — Where does a "Missed" dot go?** The zone records where the shot
was aimed, so a miss is drawn just outside the frame next to that zone.
Proposed mapping:
- Top row (TL/TC/TR): above the crossbar, over that column.
- Corners: TL goes over and wide-left (diagonal); TR goes over and wide-right.
- ML/BL go wide-left. MR/BR go wide-right.
- MC: above the crossbar, center.
- **BC: this is the unclear case.** A shot can't miss below the ground line.
  Default: wide, on the left or right side picked by the seeded jitter.

Confirm the mapping, or tell me if misses should all be stacked above the
crossbar like the BBC chart.

**Open Q3 — How big can the "Missed" area be?** If a player has many
misses, the area outside the frame fills up. Default: the outside band is
about 15% of the goal width on each side and about 25% of the goal height
above the bar. Dots may overlap; at 200 shots that is expected, as in the
BBC image. OK?

### Logging flow

**Open Q4 — 3 taps vs. optional fields.** The Log Shot flow is situation →
zone → outcome (3 taps). `bodySide` and `notes` exist on `Shot`, but adding
them would mean more taps. Default: **the outcome tap saves and closes the
modal (3 taps total).** Above the outcome buttons there is an optional
"Strong / Weak" toggle and a "+ note" field, which can be filled *before*
tapping the outcome. Both are skipped if not touched. Alternative: no
bodySide/notes in the modal at all; edit them later from the shot log.

**Open Q5 — What does BodySide mean?** My reading: whether the shot was
taken from the shooter's strong-hand side or weak-hand side. Is it shown
anywhere besides the shot log, for example as a filter? Default: **only
shown in the shot log, no filter.**

**Open Q6 — Can shots be edited?** The brief only mentions swipe-to-delete.
Default: **no edit. Delete and re-log** (keeps scope small). Tell me if you
want tap-to-edit.

**Open Q7 — How does swipe-to-delete confirm?** Default: swiping left shows a
red "Delete" button; tapping it deletes. On desktop or with a mouse, where
swiping is awkward, each row also gets a small labelled delete icon button.
No undo toast. OK?

**Open Q8 — "Other" filter chip.** `Situation` includes `'Other'`, but the
filter chips list leaves it out (All / Fastbreak / Wing / 6m / 9m / Penalty
/ 1v1). Default: **add an "Other" chip**, shown only if that player has any
"Other" shots. Otherwise those shots would only be visible under "All".

### Data model conflicts

**Open Q9 — One photo or several?** The context says "Reference images"
(plural), but `Player.photoDataUrl` holds **one** image. Since the data
model is "exact", the default is **one reference photo per player**. If you
want several, the model needs `photoDataUrls?: string[]`, and you need to
approve that change.

**Open Q10 — Shots have no match link.** `Shot` has no match, date-of-match,
or opponent field, only `createdAt` (when it was logged, not when it
happened). So "what did he do last match" can't be answered. Default:
**leave the model as specified.** Notes cover any context. Confirm you're OK
without a match/date field.

**Open Q11 — Deleting a team that has players.** Default: **cascade delete.**
The team, its players, and all their shots are removed after a confirm that
states the counts ("Delete Al Ahly, 12 players, 340 shots?"). Alternative:
block the delete until its players are moved or deleted.

**Open Q12 — Player `position` field.** Free text, or a fixed list (LW, LB,
CB, RB, RW, PV)? Default: **free text** (matches the `string` type).

### Storage, hosting, platform

**Open Q13 — Photos vs. localStorage limits.** localStorage has a
per-origin limit that browsers set. It is commonly around 5 MB, but **the
exact limit is TBC by dev per browser.** Base64 makes images about 33%
larger, so a few raw phone photos (often several MB each) could fill it.
Default: **downscale on upload in the browser** (canvas → JPEG, longest side
800px, quality ~0.8). Storage use is shown in the CMS screen, and a clear
error appears if a save fails because storage is full. Is a downscaled
photo acceptable for "view-only reference"?

**Open Q14 — Where is the app hosted?** The brief asks for HashRouter "so
it works from file://". Routing will work from `file://`, but **service
workers, and therefore offline use and "Add to Home Screen" install, need a
secure context (HTTPS or localhost).** So from `file://` the app runs but
is not installable or offline. Where will you host it: GitHub Pages,
Netlify, Cloudflare Pages, or other? Default: **build output works on any
static HTTPS host. README covers GitHub Pages** (relative `base` path).
TBC by dev: the exact deploy steps for your chosen host.

**Open Q15 — iOS data eviction.** My understanding is that Safari can clear
script-written storage for websites that haven't been visited recently, and
that home-screen-installed web apps are treated differently. **I have not
verified the current WebKit behaviour. TBC by dev, to be tested on a real
iPhone.** Default mitigation: call `navigator.storage.persist()` where
supported, and show a "Last backup: N days ago" line in the CMS that nudges
an export. Acceptable?

**Open Q16 — Dependency versions.** You specified **React 18**. Current Vite
templates may scaffold a newer React, so I will pin React 18 explicitly.
Other points to flag:
- **Tailwind v4 changed setup** compared with v3: CSS-first config and a
  dedicated Vite plugin instead of `tailwind.config.js` + PostCSS. Default:
  **Tailwind v4**, unless you want v3 for familiarity.
- **React Router:** `HashRouter` exists in current versions as far as I
  know. I will verify it against the installed version at scaffold time.
- **vite-plugin-pwa ↔ Vite major version** compatibility: TBC by dev at
  install time. If peer-dependency conflicts show up, I will stop and ask
  instead of forcing them.
- You're on **Node 26**. If any tool in the stack doesn't support it yet,
  I'll report it rather than work around it silently.

### Match Prep / print

**Open Q17 — Print layout.** Paper size and cards per page? Default: **A4
portrait, 2 player cards per page** (chart + counters + notes). Each card is
kept on one page with `break-inside: avoid`. Long notes are cut off with
"…" on the card. Alternative: 1 card per page, so full notes always fit.

**Open Q18 — What goes on a prep card?** Default: **one "All situations"
mini-chart + counters + player notes**, plus a one-line text summary of the
shot count per situation (e.g. "Fastbreak 8 · 9m 14 · 6m 3"). The
alternative is small per-situation charts, which are richer but much bigger
to print. Your current notes are organised by situation ("fastbreak: …;
nos: …"), so tell me if per-situation charts matter more.

**Open Q19 — Filters on the Team aggregate chart.** Default: **same
situation chips as Player Detail.**

### Minor (defaults unless you object)

- **Q20:** Light theme only, no dark mode (closest to the BBC look; prints cleanly).
- **Q21:** Players can be added or edited **only in the CMS**. The Players
  list empty state links to the CMS.
- **Q22:** Backup file format: `{ app: "keeper-scout", version: 1,
  exportedAt, teams, players, shots }`. Import checks the shape and rejects
  bad files with a message. It replaces all data and never merges.
- **Q23:** App icon is a simple goal-frame + yellow-dot mark that I make
  myself (no external assets).
- **Q24:** Project lives at `~/Desktop/Handball GK app/keeper-scout`, local git only, no remote (moved 2026-11-20 at user request).

---

## 1. Product summary

**Keeper Scout** is a single-user, offline, installable web app for a
handball goalkeeper. It records opponent shots as structured data
(situation, 3×3 zone, outcome) and shows them on a goal-frame dot chart
styled after the BBC penalty-shootout graphic. That makes a player's
habits readable in seconds on match day.

## 2. Users and use cases

| # | When | Who / where | Does what |
|---|------|-------------|-----------|
| U1 | Watching match video | Phone or laptop | Opens a player and logs each shot in ≤3 taps |
| U2 | Day before a match | Phone | Opens the opponent team and reviews each player's chart, filtered by situation |
| U3 | Match day | Paper or phone | Prints, or views, the Match Prep sheet for the opponent |
| U4 | Occasionally | Any | Adds teams and players, attaches a reference photo, backs up or restores data |

## 3. Fixed decisions (from brief, not re-opened)

- PWA, installable, works offline. No native app.
- Vite + React 18 + TypeScript (strict) + Tailwind + vite-plugin-pwa
  (`autoUpdate`) + React Router `HashRouter` + Zustand with `persist` → localStorage.
- No backend, auth, external APIs, analytics or telemetry.
- English UI. Zone codes TL…BR are from the **keeper's** point of view.
- Hand-rolled SVG chart. No chart libraries, no UI kits.

## 4. Data model (exact, as given)

```ts
type Situation = 'Fastbreak' | 'Wing' | '6m' | '9m' | 'Penalty' | '1v1' | 'Other';
type Zone      = 'TL'|'TC'|'TR'|'ML'|'MC'|'MR'|'BL'|'BC'|'BR'; // keeper POV
type Outcome   = 'Goal' | 'Saved';           // CHANGED: 'Missed' dropped (user, 2026-11-20)
type BodySide  = 'Strong' | 'Weak' | null;

interface Team   { id: string; name: string; createdAt: number; }
interface Player { id: string; teamId: string; name: string; number?: number;
                   position?: string; photoDataUrl?: string; notes?: string;
                   createdAt: number; }
interface Shot   { id: string; playerId: string; situation: Situation;
                   zone: Zone; outcome: Outcome; bodySide?: BodySide;
                   notes?: string; createdAt: number; }
```

- IDs are generated with `crypto.randomUUID()`, which is available in
  secure contexts. On `file://` support may differ (**TBC by dev**), so
  there will be a small fallback.
- Persisted state: `{ teams, players, shots }` plus a schema `version` so
  future changes can be migrated.

## 5. Screens

Navigation: a bottom tab bar with **Players / Teams / Match Prep**, and a
**gear icon** (top-right, labelled "Settings & data") that opens the CMS.

### 5.1 Players list
- Players grouped under team headings. Teams are sorted by name, players by
  number then name.
- A search box filters by player name, number, or team name (case-insensitive).
- Each row shows #number, name, position and shot count, and is at least
  44px tall. Tapping a row opens Player Detail.
- Empty state links to the CMS to add a team and a player.

### 5.2 Player detail
- **Header:** name, #number, team, position, and the reference photo
  thumbnail. Tapping the thumbnail shows it full-screen, view only.
- **Goal-zone chart** (§6) for that player's shots.
- **Situation filter chips:** All / Fastbreak / Wing / 6m / 9m / Penalty /
  1v1 (+ Other, see Q8). One chip active at a time. The chips filter the
  chart, the counters and the shot log.
- **Counters** below the chart (§6).
- **Notes:** a textarea that autosaves 300ms after typing stops (debounced).
  No save button. A subtle "Saved" indicator appears.
- **Shot log:** newest first. Each row shows situation, zone (full name,
  e.g. "Top-Left"), outcome, bodySide if set, and notes if set. Swipe to
  delete (Q7).
- **"+" FAB**, labelled "Log shot", opens the Log Shot modal.

### 5.3 Log Shot modal
- Step 1: pick a situation (7 buttons).
- Step 2: pick a zone on a 3×3 grid drawn as a goal, oriented per Q1.
- Step 3: pick an outcome (Goal / Saved). This saves and closes.
- Optional bodySide and note are handled per Q4.
- Back button between steps. Closing the modal discards the shot.
- All buttons are at least 44×44px.

### 5.4 Teams
- List of teams with player and shot counts → Team Detail.
- **Team Detail:** aggregate chart of all shots by that team's players,
  situation chips (Q19), counters, and the team's player list (rows link to
  Player Detail).

### 5.5 Match Prep
- Pick an opponent team.
- Shows a sheet with one card per player: name, #, position, mini-chart,
  counters, notes, and the situation summary (Q18).
- **Print** button calls `window.print()`. A dedicated `print.css` hides
  the nav, buttons and the team picker, and lays cards out per Q17.
- The print CSS asks the browser to keep chart colours
  (`print-color-adjust: exact`). Whether every browser respects it is
  **TBC by dev** (manual test).

### 5.6 CMS (gear)
- **Teams:** create, rename, delete (Q11).
- **Players:** create, edit (name, number, position, team, notes), delete
  (confirm, which also removes that player's shots).
- **Reference photo:** upload from file or camera roll, downscale (Q13),
  store as a base64 data URL, replace or remove.
- **Export:** downloads `keeper-scout-backup-YYYY-MM-DD.json` (local date).
- **Import:** pick a JSON file → validate → confirm "This replaces ALL
  current data" → replace.
- **Clear all data:** two confirmation steps. The second one asks you to
  type `DELETE`.
- Storage usage line and "Last backup" line (Q13, Q15).

## 6. Chart spec (the money view)

- **Pure SVG**, uses a `viewBox`, scales to container width, mobile-first.
- **Goal frame:** thick gray posts and crossbar, plus a ground line that
  extends past the posts (as in the BBC image). Handball goal proportions
  are 3m × 2m, so the frame aspect is **3:2**.
- **Inner grid:** faint 3×3 lines (very light stroke) for orientation only.
- **Dots:** one per shot. Positions come from a pure function
  `shotPosition(shot) → {x, y}`:
  - The zone picks a target rectangle, mirrored for camera view (Q1).
  - Jitter inside that rectangle comes from a **seeded PRNG keyed on
    `shot.id`**: a string hash seeds a small PRNG such as mulberry32.
  - The same shot always lands in the same spot, across re-renders,
    reloads, devices, and print.
  - **No `Math.random()`** anywhere in render code.
- **Goal:** filled yellow `#FFD400`.
- **Saved:** no fill, dark gray outline, inside its zone.
- Draw order: saves first, goals on top (as in the BBC image).
  **TBC:** this is my reading of the reference image, so tell me if you
  prefer the reverse.
- **Counters** below the chart as three pills: `( N ) shots`,
  `( N ) goals` (yellow pill), `( N ) saves` (outlined pill).
- **No** axes, legend, or extra gridlines. The only extra text is the
  "Camera view" caption from Q1, if you approve it.
- Must render correctly with **0 shots** (empty frame, counters show 0),
  **1 shot**, and **200 shots**.
- **Mini-chart** (Match Prep) uses the same component at a smaller size
  with smaller dots.
- Accessibility: the SVG has `role="img"` and an `aria-label` summary, for
  example "Khaled Walid: 24 shots, 15 goals, 9 saves".

## 7. Non-functional requirements

- **Offline:** the app shell is precached by the service worker. All
  features work offline once loaded over HTTPS (Q14).
- **Installable:** manifest (name, short_name, icons 192/512 + maskable,
  `display: standalone`, theme colour) and a service worker. iOS gets an
  `apple-touch-icon`.
- **Updates:** vite-plugin-pwa `registerType: 'autoUpdate'`.
- **Performance:** must stay smooth with ~200 shots per player. The total
  data size is bounded mainly by photos (Q13).
- **Accessibility:** tap targets ≥ 44px, `aria-label` on every icon-only
  button, visible focus rings, and colour is never the only signal (goal =
  filled vs. outlined, so it still reads in grayscale print).
- **Code:** TS strict, no `any`, components under 200 lines, helpers in
  `src/lib`, pure chart functions, 300ms debounced autosave, no
  `console.log` in shipped code.

## 8. Non-goals (will refuse if asked)

Cloud sync · auth · multi-user · share links · OCR or AI vision on images ·
video embed or upload · free-tap dot placement · charting libraries ·
UI kits.

## 9. Acceptance criteria (mirrors FINAL CHECK)

1. All open questions above are answered by you.
2. `npm run build` passes with zero TS errors.
3. The PWA install criteria are met: manifest, icons, service worker.
   Checked with Lighthouse/DevTools. **TBC by dev:** recent Chrome versions
   changed the Lighthouse PWA category, so I will report what the installed
   tooling actually checks instead of claiming a score.
4. The chart is correct with 0, 1, and 200 shots.
5. Export → Clear → Import restores identical state (verified by deep-equal
   of the store).
6. A photo upload persists across a reload.
7. In the Match Prep print preview, each card stays on one page and no
   chart is clipped.
8. No `any`, unused imports, or `console.log` (checked by tsc and lint).
9. Nothing from §8 was built.

## 10. Effort

**TBC by dev.** I won't estimate hours before the plan exists. plan.md will
break the work into phases that each map to one commit.
