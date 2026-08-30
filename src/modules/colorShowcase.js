/**
 * Color Showcase
 * Interactive color picker for the product section,
 * allowing users to see different headphone color variants.
 */

export function initColorShowcase() {
  const container = document.getElementById('color-showcase');
  if (!container) return;

  const swatches = container.querySelectorAll('.color-swatch');
  const colorLabel = container.querySelector('.color-showcase__current');
  const showcaseImage = container.querySelector('.color-showcase__product-img');

  if (!swatches.length) return;

  const colorStyles = {
    Black: { filter: 'none', bg: '#1a1a1a' },
    Silver: { filter: 'brightness(1.5) contrast(0.9) grayscale(0.85)', bg: '#c0c0c0' },
    Blue: { filter: 'hue-rotate(185deg) saturate(1.4) brightness(0.9)', bg: '#2e4057' }
  };

  swatches.forEach((swatch) => {
    swatch.addEventListener('click', () => {
      // Remove active state
      swatches.forEach((s) => {
        s.classList.remove('is-active');
        s.setAttribute('aria-checked', 'false');
        s.setAttribute('tabindex', '-1');
      });
      swatch.classList.add('is-active');
      swatch.setAttribute('aria-checked', 'true');
      swatch.setAttribute('tabindex', '0');

      const colorName = swatch.getAttribute('data-color-name') || 'Black';

      // Update label
      if (colorLabel) {
        colorLabel.style.opacity = '0';
        setTimeout(() => {
          colorLabel.textContent = colorName;
          colorLabel.style.opacity = '1';
        }, 150);
      }

      // Animate image transition
      if (showcaseImage) {
        showcaseImage.style.opacity = '0.3';
        showcaseImage.style.transform = 'scale(0.97)';
        setTimeout(() => {
          const config = colorStyles[colorName] || colorStyles.Black;
          showcaseImage.style.filter = config.filter;
          showcaseImage.style.opacity = '1';
          showcaseImage.style.transform = 'scale(1)';
        }, 180);
      }
    });
  });

  // Keyboard accessibility
  swatches.forEach((swatch) => {
    swatch.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        swatch.click();
      }
    });
  });
}
