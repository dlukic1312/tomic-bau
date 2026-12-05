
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
  function trackScroll() {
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
})();
