// renderer.js — all draw calls (sprites, HUD, effects, screens)

const Renderer = {
  shakeX: 0,
  shakeY: 0,
  shakeTimer: 0,
  shakeMagnitude: 0,

  triggerShake(magnitude, duration) {
    this.shakeMagnitude = magnitude;
    this.shakeTimer = duration;
  },

  updateShake(dt) {
    if (this.shakeTimer > 0) {
      this.shakeTimer -= dt;
      const m = this.shakeTimer > 0 ? this.shakeMagnitude : 0;
      this.shakeX = (Math.random() * 2 - 1) * m;
      this.shakeY = (Math.random() * 2 - 1) * m;
    } else {
      this.shakeX = 0;
      this.shakeY = 0;
    }
  },

  drawGame(ctx, W, H, player, enemies, bullets, levelMgr, score, dt) {
    this.updateShake(dt);

    ctx.save();
    ctx.translate(this.shakeX, this.shakeY);

    // Background
    Sprites.drawBackground(ctx, W, H);

    // Bullets
    for (const b of bullets) {
      Sprites.drawBullet(ctx, b.x, b.y);
    }

    // Enemies
    for (const e of enemies) {
      if (!e.dead) e.draw(ctx);
    }

    // Player
    player.draw(ctx);

    ctx.restore();

    // HUD (no shake)
    this._drawHUD(ctx, W, H, player, levelMgr, score);
  },

  _drawHUD(ctx, W, H, player, levelMgr, score) {
    const pad = 14;

    // HP bar
    Sprites.drawHealthBar(ctx, pad, pad, 160, 18, player.hp / player.maxHp, 'HP');

    // Score
    Sprites.drawPixelText(ctx, `SCORE: ${score}`, W - pad, pad + 14, 14, '#00e5ff', 'right');

    // Level & wave info
    const waveInfo = levelMgr.waveActive
      ? `LVL ${levelMgr.levelNumber}  WAVE ${levelMgr.waveNumber}/${levelMgr.totalWaves}`
      : `LVL ${levelMgr.levelNumber}`;
    Sprites.drawPixelText(ctx, waveInfo, W / 2, pad + 14, 14, '#ffcc00', 'center');
  },

  drawMenu(ctx, W, H, highScore, blinkOn) {
    Sprites.drawBackground(ctx, W, H);

    // Title
    Sprites.drawPixelText(ctx, 'SURVIVOR', W / 2, H / 2 - 90, 64, '#00e5ff', 'center');

    // Controls
    Sprites.drawPixelText(ctx, 'Arrow Keys = Move  |  Mouse = Aim  |  Click = Shoot',
      W / 2, H / 2 - 30, 14, '#aaaacc', 'center');

    // Blink prompt
    if (blinkOn) {
      Sprites.drawPixelText(ctx, 'PRESS ENTER TO START', W / 2, H / 2 + 20, 22, '#ffcc00', 'center');
    }

    // High score
    Sprites.drawPixelText(ctx, `HIGH SCORE: ${highScore}`, W / 2, H / 2 + 70, 16, '#ff8844', 'center');
  },

  drawLevelClear(ctx, W, H, levelNumber, score) {
    Sprites.drawBackground(ctx, W, H);
    Sprites.drawPixelText(ctx, `LEVEL ${levelNumber} CLEAR!`, W / 2, H / 2 - 30, 42, '#00ff88', 'center');
    Sprites.drawPixelText(ctx, `SCORE: ${score}`, W / 2, H / 2 + 20, 22, '#ffcc00', 'center');
    Sprites.drawPixelText(ctx, 'GET READY...', W / 2, H / 2 + 60, 16, '#aaaacc', 'center');
  },

  drawGameOver(ctx, W, H, score, highScore) {
    Sprites.drawBackground(ctx, W, H);
    Sprites.drawPixelText(ctx, 'GAME OVER', W / 2, H / 2 - 60, 52, '#cc2200', 'center');
    Sprites.drawPixelText(ctx, `SCORE: ${score}`, W / 2, H / 2 + 10, 28, '#ffcc00', 'center');
    if (score >= highScore) {
      Sprites.drawPixelText(ctx, 'NEW HIGH SCORE!', W / 2, H / 2 + 50, 20, '#ff88ff', 'center');
    } else {
      Sprites.drawPixelText(ctx, `HIGH SCORE: ${highScore}`, W / 2, H / 2 + 50, 20, '#ff8844', 'center');
    }
    Sprites.drawPixelText(ctx, 'PRESS ENTER TO RESTART', W / 2, H / 2 + 90, 16, '#aaaacc', 'center');
  }
};
