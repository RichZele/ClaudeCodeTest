// level.js — level definitions, wave configs

// Wave: { count, type, spawnInterval (seconds between each spawn) }
const LEVEL_DEFS = [
  // Level 1: Tutorial — slow walkers only
  {
    waves: [
      { count: 4, type: 'basic', spawnInterval: 1.2 },
      { count: 4, type: 'basic', spawnInterval: 1.0 }
    ]
  },
  // Level 2: Runners introduced
  {
    waves: [
      { count: 6, type: 'basic',  spawnInterval: 0.9 },
      { count: 4, type: 'runner', spawnInterval: 0.7 },
      { count: 6, type: 'basic',  spawnInterval: 0.8 },
      { count: 4, type: 'runner', spawnInterval: 0.6 }
    ]
  },
  // Level 3: Tanks introduced
  {
    waves: [
      { count: 6,  type: 'basic',  spawnInterval: 0.8 },
      { count: 4,  type: 'runner', spawnInterval: 0.6 },
      { count: 2,  type: 'tank',   spawnInterval: 1.5 },
      { count: 6,  type: 'runner', spawnInterval: 0.5 },
      { count: 2,  type: 'tank',   spawnInterval: 1.2 }
    ]
  },
  // Level 4: Mixed dense waves
  {
    waves: [
      { count: 8,  type: 'basic',  spawnInterval: 0.5 },
      { count: 6,  type: 'runner', spawnInterval: 0.4 },
      { count: 3,  type: 'tank',   spawnInterval: 1.0 },
      { count: 10, type: 'basic',  spawnInterval: 0.4 },
      { count: 4,  type: 'runner', spawnInterval: 0.4 },
      { count: 2,  type: 'tank',   spawnInterval: 1.0 }
    ]
  },
  // Level 5: Boss wave
  {
    waves: [
      { count: 10, type: 'basic',  spawnInterval: 0.4 },
      { count: 8,  type: 'runner', spawnInterval: 0.35 },
      { count: 4,  type: 'tank',   spawnInterval: 0.8 },
      { count: 1,  type: 'boss',   spawnInterval: 0   },  // The boss
      { count: 8,  type: 'runner', spawnInterval: 0.3 }
    ]
  }
];

class LevelManager {
  constructor() {
    this.levelIndex = 0;   // 0-based internally
    this.waveIndex  = 0;
    this.spawnQueue = 0;   // enemies left to spawn this wave
    this.spawnTimer = 0;
    this.waveActive = false;
    this.levelDef   = null;
    this.waveDef    = null;
    this.done       = false;
  }

  get levelNumber() { return this.levelIndex + 1; }
  get waveNumber()  { return this.waveIndex + 1; }
  get totalWaves()  { return this.levelDef ? this.levelDef.waves.length : 0; }

  startLevel(levelIndex) {
    // After level 5, scale difficulty by cycling with increased enemy counts
    const baseLevelIndex = levelIndex % LEVEL_DEFS.length;
    const extraScale = Math.floor(levelIndex / LEVEL_DEFS.length);

    this.levelIndex = levelIndex;
    this.waveIndex  = 0;
    this.done       = false;

    // Deep-copy and scale the level definition
    const baseDef = LEVEL_DEFS[baseLevelIndex];
    this.levelDef = {
      waves: baseDef.waves.map(w => ({
        count: w.count + extraScale * 3,
        type: w.type,
        spawnInterval: Math.max(0.2, w.spawnInterval - extraScale * 0.05)
      }))
    };

    this._startWave();
  }

  _startWave() {
    this.waveDef    = this.levelDef.waves[this.waveIndex];
    this.spawnQueue = this.waveDef.count;
    this.spawnTimer = 0;
    this.waveActive = true;
  }

  // Returns new Enemy objects to add this frame, or empty array
  update(dt, enemies, canvasW, canvasH) {
    if (!this.waveActive || this.done) return [];

    // Wait for wave to be cleared before advancing
    const livingEnemies = enemies.filter(e => !e.dead).length;

    if (this.spawnQueue === 0 && livingEnemies === 0) {
      // Wave cleared
      this.waveIndex++;
      if (this.waveIndex >= this.levelDef.waves.length) {
        this.done = true;
        this.waveActive = false;
        return [];
      }
      this._startWave();
    }

    if (this.spawnQueue === 0) return [];

    // Spawn next enemy if timer elapsed
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = this.waveDef.spawnInterval;
      this.spawnQueue--;
      return [spawnEnemy(this.waveDef.type, canvasW, canvasH)];
    }

    return [];
  }
}
