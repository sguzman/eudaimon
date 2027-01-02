(() => {
  const key = 'eudaimon-theme';
  const valid = value => ['system', 'day', 'night'].includes(value);
  let mode = 'system';
  try {
    const saved = window.localStorage.getItem(key);
    if (valid(saved)) mode = saved;
  } catch {}

  function apply(value) {
    mode = valid(value) ? value : 'system';
    document.documentElement.dataset.theme = mode;
    const control = document.getElementById('theme-select');
    if (control) control.value = mode;
  }

  apply(mode);
  document.addEventListener('DOMContentLoaded', () => {
    const control = document.getElementById('theme-select');
    if (!control) return;
    control.value = mode;
    control.addEventListener('change', () => {
      apply(control.value);
      try { window.localStorage.setItem(key, mode); } catch {}
    });
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) apply(event.newValue);
  });
})();
