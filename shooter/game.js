// game.js — main game loop, state machine

const STATE = {
  MENU:        'MENU',
  PLAYING:     'PLAYING',
  LEVEL_CLEAR: 'LEVEL_CLEAR',
  GAME_OVER:   'GAME_OVER'
};

const Game = {
  canvas: null,
  ctx: null,
  W: 800,
  H: 600,

  state: STATE.MENU,
  score: 0,
  highScore: 0,

  player: null,
  enemies: [],
  bullets: [],
  levelMgr: null,
  currentLevel: 0,    // 0-based

  // Timing
  lastTime: 0,
  blinkTimer: 0,
  blinkOn: true,

  // Fire rate limiting
  fireTimer: 0,
  fireRate: 0.18,     // seconds between shots (auto-fire while held)

  // Level clear pause
  levelClearTimer: 0,
  levelClearDuration: 2.5,

  init() {
    this.canvas = document.getElementById('gameCanvas');
    this.canvas.width  = this.W;
    this.canvas.height = this.H;
    this.ctx = this.canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;

    Input.init(this.canvas);

    this.highScore = parseInt(localStorage.getItem('survivor_hs') || '0', 10);

    requestAnimationFrame(ts => this.loop(ts));
  },

  loop(timestamp) {
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05); // cap at 50ms
    this.lastTime = timestamp;
    this._lastDt = dt;

    this.update(dt);
    this.render();
    Input.clearFrame();

    requestAnimationFrame(ts => this.loop(ts));
  },

  update(dt) {
    // Blink timer (used by menu)
    this.blinkTimer += dt;
    if (this.blinkTimer > 0.6) {
      this.blinkTimer = 0;
      this.blinkOn = !this.blinkOn;
    }

    switch (this.state) {
      case STATE.MENU:
        if (Input.isDown('Enter')) {
          this.startGame();
        }
        break;

      case STATE.PLAYING:
        this._updatePlaying(dt);
        break;

      case STATE.LEVEL_CLEAR:
        this.levelClearTimer -= dt;
        if (this.levelClearTimer <= 0) {
          this.currentLevel++;
          this._beginLevel();
        }
        break;

      case STATE.GAME_OVER:
        if (Input.isDown('Enter')) {
          this.state = STATE.MENU;
        }
        break;
    }
  },

  _updatePlaying(dt) {
    const { player, enemies, bullets } = this;

    // Player movement
    const move = Input.getMoveVector();
    const aimAngle = Math.atan2(
      Input.mouseY - player.y,
      Input.mouseX - player.x
    );
    player.update(dt, move, aimAngle, this.W, this.H);

    // Firing
    this.fireTimer -= dt;
    if ((Input.mouseDown || Input.mouseClicked) && this.fireTimer <= 0) {
      player.fire(bullets);
      this.fireTimer = this.fireRate;
    }

    // Bullets
    for (const b of bullets) {
      b.update(dt, this.W, this.H);
      if (!b.dead) {
        const hit = b.checkEnemyCollision(enemies);
        if (hit && hit.dead) {
          this.score += hit.score;
        }
      }
    }

    // Level spawning
    const newEnemies = this.levelMgr.update(dt, enemies, this.W, this.H);
    for (const e of newEnemies) enemies.push(e);

    // Enemies
    for (const e of enemies) {
      if (!e.dead) e.update(dt, player.x, player.y);
    }

    // Player-enemy collision + screen shake on hit
    const prevInvincible = player.isInvincible;
    player.checkEnemyCollisions(enemies);
    if (!prevInvincible && player.isInvincible) {
      Renderer.triggerShake(8, 0.25);
    }

    // Prune dead objects
    this.bullets = bullets.filter(b => !b.dead);
    this.enemies = enemies.filter(e => !e.dead);

    // Game over
    if (player.dead) {
      this._endGame();
      return;
    }

    // Level complete
    if (this.levelMgr.done && this.enemies.length === 0) {
      this.state = STATE.LEVEL_CLEAR;
      this.levelClearTimer = this.levelClearDuration;
    }
  },

  startGame() {
    this.score = 0;
    this.currentLevel = 0;
    this.enemies = [];
    this.bullets = [];
    this.player = new Player(this.W / 2, this.H / 2);
    this.levelMgr = new LevelManager();
    this._beginLevel();
    this.state = STATE.PLAYING;
  },

  _beginLevel() {
    this.enemies = [];
    this.bullets = [];
    this.levelMgr.startLevel(this.currentLevel);
    this.state = STATE.PLAYING;
  },

  _endGame() {
    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem('survivor_hs', this.highScore);
    }
    this.state = STATE.GAME_OVER;
  },

  render() {
    const { ctx, W, H } = this;
    ctx.clearRect(0, 0, W, H);

    switch (this.state) {
      case STATE.MENU:
        Renderer.drawMenu(ctx, W, H, this.highScore, this.blinkOn);
        break;

      case STATE.PLAYING:
        Renderer.drawGame(ctx, W, H, this.player, this.enemies, this.bullets, this.levelMgr, this.score, this._lastDt || 0);
        break;

      case STATE.LEVEL_CLEAR:
        Renderer.drawLevelClear(ctx, W, H, this.currentLevel + 1, this.score);
        break;

      case STATE.GAME_OVER:
        Renderer.drawGameOver(ctx, W, H, this.score, this.highScore);
        break;
    }
  }
};

window.addEventListener('load', () => Game.init());
