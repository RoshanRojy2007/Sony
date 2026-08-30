/**
 * Micro Interactions
 * Premium hover effects, magnetic buttons, parallax, and transitions.
 */

export function initMicroInteractions() {
  initMagneticButtons();
  initParallaxFeatureImages();
  initCTAReveal();
  initSmoothAnchors();
  initImageTilt();
}

/** Magnetic hover — buttons pull toward the cursor */
function initMagneticButtons() {
  const buttons = document.querySelectorAll('.btn, .nav-cta, .footer-cta');
  
  // Don't run on touch devices
  if ('ontouchstart' in window) return;

  buttons.forEach((btn) => {
    const strength = 0.3;

    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      btn.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
      btn.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
      setTimeout(() => { btn.style.transition = ''; }, 500);
    });
  });
}

/** Parallax effect on feature section images (optimized with requestAnimationFrame) */
function initParallaxFeatureImages() {
  const wraps = document.querySelectorAll('.feature-section__img-wrap');
  if (!wraps.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      entry.target._isInView = entry.isIntersecting;
    });
  }, { threshold: 0.1 });

  wraps.forEach((wrap) => {
    wrap._isInView = false;
    observer.observe(wrap);
  });

  // Use passive scroll with throttled raf
  let isTicking = false;
  window.addEventListener('scroll', () => {
    if (!isTicking) {
      isTicking = true;
      requestAnimationFrame(() => {
        const vh = window.innerHeight;
        wraps.forEach((wrap) => {
          if (!wrap._isInView) return;
          const rect = wrap.getBoundingClientRect();
          const offset = ((rect.top + rect.height * 0.5) - vh * 0.5) * 0.05;
          const img = wrap.querySelector('.feature-section__img');
          if (img) {
            img.style.transform = `translate3d(0, ${offset}px, 0) scale(1.04)`;
          }
        });
        isTicking = false;
      });
    }
  }, { passive: true });
}

/** CTA section reveal with scale + fade */
function initCTAReveal() {
  const ctaSection = document.querySelector('.cta-section');
  if (!ctaSection) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          ctaSection.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  observer.observe(ctaSection);
}

/** Smooth scroll for all anchor links */
function initSmoothAnchors() {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href === '#') return;

      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

/** Subtle 3D tilt on feature images */
function initImageTilt() {
  if ('ontouchstart' in window) return;
  
  const wraps = document.querySelectorAll('.feature-section__img-wrap');
  
  wraps.forEach((wrap) => {
    wrap.addEventListener('mousemove', (e) => {
      const rect = wrap.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      
      wrap.style.transform = `perspective(1000px) rotateY(${x * 4}deg) rotateX(${-y * 4}deg)`;
    });
    
    wrap.addEventListener('mouseleave', () => {
      wrap.style.transform = '';
      wrap.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
      setTimeout(() => { wrap.style.transition = ''; }, 600);
    });
  });
}
