/**
 * Loading Screen
 * Shows preload progress and reveals the site.
 */

export function updateLoadingProgress(loaded, total) {
  const bar = document.getElementById('loading-bar');
  const percent = document.getElementById('loading-percent');

  if (!bar || !percent) return;

  const pct = Math.round((loaded / total) * 100);
  bar.style.width = pct + '%';
  percent.textContent = pct + '%';
}

export function hideLoadingScreen() {
  const screen = document.getElementById('loading-screen');
  if (!screen) return;

  // Small delay for polish
  setTimeout(() => {
    screen.classList.add('is-hidden');

    // Remove from DOM after transition
    setTimeout(() => {
      screen.remove();
    }, 1000);
  }, 300);
}
