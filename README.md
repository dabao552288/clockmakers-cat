# The Clockmaker's Cat

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/dabao552288/clockmakers-cat/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/dabao552288/clockmakers-cat/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete, original point & click mystery that plays **offline in a desktop
browser** from static files. No network requests, no build step, no assets —
the painted moonlit workshop, both characters, and every sound are generated
by the game's own code.

![Screenshot 1](screenshots/shot-1.jpg)

## Play

Open `game/index.html` in Chrome (or any current desktop browser).

The tower clock has been stuck at **11:58** for three nights, and dawn is
missing. You are **Mira**, the clockmaker. The moon gear is locked away, the
workbench drawer is rusted shut, and **Biscuit**, the guard cat, is not
moving from the ladder — not for free.

- Click to walk; click objects and characters to look, talk, and use
- Pick up the oil can and a fish biscuit from the shelf
- Select a satchel item, then click where it belongs
- Oil the drawer → brass key → unlock the cabinet → moon gear
- Bribe Biscuit, climb past him, install the gear, and ring in the dawn

Every puzzle is solved from the story, Biscuit remembers what you did, and
the ending changes the room: sunrise through the window, six bells, and a
cat who finally gets breakfast.

## Structure

- `game/index.html` — the page
- `game/src/scene.js` — the painted workshop and both characters, drawn by code
- `game/src/puzzles.js` — hotspots and the puzzle chain
- `game/src/dialogue.js` — the story script and dialogue box
- `game/src/inventory.js` — the satchel strip and item icons
- `game/src/audio.js` — WebAudio synth: clicks, meows, and dawn bells
- `game/src/main.js` — game loop, walking, HUD, title and ending
- `main.ts` + `vendor/makefun-game.ts` — hands the game in with its dossier

MIT licensed.
