// sprites.js — programmatic pixel art drawn via Canvas 2D API

const Sprites = {

  // Draw the player body (blocky humanoid, facing right by default)
  drawPlayer(ctx, x, y, aimAngle, walkFrame, isFlashing) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(aimAngle);

    const bodyColor = isFlashing ? '#ffffff' : '#00e5ff';
    const darkColor = isFlashing ? '#aaaaaa' : '#007acc';
    const gunColor  = isFlashing ? '#ffffff' : '#ffcc00';

    // Body
    ctx.fillStyle = darkColor;
    ctx.fillRect(-10, -10, 20, 20);
    ctx.fillStyle = bodyColor;
    ctx.fillRect(-8, -8, 16, 16);

    // Eyes (always face the aim direction, so they're on the right side)
    ctx.fillStyle = '#000';
    ctx.fillRect(2, -5, 3, 3);
    ctx.fillRect(2,  2,  3, 3);

    // Gun arm
    ctx.fillStyle = gunColor;
    ctx.fillRect(6, -3, 10, 5);

    ctx.restore();

    // Legs (not rotated, based on walkFrame)
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = darkColor;
    const legOffset = (walkFrame < 2) ? 3 : -3;
    ctx.fillRect(-5, 10, 4, 8 + (walkFrame % 2 === 0 ? legOffset : 0));
    ctx.fillRect( 2, 10, 4, 8 - (walkFrame % 2 === 0 ? legOffset : 0));
    ctx.restore();
  },

  // Muzzle flash
  drawMuzzleFlash(ctx, x, y, aimAngle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(aimAngle);
    ctx.fillStyle = 'rgba(255, 220, 0, 0.9)';
    ctx.beginPath();
    ctx.arc(18, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 200, 0.8)';
    ctx.beginPath();
    ctx.arc(18, 0, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },

  // Basic walker enemy (red square with eyes)
  drawBasicEnemy(ctx, x, y, angle, isFlashing) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = isFlashing ? '#ffffff' : '#cc2200';
    ctx.fillRect(-9, -9, 18, 18);
    ctx.fillStyle = isFlashing ? '#aaaaaa' : '#ff4422';
    ctx.fillRect(-7, -7, 14, 14);
    // Eyes
    ctx.fillStyle = '#ffff00';
    ctx.fillRect(2, -5, 3, 3);
    ctx.fillRect(2,  2,  3, 3);
    ctx.restore();
  },

  // Runner enemy (slim purple)
  drawRunnerEnemy(ctx, x, y, angle, isFlashing) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = isFlashing ? '#ffffff' : '#7722cc';
    ctx.fillRect(-5, -12, 10, 24);
    ctx.fillStyle = isFlashing ? '#aaaaaa' : '#aa44ff';
    ctx.fillRect(-3, -10, 6, 20);
    // Eyes
    ctx.fillStyle = '#ff88ff';
    ctx.fillRect(1, -7, 2, 2);
    ctx.fillRect(1, -3, 2, 2);
    ctx.restore();
  },

  // Tank enemy (large gray rectangle)
  drawTankEnemy(ctx, x, y, angle, isFlashing) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = isFlashing ? '#ffffff' : '#334455';
    ctx.fillRect(-20, -20, 40, 40);
    ctx.fillStyle = isFlashing ? '#aaaaaa' : '#556677';
    ctx.fillRect(-17, -17, 34, 34);
    // Armor plating lines
    ctx.fillStyle = isFlashing ? '#888888' : '#778899';
    ctx.fillRect(-17, -2, 34, 4);
    ctx.fillRect(-2, -17, 4, 34);
    // Eyes
    ctx.fillStyle = '#ff4400';
    ctx.fillRect(5, -10, 5, 5);
    ctx.fillRect(5,  5,  5, 5);
    ctx.restore();
  },

  // Boss enemy (giant tank variant)
  drawBossEnemy(ctx, x, y, angle, isFlashing) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = isFlashing ? '#ffffff' : '#220011';
    ctx.fillRect(-32, -32, 64, 64);
    ctx.fillStyle = isFlashing ? '#aaaaaa' : '#550022';
    ctx.fillRect(-28, -28, 56, 56);
    // Armor details
    ctx.fillStyle = isFlashing ? '#888888' : '#880033';
    ctx.fillRect(-28, -4, 56, 8);
    ctx.fillRect(-4, -28, 8, 56);
    ctx.fillRect(-28, -28, 12, 12);
    ctx.fillRect(16, -28, 12, 12);
    ctx.fillRect(-28, 16, 12, 12);
    ctx.fillRect(16,  16, 12, 12);
    // Eyes (glowing)
    ctx.fillStyle = '#ff0066';
    ctx.fillRect(8, -16, 8, 8);
    ctx.fillRect(8,  8,  8, 8);
    ctx.restore();
  },

  // Bullet
  drawBullet(ctx, x, y) {
    ctx.fillStyle = '#ffee00';
    ctx.fillRect(x - 4, y - 4, 8, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 2, y - 2, 4, 4);
  },

  // Health bar
  drawHealthBar(ctx, x, y, w, h, ratio, label) {
    ctx.fillStyle = '#333';
    ctx.fillRect(x, y, w, h);
    const barColor = ratio > 0.5 ? '#22cc44' : ratio > 0.25 ? '#ffaa00' : '#cc2200';
    ctx.fillStyle = barColor;
    ctx.fillRect(x, y, Math.floor(w * ratio), h);
    ctx.strokeStyle = '#aaa';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, h);
    if (label) {
      ctx.fillStyle = '#fff';
      ctx.font = '10px monospace';
      ctx.fillText(label, x, y - 3);
    }
  },

  // Pixel font text (uses canvas font)
  drawPixelText(ctx, text, x, y, size, color, align = 'left') {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = color;
    ctx.font = `bold ${size}px monospace`;
    ctx.textAlign = align;
    ctx.fillText(text, x, y);
    ctx.restore();
  },

  // Background tile grid
  drawBackground(ctx, width, height, tick) {
    ctx.fillStyle = '#0a0a10';
    ctx.fillRect(0, 0, width, height);
    const tileSize = 40;
    ctx.strokeStyle = '#15152a';
    ctx.lineWidth = 1;
    for (let gx = 0; gx < width; gx += tileSize) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, height);
      ctx.stroke();
    }
    for (let gy = 0; gy < height; gy += tileSize) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(width, gy);
      ctx.stroke();
    }
  }
};
