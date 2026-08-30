/**
 * Scroll Timeline Configuration
 * Defines the scroll-to-frame mapping and overlay visibility zones.
 * All timing values are centralized here for easy tuning.
 */

/** Total number of frames in the sequence */
export const FRAME_COUNT = 240;

/**
 * Scroll story chapters — defines what happens at each scroll range.
 * `start` and `end` are normalized 0–1 scroll progress values.
 * `frameStart` and `frameEnd` map to frame indices (0-based).
 */
export const CHAPTERS = {
  hero: {
    start: 0,
    end: 0.15,
    frameStart: 0,
    frameEnd: 0,           // Static on frame 0
    overlay: 'hero-overlay',
    overlayIn: 0,
    overlayOut: 0.12,
  },
  invitation: {
    start: 0.12,
    end: 0.28,
    frameStart: 0,
    frameEnd: 35,           // Slow zoom in
    overlay: 'invitation-overlay',
    overlayIn: 0.15,
    overlayOut: 0.25,
  },
  disassembly: {
    start: 0.28,
    end: 0.55,
    frameStart: 36,
    frameEnd: 119,          // Full disassembly
    overlay: 'disassembly-overlay',
    overlayIn: 0.30,
    overlayOut: 0.50,
  },
  exploded: {
    start: 0.55,
    end: 0.70,
    frameStart: 119,
    frameEnd: 119,          // Hold on exploded frame
    overlay: 'exploded-overlay',
    overlayIn: 0.56,
    overlayOut: 0.68,
  },
  reassembly: {
    start: 0.70,
    end: 0.85,
    frameStart: 120,
    frameEnd: 203,          // Reassembly
    overlay: 'reassembly-overlay',
    overlayIn: 0.72,
    overlayOut: 0.83,
  },
  final: {
    start: 0.85,
    end: 1.0,
    frameStart: 204,
    frameEnd: 239,          // Final hero
    overlay: 'final-overlay',
    overlayIn: 0.88,
    overlayOut: 1.0,
  },
};

/**
 * Given a global scroll progress (0–1), calculate the current frame index.
 * Interpolates between chapters' frame ranges based on scroll position.
 */
export function getFrameForProgress(progress) {
  const p = Math.max(0, Math.min(1, progress));

  // Ordered chapters for frame interpolation
  const chapterOrder = ['hero', 'invitation', 'disassembly', 'exploded', 'reassembly', 'final'];

  for (const key of chapterOrder) {
    const ch = CHAPTERS[key];
    if (p >= ch.start && p <= ch.end) {
      const localProgress = (p - ch.start) / (ch.end - ch.start);
      const frame = ch.frameStart + Math.round(localProgress * (ch.frameEnd - ch.frameStart));
      return Math.max(0, Math.min(FRAME_COUNT - 1, frame));
    }
  }

  return FRAME_COUNT - 1; // Fallback to last frame
}

/**
 * Calculate overlay opacity for a given chapter at the current scroll progress.
 * Returns a 0–1 value with smooth fade in/out.
 */
export function getOverlayOpacity(chapterKey, progress) {
  const ch = CHAPTERS[chapterKey];
  if (!ch) return 0;

  const fadeInDuration = 0.03;  // 3% scroll for fade in
  const fadeOutDuration = 0.03; // 3% scroll for fade out

  if (progress < ch.overlayIn) return 0;
  if (progress > ch.overlayOut) return 0;

  // Fade in
  if (progress < ch.overlayIn + fadeInDuration) {
    return (progress - ch.overlayIn) / fadeInDuration;
  }

  // Fade out
  if (progress > ch.overlayOut - fadeOutDuration) {
    return (ch.overlayOut - progress) / fadeOutDuration;
  }

  return 1; // Fully visible
}
