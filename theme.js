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
      const ko = root.lang === 'ko';
      button.title = dark ? (ko ? '라이트 모드로 전환' : 'Switch to light mode')
        : (ko ? '다크 모드로 전환' : 'Switch to dark mode');
      const outline = dark
        ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'
        : '<path d="M20 14a9 9 0 0 1-10-11A9 9 0 1 0 20 14Z"/>';
      button.innerHTML = '<svg width="21" height="21" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">' + outline + '</svg>';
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
