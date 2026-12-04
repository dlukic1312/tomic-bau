const header = document.querySelector('body > header');
function updateHeaderHeight() {
  document.documentElement.style.setProperty('--preview-header-height', Math.ceil(header.getBoundingClientRect().height + 8) + 'px');
}
updateHeaderHeight();
if ('ResizeObserver' in window) new ResizeObserver(updateHeaderHeight).observe(header);
else window.addEventListener('resize', updateHeaderHeight);

const sectionLinks = [...header.querySelectorAll('nav[aria-label="Hauptnavigation"] a[href^="#"]:not([aria-current="page"])')];
if (sectionLinks.length) {
  function markCurrentSection() {
    const current = sectionLinks.find(link => link.getAttribute('href') === location.hash) ?? sectionLinks[0];
    for (const link of sectionLinks) {
      if (link === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  markCurrentSection();
  window.addEventListener('hashchange', markCurrentSection);
  window.addEventListener('pageshow', markCurrentSection);
}

const detailLinks = [...header.querySelectorAll('.section-nav a[href^="#"]')];
if (detailLinks.length) {
  function markDetailSection() {
    for (const link of detailLinks) {
      if (link.getAttribute('href') === location.hash) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  markDetailSection();
  window.addEventListener('hashchange', markDetailSection);
  window.addEventListener('pageshow', markDetailSection);
}
