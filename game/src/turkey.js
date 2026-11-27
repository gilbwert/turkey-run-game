'use strict';

// Wattle the turkey: the player. Handles her own physics — running, a first
// hop, a mid-air flap for the second hop, ducking under knives and the brief
// stumble after clipping an obstacle.

function createTurkey() {
  return {
    x: TURKEY_X,
    y: GROUND_Y,          // feet position; y grows downward, ground is the rest line
    vy: 0,
    width: 74,
    height: 62,
    crouchHeight: 40,
    onGround: true,
    hopsUsed: 0,
    ducking: false,
    stumbleLeft: 0,
    invulnerableLeft: 0,
    runPhase: 0,           // leg animation clock
    blinkLeft: 2.4,

    reset() {
      this.y = GROUND_Y;
      this.vy = 0;
      this.onGround = true;
      this.hopsUsed = 0;
      this.ducking = false;
      this.stumbleLeft = 0;
      this.invulnerableLeft = 0;
      this.runPhase = 0;
    },

    // The box the world collides with; smaller when ducking.
    hitBox() {
      const h = this.ducking && this.onGround ? this.crouchHeight : this.height;
      return {
        left: this.x - this.width / 2 + 8,
        right: this.x + this.width / 2 - 6,
        top: this.y - h,
        bottom: this.y,
      };
    },

    get stumbling() {
      return this.stumbleLeft > 0;
    },

    stumble() {
      if (this.invulnerableLeft > 0) return false;
      this.stumbleLeft = STUMBLE_SECONDS;
      this.invulnerableLeft = INVULNERABLE_SECONDS;
      return true;
    },

    update(dt, nowSeconds) {
      if (this.stumbleLeft > 0) this.stumbleLeft -= dt;
      if (this.invulnerableLeft > 0) this.invulnerableLeft -= dt;
      this.blinkLeft -= dt;
      if (this.blinkLeft < -0.12) this.blinkLeft = randomBetween(Math.random, 1.8, 3.6);

      const wantDuck = Input.duckHeld;
      this.ducking = wantDuck && this.onGround;

      if (!this.onGround) {
        // Ducking in the air slams Wattle down faster — the knife dodge.
        const gravity = wantDuck ? GRAVITY + FAST_FALL : GRAVITY;
        this.vy += gravity * dt;
        this.y += this.vy * dt;
        if (this.y >= GROUND_Y) {
          this.y = GROUND_Y;
          this.vy = 0;
          this.onGround = true;
          this.hopsUsed = 0;
        }
      }

      if (Input.jumpBuffered(nowSeconds)) {
        if (this.onGround) {
          this.vy = -JUMP_VELOCITY;
          this.onGround = false;
          this.hopsUsed = 1;
          this.ducking = false;
          Input.clearJumpBuffer();
          SoundBox.jump();
        } else if (this.hopsUsed < 2) {
          this.vy = -FLAP_VELOCITY;
          this.hopsUsed = 2;
          Input.clearJumpBuffer();
          SoundBox.flap();
        }
      }

      if (this.onGround) this.runPhase += dt * (this.stumbling ? 7 : 13);
    },
  };
}
