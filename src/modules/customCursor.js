/**
 * Custom Cursor
 * Premium dot-ring cursor with magnetic hover effects
 * on interactive elements.
 */

export function initCustomCursor() {
  // Don't init on touch devices
  if ('ontouchstart' in window || navigator.maxTouchPoints > 0) return;

  const cursor = document.createElement('div');
  cursor.className = 'custom-cursor';
  cursor.innerHTML = `
    <div class="custom-cursor__dot"></div>
    <div class="custom-cursor__ring"></div>
  `;
  document.body.appendChild(cursor);

  const dot = cursor.querySelector('.custom-cursor__dot');
  const ring = cursor.querySelector('.custom-cursor__ring');

  let mouseX = 0, mouseY = 0;
  let ringX = 0, ringY = 0;
  let dotX = 0, dotY = 0;
  let isHovering = false;
  let isHidden = false;

  // Track mouse position
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    if (isHidden) {
      isHidden = false;
      cursor.style.opacity = '1';
    }
  });

  // Hide when mouse leaves
  document.addEventListener('mouseleave', () => {
    isHidden = true;
    cursor.style.opacity = '0';
  });

  // Hover effects for interactive elements
  const interactiveSelectors = 'a, button, .btn, .nav-cta, .feature-section__img-wrap, [role="menuitem"]';

  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(interactiveSelectors)) {
      isHovering = true;
      ring.classList.add('is-hovering');
      dot.classList.add('is-hovering');
    }
  });

  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(interactiveSelectors)) {
      isHovering = false;
      ring.classList.remove('is-hovering');
      dot.classList.remove('is-hovering');
    }
  });

  // Mouse down/up feedback
  document.addEventListener('mousedown', () => {
    ring.classList.add('is-clicking');
  });

  document.addEventListener('mouseup', () => {
    ring.classList.remove('is-clicking');
  });

  // Animation loop
  function animate() {
    // Dot follows mouse instantly
    dotX += (mouseX - dotX) * 0.5;
    dotY += (mouseY - dotY) * 0.5;

    // Ring follows with smooth lag
    const ringSpeed = isHovering ? 0.15 : 0.12;
    ringX += (mouseX - ringX) * ringSpeed;
    ringY += (mouseY - ringY) * ringSpeed;

    dot.style.transform = `translate(${dotX}px, ${dotY}px) translate(-50%, -50%)`;
    ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;

    requestAnimationFrame(animate);
  }

  animate();

  // Hide default cursor
  document.documentElement.classList.add('has-custom-cursor');
}
