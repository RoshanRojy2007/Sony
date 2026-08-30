/**
 * Modals Module
 * Handles Buy Now Checkout Modal and Compare Models Comparison Modal.
 */

export function initModals() {
  initCheckoutModal();
  initCompareModal();
}

/**
 * Checkout / Buy Now Modal
 */
function initCheckoutModal() {
  const modal = document.getElementById('checkout-modal');
  if (!modal) return;

  const openBtns = document.querySelectorAll('a[href="#buy"], .btn-buy-trigger, #nav-buy-btn, #hero-buy-btn, #final-buy-btn, #cta-buy-btn');
  const closeBtn = modal.querySelector('.modal-close');
  const backdrop = modal.querySelector('.modal-backdrop');
  const colorBtns = modal.querySelectorAll('.modal-color-option');
  const qtyMinus = modal.querySelector('#qty-minus');
  const qtyPlus = modal.querySelector('#qty-plus');
  const qtyInput = modal.querySelector('#qty-input');
  const totalPriceEl = modal.querySelector('#modal-total-price');
  const form = modal.querySelector('#checkout-form');
  const successState = modal.querySelector('#checkout-success');

  const BASE_PRICE = 149.99;
  let currentQty = 1;

  function updatePrice() {
    if (totalPriceEl) {
      totalPriceEl.textContent = `$${(BASE_PRICE * currentQty).toFixed(2)}`;
    }
  }

  function openModal(e) {
    if (e) e.preventDefault();
    modal.classList.add('is-active');
    document.body.classList.add('modal-open');
    if (form) form.style.display = 'block';
    if (successState) successState.style.display = 'none';
  }

  function closeModal() {
    modal.classList.remove('is-active');
    document.body.classList.remove('modal-open');
  }

  openBtns.forEach((btn) => {
    btn.addEventListener('click', openModal);
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (backdrop) backdrop.addEventListener('click', closeModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-active')) {
      closeModal();
    }
  });

  // Color selection in modal
  colorBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      colorBtns.forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
    });
  });

  // Quantity controls
  if (qtyMinus && qtyPlus && qtyInput) {
    qtyMinus.addEventListener('click', () => {
      if (currentQty > 1) {
        currentQty--;
        qtyInput.textContent = currentQty;
        updatePrice();
      }
    });

    qtyPlus.addEventListener('click', () => {
      if (currentQty < 10) {
        currentQty++;
        qtyInput.textContent = currentQty;
        updatePrice();
      }
    });
  }

  // Checkout submit simulation
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Processing...';
      }

      setTimeout(() => {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Complete Order';
        }
        form.style.display = 'none';
        if (successState) successState.style.display = 'block';
      }, 800);
    });
  }
}

/**
 * Compare Models Modal
 */
function initCompareModal() {
  const modal = document.getElementById('compare-modal');
  if (!modal) return;

  const openBtns = document.querySelectorAll('#cta-compare-btn, .btn-compare-trigger');
  const closeBtn = modal.querySelector('.modal-close');
  const backdrop = modal.querySelector('.modal-backdrop');

  function openModal(e) {
    if (e) e.preventDefault();
    modal.classList.add('is-active');
    document.body.classList.add('modal-open');
  }

  function closeModal() {
    modal.classList.remove('is-active');
    document.body.classList.remove('modal-open');
  }

  openBtns.forEach((btn) => {
    btn.addEventListener('click', openModal);
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (backdrop) backdrop.addEventListener('click', closeModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-active')) {
      closeModal();
    }
  });
}
