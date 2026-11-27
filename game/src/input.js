'use strict';

// Keyboard and mouse input with jump buffering: a jump pressed a fraction
// before landing still counts, which is what makes the controls feel fair
// when an oven arrives at speed.

const Input = {
  jumpHeld: false,
  duckHeld: false,
  jumpPressedAt: -Infinity,
  confirmPressed: false,
  pausePressed: false,
  restartPressed: false,
  pointerDown: false,
  pointerY: 0,

  attach(canvas) {
    window.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      const now = performance.now() / 1000;
      switch (event.code) {
        case 'Space':
        case 'ArrowUp':
        case 'KeyW':
          this.jumpHeld = true;
          this.jumpPressedAt = now;
          this.confirmPressed = true;
          event.preventDefault();
          break;
        case 'ArrowDown':
        case 'KeyS':
          this.duckHeld = true;
          event.preventDefault();
          break;
        case 'Enter':
          this.confirmPressed = true;
          break;
        case 'KeyP':
        case 'Escape':
          this.pausePressed = true;
          break;
        case 'KeyR':
          this.restartPressed = true;
          break;
        case 'KeyM':
          SoundBox.toggleMute();
          break;
      }
    });
    window.addEventListener('keyup', (event) => {
      if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
        this.jumpHeld = false;
      }
      if (event.code === 'ArrowDown' || event.code === 'KeyS') {
        this.duckHeld = false;
      }
    });
    canvas.addEventListener('pointerdown', (event) => {
      this.pointerDown = true;
      this.pointerY = event.clientY;
      this.jumpPressedAt = performance.now() / 1000;
      this.confirmPressed = true;
      SoundBox.ensureContext();
    });
    window.addEventListener('pointerup', () => {
      this.pointerDown = false;
    });
  },

  // Drop every pending press; screen changes call this so a jump mashed
  // during play does not instantly confirm the end screen that follows.
  flush() {
    this.confirmPressed = false;
    this.pausePressed = false;
    this.restartPressed = false;
    this.jumpPressedAt = -Infinity;
  },

  // True once per press of jump/confirm; the caller consumes the press.
  takeConfirm() {
    const was = this.confirmPressed;
    this.confirmPressed = false;
    return was;
  },

  takePause() {
    const was = this.pausePressed;
    this.pausePressed = false;
    return was;
  },

  takeRestart() {
    const was = this.restartPressed;
    this.restartPressed = false;
    return was;
  },

  // A jump pressed within the buffer window still fires.
  jumpBuffered(nowSeconds) {
    return nowSeconds - this.jumpPressedAt < 0.14;
  },

  clearJumpBuffer() {
    this.jumpPressedAt = -Infinity;
  },
};
