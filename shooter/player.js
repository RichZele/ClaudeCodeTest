// player.js — player entity, movement, animation

class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.speed = 180;       // px/sec
    this.maxHp = 5;
    this.hp = 5;
    this.radius = 12;
    this.aimAngle = 0;

    // Animation state
    this.walkFrame = 0;
    this.walkTimer = 0;
    this.walkFrameDuration = 0.12;
    this.isMoving = false;

    // Flash on fire
    this.muzzleFlashTimer = 0;
    this.showMuzzleFlash = false;

    // Invincibility after hit
    this.invincibleTimer = 0;
    this.invincibleDuration = 1.2;
    this.isInvincible = false;
    this.flashVisible = true;
    this.flashBlinkTimer = 0;

    this.dead = false;
  }

  update(dt, moveVec, aimAngle, canvasW, canvasH) {
    // Movement
    this.isMoving = (moveVec.dx !== 0 || moveVec.dy !== 0);
    this.x += moveVec.dx * this.speed * dt;
    this.y += moveVec.dy * this.speed * dt;

    // Clamp to canvas
    this.x = Math.max(this.radius, Math.min(canvasW - this.radius, this.x));
    this.y = Math.max(this.radius, Math.min(canvasH - this.radius, this.y));

    // Aim
    this.aimAngle = aimAngle;

    // Walk animation
    if (this.isMoving) {
      this.walkTimer += dt;
      if (this.walkTimer >= this.walkFrameDuration) {
        this.walkTimer = 0;
        this.walkFrame = (this.walkFrame + 1) % 4;
      }
    } else {
      this.walkFrame = 0;
      this.walkTimer = 0;
    }

    // Muzzle flash
    if (this.muzzleFlashTimer > 0) {
      this.muzzleFlashTimer -= dt;
      this.showMuzzleFlash = this.muzzleFlashTimer > 0;
    }

    // Invincibility blink
    if (this.isInvincible) {
      this.invincibleTimer -= dt;
      this.flashBlinkTimer += dt;
      if (this.flashBlinkTimer > 0.1) {
        this.flashBlinkTimer = 0;
        this.flashVisible = !this.flashVisible;
      }
      if (this.invincibleTimer <= 0) {
        this.isInvincible = false;
        this.flashVisible = true;
      }
    }
  }

  fire(bullets) {
    // Spawn bullet at gun tip
    const gunTipDist = 20;
    const bx = this.x + Math.cos(this.aimAngle) * gunTipDist;
    const by = this.y + Math.sin(this.aimAngle) * gunTipDist;
    bullets.push(new Bullet(bx, by, this.aimAngle));
    this.muzzleFlashTimer = 0.08;
    this.showMuzzleFlash = true;
  }

  checkEnemyCollisions(enemies) {
    if (this.isInvincible) return;
    for (const enemy of enemies) {
      if (enemy.dead) continue;
      const dx = this.x - enemy.x;
      const dy = this.y - enemy.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < this.radius + enemy.radius) {
        this.takeDamage(1);
        return;
      }
    }
  }

  takeDamage(amount) {
    if (this.isInvincible) return;
    this.hp -= amount;
    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
    } else {
      this.isInvincible = true;
      this.invincibleTimer = this.invincibleDuration;
      this.flashBlinkTimer = 0;
    }
  }

  draw(ctx) {
    if (!this.flashVisible) return;
    Sprites.drawPlayer(ctx, this.x, this.y, this.aimAngle, this.walkFrame, false);
    if (this.showMuzzleFlash) {
      Sprites.drawMuzzleFlash(ctx, this.x, this.y, this.aimAngle);
    }
  }
}
