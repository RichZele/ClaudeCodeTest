// bullet.js — bullet entity, collision

class Bullet {
  constructor(x, y, angle) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.speed = 480; // px/sec
    this.radius = 5;
    this.dead = false;
  }

  update(dt, canvasW, canvasH) {
    this.x += Math.cos(this.angle) * this.speed * dt;
    this.y += Math.sin(this.angle) * this.speed * dt;

    // Remove if off screen
    if (
      this.x < -20 || this.x > canvasW + 20 ||
      this.y < -20 || this.y > canvasH + 20
    ) {
      this.dead = true;
    }
  }

  checkEnemyCollision(enemies) {
    for (const enemy of enemies) {
      if (enemy.dead) continue;
      const dx = this.x - enemy.x;
      const dy = this.y - enemy.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < this.radius + enemy.radius) {
        this.dead = true;
        enemy.hit(1);
        return enemy;
      }
    }
    return null;
  }
}
