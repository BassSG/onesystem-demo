/* LINE OA QR popup — เปิด/ปิดด้วยปุ่ม, พื้นหลัง และ Esc */
(() => {
  const modal = document.getElementById('line-oa-modal');
  if (!modal) return;

  const dialog = modal.querySelector('.line-oa-modal__dialog');
  const openers = Array.from(document.querySelectorAll('[data-line-open]'));
  const closers = Array.from(modal.querySelectorAll('[data-line-close]'));
  let lastFocus = null;

  const focusable = () => Array.from(dialog.querySelectorAll(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )).filter(el => el.offsetParent !== null || el === document.activeElement);

  const open = event => {
    event.preventDefault();
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('line-oa-open');
    openers.forEach(el => el.setAttribute('aria-expanded', 'true'));
    requestAnimationFrame(() => {
      const target = modal.querySelector('.line-oa-modal__close') || focusable()[0];
      if (target) target.focus();
    });
  };

  const close = () => {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('line-oa-open');
    openers.forEach(el => el.setAttribute('aria-expanded', 'false'));
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  };

  openers.forEach(el => el.addEventListener('click', open));
  closers.forEach(el => el.addEventListener('click', close));
  modal.addEventListener('click', event => {
    if (event.target === modal) close();
  });

  document.addEventListener('keydown', event => {
    if (modal.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== 'Tab') return;
    const items = focusable();
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
})();
