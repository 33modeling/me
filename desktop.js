(() => {
  const root = document.documentElement;
  const desktop = matchMedia('screen and (min-width: 1024px) and (pointer: fine)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const ko = root.lang.startsWith('ko');

  function attachPlayer(container, toggle) {
    const video = container?.querySelector('video');
    const button = container?.querySelector(toggle);
    if (!video || !button) return;
    const expand = container.querySelector('.demo-expand');
    let paused = reduce.matches;
    let visible = false;
    const label = expand ? (ko ? '시연 영상' : 'demo') : (ko ? '영상' : 'video');

    function reflectPlayback() {
      const action = video.paused ? (ko ? '재생' : 'Play') : (ko ? '일시 정지' : 'Pause');
      button.title = ko ? label + ' ' + action : action + ' ' + label;
      button.setAttribute('aria-label', button.title);
      button.toggleAttribute('data-paused', video.paused);
    }
    function syncPlayback() {
      if (document.hidden || !visible || paused) {
        video.pause();
      } else {
        video.muted = true;
        video.play().catch(reflectPlayback);
      }
      reflectPlayback();
    }
    if (expand) {
      // The first 66 frames at 24 fps show the installation and a close-up.
      const caption = container.querySelector('figcaption');
      const labels = Array.from(caption.querySelectorAll('[data-action]'), node => ({
        node, location: node.textContent, action: node.dataset.action
      }));
      let showingLocation;
      function describeFrame() {
        const atLocation = video.currentTime < 2.75;
        if (atLocation === showingLocation) return;
        showingLocation = atLocation;
        caption.toggleAttribute('data-location', atLocation);
        for (const label of labels) {
          label.node.textContent = atLocation ? label.location : label.action;
        }
      }
      describeFrame();
      video.addEventListener('timeupdate', describeFrame);
      video.addEventListener('seeked', describeFrame);
    }
    if (expand && (video.requestFullscreen || video.webkitEnterFullscreen)) {
      expand.hidden = false;
      expand.addEventListener('click', async () => {
        video.controls = true;
        try {
          if (video.requestFullscreen && document.fullscreenEnabled) await video.requestFullscreen();
          else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
          else expand.hidden = true;
        } catch {
          expand.hidden = true;
        }
      });
      document.addEventListener('fullscreenchange', () => {
        if (!document.fullscreenElement) video.controls = false;
      });
      video.addEventListener('webkitendfullscreen', () => { video.controls = false; });
    }
    video.controls = false;
    button.hidden = false;
    video.addEventListener('play', reflectPlayback);
    video.addEventListener('pause', reflectPlayback);
    video.addEventListener('error', () => {
      button.hidden = true;
      if (expand) expand.hidden = true;
    });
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
      const threshold = expand ? 0.5 : 0;
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio >= threshold;
        syncPlayback();
      }, {threshold}).observe(video);
    } else {
      visible = true;
      syncPlayback();
    }
  }
  attachPlayer(document.querySelector('.showreel'), '.motion-toggle');
  attachPlayer(document.querySelector('.prototype-film'), '.demo-toggle');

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
