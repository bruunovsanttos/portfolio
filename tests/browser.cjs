const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');

const root = path.resolve(__dirname, '..');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.mjs': 'text/javascript', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((request, response) => {
  const file = path.resolve(root, '.' + decodeURIComponent(new URL(request.url, 'http://localhost').pathname).replace(/\/$/, '/index.html'));
  if (!file.startsWith(root + path.sep)) { response.writeHead(403).end(); return; }
  fs.readFile(file, (error, data) => {
    response.writeHead(error ? 404 : 200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    response.end(error ? 'Not found' : data);
  });
});

(async () => {
  let browser;
  try {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const url = `http://127.0.0.1:${server.address().port}/`;
    browser = await chromium.launch({ headless: true, ...(process.env.PLAYWRIGHT_EXECUTABLE_PATH ? { executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH } : {}) });
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
    await page.goto(url, { waitUntil: 'networkidle' });
    const toggle = page.locator('[data-nav-toggle]');
    const panel = page.locator('[data-nav-panel]');
    assert.equal(await toggle.count(), 1, 'O celular precisa de um controle de menu acessível');
    assert.ok((await page.locator('.header').boundingBox()).height <= 105, 'Cabeçalho de 390px mantém marca e ações na mesma linha');
    assert.equal(await page.locator('.reading-progress').count(), 1, 'A leitura precisa de um indicador de progresso discreto');
    assert.equal(await page.locator('.reading-progress').getAttribute('aria-hidden'), 'true');
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
    assert.equal(await panel.isVisible(), true);
    await panel.locator('a').first().focus();
    await page.keyboard.press('Escape');
    assert.equal(await panel.isVisible(), false);
    assert.equal(await toggle.evaluate(node => node === document.activeElement), true, 'Escape devolve o foco ao botão');
    await toggle.click();
    await panel.locator('a[href="#servicos"]').click();
    assert.equal(await panel.isVisible(), false, 'Escolher seção fecha o menu');
    await toggle.click();
    await page.locator('h1').click();
    assert.equal(await panel.isVisible(), false, 'Clique fora fecha o menu');
    const noMedia = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const failedPreview = await noMedia.newPage();
    await failedPreview.route('**/assets/img/hero-atelier-*', route => route.abort());
    await failedPreview.goto(url, { waitUntil: 'networkidle' });
    await failedPreview.waitForFunction(() => document.querySelector('#hero-atelier').dataset.mediaState === 'error');
    assert.equal(await failedPreview.locator('h1').isVisible(), true, 'Falha da prévia não bloqueia a oferta');
    assert.equal(await failedPreview.locator('.hero .ui-button--primary').isVisible(), true, 'Falha da prévia não bloqueia o orçamento');
    await noMedia.close();
    const tablet = await browser.newContext({ viewport: { width: 900, height: 1000 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const tabletPage = await tablet.newPage();
    await tabletPage.goto(url, { waitUntil: 'networkidle' });
    const featuredImages = await tabletPage.locator('.project-featured .work-image img').all();
    for (const featuredImage of featuredImages) {
      await featuredImage.scrollIntoViewIfNeeded();
      await featuredImage.evaluate(image => image.decode());
      assert.ok(await featuredImage.evaluate(image => image.naturalWidth + 2 >= image.getBoundingClientRect().width), 'A prévia protagonista mantém definição na largura inteira do tablet');
    }
    await tablet.close();

    for (const width of [360, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `Sem overflow em ${width}px`);
    }
    await page.evaluate(() => document.querySelector('#projetos').scrollIntoView({ behavior: 'instant' }));
    await page.waitForFunction(() => document.querySelector('.navlinks a[href="#projetos"]').getAttribute('aria-current') === 'location');
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('.reading-progress span')).transform.split('(')[1].split(',')[0]) > .98);
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('.reading-progress span')).transform.split('(')[1].split(',')[0]) < .02);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await page.evaluate(() => document.getAnimations().some(animation => animation.playState === 'running')), false);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.documentElement.dataset.experienceReady === 'true');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForFunction(() => !document.getAnimations().some(animation => animation.playState === 'running'), null, { timeout: 250 });
    assert.equal(await page.evaluate(() => document.getAnimations().some(animation => animation.playState === 'running')), false, 'Alteração ao vivo para movimento reduzido cancela os efeitos');
    await page.locator('summary').first().click();
    assert.equal(await page.locator('details').first().getAttribute('open'), '');
    assert.equal(await page.locator('[data-project]').count(), 6, 'Preservar os seis projetos');
    const ctas = await page.locator('#servicos a').evaluateAll(links => links.map(link => link.href));
    assert.equal(ctas.length, 6);
    for (const href of ctas) {
      const link = new URL(href);
      assert.equal(link.hostname, 'wa.me');
      assert.equal(link.pathname, '/5511949651772');
      assert.ok(link.searchParams.get('text')?.length > 15, 'Orçamento inclui o serviço de interesse');
    }
    assert.equal(new Set(ctas).size, 6, 'Cada serviço tem uma mensagem própria');
    assert.equal(await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].every(link => document.getElementById(link.hash.slice(1)))), true);
    await page.evaluate(async () => {
      document.querySelectorAll('img').forEach(image => { image.loading = 'eager'; });
      await Promise.all([...document.images].map(image => image.decode()));
    });
    assert.equal(await page.evaluate(() => [...document.images].every(image => image.naturalWidth > 0)), true);
    assert.equal(await page.locator('h1').count(), 1);
    await page.goto(url);
    await page.keyboard.press('Tab');
    assert.equal(await page.locator('.skip-link').evaluate(node => node === document.activeElement), true);

    const offline = await browser.newContext({ javaScriptEnabled: false, reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
    const fallback = await offline.newPage();
    await fallback.goto(url);
    assert.equal(await fallback.locator('[data-nav-panel] a[href="#servicos"]').isVisible(), true, 'Sem JS, a navegação permanece disponível');
    assert.equal(await fallback.locator('h1').isVisible(), true);
    assert.equal(await fallback.locator('#hero-heading').evaluate(node => getComputedStyle(node).opacity), '1');
    assert.equal(await fallback.locator('[data-project]').count(), 6);
    assert.equal(await fallback.locator('a[href^="https://wa.me/"]').first().isVisible(), true);
    await fallback.locator('[data-nav-panel] a[href="#servicos"]').click();
    const fallbackHeader = await fallback.locator('.header').boundingBox();
    const fallbackSection = await fallback.locator('#servicos').boundingBox();
    assert.ok(fallbackSection.y >= fallbackHeader.y + fallbackHeader.height - 1, 'Sem JS, o cabeçalho não cobre a seção escolhida');
    await offline.close();
    assert.deepEqual(errors, [], 'Sem erros de JavaScript ou recursos locais');
    console.log('PASS: menu e teclado, 4 larguras, progresso de leitura, seção ativa, movimento reduzido ao vivo, mídia bloqueada, definição no tablet, FAQ, 6 projetos, contatos contextuais, âncoras e fallback sem JavaScript.');
  } finally {
    await browser?.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
