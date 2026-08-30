/**
 * Navigation
 * Full-featured navigation with:
 * - Scroll-based background transition
 * - Mobile drawer menu with staggered reveal
 * - Active section tracking
 * - Scroll progress indicator
 */

export function initNavigation() {
  const nav = document.getElementById('site-nav');
  if (!nav) return;

  // ---- Scroll-based background ----
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;

    requestAnimationFrame(() => {
      if (window.scrollY > 80) {
        nav.classList.add('is-scrolled');
      } else {
        nav.classList.remove('is-scrolled');
      }
      ticking = false;
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---- Smooth scroll for anchor links ----
  nav.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href === '#' || href === '#buy') return;

      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        closeMobileMenu();
        if (window.__lenis) {
          window.__lenis.scrollTo(target, { duration: 1.2 });
        } else {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  // ---- Mobile Menu ----
  const menuToggle = document.getElementById('nav-menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = mobileMenu ? mobileMenu.querySelectorAll('.mobile-menu__link') : [];
  const mobileClose = document.getElementById('mobile-menu-close');
  let isMenuOpen = false;

  function openMobileMenu() {
    if (!mobileMenu || isMenuOpen) return;
    isMenuOpen = true;
    mobileMenu.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'true');

    // Stagger links
    mobileLinks.forEach((link, i) => {
      link.style.transitionDelay = `${0.05 + i * 0.05}s`;
    });

    // Focus trap
    requestAnimationFrame(() => {
      if (mobileClose) mobileClose.focus();
    });
  }

  function closeMobileMenu() {
    if (!mobileMenu || !isMenuOpen) return;
    isMenuOpen = false;
    mobileMenu.classList.remove('is-open');
    document.body.style.overflow = '';
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');

    mobileLinks.forEach((link) => {
      link.style.transitionDelay = '0s';
    });
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      if (isMenuOpen) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });
  }

  if (mobileClose) {
    mobileClose.addEventListener('click', closeMobileMenu);
  }

  // Close on ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isMenuOpen) {
      closeMobileMenu();
    }
  });

  // Close on menu link click
  mobileLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href === '#buy' || link.classList.contains('btn-buy-trigger')) {
        closeMobileMenu();
        return; // Handled by modal trigger
      }

      if (href && href !== '#') {
        e.preventDefault();
        closeMobileMenu();
        setTimeout(() => {
          const target = document.querySelector(href);
          if (target) {
            if (window.__lenis) {
              window.__lenis.scrollTo(target, { duration: 1.2 });
            } else {
              target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }
        }, 300);
      }
    });
  });

  // ---- Scroll Progress ----
  initScrollProgress();
}

function initScrollProgress() {
  const bar = document.getElementById('scroll-progress-bar');
  if (!bar) return;

  let ticking = false;

  const updateProgress = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = `${progress}%`;
  };

  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      updateProgress();
      ticking = false;
    });
  }, { passive: true });

  updateProgress();
}
