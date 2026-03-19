// enemy.js — enemy entity, AI, spawn logic

const ENEMY_TYPES = {
  basic: {
    speed: 70,
    maxHp: 1,
    radius: 12,
    score: 10,
    draw: 'drawBasicEnemy'
  },
  runner: {
    speed: 140,
    maxHp: 1,
    radius: 9,
    score: 20,
    draw: 'drawRunnerEnemy'
  },
  tank: {
    speed: 45,
    maxHp: 3,
    radius: 22,
    score: 50,
    draw: 'drawTankEnemy'
  },
  boss: {
    speed: 30,
    maxHp: 12,
    radius: 36,
    score: 200,
    draw: 'drawBossEnemy'
  }
};

class Enemy {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.type = type;
    const cfg = ENEMY_TYPES[type];
    this.speed = cfg.speed;
    this.maxHp = cfg.maxHp;
    this.hp = cfg.maxHp;
    this.radius = cfg.radius;
    this.score = cfg.score;
    this.drawFn = cfg.draw;
    this.dead = false;
    this.angle = 0;         // facing angle toward player
    this.flashTimer = 0;    // hit flash duration
    this.isFlashing = false;
  }

  update(dt, playerX, playerY) {
    const dx = playerX - this.x;
    const dy = playerY - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > 0) {
      this.angle = Math.atan2(dy, dx);
      this.x += (dx / dist) * this.speed * dt;
      this.y += (dy / dist) * this.speed * dt;
    }

    if (this.flashTimer > 0) {
      this.flashTimer -= dt;
      this.isFlashing = this.flashTimer > 0;
    }
  }

  hit(damage) {
    this.hp -= damage;
    this.flashTimer = 0.12;
    this.isFlashing = true;
    if (this.hp <= 0) {
      this.dead = true;
    }
  }

  draw(ctx) {
    Sprites[this.drawFn](ctx, this.x, this.y, this.angle, this.isFlashing);

    // HP bar for tanks/boss
    if (this.maxHp > 1) {
      Sprites.drawHealthBar(
        ctx,
        this.x - this.radius, this.y - this.radius - 12,
        this.radius * 2, 6,
        this.hp / this.maxHp
      );
    }
  }
}

// Spawn an enemy at a random screen edge
function spawnEnemy(type, canvasW, canvasH) {
  const side = Math.floor(Math.random() * 4);
  let x, y;
  const margin = 30;
  switch (side) {
    case 0: x = Math.random() * canvasW; y = -margin; break; // top
    case 1: x = canvasW + margin; y = Math.random() * canvasH; break; // right
    case 2: x = Math.random() * canvasW; y = canvasH + margin; break; // bottom
    case 3: x = -margin; y = Math.random() * canvasH; break; // left
  }
  return new Enemy(x, y, type);
}
