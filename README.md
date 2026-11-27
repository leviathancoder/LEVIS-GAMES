# LEVIS GAMES

A red-and-white browser arcade with four original mini-games:

- **TRACK//SHIFT** — lane-runner with jumps, barriers, pickups, score, and lives.
- **STILLFRAME** — tactical puzzle where the room only moves when you do.
- **REDLINE RALLY** — procedural dirt-track time trial with throttle and balance.
- **BLOCK//BUILD** — click-to-build puzzle that asks you to match a blueprint.

The arcade also includes a **Web Games** shelf linking to Eaglercraft, Subway Surfers, Geometry Dash, SUPERHOT, and Moto X3M. Those buttons open the games at their official or established web destinations; proprietary HTML, code, and assets are not copied into this repository.

The project is intentionally lightweight: plain HTML, CSS, and Canvas JavaScript with no build step, external runtime packages, trackers, or accounts.

## Run locally

From the repository root:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000/> in a browser. You can also deploy the repository root to a static host such as GitHub Pages, Netlify, or Cloudflare Pages.

## Controls

- TRACK//SHIFT: Arrow Left/Right to switch lanes, Space to jump.
- STILLFRAME: WASD or arrow keys to move; release the keys to freeze the room.
- REDLINE RALLY: Arrow Right to throttle, Arrow Left to brake, Arrow Up/Down to balance.
- BLOCK//BUILD: click squares to place/remove blocks, then use **CHECK BUILD**.

## Originality and sources

The local games are newly named and authored for this repository. They use procedural canvas shapes and do not include proprietary game HTML, characters, logos, or assets from commercial games. Official outbound links and research notes are collected in [`SOURCES.md`](SOURCES.md).

## Status

Open work in progress. The first build focuses on a strong visual identity and playable genre sketches that can grow into larger games.
