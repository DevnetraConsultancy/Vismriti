import { getSiteDomain, isCleanableUrl } from './domain.js';

const $ = (id) => document.getElementById(id);
const show = (id, on) => $(id).classList.toggle('hidden', !on);
let tab;

init();
document.querySelectorAll('[aria-description]').forEach(addTip);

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

// Tooltip: shown after a short wait, under the mouse if there is room, otherwise above the button.
function addTip(button) {
  const tip = $('tip');
  let timer;
  const open = (x) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (button.disabled || !button.offsetParent) return;
      tip.firstChild.textContent = button.textContent.trim();
      tip.lastChild.textContent = button.getAttribute('aria-description');
      const b = button.getBoundingClientRect();
      const { width, height } = tip.getBoundingClientRect();
      const page = document.body.getBoundingClientRect();
      const below = b.bottom + 5;
      tip.style.left = `${Math.max(6, Math.min(x, page.width - width - 6))}px`;
      tip.style.top = `${below + height + 4 <= page.height ? below : Math.max(4, b.top - height - 5)}px`;
      tip.classList.add('on');
    }, 500);
  };
  const close = () => { clearTimeout(timer); tip.classList.remove('on'); };
  button.addEventListener('mouseenter', (e) => open(e.clientX));
  button.addEventListener('focus', () => { if (button.matches(':focus-visible')) open(button.getBoundingClientRect().left); });
  for (const end of ['mouseleave', 'blur', 'click']) button.addEventListener(end, close);
}
