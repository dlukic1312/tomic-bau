// Check all published HTML routes at two viewport widths against the staged artifact.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const manifest = JSON.parse(fs.readFileSync('publish-manifest.json','utf8'));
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
          if (route === 'index.html') {
            if (width === 390) await toggle.click();
            const nav = page.locator('header .primary-nav');
            await nav.locator('a[href="#referenzen"]').click();
            await page.waitForFunction(() => document.querySelector('.primary-nav [aria-current="location"]')?.hash === '#referenzen');
          }
          if (route === 'leistungen-und-betrieb.html') {
            if (width === 390) await toggle.click();
            await page.locator('header .section-nav a[href="#fragen"]').click();
            await page.waitForFunction(() => document.querySelector('.section-nav [aria-current="location"]')?.hash === '#fragen');
          }
          await page.evaluate(async () => { for(const im of document.images) im.loading='eager'; await Promise.all([...document.images].map(im => im.decode().catch(()=>{}))); });
          if (route === 'index.html') {
            if (width === 390) await toggle.click();
            await page.locator('header .primary-nav a[href$="leistungen-und-betrieb.html"]').click();
            if (!new URL(page.url()).pathname.endsWith('/leistungen-und-betrieb.html')) throw Error('Company page unavailable');
            await page.locator('header a[href$="index.html"]').first().click();
            await page.locator('#referenzen summary').click();
            if (!await page.locator('a[href$="referenzen.html#referenzen"]').isVisible()) throw Error('Full reference gallery unavailable');
            if (width === 390) {
              await page.locator('.preview-contact-bar a[href$="kontakt.html#anfrage"]').click();
              if (!await page.locator('#inquiry').isVisible()) throw Error('Mobile inquiry form unavailable');
              await page.locator('#name').scrollIntoViewIfNeeded();
              const top = await page.locator('body > header').evaluate(header => header.getBoundingClientRect().top);
              if (Math.abs(top) > 2) throw Error('Mobile navigation is not sticky after scrolling');
            }
          }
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
            assert.equal(await page.locator('.mobile-section-contact').count(), 0);
            if (width === 390) {
              await toggle.click();
              await panel.locator('a[href="#kontakt"]').click();
              await page.waitForFunction(() => {
                const header = document.querySelector('body > header').getBoundingClientRect();
                const contact = document.querySelector('#kontakt').getBoundingClientRect();
                return Math.abs(header.bottom - contact.top) <= 2;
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
            if (route === 'index.html') {
              await panel.locator('a[href="#referenzen"]').click();
              assert.equal(await panel.isVisible(), false);
              await toggle.click();
              await page.waitForFunction(() => document.querySelector('.mobile-menu-panel [aria-current="location"]')?.hash === '#referenzen');
              await panel.locator('a[href*="leistungen-und-betrieb.html"]').click();
              await page.waitForURL(/leistungen-und-betrieb\.html/);
              const params = new URL(page.url()).searchParams;
              assert.equal(params.has('menu'), false);
              assert.equal(params.get('lang'), 'fr');
            } else {
              await page.keyboard.press('Escape');
              assert.equal(await panel.isVisible(), false);
              assert.ok(await toggle.evaluate(button => button === document.activeElement));
            }
          }
          if (width === 390 && ['index.html', 'leistungen-und-betrieb.html'].includes(route)) {
            const translations = {
              en: ['Cable works and fibre optics', 'Selected projects', 'Enquiry', 'Services and company'],
              fr: ['Travaux de câblage et fibre optique', 'Une sélection de réalisations', 'Demande', 'Prestations et entreprise'],
              hr: ['Kabelski radovi i optička mreža', 'Odabrane reference', 'Upit', 'Usluge i tvrtka']
            };
            for (const [lang, labels] of Object.entries(translations)) {
              await page.goto('http://127.0.0.1:8765/' + route + '?lang=' + lang);
              assert.equal(await page.locator('html').getAttribute('lang'), lang);
              assert.equal(await page.locator('.preview-contact-bar a').last().textContent(), labels[2]);
              if (route === 'index.html') {
                assert.ok(await page.getByRole('heading', {name: labels[0], exact: true}).isVisible());
                assert.ok(await page.getByRole('heading', {name: labels[1], exact: true}).isVisible());
                if (lang === 'hr') {
                  assert.ok(await page.getByText('Prilazi, dvorišne površine i popravci asfalta.', {exact: true}).isVisible());
                  assert.ok(await page.getByText('Popločana vanjska površina s bočnim betonskim potpornim zidom.', {exact: true}).isVisible());
                  assert.ok(await page.getByText('Pogledajte još referenci', {exact: true}).isVisible());
                  await toggle.click();
                  assert.ok(await panel.getByRole('link', {name: 'O nama i više', exact: true}).isVisible());
                }
              } else {
                assert.equal(await page.locator('h1').textContent(), labels[3]);
              }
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
        } catch(e) {errors.push(String(e));}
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
