# Garage Duel — Vintage Engine Cards

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/dukun22/card-game-dukun22/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/dukun22/card-game-dukun22/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A card duel on the workbench of a vintage-car workshop, under one warm hanging
lamp. Your cards are spare parts and mechanic moves — Karburator Weber, Busi
Racing, Radiator Tembaga, Turbo Jadul, Aki Soak the trap card. Energy is
**bensin** (fuel), life is **kondisi mesin** (engine condition), and the rival
across the bench is another mechanic who wants your workshop's honour.

## What's inside (verifiable counts)

- **40 distinct cards** in **4 families** (suits), 10 each, every card with a
  bensin cost, huge ATK/DEF values and its own canvas-drawn part illustration:
  - **Pengapian** (ignition, orange) — Busi Racing, Koil Pengapian, CDI Racing…
  - **Pendinginan** (cooling, cyan) — Radiator Tembaga, Kipas Elektrik, Coolant Hijau…
  - **Ngebut** (speed, pink) — Turbo Jadul, Tabung Nitro, Ban Slick, Karburator Weber…
  - **Bodi** (body & tools, green) — Kunci Inggris, Roll Cage, Engine Swap V8…
- **4 family combos**: play two cards of one family in a turn to fire
  Ledakan Pengapian (+7 damage), Sirkulasi Dingin (+9 armour, heal 4),
  Gas Pol! (draw 2, +2 bensin) or Bodi Baja (+12 armour) — with banner,
  sparks and a revving engine sound.
- **5 tournament workshops (bengkel)**, each with a named rival mechanic,
  their own favourite-family deck, more engine HP and smarter AI:
  Bengkel Pak Haji (Tanjung Morawa, 40 HP) → Bengkel Sinar Jaya (Medan, 46) →
  Garage 88 Racing (Binjai, 52) → Bengkel Dingin Aja (Pematangsiantar, 58) →
  Istana Motuba (Jakarta, 66). Win to unlock the next; beat the legend to
  become Juara Motuba.
- **3 modes/screens to play**: tournament map, quick duel, and a 40-card
  collection gallery — plus title screen, duel table with both hands visible,
  score/turn/combo HUD, workshop log, and win **and** loss screens.
- **Progress saved** in localStorage: unlocked bengkel, wins/losses, best
  score, champion flag. Score rewards damage, armour, healing, combos and
  winning with a healthy engine.
- Synthesized WebAudio sounds (card snap, wrench clang, spark zap, combo rev,
  victory horn), mutable. Fully offline, no assets, no network: the pegboard,
  tools, car silhouette, plank bench and every card face are drawn in code.

## How to play

- Click a card in your hand (or press **1–8**) to play it if you have the
  bensin. ATK damages the rival's engine (armour soaks first), DEF adds
  armour, some cards heal, draw, or refund bensin.
- Chain two same-family cards in one turn for the family combo.
- **Enter** (or the orange button) ends your turn; the rival mechanic then
  plays their hand — watch their favourite family and counter it.
- Reduce the rival's engine to 0 before yours jebol. **M** mutes, **Esc**
  returns to the menu.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` through any static file server. To hand the entry
in (copies `game/` + `screenshots/` and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are deterministic staged scenes: `?shot=1..4&seed=7`
(cover duel mid-combo, title, tournament map + collection, victory screen).
The cover shows turn 4 against Ci Meimei the moment the Pengapian combo fires:
both hands on the table, played cards centre, score and engine HP in the HUD.

## Source layout

- `game/src/cards.js` — the 40-card catalogue, 4 families/combos, 5 bengkel
- `game/src/state.js` — duel rules, combos, score, saved progress
- `game/src/ai.js` — rival mechanic AI with per-bengkel skill
- `game/src/paint.js` — workshop scene and every card face/part illustration
- `game/src/render.js` — title, duel table, map, collection, end screens
- `game/src/audio.js` — synthesized sounds · `game/src/shots.js` — screenshot staging
- `game/src/main.js` — boot, mouse/keyboard input, effects, rival turn loop
