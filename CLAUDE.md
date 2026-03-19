# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running the Games

No build step. Open files directly in a browser:

- **SURVIVOR (shooter):** open `shooter/index.html`
- **Tic Tac Toe:** open `tictactoe.html`

During development, a local server avoids any file:// quirks:

```bash
npx serve .          # serves repo root at http://localhost:3000
# or
python -m http.server 8080
```

## Git & GitHub

This repo is pushed to GitHub at `https://github.com/RichZele/ClaudeCodeTest`. After every meaningful change, commit and push:

```bash
git add <specific files>
git commit -m "short imperative summary"
git push
```

Keep commit messages in the imperative mood ("add X", "fix Y", "refactor Z"). Reference the affected game or system in the subject line when it isn't obvious.

## SURVIVOR — Architecture

The game is split into single-responsibility modules loaded via `<script>` tags in dependency order (`input.js` → `sprites.js` → `bullet.js` → `enemy.js` → `player.js` → `level.js` → `renderer.js` → `game.js`). All modules expose globals; there is no module bundler.

### Data flow each frame

```
Game.loop(dt)
  └─ Game.update(dt)          — state machine, delegates to _updatePlaying
       ├─ Input.getMoveVector / Input.mouseX/Y  — poll input
       ├─ Player.update        — move, animate, invincibility frames
       ├─ Player.fire          — push new Bullet into Game.bullets
       ├─ Bullet.update        — move, mark dead on screen exit
       ├─ Bullet.checkEnemyCollision — mark bullet+enemy dead, add score
       ├─ LevelManager.update  — tick spawn timer, return new Enemy[]
       ├─ Enemy.update         — walk toward player
       └─ Player.checkEnemyCollisions — deal damage, trigger screen shake
  └─ Game.render(dt)          — delegates entirely to Renderer.*
```

### State machine (`game.js`)

`MENU → PLAYING → LEVEL_CLEAR → GAME_OVER → MENU`

- `LEVEL_CLEAR` is a timed pause (2.5 s) before `currentLevel++` and `_beginLevel()`.
- High score persists via `localStorage` key `survivor_hs`.

### Adding a new enemy type

1. Add a config entry to `ENEMY_TYPES` in `enemy.js` (`speed`, `maxHp`, `radius`, `score`, `draw`).
2. Add a `draw<Name>Enemy(ctx, x, y, angle, isFlashing)` function to `sprites.js`.
3. Reference the new type string in a wave definition in `level.js`.

### Adding a new level

Add an entry to the `LEVEL_DEFS` array in `level.js`. Each level is an array of waves:

```js
{ count: <int>, type: '<enemy type>', spawnInterval: <seconds> }
```

Waves are sequential — the next wave starts only after all enemies from the current wave are dead.

### Canvas & coordinates

- Fixed 800×600 canvas; `Game.W` / `Game.H` are the source of truth.
- All positions are in canvas pixels. Enemies spawn ~30 px outside screen edges.
- `imageSmoothingEnabled = false` everywhere — keep all drawing pixel-crisp.

### Sprites

All art is programmatic (`sprites.js`). No image files. Every draw function takes `(ctx, x, y, angle, isFlashing)` and uses `ctx.save/restore` with `ctx.translate + ctx.rotate` so the caller never needs to manage transform state.

## Tic Tac Toe

Self-contained single HTML file. All logic is inline `<script>` at the bottom of `tictactoe.html`. Score state is in-memory only (resets on page refresh).
