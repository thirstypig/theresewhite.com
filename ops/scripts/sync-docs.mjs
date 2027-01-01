/**
 * Renders this repo's docs into ops/docs/ for the panel's Documents section.
 *
 *   cd ops && npm run docs:sync
 *
 * Rendered HERE, not by the server, so the deployed panel needs no packages:
 * it only serves finished HTML. `marked` is a dev-only package.
 *
 * Why a copy at all: Railway builds only the ops/ folder, so the server can't
 * read ../STATUS.md at run time. The copy is a SNAPSHOT. Every page says the
 * commit and date it came from, so a stale page admits it.
 *
 * Refuses to run while any source doc has edits that aren't committed, so a
 * page can never show words that aren't in git. (The Pasadena Works version
 * checks other repos' branches; here every source is this same repo, so the
 * commit stamp does that job.)
 *
 * The repo is public and so are these docs. Never add a doc from a private
 * repo to this list.
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { marked } from 'marked';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const OUT = join(HERE, '..', 'docs');

/** [path from the repo root, title, sidebar group] */
const DOCS = [
  ['ops/README.md', 'Ops panel: how it works', 'Back office'],
  ['ops/guides/apollo.md', 'How Apollo works', 'Back office'],
  ['STATUS.md', 'Status', 'Website'],
  ['README.md', 'README', 'Website'],
  ['DEPLOY.md', 'Deploying', 'Website'],
  ['CLAUDE.md', 'Rules for Claude', 'Website'],
];

// Every debugging write-up, found rather than listed, so a new one appears
// without anyone remembering to add it.
const solutionsRoot = join(ROOT, 'docs', 'solutions');
if (existsSync(solutionsRoot)) {
  for (const category of readdirSync(solutionsRoot, { withFileTypes: true })) {
    if (!category.isDirectory()) continue;
    for (const file of readdirSync(join(solutionsRoot, category.name)).sort()) {
      if (!file.endsWith('.md')) continue;
      const title = file.replace(/\.md$/, '').replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());
      DOCS.push([`docs/solutions/${category.name}/${file}`, title, 'Debugging notes']);
    }
  }
}

const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();

const dirty = git('status', '--porcelain', '--', ...DOCS.map(([p]) => p));
if (dirty) {
  console.error('Refusing to sync: these docs have edits that are not committed yet:\n' + dirty);
  console.error('Commit them first, so the panel only ever shows what is in git.');
  process.exit(1);
}

const commit = git('rev-parse', '--short', 'HEAD');
const branch = git('rev-parse', '--abbrev-ref', 'HEAD');

const slugFor = (p) => p.replace(/\.md$/, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
const slugByPath = new Map(DOCS.map(([p]) => [p, slugFor(p)]));

const escape = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const stamp = new Date().toLocaleString('en-US', {
  timeZone: 'America/Los_Angeles',
  dateStyle: 'medium',
  timeStyle: 'short',
});

// Start clean, so a deleted doc disappears instead of lingering.
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const written = [];
for (const [path, title, group] of DOCS) {
  const source = join(ROOT, path);
  if (!existsSync(source)) {
    console.warn(`  skipped (not found): ${path}`);
    continue;
  }
  const slug = slugFor(path);
  let body = marked.parse(readFileSync(source, 'utf8'), { gfm: true });

  // Links between synced docs stay clickable inside the panel. A link to a
  // doc that isn't synced is left as it is rather than pointed at a 404.
  const folder = path.includes('/') ? path.slice(0, path.lastIndexOf('/') + 1) : '';
  body = body.replace(/href="([^"#]+\.md)(#[^"]*)?"/g, (whole, target, hash = '') => {
    const clean = target.replace(/^\.\//, '');
    const hit = slugByPath.get(folder + clean) ?? slugByPath.get(clean);
    return hit ? `href="/docs/${hit}${hash}"` : whole;
  });

  writeFileSync(
    join(OUT, `${slug}.html`),
    `<div class="wrap wrap--prose">
  <div class="stamp">
    <b>Snapshot</b> of <code>${escape(path)}</code> at commit <code>${escape(commit)}</code> (${escape(branch)}), taken ${escape(stamp)} Pacific.
    The live file is in the repo; if this looks out of date, it is. Re-run <code>npm run docs:sync</code> in <code>ops/</code>, then commit.
  </div>
  <div class="prose">${body}</div>
</div>`,
  );
  written.push({ slug, title, group, path });
}

const groups = [...new Set(written.map((d) => d.group))];

writeFileSync(
  join(OUT, 'index.html'),
  `<div class="wrap wrap--prose">
  <h1 style="font-family: var(--font-display); margin: 0 0 0.5rem;">Documents</h1>
  <p style="color: var(--ink-faint); font-size: 0.8rem; margin: 0 0 2.5rem;">
    Snapshot of commit ${escape(commit)}, taken ${escape(stamp)} Pacific · ${written.length} documents
  </p>
${groups
  .map(
    (g) => `  <p class="section-label">${escape(g)}</p>
  <ul class="doc-list">
${written
  .filter((d) => d.group === g)
  .map((d) => `    <li><a href="/docs/${d.slug}">${escape(d.title)}<span>${escape(d.path)}</span></a></li>`)
  .join('\n')}
  </ul>`,
  )
  .join('\n')}
</div>`,
);

writeFileSync(
  join(OUT, '_manifest.json'),
  JSON.stringify(
    {
      stamp: `${stamp} Pacific, commit ${commit}`,
      docs: groups.flatMap((g) => written.filter((d) => d.group === g)).map(({ slug, title, group }) => ({ slug, title, group })),
    },
    null,
    2,
  ) + '\n',
);

console.log(`Rendered ${written.length} documents into ops/docs/ from commit ${commit} (${branch}), ${stamp} Pacific`);
