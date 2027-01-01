/**
 * Therese's ops panel: one password-protected page of links and logins, plus
 * read-only copies of this repo's docs. Runs on Railway at ops.theresewhite.com.
 *
 * Plain Node with no runtime packages, on purpose: nothing to update, and
 * nothing third-party that could see the logins this page shows.
 *
 *   npm run dev   (from ops/)  → http://localhost:3161, sign in with ops / ops
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { authorize, routeFor, fillSecrets, escape, PANEL_VARIABLES } from './lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DOCS_DIR = path.join(HERE, 'docs');
const styles = fs.readFileSync(path.join(HERE, 'styles.css'), 'utf8');

/* The doc list for the sidebar, written by `npm run docs:sync`. The server
   never goes looking for files itself, so the sidebar and the pages can't
   disagree. */
let manifest = { stamp: 'never', docs: [] };
const manifestPath = path.join(DOCS_DIR, '_manifest.json');
if (fs.existsSync(manifestPath)) manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

/* Every rendered doc, read once at startup and kept by name. Only names on
   this list are ever served, so a web address can't reach the disk. */
const fragments = new Map();
if (fs.existsSync(DOCS_DIR)) {
  for (const file of fs.readdirSync(DOCS_DIR)) {
    if (!file.endsWith('.html')) continue;
    fragments.set(file.replace(/\.html$/, ''), fs.readFileSync(path.join(DOCS_DIR, file), 'utf8'));
  }
}

/* Downloadable PDFs, kept the same way: read at startup, served by name only,
   and behind the same password as everything else. */
const FILES_DIR = path.join(HERE, 'files');
const files = new Map();
if (fs.existsSync(FILES_DIR)) {
  for (const file of fs.readdirSync(FILES_DIR)) {
    if (file.endsWith('.pdf')) files.set(file, fs.readFileSync(path.join(FILES_DIR, file)));
  }
}

const panel = fillSecrets(
  fs.readFileSync(path.join(HERE, 'index.html'), 'utf8'),
  process.env,
  PANEL_VARIABLES,
);
const titleOf = (slug) => manifest.docs.find((d) => d.slug === slug)?.title;

function sidebar(currentSlug) {
  const groups = [...new Set(manifest.docs.map((d) => d.group))];
  const sections = groups
    .map((group) => {
      const items = manifest.docs
        .filter((d) => d.group === group)
        .map((d) => {
          const current = d.slug === currentSlug ? ' class="is-current"' : '';
          return `      <li><a href="/docs/${escape(d.slug)}"${current}>${escape(d.title)}</a></li>`;
        })
        .join('\n');
      return `    <p class="sidebar__label">${escape(group)}</p>\n    <ul class="sidebar__list">\n${items}\n    </ul>`;
    })
    .join('\n');

  const allCurrent = currentSlug === 'index' ? ' class="is-current"' : '';
  return `<nav class="sidebar">
    <a class="sidebar__home" href="/">Therese White <span>/ ops</span></a>
    <p class="sidebar__label">Documents</p>
    <ul class="sidebar__list">
      <li><a href="/docs/"${allCurrent}>All documents</a></li>
    </ul>
${sections}
    <p class="sidebar__label" style="margin-top: 1.75rem;">Snapshot</p>
    <p style="color: var(--ink-faint); font-size: 0.7rem; padding: 0 0.5rem; line-height: 1.45;">
      ${escape(manifest.stamp)}. Refresh with <code>npm run docs:sync</code> in <code>ops/</code>.
    </p>
  </nav>`;
}

function shell(title, main, currentSlug) {
  // No webfonts and no outside scripts: the page calls no third party, so no
  // one else learns when this private panel is opened.
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<link rel="icon" href="data:,">
<title>${escape(title)}</title>
<style>${styles}</style>
</head>
<body>
<div class="layout">
${sidebar(currentSlug)}
  <main class="main">
${main}
  </main>
</div>
</body>
</html>`;
}

function pageFor(url) {
  const route = routeFor(url);
  if (route.kind === 'panel') {
    const [, title = 'Therese White ops panel'] = panel.match(/<title>(.*?)<\/title>/) ?? [];
    return shell(title, panel.replace(/<title>.*?<\/title>\s*/, ''), null);
  }
  if (route.kind === 'docs-index') {
    const fragment = fragments.get('index');
    return fragment ? shell('Docs — ops', fragment, 'index') : null;
  }
  if (route.kind === 'doc') {
    const fragment = fragments.get(route.slug);
    return fragment ? shell(`${titleOf(route.slug) ?? route.slug} — ops`, fragment, route.slug) : null;
  }
  return null;
}

/* NOTHING HERE MAY BE STORED by the browser or anything in between. The panel
   shows logins; without this header a browser may keep a copy on disk and
   show it again after sign-out. `no-store` is the only setting that forbids
   saving it at all. It goes on 401 and 404 too, since the 404 page carries
   the sidebar. */
const NO_STORE = { 'Cache-Control': 'no-store, max-age=0', Pragma: 'no-cache' };
const REALM = 'Therese White ops';

const server = http.createServer((req, res) => {
  const decision = authorize(
    req.headers.authorization,
    process.env.OPS_USERNAME || '',
    process.env.OPS_PASSWORD || '',
  );

  // Not set up means closed to everyone. See authorize() in lib.mjs.
  if (decision.reason === 'unconfigured') {
    console.error('OPS_USERNAME and OPS_PASSWORD are not both set: refusing every request.');
    res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8', ...NO_STORE });
    res.end('Ops panel is not configured.');
    return;
  }

  if (!decision.ok) {
    res.writeHead(401, {
      'WWW-Authenticate': `Basic realm="${REALM}", charset="UTF-8"`,
      'Content-Type': 'text/plain; charset=utf-8',
      ...NO_STORE,
    });
    res.end('Authentication required.');
    return;
  }

  const route = routeFor(req.url || '/');
  const file = route.kind === 'file' ? files.get(route.name) : undefined;
  if (file) {
    res.writeHead(200, {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${route.name}"`,
      ...NO_STORE,
    });
    res.end(file);
    return;
  }

  const page = pageFor(req.url || '/');
  if (!page) {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', ...NO_STORE });
    res.end(shell('Not found — ops', '<div class="wrap wrap--prose"><p>Not found. <a href="/">Back to the panel</a>.</p></div>', null));
    return;
  }

  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', ...NO_STORE });
  res.end(page);
});

const port = process.env.PORT || 3161;
server.listen(port, () => {
  console.log(`ops panel listening on ${port}, ${manifest.docs.length} docs in the sidebar`);
  // Only the throwaway local login is ever printed. On Railway this line
  // doesn't appear.
  if (process.env.OPS_USERNAME === 'ops' && process.env.OPS_PASSWORD === 'ops') {
    console.log(`  local preview: http://localhost:${port}  (sign in with ops / ops)`);
  }
});
