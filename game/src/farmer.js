'use strict';

// Farmer Buck, who wants Wattle on a platter. He is modelled as a gap: the
// distance between his net and the turkey. Clean running stretches the gap,
// stumbles and mud shrink it, and corn bursts buy breathing room. When the
// gap closes to catching distance he lunges — that costs a life.

function createFarmer() {
  return {
    gap: FARMER_START_GAP,
    runPhase: 0,
    lungeLeft: 0,      // time spent in the grabbing animation
    windedLeft: 0,     // time spent doubled over after a missed grab

    reset() {
      this.gap = FARMER_START_GAP;
      this.runPhase = 0;
      this.lungeLeft = 0;
      this.windedLeft = 0;
    },

    get x() {
      return TURKEY_X - this.gap;
    },

    // Returns 'caught' on the frame the net lands, otherwise null.
    update(dt, turkey, world) {
      this.runPhase += dt * 11;
      if (this.lungeLeft > 0) {
        this.lungeLeft -= dt;
        return null;
      }
      if (this.windedLeft > 0) {
        this.windedLeft -= dt;
        this.gap = Math.min(this.gap + 130 * dt, FARMER_RESET_GAP);
        return null;
      }

      // Buck runs a touch slower than a clean-running turkey, a touch faster
      // than a stumbling one, and he finds another gear in each new stage.
      const stagePressure = world.stageIndex * 9;
      let drift = -14 - stagePressure;                    // gap closes slowly
      if (turkey.stumbling) drift = -215;                 // he pounces on a stumble
      if (world.turkeyInMud) drift = -120;                // mud is his friend
      if (world.cornBurstLeft > 0) drift = 165;           // corn power: Wattle surges
      if (!turkey.onGround && turkey.hopsUsed === 2) drift += 12; // flapping is tiring

      this.gap += drift * dt;
      const cap = 560;
      if (this.gap > cap) this.gap = cap;

      if (this.gap <= FARMER_CATCH_GAP && turkey.invulnerableLeft <= 0) {
        this.lungeLeft = 0.34;
        this.windedLeft = 0.9;
        this.gap = FARMER_RESET_GAP;
        return 'caught';
      }
      return null;
    },
  };
}
