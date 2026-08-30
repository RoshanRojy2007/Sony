/**
 * Sony WH-CH720N — Main Application
 * Orchestrates the cinematic scroll-driven product experience.
 */

import './styles/index.css';

import { inject } from '@vercel/analytics';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { ImageSequence } from './modules/imageSequence.js';
import { FRAME_COUNT, getFrameForProgress } from './modules/scrollTimeline.js';
import { initTextAnimations, updateTextAnimations } from './modules/textAnimations.js';
import { initNavigation } from './modules/navigation.js';
import { updateLoadingProgress, hideLoadingScreen } from './modules/loadingScreen.js';
import { initFeatureSections } from './modules/featureSections.js';
import { initMicroInteractions } from './modules/microInteractions.js';
import { initSpecsGrid } from './modules/specsGrid.js';
import { initColorShowcase } from './modules/colorShowcase.js';
import { initGrain } from './modules/grain.js';
import { initModals } from './modules/modals.js';
import { initFAQ } from './modules/faq.js';

// Initialize Vercel Web Analytics
inject();

gsap.registerPlugin(ScrollTrigger);

// ------------------------------------------------
// CONFIG
// ------------------------------------------------
const FRAME_PATH_TEMPLATE = '/frames/ezgif-frame-{INDEX}.jpg';

function getFramePath(index) {
  const num = String(index + 1).padStart(3, '0');
  return FRAME_PATH_TEMPLATE.replace('{INDEX}', num);
}

// ------------------------------------------------
// REDUCED MOTION FALLBACK
// ------------------------------------------------
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ------------------------------------------------
// INIT
// ------------------------------------------------
async function init() {
  // 1. Initialize film grain & navigation & modals
  initGrain();
  initNavigation();
  initModals();
  initFAQ();

  // 2. Handle reduced motion
  if (prefersReducedMotion) {
    initReducedMotionFallback();
    return;
  }

  // 3. Initialize canvas + image sequence
  const canvas = document.getElementById('product-canvas');
  if (!canvas) {
    console.error('Product canvas not found');
    return;
  }

  const sequence = new ImageSequence(canvas, {
    frameCount: FRAME_COUNT,
    getFramePath: getFramePath,
    onProgress: (loaded, total) => {
      updateLoadingProgress(loaded, total);
    },
    onComplete: () => {
      startExperience(sequence);
    },
  });

  // Size canvas before loading
  sequence.resize();

  // Start preloading
  await sequence.preload();
}

function startExperience(sequence) {
  // Hide loading screen
  hideLoadingScreen();

  // Show first frame
  sequence.setFrame(0);

  // Initialize text overlays
  initTextAnimations();

  // Set hero overlay visible immediately
  const heroOverlay = document.getElementById('hero-overlay');
  if (heroOverlay) {
    heroOverlay.style.opacity = '1';
    heroOverlay.style.transform = 'translateY(0)';
  }

  // 4. Setup Lenis smooth scroll (optimized for 60-120fps on desktop and mobile)
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  const lenis = new Lenis({
    duration: isTouchDevice ? 0.7 : 0.9,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    smoothWheel: true,
    syncTouch: true,
    wheelMultiplier: 1.0,
    touchMultiplier: 1.0,
  });

  window.__lenis = lenis;

  // Connect Lenis to GSAP ScrollTrigger
  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(500, 33);

  // 5. Setup ScrollTrigger for the cinematic sequence
  const scrollStory = document.querySelector('.scroll-story');
  if (!scrollStory) return;

  let lastFrame = -1;

  ScrollTrigger.create({
    trigger: scrollStory,
    start: 'top top',
    end: 'bottom bottom',
    scrub: isTouchDevice ? 0.1 : 0.25, // Snappy touch response without lag
    onUpdate: (self) => {
      const progress = self.progress;

      // Update frame (only if changed)
      const frameIndex = getFrameForProgress(progress);
      if (frameIndex !== lastFrame) {
        lastFrame = frameIndex;
        sequence.setFrame(frameIndex);
      }

      // Update text overlays
      updateTextAnimations(progress);
    },
  });

  // 6. Initialize feature sections, specs, color showcase, micro-interactions
  initFeatureSections();
  initSpecsGrid();
  initColorShowcase();
  initMicroInteractions();

  // 7. Setup skip animation button
  initSkipButton(lenis, scrollStory);

  // 8. Refresh ScrollTrigger after everything is set up
  ScrollTrigger.refresh();
}

/**
 * Skip Animation — smoothly scrolls past the cinematic section
 */
function initSkipButton(lenis, scrollStory) {
  const skipBtn = document.getElementById('skip-animation-btn');
  if (!skipBtn || !scrollStory) return;

  skipBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.getElementById('features') || document.getElementById('feature-nc');
    if (target) {
      if (lenis) {
        lenis.scrollTo(target, {
          duration: 1.4,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        });
      } else {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  });

  // Keep button visible during the scroll animation, hide once past the scroll story
  ScrollTrigger.create({
    trigger: scrollStory,
    start: 'top top',
    end: 'bottom 85%',
    onEnter: () => skipBtn.classList.remove('is-hidden'),
    onLeave: () => skipBtn.classList.add('is-hidden'),
    onEnterBack: () => skipBtn.classList.remove('is-hidden'),
    onLeaveBack: () => skipBtn.classList.remove('is-hidden'),
  });
}

/**
 * Reduced motion fallback — shows a static experience
 */
function initReducedMotionFallback() {
  hideLoadingScreen();

  // Show hero overlay
  const heroOverlay = document.getElementById('hero-overlay');
  if (heroOverlay) {
    heroOverlay.style.opacity = '1';
  }

  // Hide skip button (not needed without animation)
  const skipBtn = document.getElementById('skip-animation-btn');
  if (skipBtn) skipBtn.style.display = 'none';

  // Show a static frame on canvas
  const canvas = document.getElementById('product-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const parent = canvas.parentElement;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = parent.clientWidth * dpr;
    canvas.height = parent.clientHeight * dpr;
    canvas.style.width = parent.clientWidth + 'px';
    canvas.style.height = parent.clientHeight + 'px';

    const img = new Image();
    img.onload = () => {
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const canvasRatio = canvas.width / canvas.height;
      let drawW, drawH, drawX, drawY;

      if (canvasRatio > imgRatio) {
        drawW = canvas.width;
        drawH = canvas.width / imgRatio;
        drawX = 0;
        drawY = (canvas.height - drawH) / 2;
      } else {
        drawH = canvas.height;
        drawW = canvas.height * imgRatio;
        drawX = (canvas.width - drawW) / 2;
        drawY = 0;
      }

      ctx.drawImage(img, drawX, drawY, drawW, drawH);
    };
    img.src = getFramePath(0);
  }

  // Make scroll story not pinned
  const scrollStory = document.querySelector('.scroll-story');
  if (scrollStory) {
    scrollStory.style.height = '100vh';
  }

  // Initialize features and interactions
  initFeatureSections();
  initSpecsGrid();
  initColorShowcase();
  initMicroInteractions();
}

// Start
document.addEventListener('DOMContentLoaded', init);
