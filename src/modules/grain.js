/**
 * Grain Texture
 * Adds subtle film grain effect to the page for a cinematic look.
 * Uses CSS-based noise texture (no canvas needed for performance).
 */

export function initGrain() {
  const grain = document.createElement('div');
  grain.className = 'grain-overlay';
  grain.setAttribute('aria-hidden', 'true');
  document.body.appendChild(grain);
}
