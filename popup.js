import { getSiteDomain, isCleanableUrl } from './domain.js';

const $ = (id) => document.getElementById(id);
const show = (id, on) => $(id).classList.toggle('hidden', !on);
let tab;

init();

async function init() {
  const { lastResult } = await chrome.storage.session.get('lastResult');
  if (lastResult && Date.now() - lastResult.time < 60000) {
    showReply(lastResult);
    chrome.storage.session.remove('lastResult');
  }

  [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !isCleanableUrl(tab.url)) {
    $('site').textContent = 'Not Supported On This Page';
    show('main', false);
    return;
  }
  const host = new URL(tab.url).hostname;
  const site = getSiteDomain(host);
  $('site').textContent = $('confirmSite').textContent = site;
  if (host !== site) $('host').textContent = host;

  $('cachePage').onclick = () => send('cachePage');
  $('cacheSite').onclick = () => send('cacheSite');
  $('forget').onclick = () => { show('main', false); show('confirm', true); show('result', false); };
  $('no').onclick = () => { show('confirm', false); show('main', true); };
  $('yes').onclick = async () => { await send('forget'); show('confirm', false); show('main', true); };
}

async function send(action) {
  document.querySelectorAll('button').forEach((b) => { b.disabled = true; });
  setResult('Working…');
  try {
    const res = await chrome.runtime.sendMessage({ action, url: tab.url, tabId: tab.id });
    chrome.storage.session.remove('lastResult');
    showReply(res);
  } catch (e) {
    setResult(e.message, true);
  }
  document.querySelectorAll('button').forEach((b) => { b.disabled = false; });
}

function showReply(res) {
  if (!res || !res.ok) return setResult((res && res.error) || 'Failed', true);
  const d = res.details;
  setResult(d ? `${res.message}\n${d.cookiesRemoved} Cookies · ${d.historyRemoved} History Items` : res.message, false, true);
}

function setResult(text, isError = false, isDone = false) {
  const r = $('result');
  $('message').textContent = text;
  $('done').style.display = isDone ? '' : 'none';
  r.classList.toggle('error', isError);
  show('result', true);
}
