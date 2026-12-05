(() => {
  const mobileMenuPreview = new URLSearchParams(location.search).get('menu') === 'mobile';
  if (mobileMenuPreview) {
    const extraLink = document.querySelector('header .navlinks a[href="#kunden"]')?.cloneNode(true);
    if (extraLink) {
      extraLink.classList.add('mobile-menu-extra');
      document.querySelector('header .mobile-section-nav')?.append(extraLink);
    }
  }

  const header = document.querySelector('body > header');
  if (!header) return;
  const pagePath = path => path.replace(/index\.html$/, '');
  const groups = [...header.querySelectorAll('nav')].map(menu =>
    [...menu.querySelectorAll('a[href]')].flatMap(link => {
      const url = new URL(link.href);
      if (url.origin !== location.origin || pagePath(url.pathname) !== pagePath(location.pathname) || !url.hash || link.getAttribute('aria-current') === 'page') return [];
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      return target ? [{link, target}] : [];
    })
  ).filter(group => group.length);
  let frame = 0;
  let requested = location.hash;
  function layoutTop(target) {
    let top = 0;
    for (let node = target; node; node = node.offsetParent) top += node.offsetTop;
    return top - window.scrollY;
  }
  function update() {
    frame = 0;
    const edge = header.getBoundingClientRect().bottom + 44;
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
    for (const group of groups) {
      let active;
      let nearest = -Infinity;
      for (const item of group) {
        const top = layoutTop(item.target);
        if ((top <= edge || atBottom && top < window.innerHeight) && top > nearest) {
          active = item;
          nearest = top;
        }
      }
      const selected = group.find(item => item.link.hash === requested);
      if (selected) active = selected;
      for (const item of group) {
        if (item === active) item.link.setAttribute('aria-current', 'location');
        else item.link.removeAttribute('aria-current');
      }
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function updateHeaderHeight() {
    document.documentElement.style.setProperty('--preview-header-height', Math.ceil(header.getBoundingClientRect().height + 16) + 'px');
    schedule();
  }
  updateHeaderHeight();
  if ('ResizeObserver' in window) new ResizeObserver(updateHeaderHeight).observe(header);
  window.addEventListener('resize', updateHeaderHeight);
  window.addEventListener('scroll', schedule, {passive:true});
  function selectAnchor() {
    requested = location.hash;
    schedule();
  }
  function trackScroll(event) {
    if (event.target instanceof Element && event.target.closest('.mobile-menu-toggle, .mobile-menu-panel')) return;
    requested = '';
    schedule();
  }
  window.addEventListener('hashchange', selectAnchor);
  for (const event of ['touchmove', 'wheel', 'keydown', 'pointerdown']) {
    window.addEventListener(event, trackScroll, {passive:true});
  }
  for (const group of groups) {
    for (const {link} of group) link.addEventListener('click', () => {
      requested = link.hash;
      schedule();
    });
  }
  window.addEventListener('pageshow', schedule);

  // The opt-in preview follows internal links and uses the existing navigation.
  if (mobileMenuPreview) {
    document.addEventListener('DOMContentLoaded', () => {
      const row = header.querySelector(':scope > .wrap:first-child') || header;
      const menus = [...header.querySelectorAll('.primary-nav, .section-nav, .mobile-section-nav')];
      const lang = document.documentElement.lang;
      const languageIndex = ['en', 'fr', 'hr'].indexOf(lang);
      const labels = {
        de: ['Menü öffnen', 'Menü schließen'],
        en: ['Open menu', 'Close menu'],
        fr: ['Ouvrir le menu', 'Fermer le menu'],
        hr: ['Otvori izbornik', 'Zatvori izbornik']
      }[lang];
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'mobile-menu-toggle';
      toggle.setAttribute('aria-controls', 'mobile-menu');
      const panel = document.createElement('div');
      panel.className = 'mobile-menu-panel';
      panel.id = 'mobile-menu';
      row.append(toggle);
      header.append(panel);

      const positions = menus.map(menu => {
        const marker = document.createComment('Navigation position');
        menu.before(marker);
        return marker;
      });
      function fillLegalMenu() {
        const menu = document.createElement('nav');
        menu.setAttribute('aria-label', window.TOMIC_TRANSLATIONS?.Hauptnavigation?.[languageIndex] || 'Hauptnavigation');
        for (const [label, target] of [
          ['Leistungen', '#leistungen'],
          ['Referenzen', '#referenzen'],
          ['Über uns & mehr', 'leistungen-und-betrieb.html'],
          ['Kontakt', '#kontakt']
        ]) {
          const link = document.createElement('a');
          const url = new URL(target.startsWith('#') ? 'index.html' + target : target, location.href);
          url.searchParams.set('menu', 'mobile');
          if (lang !== 'de') url.searchParams.set('lang', lang);
          link.href = url.href;
          link.textContent = window.TOMIC_TRANSLATIONS?.[label]?.[languageIndex] || label;
          menu.append(link);
        }
        panel.append(menu);
      }
      if (!menus.length) fillLegalMenu();

      function setOpen(open, restoreFocus = false) {
        panel.hidden = !open;
        toggle.textContent = open ? '×' : '☰';
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', labels[open ? 1 : 0]);
        if (restoreFocus) toggle.focus();
      }
      const mobile = matchMedia('(max-width: 680px)');
      function layout() {
        setOpen(false);
        header.classList.toggle('has-mobile-menu', mobile.matches);
        for (const [index, menu] of menus.entries()) {
          if (mobile.matches) panel.append(menu);
          else positions[index].after(menu);
        }
      }
      toggle.addEventListener('click', () => setOpen(panel.hidden));
      panel.addEventListener('click', event => {
        if (event.target.closest('a[href]')) setOpen(false, panel.contains(document.activeElement));
      });
      document.addEventListener('pointerdown', event => {
        if (!panel.hidden && !header.contains(event.target)) setOpen(false);
      });
      document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !panel.hidden) setOpen(false, true);
      });
      window.addEventListener('pageshow', event => {
        if (event.persisted) setOpen(false);
      });
      mobile.addEventListener('change', layout);
      layout();
    }, {once: true});
  }
})();
