(() => {
  const serviceSelect = document.querySelector('#work');
  const requestedService = new URLSearchParams(location.search).get('leistung');
  const serviceOption = [...(serviceSelect?.options ?? [])]
    .find(option => option.dataset.leistung === requestedService);
  if (serviceOption) {
    serviceSelect.options[0].defaultSelected = false;
    serviceOption.defaultSelected = true;
    serviceOption.selected = true;
  }

  const extraLink = document.querySelector('header .navlinks a[href="#kunden"]')?.cloneNode(true);
  if (extraLink) {
    extraLink.classList.add('mobile-menu-extra');
    document.querySelector('header .mobile-section-nav')?.append(extraLink);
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

  // Reuse the page navigation in the mobile menu.
  document.addEventListener('DOMContentLoaded', () => {
    const row = header.querySelector(':scope > .wrap:first-child') || header;
    const menus = [...header.querySelectorAll('.primary-nav, .section-nav, .mobile-section-nav')];
    const lang = document.documentElement.lang;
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
    const mainMenu = menus[0];
    const contact = mainMenu?.querySelector('a[href$="#kontakt"], a[href$="#anfrage"]');
    const company = mainMenu?.querySelector('a[href*="leistungen-und-betrieb.html"], a[href="#unternehmen"]');
    const services = header.querySelector('.section-nav a[href="#leistungen"]');
    const servicesLabel = services?.textContent;
    const contactPosition = document.createComment('Contact link position');
    contact?.before(contactPosition);
    mainMenu?.classList.add('mobile-menu-main');
    company?.classList.add('mobile-menu-company');
    const closingLinks = document.createElement('nav');
    closingLinks.setAttribute('aria-label', {
      de: 'Rechtliches', en: 'Legal', fr: 'Mentions légales', hr: 'Pravne informacije'
    }[lang]);
    const legalLinks = document.createElement('div');
    legalLinks.className = 'mobile-menu-legal';
    for (const link of document.querySelectorAll('.site-footer a[href]')) {
      legalLinks.append(link.cloneNode(true));
    }
    closingLinks.append(legalLinks);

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
      if (mobile.matches) {
        if (contact && company) company.before(contact);
        if (services) {
          services.textContent = {
            de: 'Leistungen im Detail', en: 'Services in detail',
            fr: 'Services en détail', hr: 'Detaljan pregled usluga'
          }[lang];
        }
        panel.append(closingLinks);
      } else {
        if (contact) contactPosition.after(contact);
        if (services) services.textContent = servicesLabel;
        closingLinks.remove();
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
})();
