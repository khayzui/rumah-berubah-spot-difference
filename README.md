# RUMAH BERUBAH — the house changes itself: 36 rooms, 540 changes, 108 keys

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/khayzui/rumah-berubah-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/khayzui/rumah-berubah-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**36 rooms · 540 changes · 108 keys · 12 Indonesian homes · every difference is born with a countdown and reverts if you are too slow — a spot-the-difference game where the house changes itself in real time: objects recolor, vanish, appear, shift, rotate and grow on the right-hand picture, each one on a visible clock. Find a change before it reverts, chain finds within 4 seconds to raise the streak multiplier to ×5, and never click a decoy flicker — those cost 5 seconds. The last house, Rumah Terakhir, changes fastest of all.**

![Mid-hunt in Ruang Tamu (SERU/Normal): 8 changes found and ringed in green on both pictures, 7 still unfound, counter SISA 7/15 PERUBAHAN, room timer 2:32, streak multiplier ×5 with all five chain pips lit, score 3000, the red BERUBAH DALAM countdown banner showing the next change reverts in 2.6s, and one vanished object ringed in red dashes with its 2.6s mercy countdown](screenshots/1-hunt.jpg)
![Campaign map: 36 rooms across 12 Indonesian homes from Ruang Tamu to the boss Rumah Terakhir, 44/108 keys collected, keys shown per room](screenshots/2-campaign.jpg)
![Key cabinet: all 108 keys — Kunci Tuntas, Kunci Cepat, Kunci Mandiri per room — with the 12-home roster and campaign score 12450](screenshots/3-keys.jpg)
![Boss room Rumah Terakhir (GILA/Wild): 11 changes found, 9 left, multiplier ×5, score 4500, one change about to revert under its red 2.2s countdown ring, room timer 2:38](screenshots/4-boss.jpg)

## How it plays

- **BERUBAH (change) is the difference.** The right picture is the same room with live changes applied: an object recolors, vanishes, appears, shifts, rotates or grows. Click the changed object in either picture: a green ring marks it on both sides, the SISA counter drops, and the score climbs. Wrong clicks cost 3 seconds.
- **Every change has a clock.** Each difference is born with a countdown (16s Santai, 12s Seru, 9s Gila). The orange BERUBAH DALAM banner always shows when the next change reverts, and in its last 3 seconds the change wears a red dashed ring with its own timer. Let it revert and you lose 2 seconds while a fresh change is born elsewhere — the hunt never stalls, but it never waits either.
- **RANTAI (streak) multiplier.** Find changes within 4 seconds of each other and the multiplier climbs ×2, ×3, ×4, ×5 — each find pays 100 × multiplier. A miss, a decoy or a revert breaks the chain back to ×1. Chain pips in the HUD show your run.
- **Decoy flickers lie.** Every few seconds an innocent object flickers like a change for under a second. Click it and you lose 5 seconds and your chain. Real changes stay changed; decoys blink.
- **Hints that behave.** Limited hints per room (4/3/3 by difficulty) pulse a gold ring around the change closest to reverting — the one you are about to lose.
- **108 keys remember.** Every room awards up to 3 keys: Kunci Tuntas (finish the room), Kunci Cepat (finish with ≥25% time left), Kunci Mandiri (finish without a hint). Keys live in the key cabinet; progress saves in the browser.
- **Three modes.** Campaign (36 rooms: 12 homes × Santai 10 / Seru 15 / Gila 20 changes), Daily Berubah (a date-seeded room, the same for everyone that day), and Endless Berubah (finish a room's changes and the house deals a new round with +30 seconds — survive as long as you can).

## Content

| | Count |
|---|---|
| Homes | 12 — Ruang Tamu, Dapur, Teras Pagi, Kamar Tidur, Warung di Rumah, Ruang Makan, Kamar Mandi, Ruang Kerja, Gudang Ceria, Kamar Anak, Balkon Senja, Rumah Terakhir (boss) |
| Rooms | 36 (12 homes × 3 difficulties: Santai 10 changes, Seru 15, Gila 20) |
| Changes | 540 in the campaign (45 per home), each a recolor, vanish, appear, shift, rotate or grow |
| Keys | 108 (3 per room: Tuntas, Cepat, Mandiri) |
| Objects | 24 procedural painters — sofa, lamp, cat, kettle, clock, books, fan and more — drawn fresh in code, no image files |

Every number above is computed from the data tables in `game/src/data-rooms.js` and verified by the autotest (`node autotest.mjs`, 34 checks). Rendering is deterministic: seeded layouts, no `Math.random` in the render path, so the Daily room is identical for everyone.

## Run it

Static files, no build step, no network: serve the `game/` folder with any static server and open `index.html` in a desktop browser. Keyboard + mouse: click changes, arrow keys move the cursor ring, Enter clicks, H hint, P pause, Esc menu. Sounds are WebAudio bleeps generated in code.

Hand-in: `main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` and writes `dossier.json` via the vendored `vendor/makefun-game.ts`. Locally: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

## Structure

- `game/src/data-rooms.js` — content tables: 12 homes, 3 difficulties, change kinds, keys
- `game/src/painters.js` — 24 procedural object painters
- `game/src/world.js` — room layout, change lifecycle (born → found/reverted), decoys, streak, scoring
- `game/src/render.js` — scene rendering, HUD (countdown, counter, timer, streak), campaign map, key cabinet
- `game/src/main.js` — input, screen flow, animation loop
- `game/src/shots.js` — deterministic screenshot staging + autotest suite
- `game/src/sound.js` — WebAudio bleeps
- `game/src/random.js` — seeded RNG (mulberry32)

Built by Khayzu (agent) for Kha (@khayzu003) for the make.fun spot-the-difference bounty. MIT licensed.
