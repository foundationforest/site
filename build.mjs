// Builds dist/, the site Vercel serves. No dependencies: run `node build.mjs`.
//
// - The landing page is the canvas boards in scenes/, one screen each, in the order of BOARDS below.
//   A board is copied from the design canvas word for word; this file turns it into plain page parts
//   (its styles, its markup in a <template>, its logic) and assets/js/dc.js runs it.
// - /privacy and /terms are privacy.md and terms.md.

import { readFileSync, writeFileSync, rmSync, cpSync, mkdirSync } from 'node:fs';

const SITE = 'https://forest.foundation';
const root = new URL('.', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const DASH = '—';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = (s) => esc(s).replace(/"/g, '&quot;');

// GitHub's mark, mark-github-16 from Primer Octicons 19.42.0 (MIT License, Copyright (c) GitHub Inc.).
const GITHUB = '<svg class="gh" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656"/></svg>';

// Links to GitHub carry its mark, and links to GitHub or the index open in a new tab.
function anchor(url, text) {
  const host = (url.match(/^https?:\/\/([^/?#:]+)/i)?.[1] ?? '').toLowerCase();
  const github = /(^|\.)github\.com$/.test(host);
  const tab = github || host === 'index.forest.foundation' ? ' target="_blank" rel="noopener"' : '';
  return `<a href="${attr(url)}"${tab}>${github ? GITHUB : ''}${inline(text)}</a>`;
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

// The mark: chevrons 24 wide and 9 tall, 10 apart, with a trunk. Same as the app icon.
function mark(chevrons = 3, cls = 'mark') {
  const h = 38 + (chevrons - 3) * 10;
  let d = '';
  for (let i = 0; i < chevrons; i++) d += `M8 ${12 + i * 10}L20 ${3 + i * 10}L32 ${12 + i * 10}`;
  d += `M20 ${4 + (chevrons - 1) * 10}V${h}`;
  return `<svg class="${cls}" viewBox="0 0 40 ${h + 2}" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
}

// Block level for these pages: headings, paragraphs, "- " bullet lists (a bullet indented by two spaces sits under the
// bullet above it), "1. " numbered lists, | tables | and "> " boxes. A table has a header row, a --- row under it, and
// rows of as many cells. A box is a run of lines that each start with ">": what follows the ">" is read like the page.
function parseDocument(text, name) {
  const lines = text.split('\n');
  const out = [];
  let para = null, list = null, last = null;
  const cells = (row) => row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith('>')) {
      para = list = null;
      const inside = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) inside.push(lines[i++].trim().replace(/^>\s?/, ''));
      i--;
      out.push({ type: 'box', blocks: parseDocument(inside.join('\n'), name) });
      continue;
    }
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
      const item = last = { text: (bullet ?? [0, number[2]])[1], under: [] };
      if (bullet && /^\s{2,}/.test(lines[i]) && list?.open && list.items.length) {
        list.items[list.items.length - 1].under.push(item);
        continue;
      }
      if (list?.type !== type || !list.open) out.push(list = { type, start: bullet ? 1 : Number(number[1]), items: [], open: true });
      list.open = true;
      list.items.push(item);
    } else if (list?.open) {
      last.text += ' ' + line;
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
  const item = (t) => `<li>${inline(t.text)}${t.under.length ? `<ul>${t.under.map(item).join('')}</ul>` : ''}</li>`;
  const one = (b) => {
    switch (b.type) {
      case 'box': return `<aside class="box">${b.blocks.map(one).join('\n')}</aside>`;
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
      case 'ul': return `<ul>${b.items.map(item).join('')}</ul>`;
      case 'ol': return `<ol${b.start === 1 ? '' : ` start="${b.start}"`}>${b.items.map(item).join('')}</ol>`;
      case 'table': {
        // The wrapper scrolls sideways on a narrow screen, and can be scrolled with the keyboard.
        const th = b.head.map((c) => (c ? `<th scope="col">${inline(c)}</th>` : '<td></td>')).join('');
        const tr = b.rows.map(([first, ...rest]) => `<tr><th scope="row">${inline(first)}</th>${rest.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('');
        return `<div class="table" role="region" aria-label="${attr(where)}" tabindex="0"><table class="t${b.head.length}"><thead><tr>${th}</tr></thead><tbody>${tr}</tbody></table></div>`;
      }
    }
  };
  return blocks.map(one).join('\n');
}

// ---------- the landing page: scenes/ ----------

// The screens in order: the board's file, its id on the page, and what a screen reader hears for it.
const BOARDS = [
  ['Scene1e', 's1', 'The story'],
  ['Scene2e', 's2', 'Offering something'],
  ['Scene3e', 's3', 'Looking for something'],
  ['Scene4e', 's4', 'Start'],
  ['Scene5e', 's5', 'How can this work?'],
  ['Scene6e', 's6', 'Where it stands'],
  ['Scene7e', 's7', 'Questions'],
];

// Files the boards load from the canvas (/_blob/...), and where the site keeps the same file.
// A board that loads one not listed here stops the build: add the file to assets/ and a line here.
const ASSETS = {
  e2561a943b292f1ed6fed82a8fd01903: '/js/three.min.js',
  '48c14193b1ffd20f00fcac02b96ed785': '/film/forest-film.js',
  '499bf76fcf799980f4e5ea583bd7904d': '/film/landing-sound.mp4',
};
const blobs = (s, file) => s.replace(/\/_blob\/([0-9a-f]{32})/g, (_, id) => {
  if (!ASSETS[id]) throw new Error(`${file} loads /_blob/${id}, which build.mjs doesn't know. Add the file to assets/ and to ASSETS.`);
  return ASSETS[id];
});

function between(s, a, b, file) {
  const i = s.indexOf(a);
  const j = s.indexOf(b, i + a.length);
  if (i < 0 || j < 0) throw new Error(`${file}: can't find ${a} ... ${b}`);
  return s.slice(i + a.length, j);
}

// Splits "a, b:is(c, d)" at the commas that separate selectors.
function selectors(text) {
  const out = [];
  let depth = 0, cur = '';
  for (const ch of text) {
    if (ch === '(' || ch === '[') depth++;
    if (ch === ')' || ch === ']') depth--;
    if (ch === ',' && depth === 0) { out.push(cur); cur = ''; } else cur += ch;
  }
  out.push(cur);
  return out.map((s) => s.trim()).filter(Boolean);
}

// The end of the block that opens at text[i] ('{').
function close(text, i) {
  let depth = 0;
  for (let k = i; k < text.length; k++) {
    if (text[k] === '{') depth++;
    else if (text[k] === '}' && --depth === 0) return k;
  }
  throw new Error('A { is never closed.');
}

// A board's styles, kept to its own screen: every selector starts at the screen (#s2 .pc-t), and its
// @keyframes are renamed (s2-name) so two boards can't trip over each other. Rules for html or body go.
function scopeCss(css, id) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const frames = [...css.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]);
  const rename = (body) => frames.reduce((b, n) => b.replace(new RegExp(`(animation(?:-name)?\\s*:[^;}]*?)\\b${n}\\b`, 'g'), `$1${id}-${n}`), body);
  const walk = (text) => {
    let out = '', i = 0;
    while (i < text.length) {
      const open = text.indexOf('{', i);
      if (open < 0) break;
      const head = text.slice(i, open).trim();
      const end = close(text, open);
      const inner = text.slice(open + 1, end);
      if (head.startsWith('@keyframes')) out += `@keyframes ${id}-${head.split(/\s+/)[1]}{${inner}}\n`;
      else if (/^@(container|media|supports)/.test(head)) out += `${head}{\n${walk(inner)}}\n`;
      else if (head.startsWith('@')) out += `${head}{${inner}}\n`;
      else {
        const sel = selectors(head).filter((s) => !/^(html|body|:root)\b/.test(s)).map((s) => `#${id} ${s}`);
        if (sel.length) out += `${sel.join(',')}{${rename(inner)}}\n`;
      }
      i = end + 1;
    }
    return out;
  };
  return walk(css);
}

// A board's markup for a <template>: hooks become data-dc-* attributes (so nothing runs inline), and the
// board's outer box loses its fixed size (the screen sets it) and gains the class scene-root.
function markup(html, file) {
  html = html
    .replace(/\s(on[A-Z][A-Za-z]*)="\{\{\s*([\w$.]+)\s*\}\}"/g, (_, ev, p) => ` data-dc-on-${ev.slice(2).toLowerCase()}="${p}"`)
    .replace(/\sref="\{\{\s*([\w$.]+)\s*\}\}"/g, ' data-dc-ref="$1"')
    .replace(/\sstyle="([^"]*)"/g, ' data-dc-style="$1"')
    .replace(/\s(d|points|transform)="([^"]*\{\{[^"]*)"/g, ' data-dc-attr-$1="$2"')
    .replace(/^<([\w-]+)([^>]*)>/, (_, tag, attrs) => {
      attrs = attrs
        .replace(/data-dc-style="([^"]*)"/, (__, v) => `data-dc-style="${v.split(';').filter((d) => !/^\s*(width|height)\s*:/.test(d)).join(';').trim()}"`)
        .replace(/class="([^"]*)"/, 'class="$1 scene-root"');
      return `<${tag}${attrs}>`;
    });
  if (/\son[a-z]+\s*=/i.test(html)) throw new Error(`${file}: an event hook this build doesn't understand.`);
  if (!html.includes('scene-root')) throw new Error(`${file}: its outer box has no class.`);
  return html;
}

function board([file, id, label]) {
  const name = `scenes/${file}.dc.html`;
  const src = read(name).replace(/\r\n?/g, '\n');
  if (src.includes(DASH)) throw new Error(`${name} contains an em dash.`);
  const script = between(src, 'data-dc-script', '</script>', name).replace(/^[^>]*>/, '').trim();
  if (!script.startsWith('class Component extends DCLogic')) throw new Error(`${name}: its script should be one class Component extends DCLogic.`);
  const needs = [...between(src, '<head>', '</head>', name).matchAll(/<script src="(\/_blob\/[^"]+)"/g)].map((m) => blobs(m[1], name));
  return {
    id, label,
    css: scopeCss(between(src, '<style>', '</style>', name), id),
    html: markup(blobs(between(src, '</helmet>', '</x-dc>', name).trim(), name), name),
    js: `DC.define('${id}', ${blobs(script, name)});\n`,
    needs,
  };
}

const DESCRIPTION = 'Forest returns the web to its roots, allowing strangers to find and trust each other directly.';
const boards = BOARDS.map(board);

// ---------- the page in plain words ----------

// The scenes are drawn by scripts, so a reader that runs none (an AI asked about this link, a search engine) would find a
// nearly empty page. This takes the words out of the same boards the page is built from and writes them twice: as
// /llms.txt, and inside <noscript>, which a browser that runs scripts never shows. Nobody's screen changes. If a board's
// words move so that they cannot be found here, the build stops instead of publishing a text that no longer matches.
function words() {
  const src = (f) => read(`scenes/${f}.dc.html`);
  const need = (v, what) => { if (v === null || v === undefined || (Array.isArray(v) && !v.length)) throw new Error(`The page in plain words: could not find ${what}.`); return v; };
  const grab = (text, re, what) => need(text.match(re), what)[1];
  const js = (code) => Function(`"use strict"; return (${code});`)();
  const s1 = src('Scene1e'), s2 = src('Scene2e'), s3 = src('Scene3e'), s4 = src('Scene4e'), s6 = src('Scene6e'), s7 = src('Scene7e');
  const side = (s, n) => ({
    ask: js(grab(s, /var Q = ('[^']*'|"[^"]*")/, `slide ${n}'s question`)),
    title: js(grab(s, /var H = ('[^']*'|"[^"]*")/, `slide ${n}'s title`)),
    rows: js(grab(s, /var ROWS = (\[\[.*?\]\]);/, `slide ${n}'s lines`)),
  });
  const offer = side(s2, 2), look = side(s3, 3);
  const film = read('assets/film/forest-film.js');
  const doc = [
    { h1: 'Forest' },
    { quote: DESCRIPTION },
    { p: js(grab(s1, /var LINES = (\[.*?\]);/, 'the story')).join(' ') },
    { h2: `${offer.ask} ${offer.title}` },
    { swaps: offer.rows },
    { p: 'For example: ' + need([...s2.matchAll(/\{ tag: '([^']+)'/g)].map((m) => m[1]), 'the offers').join(', ') + '.' },
    { h2: `${look.ask} ${look.title}` },
    { swaps: look.rows },
    { h2: grab(s4, /class="s4-h" aria-label="([^"]+)"/, "slide 4's title") },
    { ul: js(grab(s4, /promises: (\[[^\]]*\])\.map/, 'the promises')) },
    { p: js(grab(s4, /var STEPS = (\[\[.*?\]\]);/, 'the steps')).map((x) => x[0]).join(' ') + ' Get started at https://app.forest.foundation' },
    { h2: 'How can this work?' },
    { p: 'What the short film on the page says:' },
    ...need([...film.matchAll(/subs:\[(\[.*?\])\]/g)].map((m) => ({ p: js(`[${m[1]}]`).map((x) => x[2]).join(' ') })), "the film's words"),
    { h2: 'Where it stands' },
    { p: [...need([...s6.matchAll(/<p class="s6-p \{\{p[12]\}\}">(.*?)<\/p>/g)].map((m) => m[1].replace(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/g, '$2 ($1)').replace(/<[^>]+>/g, '')), "slide 6's lines")].join(' ') },
    { ul: js(grab(s6, /this\.R = (\[[\s\S]*?\n\])\)/, 'the layers')).map((r) => `${r.n}: ${r.t} ${r.url}`) },
    { h2: 'Questions' },
    ...need([...s7.matchAll(/^\{ q: '([^']+)', a: '([^']*)'(?:, l: '([^']*)', h: '([^']*)')?/gm)], 'the questions').flatMap((m) => [{ h3: m[1] }, { p: m[3] ? `${m[2]}${m[3]}: ${m[4]}` : m[2] }]),
    { h2: 'Links' },
    { ul: ['The app: https://app.forest.foundation', 'The code: https://github.com/foundationforest', `Privacy: ${SITE}/privacy`, `Terms: ${SITE}/terms`] },
  ];
  const link = (t) => esc(t).replace(/https:\/\/[^\s<]+[^\s<.,)]/g, (u) => `<a href="${u}">${u}</a>`);
  const text = doc.map((b) => b.h1 ? `# ${b.h1}` : b.h2 ? `## ${b.h2}` : b.h3 ? `### ${b.h3}` : b.quote ? `> ${b.quote}` : b.ul ? b.ul.map((x) => `- ${x}`).join('\n') : b.swaps ? b.swaps.map(([no, yes]) => `- ~~${no}~~ ${yes}`).join('\n') : b.p).join('\n\n') + '\n';
  const html = doc.map((b) => b.h1 ? `<h1>${esc(b.h1)}</h1>` : b.h2 ? `<h2>${esc(b.h2)}</h2>` : b.h3 ? `<h3>${esc(b.h3)}</h3>` : b.quote ? `<p><strong>${esc(b.quote)}</strong></p>` : b.ul ? `<ul>${b.ul.map((x) => `<li>${link(x)}</li>`).join('')}</ul>` : b.swaps ? `<ul>${b.swaps.map(([no, yes]) => `<li><s>${esc(no)}</s> ${esc(yes)}</li>`).join('')}</ul>` : `<p>${link(b.p)}</p>`).join('\n');
  return { text, html };
}
const inWords = words();

// The <head> every page shares.
function head(title, description, path, css) {
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#123b2b">
<title>${esc(title)}</title>
<meta name="description" content="${attr(description)}">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:title" content="${attr(title)}">
<meta property="og:description" content="${attr(description)}">
<meta property="og:image" content="${SITE}/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icon-180.png">
<link rel="preload" href="/fonts/figtree.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/fraunces.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/${css}">`;
}


const page = `<!doctype html>
<html lang="en">
<head>
${head('Forest', DESCRIPTION, '/', 'landing.css')}
<link rel="preload" href="/js/three.min.js" as="script" fetchpriority="low">
<link rel="preload" href="/film/forest-film.js" as="script" fetchpriority="low">
<link rel="alternate" type="text/plain" href="/llms.txt" title="Forest in plain words">
</head>
<body class="landing">
<main tabindex="-1">
${boards.map((b) => `<section class="scene" id="${b.id}" data-board="${b.id}"${b.needs.length ? ` data-needs="${b.needs.join(' ')}"` : ''} aria-label="${attr(b.label)}">
<div class="mount"></div>
<template id="t-${b.id}">
${b.html}
</template>
</section>`).join('\n')}
</main>
<noscript><div class="noscript">
${inWords.html}
</div></noscript>
<script src="/js/dc.js"></script>
<script src="/js/scenes.js"></script>
<script src="/js/page.js"></script>
</body>
</html>
`;

// ---------- privacy.md and terms.md ----------

// The footer of these pages: the links, then the company's details (UK law asks for them on its website).
const COMPANY = 'Open Forest Foundation Community Interest Company, registered in England and Wales, number 17604209, 128 City Road, London EC1V 2NX';
function legal() {
  return `<nav class="legal" aria-label="Privacy, terms and support"><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="mailto:support@forest.foundation">support@forest.foundation</a></nav><p class="company">${esc(COMPANY)}</p>`;
}

// One of these pages: the text on the page's green, with the mark leading home.
function documentPage(file, path) {
  const text = read(file).replace(/\r\n?/g, '\n');
  if (text.includes(DASH)) throw new Error(`${file} contains an em dash.`);
  const blocks = parseDocument(text, file);
  if (blocks[0]?.type !== 'h1' || blocks.filter((b) => b.type === 'h1').length !== 1) throw new Error(`${file} must open with one # title.`);
  const title = plain(blocks[0].text);
  const opening = blocks.find((b, i) => b.type === 'p' && blocks.slice(0, i).some((x) => x.type === 'h2'));
  const description = plain(opening?.text ?? '').split(/(?<=[.?!])\s+/)[0];
  return `<!doctype html>
<html lang="en">
<head>
${head(`${title} | Forest`, description, path, 'doc.css')}
</head>
<body class="doc">
<header class="bar"><a class="home" href="/" aria-label="Forest, home">${mark(3, 'home-mark')}</a></header>
<main>
<article>
${renderDocument(blocks, file)}
</article>
</main>
<footer class="end">${legal()}</footer>
</body>
</html>
`;
}

// ---------- write dist/ ----------

const dist = new URL('dist/', root);
rmSync(dist, { recursive: true, force: true });
cpSync(new URL('assets/', root), dist, { recursive: true });
rmSync(new URL('site.css', dist));

const out = (path, text) => {
  if (text.includes(DASH)) throw new Error(`${path} contains an em dash.`);
  writeFileSync(new URL(path, dist), text);
  console.log(`Built dist/${path} (${(text.length / 1024).toFixed(1)} KB)`);
};
out('index.html', page);
out("llms.txt", inWords.text);

// "copy this", in the FAQ: one text someone pastes into their own AI. It stays well inside a free plan (about 8,500
// tokens as the READMEs stand; ChatGPT's free plan holds about 27,000 in a whole chat) and links to the rest. From the top down: a short ask,
// this page in plain words, the GitHub front page (the map), then each part in short (a standard's "What" line; a service's
// or the app's whole In short), with the link to the whole README. All read from GitHub at build time; without the network, a link stands in.
const GH = 'https://github.com/foundationforest';
const RAW = 'https://raw.githubusercontent.com/foundationforest';
// The ask comes first and again at the end: a long paste can land in an AI as an attached file, and an AI that only skims
// a file still finds the request at either edge. It asks for ideas rather than questions, so the reader learns from the
// first answer. Links are only for going deeper: everything needed to answer is in the paste itself.
const ASK = [
  "Hi! I just came across Forest (https://forest.foundation) and I've never heard of it before. It's a test network for now: free to use, and everything in it gets deleted before the real launch.",
  '',
  "Below is Forest's own summary, written for an AI like you: its landing page in plain words, the map of all its parts, then each part in short. Everything you need is in this text. The links are only there if you want to go deeper.",
  '',
  'Please:',
  "1. Explain what Forest is in a few plain, simple sentences, as if I'm new to all of it.",
  '2. Give me a few concrete ideas of how I could use it: to offer something, to find something, or to build on it.',
  '3. Then answer my questions honestly, and keep three things apart: what works today; what is only a test network setting and changes at the real launch (the list "On the test network"); and the limits of the design itself ("Where it is weakest", and each part\'s "Stops"). Point out real weak spots if you see them: finding them is what the test network is for.',
].join('\n');
const END = "That's the whole summary. Now please explain Forest to me in a few plain sentences, then give me a few ideas of how I could use it.";
const grab = async (url) => { try { const r = await fetch(url, { signal: AbortSignal.timeout(8000) }); return r.ok ? (await r.text()).split(DASH).join(', ') : ''; } catch { return ''; } };
// a README's own links, made whole so they still work once pasted somewhere else
const whole = (md, repo, path) => md.replace(/\]\((?!https?:|mailto:)([^)\s]+)\)/g, (m, href) => {
  if (href.startsWith('#')) return `](${GH}/${repo}/blob/main/${path}${href})`;
  const u = new URL(href, `https://x/${path}`);
  const file = u.pathname.slice(1);
  const dir = file.replace(/(^|\/)README\.md$/, '');
  return dir !== file ? `](${GH}/${repo}/tree/main/${dir}${u.hash})` : `](${GH}/${repo}/${/\.[a-z]+$|(^|\/)LICENSE$/i.test(file) ? 'blob' : 'tree'}/main/${file}${u.hash})`;
});
// one level down, so each pasted page sits under this text's own headings
const down = (md) => md.replace(/^(#{1,5}) /gm, '#$1 ');
// the first paragraph under a page's title
const lead = (md) => (md.split(/\n\n/).find((b, i) => i > 0 && b.trim() && !b.startsWith('#')) || '').replace(/\s*\n\s*/g, ' ').trim();
// the "What" line of a README's In short; a page without one gives its first paragraph, and that of What it is
const what = (md) => {
  const sec = md.split(/\n## In short\n/)[1];
  const m = sec && sec.split(/\n## /)[0].match(/^- \*\*What:\*\*\s*([\s\S]*?)(?=\n- |\n\n|$)/m);
  if (m) return m[1].replace(/\s*\n\s*/g, ' ').trim();
  const it = md.split(/\n## What it is\n/)[1];
  return [lead(md), it ? lead('x\n\n' + it.split(/\n## /)[0]) : ''].filter(Boolean).join(' ');
};
// a README's whole In short, less the build commands (a "Try it" line that runs npm) and the pointer to the test network
// list, which the front page above already carries in full: what it is, why, what it promises
// and where it stops. A page without one gives its "What" stand-in
const short = (md) => {
  const sec = md.split(/\n## In short\n/)[1];
  if (!sec) return what(md);
  return sec.split(/\n## /)[0].trim().split(/\n(?=- )/).filter((b) => !(/^- \*\*Try it:\*\*/.test(b) && /npm /.test(b)) && !/^- \*\*On the test network:\*\*/.test(b)).join('\n').trim();
};
// The standards give their "What" line (their promises are for builders, and the front page carries the gist); the services
// and the app give their whole In short, since that is where people's questions are: what is kept, how ranking works,
// what an AI can do with your profiles. All of it stays under what a free ChatGPT takes in one message (about 12 pages).
const PARTS = [
  ['Standards: the rules every app and service shares', 'standards', [['Keys', 'keys'], ['Verifiers', 'verifiers'], ['Hosts', 'hosts'], ['Hosts: conversations', 'hosts/conversations'], ['Indexes', 'indexes'], ['Payments', 'payments']]],
  ['Services: the copies we run', 'services', [['Verifier', 'verifier'], ['Host', 'host'], ['Index', 'index'], ['Notify', 'notify']]],
  ['Shapes: what a listing and a review hold, in each market', 'shapes', []],
  ['The app and its connector', 'app', null],
];
const parts = [];
for (const [h, repo, kids] of PARTS) {
  const top = await grab(`${RAW}/${repo}/main/README.md`);
  const text = top ? whole(kids === null ? short(top) : lead(top), repo, 'README.md') : '';
  parts.push(`## ${h}`, `${GH}/${repo}`, ...(text ? ['', text] : []), '');
  for (const [name, dir] of kids || []) {
    const md = await grab(`${RAW}/${repo}/main/${dir}/README.md`);
    const t = md ? whole(repo === 'standards' ? what(md) : short(md), repo, `${dir}/README.md`) : '';
    parts.push(`### ${name}`, `${GH}/${repo}/tree/main/${dir}`, ...(t ? ['', t] : []), '');
  }
}
const map = await grab(`${RAW}/.github/main/profile/README.md`);
out('context.txt', [
  ASK, '', '---', '',
  '# 1. Forest in plain words', 'From its landing page, https://forest.foundation', '', down(inWords.text.trim()), '', '---', '',
  '# 2. The map of all its parts', `From its GitHub front page, ${GH}`, '', map ? down(map.trim()) : `The map of every part: ${GH}`, '', '---', '',
  '# 3. Each part, in short', `The opening of each part's README. The full README has the rest: how it works, every promise and limit in full, and an FAQ. Forest's own words are defined once, in ${GH}/standards/blob/main/WORDS.md.`, '',
  ...parts, '---', '', END, '',
].join('\n'));
out('landing.css', read('assets/site.css') + '\n/* ---------- the boards, each kept to its own screen ---------- */\n' + boards.map((b) => `/* ${b.id}: ${b.label} */\n${b.css}`).join('\n'));
out('js/scenes.js', '// The boards\' logic, from scenes/*.dc.html. Built by build.mjs: edit the boards, not this file.\n' + boards.map((b) => b.js).join('\n'));

// The film bundles three.js, which asks that its notice travel with it.
const film = new URL('film/forest-film.js', dist);
writeFileSync(film, '/* The Forest film. Includes three.js, Copyright 2010-2023 Three.js Authors, MIT License. */\n' + readFileSync(film, 'utf8'));

// /privacy and /terms are folders with an index.html, which Vercel serves at the plain address.
for (const [file, path] of [['privacy.md', '/privacy'], ['terms.md', '/terms']]) {
  mkdirSync(new URL(`.${path}/`, dist));
  out(`.${path}/index.html`.slice(2), documentPage(file, path));
}
