// Check all published HTML routes at two viewport widths against the staged artifact.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const manifest = JSON.parse(fs.readFileSync('publish-manifest.json','utf8'));
// Startseite: eigene Seite je Sprache, Fahrt durch die Ebenen, Anfragen laufen über kontakt.html.
const HOME = {'index.html':'de','en.html':'en','fr.html':'fr','hr.html':'hr'};
async function checkRamp(page, projectSelector) {
  await page.locator('[data-filter="Pflaster"]').click();
  const comparison = page.locator('.vergleich');
  assert.ok(await comparison.isVisible());
  const layout = await comparison.evaluate((e, selector) => {
    const [a,b] = [...e.querySelectorAll('img')].map(img=>img.getBoundingClientRect());
    const ordinary = [...e.parentElement.querySelectorAll(selector)].filter(p=>p.getBoundingClientRect().width>0);
    const first = ordinary[0].querySelector('img').getBoundingClientRect();
    return { sideBySide: Math.abs(a.top-b.top)<2 && b.left>=a.right, sameWidth: Math.abs(a.width-b.width)<2 && a.width<=first.width+2, afterOther: first.top<a.top, count: e.querySelectorAll('img').length };
  }, projectSelector);
  assert.deepEqual(layout,{sideBySide:true,sameWidth:true,afterOther:true,count:2});
  assert.equal(await comparison.locator('.vergleich-label').count(),2);
  assert.equal(await comparison.locator('div + h3 + p').count(),1);
  assert.equal(await comparison.locator('figcaption').count(),0);
  await page.locator('[data-filter="Asphalt"]').click();
  assert.equal(await comparison.isVisible(),false);
  await page.locator('[data-filter="Alle"]').click();
  assert.ok(await comparison.isVisible());
}
async function checkHome(page, route, width) {
  const base = 'http://127.0.0.1:8765/', lang = HOME[route];
  assert.equal(await page.locator('html').getAttribute('lang'), lang);
  // Geräte-Voreinstellung wirkt nicht auf die vollständige Tiefbau-Fahrt.
  if (route === 'index.html' && width === 390) {
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.reload();
    assert.ok(await page.locator('html').evaluate(e=>e.classList.contains('faehrt')));
    assert.equal(await page.locator('.entdecken span').evaluate(e=>getComputedStyle(e).animationName),'entdecken-pfeil');
    assert.equal(await page.locator('.wisch').evaluate(e=>getComputedStyle(e).display),'flex');
    await page.locator('.animation-ruhe').click();
    assert.ok(await page.locator('html').evaluate(e=>!e.classList.contains('faehrt')));
    await page.reload();
    assert.ok(await page.locator('html').evaluate(e=>e.classList.contains('faehrt')));
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
  }

  // Rendering is scheduled via requestAnimationFrame after reload/scroll; wait for the real first station.
  await page.waitForFunction(() => {
    const headline = document.querySelector('h1'), panel = headline?.closest('.tafel-text');
    return panel && getComputedStyle(panel).visibility === 'visible' && Number(getComputedStyle(panel).opacity) > .9;
  });
  assert.ok(await page.locator('h1').isVisible());
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const toggle = page.locator('.menueknopf');
  assert.equal(await toggle.isVisible(), width === 390);
  if (width === 390) {
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
    assert.ok(await page.locator('.menue a[href="#referenzen"]').isVisible());
    await page.keyboard.press('Escape');
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
    assert.equal(await page.locator('.leiste a').count(), 3);
  }
  assert.equal(await page.locator('[data-lang]').count(), 4);
  if (width === 390) {
    const choice = page.locator('.sprachwahl');
    await choice.locator('summary').click();
    assert.equal(await choice.locator('a:visible').count(), 4);
    await choice.locator('a[hreflang="hr"]').click();
    await page.waitForURL(/hr\.html$/);
    assert.equal(await page.locator('html').getAttribute('lang'), 'hr');
    await page.goto(base + route);
  }
  // Direkter Kundenzugang: Übersicht ohne die Fahrt zu durchlaufen, gezielte Referenzen,
  // alle sechs Leistungsvorauswahlen und Sprachwahl am selben Abschnitt.
  await page.locator('#einstieg .einstieg-wege [data-direkt], .hinweis-ebene .einstieg-wege [data-direkt]').click();
  await page.waitForURL(/#leistungsuebersicht$/);
  assert.equal(await page.locator('.leistungskarte').count(), 6);
  assert.ok(await page.locator('#uebersicht-titel').evaluate(e => e.getBoundingClientRect().top < innerHeight));
  const options = ['asphaltierung','kabelbau','glasfaser','pflasterbau','tiefbau','zaunbau'];
  for (const [i, option] of options.entries()) {
    assert.equal(new URL(await page.locator('.leistungskarte .knopf').nth(i).evaluate(e=>e.href)).searchParams.get('leistung'), option);
  }
  await page.locator('.leistungskarte [data-ref-filter="Asphalt"]').click();
  await page.waitForURL(/#referenzen$/);
  assert.equal(await page.locator('[data-filter="Asphalt"]').getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('.projekt:visible:not([data-kat="Asphalt"])').count(),0);
  await page.goto(base + route + '#leistungsuebersicht');
  await page.locator('.leistungskarte .knopf[href*="leistung=glasfaser"]').click();
  await page.waitForURL(/kontakt\.html/);
  assert.equal(await page.locator('#work option:checked').getAttribute('data-leistung'),'glasfaser');
  assert.equal(new URL(page.url()).searchParams.get('lang'),lang==='de'?null:lang);
  await page.goto(base + route);
  // Jede Ebene erreichen: Text sichtbar, Schild lässt sich öffnen
  const levels = await page.locator('.lot a').count();
  assert.equal(levels, 8);
  for (let level = 1; level < levels; level++) {
    await page.evaluate(i => { const f = document.querySelector('.fahrt'), t = f.querySelectorAll('.tafel')[i]; scrollTo({top: f.offsetTop + t.offsetTop, behavior: 'instant'}); }, level);
    await page.waitForFunction(i => document.querySelectorAll('.lot a')[i].getAttribute('aria-current') === 'true', level);
    await page.waitForFunction(i => { const e = document.querySelectorAll('.tafel-text')[i]; return getComputedStyle(e).visibility === 'visible' && +getComputedStyle(e).opacity > .9; }, level);
    // Croatian closing headline: the full word must occupy one line and fit the text area.
    if (lang === 'hr' && level === levels - 1) {
      await page.evaluate(() => document.fonts.ready);
      const closing = await page.locator('.riesig').evaluate(e => {
        const node = e.firstChild, word = 'zatvoreno.', start = node.textContent.indexOf(word);
        if (start < 0) return {found:false};
        const range = document.createRange();
        range.setStart(node,start); range.setEnd(node,start+word.length);
        const rects = [...range.getClientRects()], heading = e.getBoundingClientRect();
        return {found:true,lines:rects.length,fits:rects.every(r=>r.left>=heading.left-1&&r.right<=heading.right+1&&r.right<=innerWidth+1)};
      });
      assert.deepEqual(closing,{found:true,lines:1,fits:true},'Croatian closing word wraps or overflows');
    }
    // The animation can be left at every stop. Switching back retains the same stop.
    assert.ok(await page.locator('.animation-ruhe').isVisible());
    if (level === 2) {
      await page.locator('.animation-ruhe').click();
      assert.equal(await page.locator('html').evaluate(e=>e.classList.contains('faehrt')),false);
      const station = page.locator('#ebene-pflaster');
      assert.ok(await station.locator('.statik-ruhe').isVisible());
      assert.ok(await station.evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.top<innerHeight/2}));
      await station.locator('.statik-ruhe').click();
      await page.waitForFunction(()=>document.querySelector('.lot a[href="#ebene-pflaster"]').getAttribute('aria-current')==='true');
      assert.ok(await page.locator('html').evaluate(e=>e.classList.contains('faehrt')));
    }
    if (level < levels - 1) {
      const sign = page.locator('.marke[data-e="' + level + '"]').first();
      await sign.click();
      assert.equal(await sign.getAttribute('aria-expanded'), 'true');
      // Every visible sign must stay visible once expanded.
      const hidden = await page.evaluate(async i => {
        const wait = () => new Promise(done => setTimeout(done, 90)), shown = e => getComputedStyle(e).visibility === 'visible' && +getComputedStyle(e).opacity > .5, lost = [];
        for (const e of [...document.querySelectorAll('.marke[data-e="' + i + '"]')].filter(shown)) {
          if (e.getAttribute('aria-expanded') !== 'true') e.click();
          await wait();
          if (e.getAttribute('aria-expanded') !== 'true' || !shown(e)) lost.push(e.textContent);
          e.click();
          await wait();
        }
        return lost;
      }, level);
      assert.deepEqual(hidden, []);
      // Each station provides a direct route to the relevant gallery category.
      const expected = ['Pflaster','Pflaster','Asphalt','Kabel','Tiefbau','Tiefbau'][level-1];
      const ref = page.locator('.fahrt .ref-knopf').nth(level-1);
      assert.equal(await ref.getAttribute('data-ref-filter'),expected);
      if (width === 390 && level === 2) {
        const details = page.locator('.fahrt .auf').nth(level-1);
        await details.click();
        assert.ok(await page.locator('#mehr-2').isVisible());
        await details.click();
        assert.equal(await page.locator('#mehr-2').isVisible(),false);
      }
      await ref.click();
      await page.waitForURL(/#referenzen$/);
      assert.equal(await page.locator('[data-filter="'+expected+'"]').getAttribute('aria-pressed'),'true');
      assert.ok(await page.locator('.projekt:visible').count()>0);
      assert.equal(await page.locator('.projekt:visible:not([data-kat="'+expected+'"])').count(),0);
      assert.ok(await page.locator('#referenzen h2').evaluate(e=>e.getBoundingClientRect().top<innerHeight));
    }
  }
  await checkRamp(page, '.projekt');
  await page.locator('[data-filter="Kabel"]').click();
  assert.ok(await page.locator('.projekt:visible').count() >= 1);
  await page.locator('[data-filter="Alle"]').click();
  await page.locator('.foto').first().click();
  assert.ok(await page.locator('.lupe').evaluate(d => d.open));
  await page.locator('[data-zu]').click();
  // Leistung kommt im bestehenden Formular vorausgewählt an, die Sprache bleibt
  const service = page.locator('main a[href*="leistung=zaunbau"]').first();
  await service.click();
  await page.waitForURL(/kontakt\.html/);
  assert.equal(await page.locator('#work option:checked').getAttribute('data-leistung'), 'zaunbau');
  assert.equal(new URL(page.url()).searchParams.get('lang'), lang === 'de' ? null : lang);
  if (route === 'index.html') {
    await page.goto(base + 'index.html?lang=fr#referenzen');
    await page.waitForURL(/fr\.html#referenzen$/);
  }
  // Auch die später geladenen Bilder der Fahrt müssen vorhanden sein
  await page.goto(base + route);
  await page.evaluate(async () => { for (const im of document.images) im.loading = 'eager'; document.querySelectorAll('[data-srcset]').forEach(im => { im.srcset = im.dataset.srcset; im.src = im.dataset.src; }); await Promise.all([...document.images].map(im => im.decode().catch(() => {}))); });
  return page.evaluate(() => [...document.images].filter(im => im.complete && !im.naturalWidth && im.getAttribute('src')).map(im => im.src));
}
(async () => {
  const browser = await chromium.launch({headless:true});
  const failures = [];
  try {
    for (const width of [390,1280]) {
      const context = await browser.newContext({viewport:{width,height:900}});
      for (const route of manifest.filter(x => x.endsWith('.html'))) {
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', e => errors.push('JS: '+e.message));
        page.on('response', r => {if(r.url().startsWith('http://127.0.0.1:8765/') && r.status()>=400 && !r.url().endsWith('/favicon.ico')) errors.push('HTTP '+r.status()+': '+r.url());});
        page.on('requestfailed', r => {if(r.url().startsWith('http://127.0.0.1:8765/') && !r.url().endsWith('/favicon.ico') && r.failure()?.errorText!=='net::ERR_ABORTED') errors.push('Request: '+r.url());});
        try {
          const response = await page.goto('http://127.0.0.1:8765/'+route,{waitUntil:'load',timeout:30000});
          if(!response?.ok()) throw Error('Route unavailable');
          await page.locator('body').waitFor();
          if (HOME[route]) {
            for (const img of await checkHome(page, route, width)) errors.push('Broken image: ' + img);
            throw 'home-done';
          }
          const picker = page.locator('header .site-language select');
          if (!await picker.isVisible() || await picker.locator('option').count() !== 4) throw Error('Language dropdown missing');
          if (width === 390 && await page.locator('.site-bottom > nav').count()) {
            const bar = await page.locator('.site-bottom > nav').boundingBox();
            const footer = await page.locator('.site-bottom > footer').boundingBox();
            if (!bar || !footer || footer.y < bar.y + bar.height - 1) throw Error('Legal links do not follow the contact controls');
          }
          const toggle = page.locator('.mobile-menu-toggle');
          const panel = page.locator('.mobile-menu-panel');
          assert.equal(await toggle.isVisible(), width === 390);
          assert.equal(await panel.isVisible(), false);
          if (route === 'leistungen-und-betrieb.html') {
            if (width === 390) await toggle.click();
            await page.locator('header .section-nav a[href="#fragen"]').click();
            await page.waitForFunction(() => document.querySelector('.section-nav [aria-current="location"]')?.hash === '#fragen');
          }
          await page.evaluate(async () => { for(const im of document.images) im.loading='eager'; await Promise.all([...document.images].map(im => im.decode().catch(()=>{}))); });
          if (width === 390 && ['impressum.html', 'datenschutz.html'].includes(route)) {
            await page.setViewportSize({width, height: 600});
            const header = page.locator('body > header');
            const bottom = page.locator('.site-bottom');
            assert.ok(await header.locator('.mobile-menu-toggle').isVisible());
            assert.equal(await bottom.locator('nav a').count(), 3);
            await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
            await page.waitForFunction(() => window.scrollY > 0);
            assert.ok(Math.abs((await header.boundingBox()).y) <= 1);
            const box = await bottom.boundingBox();
            assert.ok(Math.abs(box.y + box.height - 600) <= 1);
            await page.setViewportSize({width, height: 900});
          }
          if (route === 'referenzen.html') {
            await checkRamp(page, '.project');
            assert.equal(await page.locator('.mobile-section-contact').count(), 0);
            if (width === 390) {
              await toggle.click();
              await panel.locator('a[href="#kontakt"]').click();
              await page.waitForFunction(() => {
                const header = document.querySelector('body > header').getBoundingClientRect();
                const contact = document.querySelector('#kontakt').getBoundingClientRect();
                // Kurzer Kontaktabschnitt am Seitenende: dann zählt das Erreichen des Seitenendes
                const atEnd = Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2;
                return Math.abs(header.bottom - contact.top) <= 2 || (atEnd && contact.top > header.bottom);
              });
              const pickerBox = await picker.boundingBox();
              assert.ok(pickerBox.x + pickerBox.width <= width);
              await toggle.click();
              await panel.locator('a[href="#referenzen"]').click();
            }
            // Existing gallery assigns these image URLs only on user interaction.
            await page.locator('.water-cover').click();
            for (let photo = 0; photo < 5; photo++) {
              const result = await page.locator('.water-large').evaluate(async image => {
                await image.decode().catch(() => {});
                return {src: image.src, ok: image.complete && image.naturalWidth > 0};
              });
              if (!result.ok) errors.push('Runtime image failed: ' + result.src);
              if (photo < 4) await page.locator('.water-next').click();
            }
            await page.locator('.water-close').click();
            console.log('Checked runtime JS water gallery: 5 images at ' + width + 'px');
          }
          const broken = await page.evaluate(() => [...document.images].filter(im=>im.complete && !im.naturalWidth && im.getAttribute('src')).map(im=>im.src));
          for (const img of broken) errors.push('Broken image: '+img);

          await page.goto('http://127.0.0.1:8765/' + route + '?lang=fr');
          assert.equal(await page.locator('header .site-language select').inputValue(), 'fr');
          if (width === 390) {
            const headerLogo = await page.locator('header img').boundingBox();
            const menuButton = await toggle.boundingBox();
            const languageButton = await page.locator('header .site-language').boundingBox();
            assert.ok(headerLogo.x + headerLogo.width <= languageButton.x);
            assert.ok(languageButton.x + languageButton.width <= menuButton.x);
            assert.equal(menuButton.width, menuButton.height);
            assert.equal(languageButton.width, menuButton.width);
            assert.equal(languageButton.height, menuButton.height);
            await toggle.click();
            assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
            const menuRows = await panel.locator('.mobile-menu-main > a').evaluateAll(links => links.slice(0, 4)
              .map(link => ({y: link.getBoundingClientRect().y, hash: link.hash})));
            assert.equal(menuRows.length, 4);
            assert.ok(['#kontakt', '#anfrage'].includes(menuRows[2].hash));
            assert.equal(menuRows[0].y, menuRows[1].y);
            assert.equal(menuRows[1].y, menuRows[2].y);
            assert.ok(menuRows[3].y > menuRows[2].y);
            const closingLinks = panel.locator('nav').last().locator('a');
            const destinations = await closingLinks.evaluateAll(links => links.map(link => link.href));
            assert.equal(destinations.length, 2);
            for (const [index, path] of ['impressum.html', 'datenschutz.html'].entries()) {
              const url = new URL(destinations[index]);
              assert.equal(url.pathname, '/' + path);
              assert.equal(url.searchParams.has('menu'), false);
              assert.equal(url.searchParams.get('lang'), 'fr');
            }
            assert.equal(await panel.locator('a[href$="#kontakt"], a[href$="#anfrage"]').count(), 1);
            if (route === 'leistungen-und-betrieb.html') {
              assert.equal(await panel.locator('nav').nth(1).locator('a').last().getAttribute('href'), '#fragen');
              const detailedServices = panel.locator('.section-nav a[href="#leistungen"]');
              assert.equal(await detailedServices.textContent(), 'Services en détail');
              await closingLinks.first().click();
              await page.waitForURL(/impressum\.html/);
              await toggle.click();
            }
            assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
            await page.keyboard.press('Escape');
            assert.equal(await panel.isVisible(), false);
            assert.ok(await toggle.evaluate(button => button === document.activeElement));
          }
          if (width === 390 && route === 'leistungen-und-betrieb.html') {
            const translations = {
              en: ['Cable works and fibre optics', 'Selected projects', 'Enquiry', 'Services and company'],
              fr: ['Travaux de câblage et fibre optique', 'Une sélection de réalisations', 'Demande', 'Prestations et entreprise'],
              hr: ['Kabelski radovi i optička mreža', 'Odabrane reference', 'Upit', 'Usluge i tvrtka']
            };
            for (const [lang, labels] of Object.entries(translations)) {
              await page.goto('http://127.0.0.1:8765/' + route + '?lang=' + lang);
              assert.equal(await page.locator('html').getAttribute('lang'), lang);
              assert.equal(await page.locator('.preview-contact-bar a').last().textContent(), labels[2]);
              assert.equal(await page.locator('h1').textContent(), labels[3]);
            }
          }
          if (width === 390) {
            const base = 'http://127.0.0.1:8765/';
            const services = {
              'asphaltbau.html': ['asphaltierung', 'asphaltreparatur'],
              'kabelbau.html': ['kabelbau', 'glasfaser'],
              'leistungen-und-betrieb.html': ['glasfaser', 'pflasterbau', 'tiefbau', 'zaunbau'],
              'referenzen.html': ['glasfaser', 'pflasterbau', 'tiefbau', 'zaunbau']
            };
            for (const service of services[route] || []) {
              await page.goto(base + route + '?lang=hr');
              await page.locator('main a[href*="leistung=' + service + '"]').first().click();
              await page.waitForURL(url => url.searchParams.get('leistung') === service);
              assert.equal(new URL(page.url()).searchParams.get('lang'), 'hr');
              const select = page.locator('#work');
              assert.equal(await select.locator('option:checked').getAttribute('data-leistung'), service);
              assert.ok(await select.inputValue());
              await select.selectOption({index: 8});
              assert.equal(await select.locator('option:checked').getAttribute('data-leistung'), 'sonstige');
            }
            if (route === 'kontakt.html') {
              for (const query of ['', '?leistung=unbekannt']) {
                await page.goto(base + route + query);
                const select = page.locator('#work');
                assert.equal(await select.inputValue(), '');
                assert.equal(await select.evaluate(el => el.validity.valueMissing), true);
              }
            }
          }
        } catch(e) {if (e !== 'home-done') errors.push(String(e));}
        await page.close();
        if(errors.length) failures.push(width+' '+route+': '+errors.join('; '));
        else console.log('PASS',width,route);
      }
      await context.close();
    }
  } finally {await browser.close();}
  if(failures.length) {console.error(failures.join('\n'));process.exit(1);}
  console.log('All staged HTML routes passed basic browser smoke checks');
})().catch(e=>{console.error(e);process.exit(1);});
