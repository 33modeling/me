(() => {
  const mast = document.querySelector('.nav-mast');
  const links = [...document.querySelectorAll('.mast-nav a[href^="#"]')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1))).filter(Boolean);
  let queued = false;
  const refreshNav = () => {
    queued = false;
    const height = mast?.getBoundingClientRect().height || 0;
    document.documentElement.style.setProperty('--portfolio-nav-height', `${Math.ceil(height)}px`);
    let active = sections[0];
    for (const section of sections) if (section.getBoundingClientRect().top <= height + 40) active = section;
    // The last section may be too short to reach the sticky header.
    const page = document.documentElement;
    if (sections.length && window.scrollY > 0 && window.scrollY + page.clientHeight >= page.scrollHeight - 2) {
      active = sections[sections.length - 1];
    }
    for (const link of links) {
      const selected = link.hash === `#${active?.id}`;
      if (selected && link.getAttribute('aria-current') !== 'location') {
        link.setAttribute('aria-current', 'location');
        if (matchMedia('(max-width: 1280px), (pointer: coarse)').matches) {
          const list = link.closest('ul');
          const box = link.getBoundingClientRect(), parent = list.getBoundingClientRect();
          if (box.left < parent.left || box.right > parent.right) list.scrollBy({left: box.left - parent.left - 12, behavior: 'instant'});
        }
      } else if (!selected) link.removeAttribute('aria-current');
    }
  };
  const queueNav = () => { if (!queued) { queued = true; requestAnimationFrame(refreshNav); } };
  if (mast && typeof ResizeObserver === 'function') new ResizeObserver(queueNav).observe(mast);
  window.addEventListener('scroll', queueNav, {passive: true});
  window.addEventListener('resize', queueNav, {passive: true});
  window.addEventListener('hashchange', queueNav);
  refreshNav();

  const korean = document.documentElement.lang.startsWith('ko');
  const nav = document.querySelector('.mast-nav');
  if (nav && links.length) {
    const list = nav.querySelector('ul'); list.id ||= 'portfolio-sections';
    const button = document.createElement('button'); button.type = 'button'; button.className = 'section-menu-toggle';
    button.textContent = korean ? '메뉴' : 'Menu'; button.setAttribute('aria-controls', list.id);
    const expand = value => {
      nav.classList.toggle('menu-expanded', value); button.setAttribute('aria-expanded', String(value));
      button.setAttribute('aria-label', korean ? (value ? '전체 메뉴 닫기' : '전체 메뉴 열기') : (value ? 'Close section menu' : 'Open section menu'));
      refreshNav();
    };
    button.addEventListener('click', () => expand(button.getAttribute('aria-expanded') !== 'true'));
    links.forEach(link => link.addEventListener('click', () => expand(false)));
    nav.addEventListener('keydown', event => { if (event.key === 'Escape') { expand(false); button.focus(); } });
    nav.append(button); expand(false);
  }

  document.querySelectorAll('.photo-gallery, .award-photos').forEach((gallery, i) => {
    const items = [...gallery.children];
    if (items.length < 2) return;
    gallery.id ||= `portfolio-gallery-${i + 1}`;
    const controls = document.createElement('div'); controls.className = 'gallery-controls';
    const count = document.createElement('span'); count.setAttribute('aria-live', 'polite'); count.setAttribute('aria-atomic', 'true');
    const buttons = document.createElement('div');
    const prev = document.createElement('button'), next = document.createElement('button');
    for (const button of [prev, next]) { button.type = 'button'; button.setAttribute('aria-controls', gallery.id); }
    prev.textContent = '‹'; next.textContent = '›';
    prev.setAttribute('aria-label', korean ? '이전 사진' : 'Previous photo');
    next.setAttribute('aria-label', korean ? '다음 사진' : 'Next photo');
    buttons.append(prev, next); controls.append(count, buttons); gallery.before(controls);
    const update = () => {
      const stride = items[0].getBoundingClientRect().width + (parseFloat(getComputedStyle(gallery).columnGap) || 0);
      const index = stride ? Math.min(items.length - 1, Math.max(0, Math.round(gallery.scrollLeft / stride))) : 0;
      count.textContent = `${korean ? '사진' : 'Photos'} ${index + 1} / ${items.length}`;
      prev.disabled = gallery.scrollLeft <= 2;
      next.disabled = gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 2;
    };
    const step = direction => {
      const stride = items[0].getBoundingClientRect().width + (parseFloat(getComputedStyle(gallery).columnGap) || 0);
      gallery.scrollBy({left: direction * stride, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    };
    prev.addEventListener('click', () => step(-1)); next.addEventListener('click', () => step(1));
    gallery.addEventListener('scroll', update, {passive: true});
    if (typeof ResizeObserver === 'function') new ResizeObserver(update).observe(gallery);
    update();
  });
})();
