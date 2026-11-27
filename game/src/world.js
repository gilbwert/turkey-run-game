'use strict';

// The scrolling world: stages, the obstacle and corn spawner, collisions,
// and the score. Obstacles are plain records with a kind, a screen x that
// scrolls with the world, and a box; kinds arrive stage by stage so the run
// keeps finding new trouble.

const OBSTACLE_KINDS = {
  fence:  { width: 16,  height: 64,  label: 'split-rail fence' },
  hay:    { width: 74,  height: 48,  label: 'hay bale' },
  oven:   { width: 96,  height: 88,  label: 'roasting oven' },
  knifeHigh: { width: 74, height: 26, label: 'carving knife' },  // flies at head height: duck
  knifeLow:  { width: 74, height: 22, label: 'carving knife' },  // skims the ground: jump
  mud:    { width: 130, height: 10,  label: 'mud puddle' },
};

function stageIndexFor(distance) {
  for (let i = 0; i < STAGES.length; i++) {
    if (distance < STAGES[i].until) return i;
  }
  return STAGES.length - 1;
}

function createWorld(seed) {
  return {
    rng: makeRng(seed),
    scroll: 0,             // total pixels scrolled
    distance: 0,           // metres travelled
    speed: START_SPEED,
    obstacles: [],
    corns: [],
    nextSpawnIn: 420,      // pixels until the next obstacle
    score: 0,
    cornEaten: 0,
    nearMisses: 0,
    turkeyInMud: false,
    cornBurstLeft: 0,
    finished: false,

    get stageIndex() {
      return stageIndexFor(this.distance);
    },

    get stage() {
      return STAGES[this.stageIndex];
    },

    reset() {
      this.rng = makeRng(seed);
      this.scroll = 0;
      this.distance = 0;
      this.speed = START_SPEED;
      this.obstacles = [];
      this.corns = [];
      this.nextSpawnIn = 520;
      this.score = 0;
      this.cornEaten = 0;
      this.nearMisses = 0;
      this.turkeyInMud = false;
      this.cornBurstLeft = 0;
      this.finished = false;
      this._lastDistance = 0;
      this.events = [];
    },

    // Which obstacle kinds the current stage may throw at the turkey.
    spawnTable() {
      switch (this.stageIndex) {
        case 0:
          return [
            { value: 'fence', weight: 5 },
            { value: 'hay', weight: 4 },
            { value: 'mud', weight: 2 },
          ];
        case 1:
          return [
            { value: 'fence', weight: 4 },
            { value: 'hay', weight: 3 },
            { value: 'oven', weight: 3 },
            { value: 'mud', weight: 2 },
          ];
        case 2:
          return [
            { value: 'oven', weight: 4 },
            { value: 'knifeHigh', weight: 4 },
            { value: 'knifeLow', weight: 3 },
            { value: 'fence', weight: 2 },
            { value: 'mud', weight: 2 },
          ];
        default:
          return [
            { value: 'knifeHigh', weight: 3 },
            { value: 'knifeLow', weight: 3 },
            { value: 'oven', weight: 3 },
            { value: 'hay', weight: 3 },
            { value: 'fence', weight: 2 },
          ];
      }
    },

    spawnObstacle() {
      const kind = pickWeighted(this.rng, this.spawnTable());
      const spec = OBSTACLE_KINDS[kind];
      const obstacle = {
        kind,
        x: VIEW_WIDTH + 90,
        width: spec.width,
        height: spec.height,
        passed: false,
        warned: false,
      };
      // The high knife's blade sits between a standing turkey's head room
      // and a ducking one's: run into it standing, slip under it ducking.
      if (kind === 'knifeHigh') obstacle.y = GROUND_Y - 62;
      if (kind === 'knifeLow') obstacle.y = GROUND_Y - 30;
      this.obstacles.push(obstacle);

      // Corn often trails an obstacle: a reward for the brave line.
      if (this.rng() < 0.55) {
        const golden = this.rng() < 0.18;
        const lift = this.rng() < 0.5 ? 0 : 120;
        this.corns.push({
          x: VIEW_WIDTH + 90 + spec.width + randomBetween(this.rng, 90, 210),
          y: GROUND_Y - 44 - lift,
          golden,
          taken: false,
          bobPhase: randomBetween(this.rng, 0, Math.PI * 2),
        });
      }
      // Spacing tightens as the run speeds up, but never below a fair gap.
      const base = randomBetween(this.rng, 430, 700);
      this.nextSpawnIn = Math.max(360, base - this.distance * 0.12);
    },

    obstacleBox(obstacle) {
      if (obstacle.kind === 'knifeHigh' || obstacle.kind === 'knifeLow') {
        return {
          left: obstacle.x - obstacle.width / 2,
          right: obstacle.x + obstacle.width / 2,
          top: obstacle.y - obstacle.height / 2,
          bottom: obstacle.y + obstacle.height / 2,
        };
      }
      if (obstacle.kind === 'mud') {
        return {
          left: obstacle.x,
          right: obstacle.x + obstacle.width,
          top: GROUND_Y - 4,
          bottom: GROUND_Y + 8,
        };
      }
      return {
        left: obstacle.x,
        right: obstacle.x + obstacle.width,
        top: GROUND_Y - obstacle.height,
        bottom: GROUND_Y,
      };
    },

    update(dt, turkey) {
      // Speed ramps with distance; a stumble or a corn burst bends it.
      const ramp = Math.min(1, this.distance / ESCAPE_DISTANCE);
      let target = START_SPEED + (TOP_SPEED - START_SPEED) * ramp;
      if (turkey.stumbling) target *= STUMBLE_SPEED_FRACTION;
      if (this.cornBurstLeft > 0) {
        target *= 1.22;
        this.cornBurstLeft -= dt;
      }
      this.speed += (target - this.speed) * Math.min(1, dt * 3.2);

      const dx = this.speed * dt;
      this.scroll += dx;
      this.distance = this.scroll * METERS_PER_PIXEL;
      this.score += SCORE_PER_METER * (this.distance - (this._lastDistance || 0)) * 10;
      this._lastDistance = this.distance;
      if (this.distance >= ESCAPE_DISTANCE) this.finished = true;

      this.nextSpawnIn -= dx;
      if (this.nextSpawnIn <= 0 && this.distance < ESCAPE_DISTANCE - 40) {
        this.spawnObstacle();
      }

      const box = turkey.hitBox();
      this.turkeyInMud = false;
      for (const obstacle of this.obstacles) {
        obstacle.x -= dx;
        if (obstacle.kind === 'knifeHigh' || obstacle.kind === 'knifeLow') {
          obstacle.x -= 130 * dt;  // knives fly toward the turkey on top of the scroll
          if (!obstacle.warned && obstacle.x < VIEW_WIDTH - 60) {
            obstacle.warned = true;
            SoundBox.whistle();
          }
        }
        const ob = this.obstacleBox(obstacle);
        const overlap = box.right > ob.left && box.left < ob.right && box.bottom > ob.top && box.top < ob.bottom;
        if (overlap && obstacle.kind === 'mud') {
          this.turkeyInMud = true;
        } else if (overlap && turkey.invulnerableLeft <= 0) {
          if (turkey.stumble()) {
            SoundBox.thud();
            this.events.push({ type: 'stumble', x: turkey.x, y: turkey.y - 40 });
          }
        }
        if (!obstacle.passed && ob.right < box.left) {
          obstacle.passed = true;
          // Clearing a knife or oven by a whisker earns a near-miss bonus.
          const clearance = box.bottom <= ob.top ? ob.top - box.bottom : 0;
          if ((obstacle.kind === 'oven' || obstacle.kind.startsWith('knife')) && clearance >= 0 && clearance < 90) {
            this.nearMisses += 1;
            this.score += SCORE_NEAR_MISS;
          }
        }
      }
      this.obstacles = this.obstacles.filter((o) => o.x + o.width > -160);

      for (const corn of this.corns) {
        corn.x -= dx;
        corn.bobPhase += dt * 4;
        if (!corn.taken) {
          const cx = corn.x - turkey.x;
          const cy = corn.y - (turkey.y - 34);
          if (cx * cx + cy * cy < 52 * 52) {
            corn.taken = true;
            this.cornEaten += 1;
            this.score += corn.golden ? SCORE_GOLDEN_CORN : SCORE_CORN;
            this.cornBurstLeft = CORN_BURST_SECONDS;
            if (corn.golden) SoundBox.goldenChime(); else SoundBox.chime();
            this.events.push({ type: 'sparkle', x: corn.x, y: corn.y });
          }
        }
      }
      this.corns = this.corns.filter((c) => !c.taken && c.x > -80);
    },

    events: [],
  };
}
