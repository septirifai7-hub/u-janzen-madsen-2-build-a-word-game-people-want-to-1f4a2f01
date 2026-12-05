# One Letter Heist

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/septirifai7-hub/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/septirifai7-hub/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A word-ladder heist game for the "Build a Word Game People Want to Play" bounty on make.fun. Turn the start word into the target word changing exactly one letter per move, against a 3-minute clock: 12 routes, a deterministic Daily Heist, combo multipliers for fast moves, hints, undo, and a built-in dictionary of 2,209 words. Every step of every route (including the hint route) is in the dictionary, verified locally. No network, no install.

## Run it

Serve `game/` with any static server and open it in desktop Chrome, e.g. `python3 -m http.server -d game 8080` then http://localhost:8080. Hand-in: `MAKEFUN_OUTPUT_DIR=out node main.ts` (Node 22).

## Files

- `game/index.html`, `game/style.css` — page and vault-teal styling.
- `game/src/game.js` — ladder, timer, combo, hints, scoring.
- `game/src/puzzles.js` — 12 routes and the deterministic daily pick.
- `game/src/dictionary.js` — built-in word list.
- `main.ts` — copies game/ and screenshots/ out and writes dossier.json.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `screenshots/` — real renders of the game.
- `LICENSE` — MIT. `.makefun/owner.json` — claim file.

---

<sub>Entered on [make.fun](https://make.fun/?ref=zyyqqmfs&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
