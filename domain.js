// Small helpers to work out "which site is this?".
// Example: "mail.google.com" -> site "google.com".

import SUFFIXES from './suffixes.js';

const ENDINGS = new Set(SUFFIXES.split(' '));

// How many parts the ending of a hostname has: "com" is 1, "co.uk" and "workers.dev" are 2.
function endingLength(parts) {
  for (let i = 0; i < parts.length; i++) {
    const name = parts.slice(i).join('.');
    if (ENDINGS.has('!' + name)) return parts.length - i - 1;
    if (ENDINGS.has(name) || ENDINGS.has('*.' + parts.slice(i + 1).join('.'))) return parts.length - i;
  }
  return 1;
}

// true for a name that is itself an ending, such as "github.io". Its sub-parts belong to other people.
export function isSharedEnding(host) {
  return host.includes('.') && !isIpAddress(host) && endingLength(host.split('.')) >= host.split('.').length;
}

export function isIpAddress(host) {
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':') || host.startsWith('[');
}

// Returns the main site name for a hostname.
export function getSiteDomain(hostname) {
  const host = String(hostname || '').toLowerCase().replace(/\.$/, '');
  if (!host || isIpAddress(host) || !host.includes('.')) return host; // localhost, IPs
  const parts = host.split('.');
  return parts.slice(-(endingLength(parts) + 1)).join('.');
}

// true if "host" is the site itself or any sub-part of it (mail.google.com is part of google.com).
export function isPartOfSite(host, siteDomain) {
  const h = String(host || '').toLowerCase().replace(/^\./, '').replace(/\.$/, '');
  const d = String(siteDomain || '').toLowerCase();
  if (!h || !d) return false;
  return h === d || (!isSharedEnding(d) && h.endsWith('.' + d));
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
  return '^https?://' + (isSharedEnding(siteDomain) ? '' : '([^/]*\\.)?') + esc + '(:\\d+)?(/|$)';
}
