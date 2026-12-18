# Lantern Duel: Emberfall Cards

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/konzlodon74-dot/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/konzlodon74-dot/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

Entry for the make.fun bounty:
https://make.fun/bounty/best-card-game-20261218-0000

A complete card duel against an AI rival. Open `game/index.html` in a
browser to play; no build step, no network, no dependencies.

## How to play

- Both heroes start at 20 life. Bring the rival to 0 to win.
- Each turn your energy grows by 1 (up to 9) and refills, and you draw
  a card. Spend energy to play fighters from your hand to your table
  (max 5 fighters).
- Four factions, told apart by colour and shape: Ember (orange
  triangle), Tide (blue circle), Leaf (green diamond), Star (purple
  star). Every card shows its cost, attack and health in large print.
- Fighters can attack from the turn after they are played, unless they
  have Rush. Click a glowing fighter, then a rival card or the rival
  hero bar. Cards deal their attack to each other when they trade.
- Guard cards must be attacked before anything behind them.
- Abilities: Rush (attack at once), Guard (blocks attacks), burn
  (deal 2 to the rival on play), mend (heal 3), draw (draw a card).
- The rival plays its strongest affordable card, takes clean kills,
  answers Guard cards, and otherwise races your hero. Every rival move
  is explained in the log line.

## Controls

- Mouse: click a hand card to select it, click again to play it.
  Click a glowing fighter, then its target. End Turn button passes.
- Keyboard: 1-7 select a hand card, Enter plays it, Space ends the
  turn, Escape clears the selection.

## Layout

- `game/index.html`, `game/style.css`, `game/src/` (cards, AI,
  rendering, main flow) - the playable game.
- `screenshots/` - title, gameplay, victory and defeat shots.
- `main.ts` - stages `game/` and `screenshots/` into
  `$MAKEFUN_OUTPUT_DIR` (or `/output`) and writes `dossier.json`.

## License

MIT. See `LICENSE`.
