# Handoff — 2026-12-14 — end of day

## Done today (pushed to `main`)
- Header, glow and season prizes back to the original red.
- **How to Play** sheet on the lobby (`components/how-to-play.js`), five steps animated from the user's Figma prototype export (`tools/extract-how-to-play.py` → `components/how-to-play-data.js` + `assets/how-to-play/`).
- **Сезон sheet** on Прогнози (`components/season-sheet.js`, Figma 2113:31281): Първи / Втори полусезон with a "Кръг N" dropdown and the round's matches, Класация with the league table.
- **Подвизи page** (Figma 7.1–7.4): Всички / В Процес / Изпълнени, the 16 achievement cards, and a detail sheet per card (levels, Дерби усет's upcoming derbies) — `components/achievements.js`.
- **Класиране** reworked to Figma 6.1 / 6.2: simpler position card, "Класиране" leaderboard, awards podium for prizes, numbered tie-break steps.
- A private claude.ai preview the user follows: https://claude.ai/artifact/UXnPTPMTzJaw5kLeV1XPrR (slug `def3071a-6e5c-43e1-b405-3d7783a36c3a`). Its copy is staged in the session scratchpad with the EGT logo swapped for "LOGO" and the `.mov` renamed `visual-primary-hevc.mp4`; republish after changes the user wants to see there.

## Unfinished / waiting on the user
- **Cloudflare build** has failed for every push since 17 Nov (d833b85); the error log is only in the Cloudflare dashboard. Asked the user to retry the build and send the error lines — no answer yet. The live site may still show the 16 Nov version.
- Questions from today without an answer: English or Bulgarian for new screens (Прогнози, Подвизи, Класиране were built in Bulgarian like the rest of those pages); the Chrome "can't click it" problem with the claude.ai link (not reproduced).
- Figma areas still to build (inventory given to the user): Прогнози redesign ("Твоята Прогноза" hero, "Текуща прогноза", new tab rows, Дерби badge), Card Replacement 2.1–2.4, Почивка flow 5.1–5.3, the 15 prediction-container states, Create Prediction flow with Равенство (preview `ravenstvo-preview`), Achievement Completed toast (`izpalnen-podvig-preview`), Подвизи modals 656:38061 / card states 427:14361, Правила 8.1–8.11, desktop.
- Подвизи choices to confirm: "Всички (16)" lists every achievement (Figma said 8); До финала's prize "Участие в тегленето" (rules §8) instead of €5; Снайперист "1 от 3"; prize amounts taken from Figma's modals.
- Класиране: season "Следваща Награда (Топ 50)" says €100 (matches the table; Figma said €50); half-season prize table kept at €100 / €20 / €10 (Figma had €200 for 11–30).

## Decisions and gotchas
- This cloud session's environment "fens-league" allows www.figma.com, so Figma asset URLs download with `curl -sfL`.
- The claude.ai artifact takes at most 256 files per publish: its copy of `how-to-play-data.js` has the pictures inlined as base64.
- `get_design_context` on some instances returns a Code Connect prompt instead of code; use the surrounding frame or the user's preview images.
- Montserrat headings need `font-feature-settings: "locl" 0` to match Figma's Cyrillic letters on `lang="bg"` pages.

## First task next time
Ask for the Cloudflare build error (or whether the site updated), then let the user pick the next Figma area (likely the Прогнози redesign or the Create Prediction flow with Равенство).
