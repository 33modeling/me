(() => {
  const root = document.documentElement;
  const key = 'minsookim.theme';
  try {
    if (localStorage.getItem(key) === 'light') root.dataset.theme = 'light';
  } catch {}
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('.theme-toggle');
    if (!button) return;
    function render() {
      const dark = root.dataset.theme === 'dark';
      button.setAttribute('aria-pressed', String(dark));
      button.textContent = dark ? '☀︎' : '☾';
    }
    render();
    button.hidden = false;
    button.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      render();
      try { localStorage.setItem(key, root.dataset.theme); } catch {}
    });
  });
})();
