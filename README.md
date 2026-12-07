# Morning Stars vs Red Foxes — Five-a-Side Football

[![make.fun](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/yyx5998/soccer-game-20261207/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/yyx5998/soccer-game-20261207/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

An original five-a-side football game that plays offline in a desktop browser.
**Morning Stars** (blue) take on the **Red Foxes** (red) in a 90-second match:
kick-off, goals, corners, a roaring crowd and the final whistle.

## How to play

Serve the game and open it in desktop Chrome:

```sh
node serve.ts
# open http://localhost:8080
```

- **WASD / arrow keys** — move the blue player with the yellow ring
  (always the home player nearest the ball)
- **Space** — shoot at the far goal (hard shots lift off the grass)
- **X or mouse click** — pass to the teammate best placed toward your click
- **Shift** — sprint (drains stamina; tired legs run slower)
- **Enter** — kick off · **R** — play again after full time

## What is in the game

- A full match: title screen, kick-off, a clock that runs 00:00 to 90:00,
  goal celebrations with a jumping crowd and a cheer, corner resets, and a
  full-time screen with the final score.
- Teammates who find space, rivals who press the ball, and goalkeepers who
  track the play and dive at shots.
- Ball physics with friction, bouncing, spin and rising shots; stamina that
  shapes how you sprint and press.
- All art drawn on canvas and all sound synthesised with WebAudio — no files
  are fetched over the network, and the game runs fully offline.

## Files

| File | Job |
| --- | --- |
| `game/index.html` | Page skeleton |
| `game/styles.css` | Page and HUD styles |
| `game/src/config.js` | Pitch, kits, clock and tuning constants |
| `game/src/input.js` | Keyboard and mouse input |
| `game/src/audio.js` | Synthesised whistle, kick and crowd sounds |
| `game/src/physics.js` | Ball movement, friction, shots and goals |
| `game/src/players.js` | Squads, movement and stamina |
| `game/src/ai.js` | Teammate runs, rival pressing, goalkeepers |
| `game/src/match.js` | Score, clock, kick-off / goal / corner / full time |
| `game/src/render.js` | Pitch, players, ball, stands and scoreboard |
| `game/src/main.js` | Game loop wiring it all together |
| `main.ts` | Copies `game/` and `screenshots/` to `/output`, writes `dossier.json` |
| `serve.ts` | Tiny static server for local play-testing |

## License

MIT — see [LICENSE](LICENSE).
