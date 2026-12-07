// input.js — keyboard and mouse input, read once per frame by main.js.
// Keys are tracked as a held set; clicks remember their last pitch position.
export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.click = null; // { x, y, fresh } in canvas pixels, set on mousedown
    this.anyKey = null; // last key pressed, for "press any key" screens
    this.canvas = canvas;
    window.addEventListener('keydown', (event) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
        event.preventDefault();
      }
      this.keys.add(event.key.toLowerCase());
      this.anyKey = event.key.toLowerCase();
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.key.toLowerCase());
    });
    canvas.addEventListener('mousedown', (event) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      this.click = {
        x: (event.clientX - rect.left) * scaleX,
        y: (event.clientY - rect.top) * scaleY,
        fresh: true,
      };
    });
    window.addEventListener('blur', () => this.keys.clear());
  }

  held(key) {
    return this.keys.has(key.toLowerCase());
  }

  /** The movement vector from WASD or the arrow keys, normalised. */
  moveVector() {
    let x = 0;
    let y = 0;
    if (this.held('a') || this.held('arrowleft')) x -= 1;
    if (this.held('d') || this.held('arrowright')) x += 1;
    if (this.held('w') || this.held('arrowup')) y -= 1;
    if (this.held('s') || this.held('arrowdown')) y += 1;
    if (x === 0 && y === 0) return { x: 0, y: 0 };
    const len = Math.hypot(x, y);
    return { x: x / len, y: y / len };
  }

  get sprinting() {
    return this.held('shift');
  }

  /** True once when Space is pressed (edge-triggered, consumed by the caller). */
  consumeShoot() {
    if (this.anyKey === ' ') {
      this.anyKey = null;
      return true;
    }
    return false;
  }

  /** True once when X is pressed. */
  consumePassKey() {
    if (this.anyKey === 'x') {
      this.anyKey = null;
      return true;
    }
    return false;
  }

  /** True once when Enter is pressed. */
  consumeEnter() {
    if (this.anyKey === 'enter') {
      this.anyKey = null;
      return true;
    }
    return false;
  }

  /** True once when R is pressed. */
  consumeRestart() {
    if (this.anyKey === 'r') {
      this.anyKey = null;
      return true;
    }
    return false;
  }

  /** A fresh mouse click, consumed on read. */
  consumeClick() {
    if (this.click && this.click.fresh) {
      this.click.fresh = false;
      return { x: this.click.x, y: this.click.y };
    }
    return null;
  }

  /** True once on any click, for title-screen "click to kick off". */
  consumeAnyClick() {
    return this.consumeClick() !== null;
  }
}
