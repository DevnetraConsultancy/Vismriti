// Does the real cleaning. The popup only sends a request here.
import {
  isIpAddress, isSharedEnding, getSiteDomain, isPartOfSite, isCleanableUrl, originsForHosts, cookieUrl, siteUrlRegex
} from './domain.js';

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  run(msg)
    .then((result) => ({ ok: true, ...result }))
    .catch((err) => ({ ok: false, error: String((err && err.message) || err) }))
    .then(async (reply) => {
      // Saved so the popup can show it even if it closed during the work.
      try { await chrome.storage.session.set({ lastResult: { ...reply, time: Date.now() } }); } catch { /* ignore */ }
      sendResponse(reply);
    });
  return true;
});

let busy = false; // one job at a time

async function run(msg) {
  if (!msg || !isCleanableUrl(msg.url)) throw new Error('Not Supported on This Page.');
  if (busy) throw new Error('Please Wait, Still Working.');
  busy = true;
  try {
    const url = new URL(msg.url);
    if (msg.action === 'cachePage') return await clearCachePage(url, msg.tabId);
    if (msg.action === 'cacheSite') return await clearCacheSite(url, msg.tabId);
    if (msg.action === 'forget') return await forgetSite(url);
    throw new Error('Unknown Action.');
  } finally {
    busy = false;
  }
}

// ---------- Cache: this page ----------
// Chrome cannot clear one single page's cache. The smallest unit is the page's address (origin).
async function clearCachePage(url, tabId) {
  await chrome.browsingData.remove({ origins: [url.origin] }, { cache: true, cacheStorage: true });
  if (tabId != null) await chrome.tabs.reload(tabId, { bypassCache: true }).catch(() => {});
  return { message: `Cache Cleared: ${url.host}` };
}

// ---------- Cache: whole site ----------
async function clearCacheSite(url, tabId) {
  const site = getSiteDomain(url.hostname);
  const hosts = await collectHosts(site, [url.host]);
  await chrome.browsingData.remove({ origins: originsForHosts(hosts) },
    { cache: true, cacheStorage: true, serviceWorkers: true });
  if (tabId != null) await chrome.tabs.reload(tabId, { bypassCache: true }).catch(() => {});
  return { message: `Cache Cleared: ${site}` };
}

// ---------- "I Never Visited This Site" ----------
async function forgetSite(url) {
  const site = getSiteDomain(url.hostname);

  // 1. Find every open tab of this site (all windows) and remember its page.
  const siteTabs = (await chrome.tabs.query({})).filter((t) => {
    const u = t.url || t.pendingUrl;
    return u && isCleanableUrl(u) && isPartOfSite(new URL(u).hostname, site);
  });
  const saved = siteTabs.map((t) => ({ id: t.id, url: t.url || t.pendingUrl }));

  // 2. Clear the tab's session storage (no other way to delete it), then park the tab
  //    on a plain blank page so the site stops running.
  //    Not the New Tab page: other extensions can replace it.
  for (const t of siteTabs) {
    try {
      await chrome.scripting.executeScript({
        target: { tabId: t.id, allFrames: true },
        func: () => { try { sessionStorage.clear(); } catch { /* ignore */ } }
      });
    } catch { /* e.g. sleeping tab; ignore */ }
    await chrome.tabs.update(t.id, { url: 'about:blank' }).catch(() => {});
  }
  await waitForBlank(saved.map((s) => s.id));

  // 3. Collect every address of the site, and count its cookies (for the result).
  const hosts = await collectHosts(site, [url.host, ...saved.map((s) => new URL(s.url).host)]);
  const cookiesBefore = await listCookies(site);

  // 4. Delete cookies, storage, cache, service workers for all addresses (http and https).
  await chrome.browsingData.remove({ origins: originsForHosts(hosts) }, {
    cookies: true, cache: true, cacheStorage: true, indexedDB: true,
    localStorage: true, serviceWorkers: true, fileSystems: true
  });

  // 5. Remove any cookie still left (sub-sites, partitioned and embedded cookies).
  await removeCookies(await listCookies(site));

  // 6. Delete history and download-list entries.
  const historyRemoved = await removeHistory(site);
  let downloadsRemoved = 0;
  try { downloadsRemoved = (await chrome.downloads.erase({ urlRegex: siteUrlRegex(site) })).length; } catch { /* ignore */ }

  // 7. Final sweep after a short pause, to catch anything written at the last moment.
  await sleep(400);
  await chrome.browsingData.remove({ origins: originsForHosts(hosts) },
    { cookies: true, localStorage: true, indexedDB: true, cacheStorage: true, serviceWorkers: true });
  await removeCookies(await listCookies(site));
  const historyLate = await removeHistory(site);

  // 8. Open the same pages again, as a fresh first visit.
  for (const s of saved) await chrome.tabs.update(s.id, { url: s.url }).catch(() => {});

  // 9. Opening them wrote the site into the history again, so take that out too.
  await waitForPages(saved.map((s) => s.id));
  await removeHistory(site);

  return {
    message: `${site} Erased`,
    details: {
      site,
      cookiesRemoved: cookiesBefore.length,
      historyRemoved: historyRemoved + historyLate,
      downloadsRemoved,
      tabsReopened: saved.length
    }
  };
}

// Waits (max 3 s) until the tabs show the blank page. A site's "Leave page?" box can delay this.
async function waitForBlank(ids) {
  const end = Date.now() + 3000;
  while (ids.length && Date.now() < end) {
    const tabs = await Promise.all(ids.map((id) => chrome.tabs.get(id).catch(() => null)));
    if (tabs.every((t) => !t || (t.url === 'about:blank' && t.status === 'complete'))) break;
    await sleep(100);
  }
  await sleep(150);
}

// Waits (max 8 s) until the reopened pages have loaded, because Chrome adds a visit to the history as it loads.
async function waitForPages(ids) {
  const end = Date.now() + 8000;
  while (ids.length && Date.now() < end) {
    const tabs = await Promise.all(ids.map((id) => chrome.tabs.get(id).catch(() => null)));
    if (tabs.every((t) => !t || (t.url !== 'about:blank' && !t.pendingUrl && t.status === 'complete'))) break;
    await sleep(100);
  }
  if (ids.length) await sleep(300);
}

// All addresses (host + port) of a site, from cookies, history and open tabs.
async function collectHosts(site, extra) {
  const hosts = new Set([site, ...extra.map((h) => h.toLowerCase())]);
  if (!isIpAddress(site) && site.includes('.') && !isSharedEnding(site)) hosts.add('www.' + site); // no "www." for IPs or localhost
  const addUrl = (u) => {
    try {
      const x = new URL(u);
      if (isPartOfSite(x.hostname, site)) hosts.add(x.host.toLowerCase());
    } catch { /* ignore */ }
  };
  try {
    for (const c of await listCookies(site)) {
      if (isPartOfSite(c.domain, site)) hosts.add(c.domain.replace(/^\./, '').toLowerCase());
    }
  } catch { /* ignore */ }
  try { for (const i of await searchHistory(site)) addUrl(i.url); } catch { /* ignore */ }
  try { for (const t of await chrome.tabs.query({})) addUrl(t.url); } catch { /* ignore */ }
  return hosts;
}

// Cookies of the site + cookies other services stored while inside this site (partitioned).
async function listCookies(site) {
  let all;
  try {
    all = await chrome.cookies.getAll({ partitionKey: {} }); // normal + partitioned (Chrome 119+)
  } catch {
    all = await chrome.cookies.getAll({});
  }
  return all.filter((c) => {
    if (isPartOfSite(c.domain, site)) return true;
    const top = c.partitionKey && c.partitionKey.topLevelSite;
    if (!top) return false;
    try { return isPartOfSite(new URL(top).hostname, site); } catch { return false; }
  });
}

async function removeCookies(list) {
  for (const c of list) {
    const d = { url: cookieUrl(c), name: c.name, storeId: c.storeId };
    if (c.partitionKey) d.partitionKey = c.partitionKey;
    try { await chrome.cookies.remove(d); } catch { /* ignore */ }
  }
}

function searchHistory(site) {
  return chrome.history.search({ text: site, startTime: 0, maxResults: 0 }); // 0 = no limit
}

async function removeHistory(site) {
  let count = 0;
  for (let round = 0; round < 10; round++) {
    const items = (await searchHistory(site)).filter((i) => {
      try { return isPartOfSite(new URL(i.url).hostname, site); } catch { return false; }
    });
    if (!items.length) break;
    await Promise.all(items.map((i) => chrome.history.deleteUrl({ url: i.url })));
    count += items.length;
  }
  return count;
}

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }
