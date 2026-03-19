// input.js — keyboard + mouse input handler

const Input = {
  keys: {},
  mouseX: 0,
  mouseY: 0,
  mouseDown: false,
  mouseClicked: false,

  init(canvas) {
    window.addEventListener('keydown', e => {
      this.keys[e.key] = true;
      e.preventDefault();
    });
    window.addEventListener('keyup', e => {
      this.keys[e.key] = false;
    });
    canvas.addEventListener('mousemove', e => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = e.clientX - rect.left;
      this.mouseY = e.clientY - rect.top;
    });
    canvas.addEventListener('mousedown', e => {
      if (e.button === 0) {
        this.mouseDown = true;
        this.mouseClicked = true;
      }
    });
    canvas.addEventListener('mouseup', e => {
      if (e.button === 0) this.mouseDown = false;
    });
  },

  // Call after each frame to clear one-shot events
  clearFrame() {
    this.mouseClicked = false;
  },

  isDown(key) {
    return !!this.keys[key];
  },

  getMoveVector() {
    let dx = 0, dy = 0;
    if (this.isDown('ArrowLeft')  || this.isDown('a')) dx -= 1;
    if (this.isDown('ArrowRight') || this.isDown('d')) dx += 1;
    if (this.isDown('ArrowUp')    || this.isDown('w')) dy -= 1;
    if (this.isDown('ArrowDown')  || this.isDown('s')) dy += 1;
    // Normalize diagonal
    if (dx !== 0 && dy !== 0) {
      const len = Math.SQRT2;
      dx /= len;
      dy /= len;
    }
    return { dx, dy };
  }
};
