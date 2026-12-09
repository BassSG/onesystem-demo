/* Shared theme. Apply before paint, and keep controls in sync as shells mount. */
(() => {
  const key = 'onesystem.theme';
  const system = matchMedia('(prefers-color-scheme: dark)');
  const root = document.documentElement;
  const valid = value => ['system', 'light', 'dark'].includes(value) ? value : 'system';
  let preference = 'system';
  try { preference = valid(localStorage.getItem(key)); } catch {}
  const apply = () => {
    root.dataset.theme = preference === 'system' ? (system.matches ? 'dark' : 'light') : preference;
    document.querySelectorAll('os-theme select').forEach(select => { select.value = preference; });
  };
  apply();
  system.addEventListener('change', apply);
  window.addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return;
    preference = valid(event.newValue);
    apply();
  });
  customElements.define('os-theme', class extends HTMLElement {
    connectedCallback() {
      if (this.firstChild) return;
      const select = document.createElement('select');
      select.className = 'theme-select';
      select.setAttribute('aria-label', 'โหมดการแสดงผล');
      for (const [value, text] of [['system', 'ตามเครื่อง'], ['light', 'สว่าง'], ['dark', 'มืด']]) select.add(new Option(text, value));
      select.value = preference;
      select.addEventListener('change', () => {
        preference = valid(select.value);
        try { localStorage.setItem(key, preference); } catch {}
        apply();
      });
      this.append(select);
    }
  });
})();
