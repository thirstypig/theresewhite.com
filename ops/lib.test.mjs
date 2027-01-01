import { describe, it, expect } from 'vitest';
import { safeEqual, authorize, routeFor, escape, fillSecrets, PANEL_VARIABLES } from './lib.mjs';

/* The ops panel shows the logins for Therese's CRM and automations. Each test
   says what would go wrong if it stopped passing. */

const creds = (user, pass) => 'Basic ' + Buffer.from(`${user}:${pass}`).toString('base64');

describe('safeEqual', () => {
  it('tells equal and unequal strings apart', () => {
    expect(safeEqual('mediate-2026', 'mediate-2026')).toBe(true);
    expect(safeEqual('mediate-2026', 'mediate-2027')).toBe(false);
    expect(safeEqual('mediate', 'mediate-2026')).toBe(false);
  });

  it('calls two empty strings EQUAL, which is why authorize() refuses when unset', () => {
    // Pinned on purpose: if someone "fixed" this, authorize()'s refusal when
    // the password is missing would look unnecessary and might be removed.
    expect(safeEqual('', '')).toBe(true);
  });
});

describe('authorize', () => {
  it('lets in the right username and password', () => {
    expect(authorize(creds('ops', 'secret'), 'ops', 'secret')).toEqual({ ok: true, reason: 'ok' });
  });

  it('refuses a wrong password, and a wrong username', () => {
    expect(authorize(creds('ops', 'nope'), 'ops', 'secret').ok).toBe(false);
    expect(authorize(creds('admin', 'secret'), 'ops', 'secret').ok).toBe(false);
  });

  it('refuses everyone when the password is not set on Railway (fails closed)', () => {
    // Otherwise an empty login would compare '' with '' and get in.
    expect(authorize(creds('', ''), '', '')).toEqual({ ok: false, reason: 'unconfigured' });
    expect(authorize(undefined, '', '')).toEqual({ ok: false, reason: 'unconfigured' });
    expect(authorize(creds('ops', ''), 'ops', '')).toEqual({ ok: false, reason: 'unconfigured' });
    expect(authorize(creds('', 'secret'), '', 'secret')).toEqual({ ok: false, reason: 'unconfigured' });
  });

  it('refuses a request with no login, or a malformed one', () => {
    expect(authorize(undefined, 'ops', 'secret').reason).toBe('no-credentials');
    expect(authorize('Bearer abc', 'ops', 'secret').reason).toBe('no-credentials');
    expect(authorize('Basic ' + Buffer.from('no-colon').toString('base64'), 'ops', 'secret').reason).toBe(
      'no-credentials',
    );
  });

  it('keeps a colon inside the password', () => {
    expect(authorize(creds('ops', 'a:b:c'), 'ops', 'a:b:c').ok).toBe(true);
  });
});

describe('routeFor', () => {
  it('maps the panel, the docs list and a document', () => {
    expect(routeFor('/')).toEqual({ kind: 'panel' });
    expect(routeFor('/?x=1')).toEqual({ kind: 'panel' });
    expect(routeFor('/docs')).toEqual({ kind: 'docs-index' });
    expect(routeFor('/docs/')).toEqual({ kind: 'docs-index' });
    expect(routeFor('/docs/status')).toEqual({ kind: 'doc', slug: 'status' });
    expect(routeFor('/files/apollo-guide.pdf')).toEqual({ kind: 'file', name: 'apollo-guide.pdf' });
  });

  it('turns path tricks into a name to look up, never a file path', () => {
    // The server only serves names on its startup list, so this is simply
    // "not found". The test pins that routeFor does no file handling at all.
    expect(routeFor('/docs/../../etc/passwd')).toEqual({ kind: 'doc', slug: '../../etc/passwd' });
    expect(routeFor('/etc/passwd')).toEqual({ kind: 'not-found' });
  });
});

describe('fillSecrets', () => {
  const allowed = ['CRM_PASSWORD', 'CRM_URL'];

  it('fills an allowed placeholder from the environment', () => {
    expect(fillSecrets('<code>{{CRM_PASSWORD}}</code>', { CRM_PASSWORD: 'pw' }, allowed)).toBe('<code>pw</code>');
  });

  it('never fills a name that is not on the list, such as the panel password itself', () => {
    const html = '<code>{{OPS_PASSWORD}}</code>';
    expect(fillSecrets(html, { OPS_PASSWORD: 'leak' }, allowed)).toBe(html);
  });

  it('shows "not set" for a missing or empty variable, never a blank', () => {
    expect(fillSecrets('{{CRM_PASSWORD}}', {}, allowed)).toBe('not set');
    expect(fillSecrets('{{CRM_PASSWORD}}', { CRM_PASSWORD: '' }, allowed)).toBe('not set');
  });

  it('escapes values, so a quote or tag in a password cannot break the page', () => {
    expect(fillSecrets('<button data-pw="{{CRM_PASSWORD}}">', { CRM_PASSWORD: `a"b<c>'d&` }, allowed)).toBe(
      '<button data-pw="a&quot;b&lt;c&gt;&#39;d&amp;">',
    );
  });
});

describe('escape', () => {
  it('turns null and undefined into an empty string, not the word "null"', () => {
    expect(escape(null)).toBe('');
    expect(escape(undefined)).toBe('');
  });
});

describe('PANEL_VARIABLES', () => {
  it('never lets the panel print its own login', () => {
    // If OPS_PASSWORD were on this list, anyone who could edit index.html
    // could put the panel's password on the page.
    expect(PANEL_VARIABLES.filter((name) => name.startsWith('OPS_'))).toEqual([]);
  });
});
