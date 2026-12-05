// Check all published HTML routes at two viewport widths against the staged artifact.
const { chromium } = require('playwright');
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
          await page.evaluate(async () => { for(const im of document.images) im.loading='eager'; await Promise.all([...document.images].map(im => im.decode().catch(()=>{}))); });
          if (route === 'index.html') {
            if (width === 390) {
              const shortcuts = page.locator('.mobile-section-nav');
              if (!await shortcuts.isVisible()) throw Error('Mobile section navigation is hidden');
              await shortcuts.locator('a[href="#referenzen"]').click();
              await page.locator('#referenzen > .wrap.section-arriving').waitFor();
              const top = await page.locator('header.top').evaluate(header => header.getBoundingClientRect().top);
              if (Math.abs(top) > 2) throw Error('Mobile navigation is not sticky after scrolling');
              await page.locator('#referenzen .project img').first().scrollIntoViewIfNeeded();
              await page.locator('#referenzen .project img.photo-arriving').first().waitFor();
              const expectVisibleAnchor = async (target) => {
                await page.waitForFunction((id) => {
                  const header = document.querySelector('header.top').getBoundingClientRect();
                  const anchor = document.querySelector(id).getBoundingClientRect();
                  return location.hash === id && anchor.top >= header.bottom + 5 && anchor.top < innerHeight - 100;
                }, target);
              };
              for (const id of ['#unternehmen', '#leistungen', '#referenzen', '#kontakt']) {
                await shortcuts.locator('a[href="' + id + '"]').click();
                await expectVisibleAnchor(id);
              }
              await page.locator('.mobile-contact-bar a[href="#inquiry"]').click();
              await expectVisibleAnchor('#inquiry');
              if (await page.locator('#inquiry .form-fallback').isVisible()) throw Error('Duplicate contact links in the mobile form');
              const legal = page.locator('footer a').filter({ hasText: 'Datenschutz' });
              if (!await legal.isVisible() || !new URL(await legal.evaluate(link => link.href)).pathname.endsWith('/datenschutz.html')) {
                throw Error('Fixed legal link unavailable');
              }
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
