// Small helpers to work out "which site is this?".
// Example: "mail.google.com" -> site "google.com".

// Country endings that have two parts (like "co.uk" or "com.bd").
// This is a short list, not the full public list. Unknown cases fall back to the last two parts.
const TWO_PART_ENDINGS = new Set([
  'co.uk', 'org.uk', 'ac.uk', 'gov.uk', 'me.uk', 'net.uk', 'ltd.uk', 'plc.uk',
  'com.bd', 'net.bd', 'org.bd', 'gov.bd', 'edu.bd', 'ac.bd',
  'co.in', 'net.in', 'org.in', 'gov.in', 'ac.in', 'edu.in', 'firm.in', 'gen.in', 'ind.in',
  'com.au', 'net.au', 'org.au', 'edu.au', 'gov.au',
  'co.nz', 'org.nz', 'co.za', 'org.za', 'co.jp', 'ne.jp', 'or.jp', 'ac.jp',
  'co.kr', 'or.kr', 'com.br', 'net.br', 'org.br', 'com.cn', 'net.cn', 'org.cn',
  'com.sg', 'com.my', 'com.pk', 'com.np', 'com.lk', 'com.mx', 'com.tr', 'com.hk',
  'com.tw', 'com.sa', 'com.eg', 'com.ng', 'com.ar', 'com.co', 'com.ph', 'com.vn',
  'co.id', 'co.th', 'co.il', 'com.ua', 'github.io', 'gitlab.io', 'blogspot.com',
  'herokuapp.com', 'vercel.app', 'netlify.app', 'pages.dev', 'web.app', 'firebaseapp.com'
]);

export function isIpAddress(host) {
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':') || host.startsWith('[');
}

// Returns the main site name for a hostname.
export function getSiteDomain(hostname) {
  const host = String(hostname || '').toLowerCase().replace(/\.$/, '');
  if (!host || isIpAddress(host) || !host.includes('.')) return host; // localhost, IPs
  const parts = host.split('.');
  if (parts.length <= 2) return host;
  const lastTwo = parts.slice(-2).join('.');
  if (TWO_PART_ENDINGS.has(lastTwo)) return parts.slice(-3).join('.');
  return lastTwo;
}

// true if "host" is the site itself or any sub-part of it (mail.google.com is part of google.com).
export function isPartOfSite(host, siteDomain) {
  const h = String(host || '').toLowerCase().replace(/^\./, '').replace(/\.$/, '');
  const d = String(siteDomain || '').toLowerCase();
  if (!h || !d) return false;
  return h === d || h.endsWith('.' + d);
}

// Only normal web pages can be cleaned (not chrome:// or file:// pages).
export function isCleanableUrl(url) {
  try {
    const u = new URL(url);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

// Turns host names into web addresses (origins) for both http and https.
export function originsForHosts(hosts) {
  const out = new Set();
  for (const h of hosts) {
    const clean = String(h).toLowerCase().replace(/^\./, '');
    for (const scheme of ['https://', 'http://']) {
      try {
        const o = new URL(scheme + clean).origin; // skips anything that is not a valid address
        if (o !== 'null') out.add(o);
      } catch { /* ignore */ }
    }
  }
  return [...out];
}

// Builds the address needed to delete one cookie.
export function cookieUrl(cookie) {
  const host = String(cookie.domain || '').replace(/^\./, '');
  return (cookie.secure ? 'https://' : 'http://') + host + (cookie.path || '/');
}

// Makes a safe text pattern for searching URLs of this site (used for download history).
export function siteUrlRegex(siteDomain) {
  const esc = siteDomain.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return '^https?://([^/]*\\.)?' + esc + '(:\\d+)?(/|$)';
}
