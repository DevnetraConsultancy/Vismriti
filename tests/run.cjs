// End-to-end tests in a real Chrome. Run: npm test   (needs Playwright and Chrome)
// Test sites are served from this computer; no outside site is opened.
const http = require('http');
const os = require('os');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const hits = {};
const server = http.createServer((req, res) => {
  const key = req.headers.host.split(':')[0] + req.url;
  hits[key] = (hits[key] || 0) + 1;
  if (req.url === '/big.js') {
    res.writeHead(200, { 'content-type': 'text/javascript', 'cache-control': 'max-age=86400' });
    return res.end('window.big = 1;');
  }
  res.writeHead(200, { 'content-type': 'text/html', 'cache-control': 'no-store' });
  res.end(`<!doctype html><title>${req.headers.host}</title><h1>${req.headers.host}</h1><script src="/big.js"></script>`);
});

const tests = [];
const test = (name, fn) => tests.push([name, fn]);
let ctx, worker, id, port;

const url = (host, p = '/') => `http://${host}:${port}${p}`;
async function visit(host, p) {
  const page = await ctx.newPage();
  await page.goto(url(host, p));
  return page;
}
// Leaves one of everything a site can store.
const leaveTraces = (page) => page.evaluate(async (domain) => {
  document.cookie = 'login=yes; max-age=86400; path=/';
  document.cookie = `shared=yes; max-age=86400; path=/; domain=${domain}`;
  localStorage.setItem('name', 'value');
  sessionStorage.setItem('tab', 'value');
  await new Promise((ok, no) => { const r = indexedDB.open('db', 1); r.onsuccess = () => { r.result.close(); ok(); }; r.onerror = no; });
}, new URL(page.url()).hostname.split('.').slice(-2).join('.'));
const traces = (page) => page.evaluate(async () => ({
  cookie: document.cookie, local: localStorage.length, session: sessionStorage.length, idb: (await indexedDB.databases()).length
}));
// Opens the real popup in a tab and tells it which page is "the open tab".
async function popup(target) {
  const p = await ctx.newPage();
  await p.addInitScript((u) => {
    const query = chrome.tabs.query.bind(chrome.tabs);
    chrome.tabs.query = async (q) => (q.active ? (await query({})).filter((t) => t.url === u).slice(0, 1) : query(q));
  }, target.url());
  await p.setViewportSize({ width: 280, height: 300 });
  await p.goto(`chrome-extension://${id}/popup.html`);
  return p;
}
const cookies = (domain) => worker.evaluate((d) => chrome.cookies.getAll({ domain: d }).then((c) => c.length), domain);
const history = (text) => worker.evaluate((t) => chrome.history.search({ text: t, startTime: 0 }).then((h) => h.map((i) => i.url)), text);
const reply = async (p, text) => { await p.locator('#result', { hasText: text }).waitFor({ timeout: 15000 }); return p.locator('#result').innerText(); };

test('the popup names the site and the exact address', async () => {
  const page = await visit('mail.shop.test');
  const p = await popup(page);
  assert.equal(await p.locator('#site').innerText(), 'shop.test');
  assert.equal(await p.locator('#host').innerText(), 'mail.shop.test');
});

test('it refuses pages that are not websites', async () => {
  const page = await ctx.newPage();
  await page.goto('chrome://version');
  const p = await popup(page);
  await p.getByText('Not Supported On This Page').waitFor();
  assert.equal(await p.locator('#main').isVisible(), false);
});

test('This Page: clears this address, reloads, keeps the login', async () => {
  const page = await visit('one.cache.test');
  const other = await visit('two.cache.test');
  await leaveTraces(page);
  await page.goto(url('one.cache.test', '/again'));
  const before = { ...hits };
  assert.equal(before['one.cache.test/big.js'], 1, 'the file was cached');
  const p = await popup(page);
  const loaded = page.waitForEvent('load');
  await p.locator('#cachePage').click();
  await reply(p, 'Cache Cleared: one.cache.test');
  await loaded;
  assert.equal(hits['one.cache.test/big.js'], 2, 'fetched again');
  assert.match((await traces(page)).cookie, /login=yes/);
  assert.equal((await traces(page)).local, 1);
  await other.close();
  await visit('two.cache.test', '/again');
  assert.equal(hits['two.cache.test/big.js'], 1, 'the sub-site next to it is untouched');
});

test('Whole Site: clears sub-sites too, keeps the login', async () => {
  const page = await visit('site.test');
  const sub = await visit('sub.site.test');
  await leaveTraces(page);
  const p = await popup(page);
  await p.locator('#cacheSite').click();
  await reply(p, 'Cache Cleared: site.test');
  // A tab that is already open keeps its own copy in memory until it is reloaded, so look from a new one.
  await sub.close();
  await visit('sub.site.test', '/again');
  assert.equal(hits['sub.site.test/big.js'], 2, 'the sub-site was cleared');
  assert.match((await traces(page)).cookie, /login=yes/);
});

test('Every button says what it does on hover', async () => {
  const page = await visit('tips.test');
  const p = await popup(page);
  const tip = p.locator('#tip');
  const says = async (id, name, text) => {
    assert.equal(await tip.isVisible(), false);
    await p.locator(id).hover();
    await tip.waitFor({ timeout: 3000 });
    assert.equal(await tip.locator('b').innerText(), name);
    assert.match(await tip.locator('span').innerText(), text);
    const box = await tip.boundingBox();
    const body = await p.locator('body').boundingBox();
    assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= body.width && box.y + box.height <= body.height, 'the tooltip fits in the menu');
    await p.mouse.move(0, 0);
    await tip.waitFor({ state: 'hidden' });
  };
  await says('#cachePage', 'This Page', /cache of this address/);
  await says('#cacheSite', 'Whole Site', /cache of the whole site/);
  await says('#forget', 'I Never Visited This Site', /cookies, cache, site data, history/);
  await p.locator('#forget').click();
  await says('#no', 'Cancel', /without deleting/);
  await says('#yes', 'Erase', /Delete everything/);
});

test('Cancel erases nothing', async () => {
  const page = await visit('keep.test');
  await leaveTraces(page);
  const p = await popup(page);
  await p.locator('#forget').click();
  await p.locator('#no').click();
  assert.equal(await p.locator('#main').isVisible(), true);
  assert.equal(await cookies('keep.test'), 2);
});

test('I Never Visited This Site: erases every trace, and only of that site', async () => {
  const page = await visit('gone.test', '/a');
  const sub = await visit('shop.gone.test', '/b');
  const bystander = await visit('stay.test');
  const lookalike = await visit('notgone.test');
  for (const x of [page, sub, bystander, lookalike]) await leaveTraces(x);
  assert.equal((await history('gone.test')).filter((u) => /[/.]gone\.test/.test(u)).length, 2);
  const p = await popup(page);
  await p.locator('#forget').click();
  assert.equal(await p.locator('#confirmSite').innerText(), 'gone.test');
  await p.locator('#yes').click();
  const text = await reply(p, 'gone.test Erased');
  assert.match(text, /3 Cookies · 2 History Items/);
  await page.waitForURL(url('gone.test', '/a'));
  await sub.waitForURL(url('shop.gone.test', '/b'));
  for (const x of [page, sub]) assert.deepEqual(await traces(x), { cookie: '', local: 0, session: 0, idb: 0 });
  assert.equal(await cookies('gone.test'), 0);
  for (const x of [bystander, lookalike]) {
    const t = await traces(x);
    assert.match(t.cookie, /login=yes/);
    assert.deepEqual([t.local, t.session, t.idb], [1, 1, 1]);
  }
  assert.equal((await history('stay.test')).length, 1);
  assert.deepEqual((await history('gone.test')).filter((u) => /[/.]gone\.test/.test(u)), [], 'reopening the pages leaves no history');
});

test('Sites that only share an ending are left alone', async () => {
  const { getSiteDomain, isPartOfSite } = await import('../domain.js');
  for (const [host, site] of Object.entries({
    'mail.google.com': 'google.com', 'a.shop.co.uk': 'shop.co.uk', 'app.me.workers.dev': 'me.workers.dev',
    'x.lab.res.in': 'lab.res.in', 'me.github.io': 'me.github.io', 'github.io': 'github.io', 'localhost': 'localhost'
  })) assert.equal(getSiteDomain(host), site);
  assert.equal(isPartOfSite('me.github.io', 'github.io'), false);

  const page = await visit('one.nic.in');
  const other = await visit('two.nic.in');
  for (const x of [page, other]) await x.evaluate(() => { document.cookie = 'login=yes; max-age=86400'; localStorage.setItem('name', 'value'); });
  const p = await popup(page);
  await p.locator('#forget').click();
  assert.equal(await p.locator('#confirmSite').innerText(), 'one.nic.in');
  await p.locator('#yes').click();
  await reply(p, 'one.nic.in Erased');
  assert.equal((await traces(page)).cookie, '');
  assert.deepEqual([(await traces(other)).cookie, (await traces(other)).local], ['login=yes', 1]);
  assert.equal((await history('two.nic.in')).length, 1);
});

(async () => {
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  port = server.address().port;
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'vismriti-'));
  // Uses the installed Chrome with an empty profile. CHANNEL=chromium or msedge picks another browser.
  ctx = await chromium.launchPersistentContext(profile, {
    channel: process.env.CHANNEL || 'chrome', headless: true, ignoreDefaultArgs: ['--disable-extensions'],
    args: ['--enable-unsafe-extension-debugging', '--host-resolver-rules=MAP *.test 127.0.0.1, MAP *.nic.in 127.0.0.1']
  });
  const cdp = await ctx.browser().newBrowserCDPSession();
  const started = ctx.waitForEvent('serviceworker', { timeout: 20000 });
  await cdp.send('Extensions.loadUnpacked', { path: ROOT });
  worker = await started;
  id = worker.url().split('/')[2];
  let failed = 0;
  for (const [name, fn] of tests) {
    try { await fn(); console.log(`pass  ${name}`); } catch (e) { failed++; console.log(`FAIL  ${name}\n      ${e.message.split('\n').slice(0, 6).join('\n      ')}`); }
    for (const p of ctx.pages().slice(1)) await p.close();
  }
  await ctx.close();
  server.close();
  fs.rmSync(profile, { recursive: true, force: true });
  console.log(`${tests.length - failed} of ${tests.length} passed`);
  process.exit(failed ? 1 : 0);
})();
