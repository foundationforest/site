// Builds dist/, the site Vercel serves. No dependencies: run `node build.mjs`.
//
//   page.html         the landing page's markup (the scenes are drawn and run by assets/js)
//   privacy.md        the text of /privacy, word for word
//   terms.md          the text of /terms, word for word
//   assets/           everything else: styles, scripts, fonts, three.js, icons, the link preview image
//
// The build stops if it finds an em dash in any of them.

import { readFileSync, writeFileSync, rmSync, cpSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const SITE = 'https://forest.foundation';
const root = new URL('.', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8').replace(/\r\n?/g, '\n');

const TITLE = 'Forest | Get found for being good';
const DESCRIPTION = 'Forest lets strangers find and trust each other directly. Get verified once, own your profile and the reviews you earn, and let your own AI post and search for you. No platform in the middle.';
// The company's details sit in the footer, because UK law asks for them on its website.
const COMPANY = 'Open Forest Foundation Community Interest Company · Registered in England and Wales, no. 17604209 · 128 City Road, London EC1V 2NX';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = (s) => esc(s).replace(/"/g, '&quot;');

// ---------- the <head> every page shares ----------

function head(title, description, path, { image = true } = {}) {
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#123b2b">
<title>${esc(title)}</title>
<meta name="description" content="${attr(description)}">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:title" content="${attr(title)}">
<meta property="og:description" content="${attr(description)}">${image ? `
<meta property="og:image" content="${SITE}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A globe of connected people, and the words: Get found for being good.">
<meta name="twitter:card" content="summary_large_image">` : ''}
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icon-180.png">
<link rel="preload" href="/fonts/fraunces.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/figtree.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css">`;
}

// ---------- privacy.md and terms.md ----------

const GITHUB_HOST = /(^|\.)github\.com$/;
function anchor(url, text) {
  const host = (url.match(/^https?:\/\/([^/?#:]+)/i)?.[1] ?? '').toLowerCase();
  const tab = GITHUB_HOST.test(host) || host === 'index.forest.foundation' ? ' target="_blank" rel="noopener"' : '';
  return `<a href="${attr(url)}"${tab}>${inline(text)}</a>`;
}

// Inline: links, **bold**, *italic*, and typographic quotes (the same characters, set properly).
function inline(src) {
  const links = [];
  let s = src.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, text, url) => {
    links.push(anchor(url, text));
    return `\u0000${links.length - 1}\u0000`;
  });
  s = esc(s)
    .replace(/(^|[\s(\[])'/g, '$1‘').replace(/'/g, '’')
    .replace(/(^|[\s(\[])"/g, '$1“').replace(/"/g, '”')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => links[i]);
}

const plain = (src) => src.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*+/g, '');
const slug = (s) => plain(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Block level: headings, paragraphs, "- " bullet lists, "1. " numbered lists and | tables |.
// A table has a header row, a --- row under it, and rows of as many cells.
function parseDocument(text, name) {
  const lines = text.split('\n');
  const out = [];
  let para = null, list = null;
  const cells = (row) => row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) { para = null; if (list) list.open = false; continue; }
    const heading = line.match(/^(#{1,3})\s+(.*)$/);
    const bullet = line.match(/^-\s+(.*)$/);
    const number = line.match(/^(\d+)\.\s+(.*)$/);
    if (heading) {
      para = list = null;
      out.push({ type: 'h' + heading[1].length, text: heading[2] });
    } else if (line.startsWith('|')) {
      para = list = null;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(cells(lines[i++]));
      i--;
      if (rows.length < 3 || !rows[1].every((c) => /^:?-{3,}:?$/.test(c))) throw new Error(`${name}: a table needs a header row and a --- row under it.`);
      if (rows.some((r) => r.length !== rows[0].length)) throw new Error(`${name}: a table row has the wrong number of cells ("${rows[0][0]}...").`);
      out.push({ type: 'table', head: rows[0], rows: rows.slice(2) });
    } else if (bullet || number) {
      para = null;
      const type = bullet ? 'ul' : 'ol';
      if (list?.type !== type || !list.open) out.push(list = { type, start: bullet ? 1 : Number(number[1]), items: [], open: true });
      list.open = true;
      list.items.push((bullet ?? [0, number[2]])[1]);
    } else if (list?.open) {
      list.items[list.items.length - 1] += ' ' + line;
    } else if (para) {
      para.text += ' ' + line;
    } else {
      list = null;
      out.push(para = { type: 'p', text: line });
    }
  }
  return out;
}

function renderDocument(blocks, name) {
  const ids = new Set();
  let where = '';
  return blocks.map((b) => {
    switch (b.type) {
      case 'h1': return `<h1>${inline(b.text)}</h1>`;
      case 'h2': {
        const id = slug(b.text);
        if (!id || ids.has(id)) throw new Error(`${name}: the heading "${b.text}" makes an id that is empty or already used.`);
        ids.add(id);
        where = plain(b.text);
        return `<h2 id="${id}">${inline(b.text)}</h2>`;
      }
      case 'h3': return `<h3>${inline(b.text)}</h3>`;
      case 'p': return `<p>${inline(b.text)}</p>`;
      case 'ul': return `<ul>${b.items.map((t) => `<li>${inline(t)}</li>`).join('')}</ul>`;
      case 'ol': return `<ol${b.start === 1 ? '' : ` start="${b.start}"`}>${b.items.map((t) => `<li>${inline(t)}</li>`).join('')}</ol>`;
      case 'table': {
        // The wrapper scrolls sideways on a narrow screen, and can be scrolled with the keyboard.
        const th = b.head.map((c) => (c ? `<th scope="col">${inline(c)}</th>` : '<td></td>')).join('');
        const tr = b.rows.map(([first, ...rest]) => `<tr><th scope="row">${inline(first)}</th>${rest.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('');
        return `<div class="table" role="region" aria-label="${attr(where)}" tabindex="0"><table class="t${b.head.length}"><thead><tr>${th}</tr></thead><tbody>${tr}</tbody></table></div>`;
      }
    }
  }).join('\n');
}

function documentPage(file, path) {
  const text = read(file);
  const blocks = parseDocument(text, file);
  if (blocks[0]?.type !== 'h1' || blocks.filter((b) => b.type === 'h1').length !== 1) throw new Error(`${file} must open with one # title.`);
  const title = plain(blocks[0].text);
  const opening = blocks.find((b, i) => b.type === 'p' && blocks.slice(0, i).some((x) => x.type === 'h2'));
  const description = plain(opening?.text ?? '').split(/(?<=[.?!])\s+/)[0];
  return `<!doctype html>
<html lang="en" class="docs">
<head>
${head(`${title} | Forest`, description, path, { image: false })}
</head>
<body>
<main class="doc">
<a class="back" href="/"><span aria-hidden="true">←</span> Home</a>
<article>
${renderDocument(blocks, file)}
</article>
</main>
<footer class="doc-end"><nav aria-label="Privacy, terms and code"><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="https://github.com/foundationforest" target="_blank" rel="noopener">Code on GitHub</a><a href="mailto:support@forest.foundation">support@forest.foundation</a></nav><p>${esc(COMPANY)}</p></footer>
</body>
</html>
`;
}

// ---------- the guard: no em dashes, anywhere a visitor could read ----------

function noEmDashes(label, text) {
  if (text.includes('—')) throw new Error(`${label} contains an em dash.`);
}
function scan(dir, label = '') {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name), rel = label + name;
    if (statSync(p).isDirectory()) { if (name !== 'fonts' && name !== 'vendor') scan(p, rel + '/'); continue; }
    if (/\.(js|css|svg|html|txt|md)$/.test(name)) noEmDashes('assets/' + rel, readFileSync(p, 'utf8'));
  }
}
scan(new URL('assets/', root).pathname);
for (const f of ['page.html', 'privacy.md', 'terms.md']) noEmDashes(f, read(f));

// ---------- write dist/ ----------

const dist = new URL('dist/', root);
rmSync(dist, { recursive: true, force: true });
cpSync(new URL('assets/', root), dist, { recursive: true });

const page = read('page.html')
  .replace('<!--HEAD-->', head(TITLE, DESCRIPTION, '/'))
  .replace('<!--COMPANY-->', esc(COMPANY));
noEmDashes('The page', page);
writeFileSync(new URL('index.html', dist), page);
console.log(`Built dist/index.html (${(page.length / 1024).toFixed(1)} KB)`);

// /privacy and /terms are folders with an index.html, which Vercel serves at the plain address.
for (const [file, path] of [['privacy.md', '/privacy'], ['terms.md', '/terms']]) {
  const html = documentPage(file, path);
  noEmDashes(`The ${path} page`, html);
  mkdirSync(new URL(`.${path}/`, dist));
  writeFileSync(new URL(`.${path}/index.html`, dist), html);
  console.log(`Built dist${path}/index.html (${(html.length / 1024).toFixed(1)} KB)`);
}
