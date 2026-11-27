'use strict';

// Pardon Me! — The Turkey's Great Escape.
// Wattle the turkey bolts from the coop the moment Farmer Buck starts
// sharpening the carving knife. Run 1,200 metres to the forest gate:
// jump the ovens and fences, duck the flying knives, grab corn for speed,
// and never let Buck's net close the gap.
//
// This file owns the game state machine and the frame loop; the world,
// the turkey, the farmer, the drawing and the HUD live in their own files.

const Game = {
  screen: 'title',        // title | playing | paused | ended
  lives: START_LIVES,
  endReason: null,        // 'caught' | 'escaped'
  time: 0,
  turkey: createTurkey(),
  farmer: createFarmer(),
  world: createWorld(20261127),
  particles: createParticles(),
  dustTimer: 0,

  startRun() {
    Input.flush();
    this.lives = START_LIVES;
    this.endReason = null;
    this.turkey.reset();
    this.farmer.reset();
    this.world.reset();
    this.particles.list = [];
    this.screen = 'playing';
    SoundBox.ensureContext();
    SoundBox.gobble();
  },

  endRun(reason) {
    Input.flush();
    this.endReason = reason;
    this.screen = 'ended';
    if (reason === 'escaped') {
      this.world.score += 500;
      SoundBox.escapeFanfare();
    } else {
      SoundBox.caughtSting();
    }
  },

  loseLife() {
    this.lives -= 1;
    this.particles.burstFeathers(this.turkey.x, this.turkey.y - 36);
    if (this.lives <= 0) {
      this.endRun('caught');
    } else {
      SoundBox.gobble();
    }
  },

  update(dt) {
    this.time += dt;
    const now = this.time;

    if (this.screen === 'title') {
      if (Input.takeConfirm()) this.startRun();
      return;
    }
    if (this.screen === 'ended') {
      if (Input.takeRestart() || Input.takeConfirm()) this.startRun();
      this.particles.update(dt);
      return;
    }
    if (Input.takePause()) {
      this.screen = this.screen === 'paused' ? 'playing' : 'paused';
      return;
    }
    if (this.screen === 'paused') return;

    // Playing.
    this.turkey.update(dt, now);
    this.world.update(dt, this.turkey);
    const farmerEvent = this.farmer.update(dt, this.turkey, this.world);
    if (farmerEvent === 'caught' && this.screen === 'playing') {
      this.turkey.invulnerableLeft = INVULNERABLE_SECONDS;
      this.loseLife();
    }

    for (const event of this.world.events) {
      if (event.type === 'stumble') {
        this.particles.burstFeathers(event.x, event.y);
        this.loseLife();
      } else if (event.type === 'sparkle') {
        this.particles.burstSparkle(event.x, event.y);
      }
    }
    this.world.events = [];

    if (this.turkey.onGround && !this.turkey.stumbling) {
      this.dustTimer -= dt;
      if (this.dustTimer <= 0) {
        this.particles.dust(this.turkey.x - 34, this.turkey.y - 2);
        this.dustTimer = 0.09;
      }
    }
    this.particles.update(dt);

    if (this.world.finished && this.screen === 'playing') {
      this.endRun('escaped');
    }
  },

  draw(ctx) {
    drawSkyAndHills(ctx, this.world);
    drawStageSet(ctx, this.world);
    drawGround(ctx, this.world);
    for (const corn of this.world.corns) drawCorn(ctx, corn, this.time);
    for (const obstacle of this.world.obstacles) drawObstacle(ctx, obstacle);
    drawFarmer(ctx, this.farmer, this.time);
    if (this.screen !== 'title') drawTurkey(ctx, this.turkey, this.time);
    this.particles.draw(ctx);

    if (this.screen === 'title') {
      drawTitleScreen(ctx, this, this.time);
    } else {
      drawHud(ctx, this);
      if (this.screen === 'paused') drawPauseScreen(ctx);
      if (this.screen === 'ended') drawEndScreen(ctx, this);
    }
  },
};

function bootGame() {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  Input.attach(canvas);
  let previous = performance.now();
  function frame(nowMs) {
    const dt = Math.min(0.033, (nowMs - previous) / 1000);
    previous = nowMs;
    Game.update(dt);
    Game.draw(ctx);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// A small testing hook: lets the screenshot script set up real scenes of
// the running game (title, mid-run, late stage, an ending) to photograph.
window.PardonMe = {
  game: Game,
  start() { Game.startRun(); },
  warp(meters) {
    Game.world.scroll = meters / METERS_PER_PIXEL;
    Game.world.distance = meters;
  },
  endNow(reason) { Game.endRun(reason); },
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootGame);
} else {
  bootGame();
}
