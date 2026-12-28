(() => {
  const mast = document.querySelector('.nav-mast');
  const links = [...mast.querySelectorAll('.mast-nav a[href^="#"]')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  const korean = document.documentElement.lang.startsWith('ko');
  const local = (ko, en) => korean ? ko : en;
  const root = document.documentElement;
  const language = mast.querySelector('.language-switch');
  const find = mast.querySelector('.folio-find');
  const text = el => el?.textContent.replace(/\s+/g, ' ').trim() || '';
  const el = (tag, label) => {
    const node = document.createElement(tag);
    if (label) node.textContent = label;
    return node;
  };
  let queued = false;
  let active;
  function refreshNav() {
    queued = false;
    const height = Math.ceil(mast.getBoundingClientRect().height);
    const end = root.scrollHeight - root.clientHeight;
    let current = sections[0];
    for (const section of sections) {
      if (section?.getBoundingClientRect().top <= height + 40) current = section;
    }
    if (end > 0 && window.scrollY >= end - 2) current = sections.at(-1);
    if (root.style.getPropertyValue('--portfolio-nav-height') !== height + 'px') {
      root.style.setProperty('--portfolio-nav-height', height + 'px');
    }
    mast.style.setProperty('--read', end > 0 ? Math.min(Math.max(scrollY / end, 0), 1) : 0);
    if (active !== current) {
      active = current;
      for (const link of links) {
        if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }
  }
  const queueNav = () => {
    if (!queued) { queued = true; requestAnimationFrame(refreshNav); }
  };
  if ('ResizeObserver' in window) {
    const sizes = new ResizeObserver(queueNav);
    sizes.observe(mast);
    sizes.observe(document.querySelector('.page-shell'));
  }
  window.addEventListener('scroll', queueNav, {passive: true});
  window.addEventListener('resize', queueNav);
  refreshNav();

  function restoreTarget() {
    const node = document.getElementById(location.hash.slice(1));
    if (node?.classList.contains('patent-family')) node.querySelector('details').open = true;
    queueNav();
  }
  window.addEventListener('hashchange', restoreTarget);
  restoreTarget();
  // Preserve a deep link, or the section currently being read, across languages.
  language.addEventListener('click', () => {
    const node = document.getElementById(location.hash.slice(1));
    const visible = node && node.getBoundingClientRect().bottom > mast.offsetHeight &&
      node.getBoundingClientRect().top < innerHeight;
    language.hash = visible && node.closest('main') && node !== document.querySelector('main')
      ? location.hash : (active === sections[0] ? '' : active.id);
  });

  function installIndex() {
    const dialog = el('dialog');
    dialog.id = 'folio-index';
    if (!find || !dialog.showModal) return;
    dialog.setAttribute('aria-labelledby', 'index-name');
    const header = el('header');
    const title = el('h2', local('목차와 검색', 'Contents and search'));
    title.id = 'index-name';
    const close = el('button', '×');
    close.type = 'button';
    close.setAttribute('aria-label', local('닫기', 'Close'));
    header.append(title, close);
    const input = el('input');
    input.type = 'search';
    input.autocomplete = 'off';
    input.placeholder = local('프로젝트, 논문, 특허 번호 검색', 'Find projects, papers or patent numbers');
    input.setAttribute('aria-label', input.placeholder);
    const status = el('p');
    status.setAttribute('role', 'status');
    const list = el('div');
    list.className = 'index-list';
    dialog.append(header, input, status, list);
    document.body.append(dialog);
    const normalize = str => str.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
    const sectionNames = new Map(sections.map((section,i) => [section.id, text(links[i])]));
    const index = [];
    const areas = document.querySelectorAll('main > section, #prototype, #overview');
    for (const area of areas) {
      const name = sectionNames.get(area.id) || text(area.querySelector('h2'));
      const headline = area.id === 'prototype' ? name + local(' · 초기 시연',' · Prototype') : name;
      const caption = area.id === 'introduction' ? text(area.querySelector('.intro-copy'))
        : area.id === 'contact' || area.id === 'prototype' ? text(area) : '';
      index.push({id:area.id, title:headline, group:'', search:normalize(headline + ' ' + caption)});
      for (const row of area.querySelectorAll('.ledger-row, .patent-family, .coverage-card, article, .career-summary > li, .photo-gallery > li')) {
        if (row.closest('main > section, #prototype, #overview') !== area) continue;
        const anchor = row.closest('[id]');
        const title = text(row.querySelector('.pf-title, strong, h3, h4, figcaption')) || text(row).slice(0,90);
        const date = text(row.querySelector('time, .career-date, :scope > span:first-child'));
        const group = [name, date].filter(Boolean).join(' · ');
        index.push({id: anchor.id, title, group, search: normalize(group + ' ' + text(row))});
      }
    }
    function render() {
      const words = input.value.split(/\s+/).map(normalize).filter(Boolean);
      const rows = index.filter(row => words.length ? words.every(w => row.search.includes(w)) : !row.group);
      list.classList.toggle('index-grid', !words.length);
      status.textContent = !words.length ? local('바로 이동', 'Jump to section')
        : rows.length ? local('검색 결과 ' + rows.length + '건', rows.length + ' results')
        : local('일치하는 항목이 없습니다. 다른 검색어를 입력해 보세요.', 'No matches. Try another search.');
      list.replaceChildren();
      for (const row of rows) {
        const link = el('a');
        link.href = '#' + row.id;
        if (row.group) link.append(el('small', row.group));
        else if (row.id === active.id && !words.length) link.setAttribute('aria-current','location');
        link.append(el('span', row.title));
        list.append(link);
      }
      list.scrollTop = 0;
    }
    function open(keyboard) {
      input.value = '';
      render();
      dialog.showModal();
      if (keyboard || !matchMedia('(pointer: coarse)').matches) input.focus();
    }
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    });
    input.addEventListener('input', render);
    dialog.addEventListener('keydown', e => {
      if (e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target === input && e.key === 'Enter') {
        e.preventDefault();
        list.firstElementChild?.click();
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const down = e.key === 'ArrowDown';
        const next = e.target === input ? (down ? list.firstElementChild : list.lastElementChild)
          : list.contains(e.target) ? (down ? e.target.nextElementSibling : e.target.previousElementSibling) || input : null;
        if (next) { e.preventDefault(); next.focus(); }
      }
    });
    list.addEventListener('click', e => {
      const link = e.target.closest('a');
      if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      e.preventDefault();
      dialog.close();
      if (location.hash !== link.hash) location.hash = link.hash;
      restoreTarget();
      const main = target.querySelector(':scope > details > summary') || target;
      if (main === target && !main.hasAttribute('tabindex')) main.tabIndex = -1;
      main.focus({preventScroll:true});
      target.scrollIntoView({block:'start', inline:'nearest', behavior:'instant'});
    });
    find.addEventListener('click', e => open(e.detail === 0));
    find.setAttribute('aria-keyshortcuts', 'Control+k Meta+k');
    find.title = local('목차와 검색', 'Contents and search') + ' (Ctrl / ⌘ K)';
    document.addEventListener('keydown', e => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k' ||
        e.isComposing || e.altKey || e.shiftKey || document.querySelector('dialog[open]') ||
        e.target.closest('input, textarea, select, [contenteditable]')) return;
      e.preventDefault();
      open(true);
    });
    find.hidden = false;
    queueNav();
  }
  installIndex();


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
