(() => {
  const root = document.documentElement;
  const desktop = matchMedia('screen and (min-width: 1024px) and (pointer: fine)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const video = document.querySelector('.showreel video');
  const button = document.querySelector('.showreel button');
  const ko = root.lang.startsWith('ko');
  let paused = reduce.matches;
  let visible = false;

  // Keep the poster and the original link usable if autoplay is unavailable.
  function reflectPlayback() {
    const play = ko ? '영상 재생' : 'Play video';
    const pause = ko ? '영상 일시 정지' : 'Pause video';
    button.title = video.paused ? play : pause;
    button.setAttribute('aria-label', button.title);
    button.toggleAttribute('data-paused', video.paused);
  }
  function syncPlayback() {
    if (document.hidden || !visible || paused) {
      video.pause();
      reflectPlayback();
      return;
    }
    video.muted = true;
    video.play().catch(reflectPlayback);
    reflectPlayback();
  }
  if (video && button) {
    button.hidden = false;
    video.addEventListener('play', reflectPlayback);
    video.addEventListener('pause', reflectPlayback);
    video.addEventListener('error', () => { button.hidden = true; });
    button.addEventListener('click', () => {
      paused = !video.paused;
      syncPlayback();
    });
    reduce.addEventListener('change', () => {
      paused = reduce.matches;
      syncPlayback();
    });
    document.addEventListener('visibilitychange', syncPlayback);
    reflectPlayback();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        syncPlayback();
      }).observe(video);
    } else {
      visible = true;
      syncPlayback();
    }
  }

  function mount() {
    const header = document.querySelector('.nav-mast');
    const returnLink = document.querySelector('.section-return');
    const menuHash = returnLink?.hash;
    if (returnLink) returnLink.hash = '#introduction';
    function progress() {
      const span = root.scrollHeight - root.clientHeight;
      header.toggleAttribute('data-away', scrollY > 460);
      header.style.setProperty('--read', span > 0 ? Math.min(Math.max(scrollY / span, 0), 1) : 0);
    }
    window.addEventListener('scroll', progress, {passive: true});
    window.addEventListener('resize', progress);
    progress();
    const reveals = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        reveals.unobserve(entry.target);
        if (!reduce.matches) entry.target.classList.add('folio-arrive');
      }
    });
    document.querySelectorAll('.career-summary > li, .section-lead, .profile-heading, .coverage-card, .patent-family, .ledger-row, .contact-section').forEach(item => reveals.observe(item));
    return () => {
      window.removeEventListener('scroll', progress);
      window.removeEventListener('resize', progress);
      if (returnLink) returnLink.hash = menuHash;
      reveals.disconnect();
      header.style.removeProperty('--read');
      header.removeAttribute('data-away');
      document.querySelectorAll('.folio-arrive').forEach(el => el.classList.remove('folio-arrive'));
    };
  }
  let dispose;
  function update() {
    dispose?.();
    dispose = desktop.matches ? mount() : null;
  }
  desktop.addEventListener('change', update);
  update();
})();
