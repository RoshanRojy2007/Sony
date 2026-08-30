/**
 * Text Animations
 * Handles scroll-synchronized text overlay visibility
 * using the centralized scroll timeline configuration.
 */

import { CHAPTERS, getOverlayOpacity } from './scrollTimeline.js';

const overlayElements = {};

/** Initialize — cache DOM references for all overlays */
export function initTextAnimations() {
  for (const key of Object.keys(CHAPTERS)) {
    const ch = CHAPTERS[key];
    const el = document.getElementById(ch.overlay);
    if (el) {
      overlayElements[key] = el;
    }
  }

  // Also handle exploded labels
  overlayElements._labels = document.querySelectorAll('.exploded-label');
}

/**
 * Update overlay visibility based on current scroll progress.
 * Called on every scroll frame.
 * @param {number} progress - 0 to 1
 */
export function updateTextAnimations(progress) {
  for (const key of Object.keys(CHAPTERS)) {
    const el = overlayElements[key];
    if (!el) continue;

    const opacity = getOverlayOpacity(key, progress);
    el.style.opacity = opacity;

    // Subtle translate for cinematic feel
    if (opacity > 0 && opacity < 1) {
      const translateY = (1 - opacity) * 15;
      el.style.transform = `translateY(${translateY}px)`;
    } else if (opacity >= 1) {
      el.style.transform = 'translateY(0)';
    }
  }

  // Exploded labels — stagger their appearance
  if (overlayElements._labels) {
    const explodedCh = CHAPTERS.exploded;
    const labelStart = explodedCh.overlayIn;
    const labelEnd = explodedCh.overlayOut;

    overlayElements._labels.forEach((label, i) => {
      const staggerDelay = i * 0.015; // Slight stagger per label
      const labelProgress = (progress - labelStart - staggerDelay) / ((labelEnd - labelStart) * 0.5);
      const clamped = Math.max(0, Math.min(1, labelProgress));

      // Fade out near end
      const fadeOut = progress > labelEnd - 0.03
        ? Math.max(0, (labelEnd - progress) / 0.03)
        : 1;

      const finalOpacity = clamped * fadeOut;
      label.style.opacity = finalOpacity;
      label.style.transform = `translateY(${(1 - clamped) * 12}px)`;
    });
  }
}
