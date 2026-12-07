# The Lighthouse Keeper's Last Night

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/museF787/makefun-lighthouse-keeper/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/museF787/makefun-lighthouse-keeper/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

An original offline point-and-click adventure built with plain HTML5 Canvas 2D and modular ES JavaScript—no external libraries, no build step, and no network requests.

## Story & Puzzles

Mara spends her final night in the lighthouse lantern room before an automated beacon replaces the watch at dawn. Standing in her yellow oilskin coat beside the brass Fresnel lamp as an eastern squall rolls in, she must complete two final duties before morning:

1. **Old Marine Radio** — Check the storm forecast and learn that the eastern gale is closing in while the lamp reservoir is bone dry.
2. **Brass Oil Lamp** — Use the **Oil Can** from Mara's pockets to fill the brass font, then click the lamp again to strike the wick and sweep the warm beam across the sea.
3. **Locked Sea-Chest** — Use the **Brass Key** to unlock the salt-bitten padlock and read her father's **Old Logbook** to sign off the final watch.

Once the lamp is lit and the logbook is signed, dawn breaks over the headland and the beam sweeps cleanly across the morning sea.

### Controls
- **Mouse**: Hover any object to see what answers back; click inventory items to select/deselect, click hotspots to walk and interact, or click the floor to walk.
- **Keyboard**: `Tab` cycles hotspots, `1` / `2` selects Brass Key / Oil Can, `Enter` or `Space` interacts/starts, `Esc` deselects, `R` restarts.

## How to Run

### Play Locally
Serve `game/` with Node 22+ and open it in a desktop browser:

```bash
node serve.ts
```

Then open [http://localhost:8080](http://localhost:8080).

### Build Submission Output
Run `main.ts` with `MAKEFUN_OUTPUT_DIR` pointing to an output directory:

```bash
mkdir -p /tmp/lighthouse-out && MAKEFUN_OUTPUT_DIR=/tmp/lighthouse-out node main.ts
```

This copies `game/` and `screenshots/` to the output directory and writes `dossier.json` using `vendor/makefun-game.ts`.
