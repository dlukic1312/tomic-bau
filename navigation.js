
(() => {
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
  function update() {
    frame = 0;
    const edge = header.getBoundingClientRect().bottom + 34;
    for (const group of groups) {
      let active;
      let nearest = -Infinity;
      for (const item of group) {
        const top = item.target.getBoundingClientRect().top;
        if (top <= edge && top > nearest) {
          active = item;
          nearest = top;
        }
      }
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
  window.addEventListener('hashchange', schedule);
  window.addEventListener('pageshow', schedule);
})();
