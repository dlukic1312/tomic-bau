/* TOMIC BAU language selector. German is the original and default. */
(() => {
  "use strict";
  const allowed = ["de", "en", "fr", "hr"];
  const names = {de:"Deutsch", en:"English", fr:"Français", hr:"Hrvatski"};
  const params = new URLSearchParams(location.search);
  const requested = params.get("lang");
  const lang = allowed.includes(requested) ? requested : "de";
  const source = window.TOMIC_TRANSLATIONS || {};
  const index = {en:1,fr:2,hr:3};
  const translate = (s) => {
    if (lang === "de") return s;
    const trimmed = s.trim();
    const item = source[trimmed];
    if (!item) return s;
    const result = item[index[lang]-1];
    return result ? s.replace(trimmed, result) : s;
  };
  function translateNode(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.parentElement && /^(SCRIPT|STYLE|NOSCRIPT|OPTION_DISABLED)$/i.test(node.parentElement.tagName)) return;
      const value = translate(node.nodeValue);
      if (node.nodeValue !== value) node.nodeValue = value;
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      for (const attr of ["alt","aria-label","placeholder","title","data-alt"]) {
        if (node.hasAttribute(attr)) {
          const value = node.getAttribute(attr);
          const photoPrefix = "Bild vergrößern: ";
          const translated = attr === "aria-label" && value.startsWith(photoPrefix)
            ? translate("Bild vergrößern") + (lang === "fr" ? " : " : ": ") + translate(value.slice(photoPrefix.length))
            : translate(value);
          if (value !== translated) node.setAttribute(attr, translated);
        }
      }
      if (node.tagName === "INPUT" && ["submit","button"].includes(node.type)) node.value = translate(node.value);
    }
  }
  function applyTree(root) {
    translateNode(root);
    if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    while (walker.nextNode()) translateNode(walker.currentNode);
  }
  function currentPage(target) {
    const u = new URL(target, location.href);
    if (u.origin !== location.origin || !/\.html$|\/$/.test(u.pathname)) return target;
    if (lang === "de") u.searchParams.delete("lang");
    else u.searchParams.set("lang", lang);
    return u.pathname + u.search + u.hash;
  }
  function switchTo(next) {
    const u = new URL(location.href);
    if (next === "de") u.searchParams.delete("lang");
    else u.searchParams.set("lang", next);
    location.assign(u.pathname + u.search + u.hash);
  }
  document.documentElement.lang = lang;
  const picker = document.createElement('label');
  picker.className = 'site-language';
  picker.dataset.languageCode = lang.toUpperCase();
  const select = document.createElement('select');
  select.setAttribute('aria-label', {de:'Sprache',en:'Language',fr:'Langue',hr:'Jezik'}[lang]);
  for (const code of allowed) {
    select.add(new Option(code.toUpperCase() + ' · ' + names[code], code, false, code === lang));
  }
  select.addEventListener('change', () => switchTo(select.value));
  picker.append(select);
  const headerRow = document.querySelector('header > .wrap:first-child') || document.querySelector('header') || document.body;
  headerRow.insertBefore(picker, headerRow.querySelector(':scope > .menu'));
  // Make all internal links retain the chosen language, including back links and policy pages.
  document.querySelectorAll('a[href]').forEach(a => {
    const href = a.getAttribute("href");
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
    const target = currentPage(href);
    if (target !== href) a.setAttribute("href", target);
  });
  if (lang !== "de") {
    applyTree(document.body);
    if (document.title in source) document.title = source[document.title][index[lang]-1] || document.title;
    document.querySelectorAll('meta[name="description"]').forEach(m => {
      const content = m.getAttribute("content");
      if (content in source) m.setAttribute("content", source[content][index[lang]-1] || content);
    });
    // Also translate form response messages generated after the visitor submits an inquiry.
    const result = document.querySelector("#result");
    if (result) {
      const observer = new MutationObserver(() => {
        observer.disconnect();
        applyTree(result);
        observer.observe(result, {childList:true,subtree:true});
      });
      observer.observe(result, {childList:true,subtree:true});
    }
  }
})();
