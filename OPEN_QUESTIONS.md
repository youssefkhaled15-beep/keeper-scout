# Open questions / TBC by dev

Items that could not be verified from a Mac without a real phone, or that were decided by default.

| # | Item | Default shipped | How to verify |
|---|------|-----------------|---------------|
| 1 | iOS Safari: does it clear localStorage for an installed home-screen app after inactivity? | Persist request + backup banner (never / ≥ 7 days) | Install on iPhone, use, leave 1–2 weeks, reopen |
| 2 | iOS: does `navigator.storage.persist()` return granted? | Status shown in Settings → Backup & data | Open that screen on iPhone |
| 3 | iOS standalone: does **Export backup** (`<a download>`) save a file? | "Share backup…" button also shown when the browser supports sharing files | Tap both on iPhone; check the Files app |
| 4 | HEIC photos on desktop browsers | Error message "This image format could not be read" | Upload a HEIC on Mac Chrome |
| 5 | Photo EXIF rotation when drawn to canvas | Relies on browser default (`image-orientation: from-image`) | Upload a portrait phone photo; check it is upright |
| 6 | Match filter on charts ("last match only") | Not built (not requested) | Ask if wanted |
| 7 | ~~GitHub Actions versions in deploy.yml~~ | Resolved: bumped to latest majors 2026-11-20 | — |
| 8 | Merge: two different players with the same name in the same team are treated as one | Matched by team + name (case-insensitive) | Rename one before merging if this happens |
