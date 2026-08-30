/**
 * Image Sequence Engine
 * Preloads frame images and renders them to a canvas element
 * synchronized with an external scroll progress value.
 */

export class ImageSequence {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {object} options
   * @param {number} options.frameCount - Total number of frames
   * @param {function} options.getFramePath - (frameIndex) => URL string
   * @param {function} [options.onProgress] - (loaded, total) => void
   * @param {function} [options.onComplete] - () => void
   */
  constructor(canvas, options) {
    this.canvas = canvas;
    // Disable alpha blending for massive 40-50% fillrate boost on mobile GPUs
    this.ctx = canvas.getContext('2d', { alpha: false, desynchronized: true }) || canvas.getContext('2d');
    this.frameCount = options.frameCount;
    this.getFramePath = options.getFramePath;
    this.onProgress = options.onProgress || (() => {});
    this.onComplete = options.onComplete || (() => {});

    this.frames = new Array(this.frameCount);
    this.currentFrame = 0;
    this.lastDrawnFrame = -1;
    this.loaded = 0;
    this.isReady = false;
    this._lastWidth = 0;
    this._lastHeight = 0;

    this._resizeHandler = this._debounce(this._handleResize.bind(this), 100);
    window.addEventListener('resize', this._resizeHandler, { passive: true });
    window.addEventListener('orientationchange', () => {
      setTimeout(() => this._handleResize(), 150);
    }, { passive: true });
  }

  _debounce(fn, delay) {
    let timer = null;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  }

  /**
   * Preload all frames with progress tracking.
   */
  async preload() {
    return new Promise((resolve) => {
      let loadedCount = 0;
      const total = this.frameCount;

      const onFrameLoad = () => {
        loadedCount++;
        this.loaded = loadedCount;
        this.onProgress(loadedCount, total);

        if (loadedCount === total) {
          this.isReady = true;
          this.onComplete();
          resolve();
        }
      };

      // Load all frames
      for (let i = 0; i < total; i++) {
        const img = new Image();
        img.onload = onFrameLoad;
        img.onerror = onFrameLoad; // Count errors to avoid hanging
        img.decoding = 'async';
        img.src = this.getFramePath(i);
        this.frames[i] = img;
      }
    });
  }

  /**
   * Set current frame based on a 0–1 progress value.
   * @param {number} progress - 0 to 1
   */
  setProgress(progress) {
    const clamped = Math.max(0, Math.min(1, progress));
    this.currentFrame = Math.round(clamped * (this.frameCount - 1));
    this._render();
  }

  /**
   * Set a specific frame index.
   * @param {number} index
   */
  setFrame(index) {
    this.currentFrame = Math.max(0, Math.min(this.frameCount - 1, index));
    this._render();
  }

  /** Resize canvas to fill container while maintaining image aspect ratio */
  resize() {
    this._handleResize();
  }

  /** Internal render — draws current frame to canvas */
  _render() {
    if (!this.isReady) return;
    if (this.currentFrame === this.lastDrawnFrame) return;

    const img = this.frames[this.currentFrame];
    if (!img || !img.complete || img.naturalWidth === 0) return;

    this.lastDrawnFrame = this.currentFrame;

    const { canvas, ctx } = this;
    const cw = canvas.width;
    const ch = canvas.height;

    // Cover-fit: image fills canvas maintaining aspect ratio
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = cw / ch;

    let drawW, drawH, drawX, drawY;

    if (canvasRatio > imgRatio) {
      drawW = cw;
      drawH = cw / imgRatio;
      drawX = 0;
      drawY = (ch - drawH) / 2;
    } else {
      drawH = ch;
      drawW = ch * imgRatio;
      drawX = (cw - drawW) / 2;
      drawY = 0;
    }

    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  }

  _handleResize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;

    const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
    // On high-DPI mobile screens (e.g. 3x Retina OLEDs), rendering a 3x resolution canvas
    // on every touch-scroll frame causes severe GPU bottlenecks and dropped frames.
    // Capping at 1.5x on touch/mobile yields crisp retina clarity + silky 60/120fps.
    const maxDpr = isTouch ? 1.5 : 2;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const w = parent.clientWidth;
    const h = parent.clientHeight;

    const targetWidth = Math.round(w * dpr);
    const targetHeight = Math.round(h * dpr);

    // Prevent reallocating canvas buffer if width and height haven't meaningfully changed
    if (this._lastWidth === targetWidth && Math.abs(this._lastHeight - targetHeight) < 40) {
      return;
    }

    this._lastWidth = targetWidth;
    this._lastHeight = targetHeight;

    this.canvas.width = targetWidth;
    this.canvas.height = targetHeight;
    this.canvas.style.width = w + 'px';
    this.canvas.style.height = h + 'px';

    this.lastDrawnFrame = -1; // Force re-render
    this._render();
  }

  destroy() {
    window.removeEventListener('resize', this._resizeHandler);
    this.frames = [];
  }
}
