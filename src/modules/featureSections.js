/**
 * Feature Sections
 * IntersectionObserver-based scroll reveal for feature sections below the cinematic sequence.
 */

export function initFeatureSections() {
  const sections = document.querySelectorAll('.feature-section');
  if (!sections.length) return;

  // Reduced motion check
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    // Show all sections immediately
    sections.forEach((section) => section.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target); // Only trigger once
        }
      });
    },
    {
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px',
    }
  );

  sections.forEach((section) => observer.observe(section));
}
