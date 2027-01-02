/**
 * The parts of the ops panel worth testing on their own: the password check,
 * which page a web address asks for, and filling the private values into the
 * page.
 *
 * Kept apart from server.mjs because that file reads files and starts a web
 * server as soon as it is loaded. Nothing in this file touches the disk, the
 * network or the environment, so the tests can call it directly.
 *
 * Copied from the Pasadena Works panel (~/Projects/property-page/ops-panel/lib.js)
 * on 2026-12-20, minus its property-access page, which Therese does not need.
 */
import crypto from 'node:crypto';

/* Values the panel may show, all set as Railway variables on this service and
   never written into the repo, which is public. Anything not on this list
   stays a literal {{NAME}} in the page. Never add OPS_USERNAME or
   OPS_PASSWORD here. */
export const PANEL_VARIABLES = [
  // The CRM's and n8n's names were taken off this list on 2027-01-01, when both
  // were switched off, so the page can no longer show their logins.
  // Which email owns each outside account
  'CALENDLY_LOGIN_EMAIL',
  'APOLLO_LOGIN_EMAIL',
  'LOOPS_LOGIN_EMAIL',
  'WEB3FORMS_LOGIN_EMAIL',
  'WIX_LOGIN_EMAIL',
  // Internal dashboard addresses that carry account numbers
  'RAILWAY_PROJECT_URL',
  'GA4_URL',
  'WIX_DASHBOARD_URL',
  'CLOUDFLARE_WORKER_URL',
];


/**
 * Compares two strings in constant time, so an attacker can't guess a password
 * one character at a time by timing how long a wrong guess takes.
 *
 * timingSafeEqual needs two buffers of the same length, so the shorter one is
 * padded and the lengths compared separately.
 *
 * NOTE: safeEqual('', '') is TRUE. Two missing values "match". That is why
 * authorize() below refuses outright when a password isn't set.
 */
export function safeEqual(a, b) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  const maxLen = Math.max(bufA.length, bufB.length, 1);
  const paddedA = Buffer.alloc(maxLen);
  const paddedB = Buffer.alloc(maxLen);
  bufA.copy(paddedA);
  bufB.copy(paddedB);
  return crypto.timingSafeEqual(paddedA, paddedB) && bufA.length === bufB.length;
}

/**
 * Decides whether a request gets in, given its Authorization header and the
 * username and password set on Railway (OPS_USERNAME, OPS_PASSWORD).
 *
 * If either setting is missing, nobody gets in. Without this, a missing
 * setting would compare '' with '', which safeEqual calls a match, and every
 * visitor would see the panel and the logins it shows.
 *
 * Returns a reason, not just yes/no, so the server can answer 503 ("the panel
 * isn't set up") apart from 401 ("wrong password"). Those are different
 * problems and whoever is fixing it needs to tell them apart.
 */
export function authorize(header, expectedUser, expectedPass) {
  if (!expectedUser || !expectedPass) return { ok: false, reason: 'unconfigured' };

  const [scheme, encoded] = String(header || '').split(' ');
  if (scheme !== 'Basic' || !encoded) return { ok: false, reason: 'no-credentials' };

  const decoded = Buffer.from(encoded, 'base64').toString('utf8');
  const separator = decoded.indexOf(':');
  if (separator === -1) return { ok: false, reason: 'no-credentials' };

  const user = decoded.slice(0, separator);
  const pass = decoded.slice(separator + 1);
  // Both comparisons always run, so a right username with a wrong password
  // takes as long as a wrong username.
  const userOk = safeEqual(user, expectedUser);
  const passOk = safeEqual(pass, expectedPass);
  const ok = userOk && passOk;
  return { ok, reason: ok ? 'ok' : 'bad-credentials' };
}

/**
 * Says which page a web address asks for, not whether it exists. The server
 * then looks the document up in a list built at startup, so nothing a visitor
 * types can ever reach the disk (`/docs/../../etc/passwd` is simply not on
 * the list).
 */
export function routeFor(url) {
  const pathname = String(url || '/').split('?')[0].replace(/\/+$/, '') || '/';
  if (pathname === '/') return { kind: 'panel' };
  if (pathname === '/docs') return { kind: 'docs-index' };
  if (pathname.startsWith('/docs/')) {
    return { kind: 'doc', slug: pathname.slice('/docs/'.length) };
  }
  if (pathname.startsWith('/files/')) {
    return { kind: 'file', name: pathname.slice('/files/'.length) };
  }
  return { kind: 'not-found' };
}

/** Makes a value safe to place in page text or inside a "quoted" attribute. */
export function escape(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Fills `{{NAME}}` placeholders in the panel page from Railway variables, so
 * logins and internal addresses can be SHOWN on the panel without ever being
 * written into this public repo. Git keeps everything forever, even after a
 * later delete.
 *
 * Only names on the `allowed` list are filled. Anything else stays exactly as
 * typed, so nobody can print OPS_PASSWORD or another secret just by writing
 * its name into index.html. Values are escaped because they land in page text
 * and in attributes. A missing variable shows `notSet` instead of a blank, so
 * an unset login is obvious on the card.
 */
export function fillSecrets(html, env, allowed, notSet = 'not set') {
  return html.replace(/\{\{([A-Z0-9_]+)\}\}/g, (match, name) => {
    if (!allowed.includes(name)) return match;
    const value = env[name];
    return value ? escape(value) : notSet;
  });
}
