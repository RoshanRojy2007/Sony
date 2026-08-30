/**
 * Specs Grid
 * Animated number counters with IntersectionObserver triggers
 * for the technical specifications section.
 */

export function initSpecsGrid() {
  const grid = document.getElementById('specs-grid');
  if (!grid) return;

  const counters = grid.querySelectorAll('.spec-card__value[data-count-to]');
  const cards = grid.querySelectorAll('.spec-card');

  // Reduced motion check
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    // Show final values immediately
    counters.forEach((el) => {
      el.textContent = el.getAttribute('data-count-to');
    });
    cards.forEach((card) => card.classList.add('is-visible'));
    return;
  }

  // Observer for staggered card reveal + counter animation
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          // Reveal cards with stagger
          cards.forEach((card, i) => {
            setTimeout(() => {
              card.classList.add('is-visible');
            }, i * 120);
          });

          // Start counters
          counters.forEach((el) => {
            animateCounter(el);
          });

          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );

  observer.observe(grid);
}

function animateCounter(el) {
  const target = parseFloat(el.getAttribute('data-count-to'));
  const suffix = el.getAttribute('data-suffix') || '';
  const prefix = el.getAttribute('data-prefix') || '';
  const decimals = (target.toString().split('.')[1] || '').length;
  const duration = 2000;
  const startTime = performance.now();

  function easeOutExpo(t) {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easedProgress = easeOutExpo(progress);
    const currentValue = (target * easedProgress).toFixed(decimals);

    el.textContent = `${prefix}${currentValue}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}
