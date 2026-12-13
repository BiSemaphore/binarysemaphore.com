#!/usr/bin/env node
// Runtime gate for UI work. Renders each route at desktop and phone widths,
// saves screenshots, and reports what a reviewer would otherwise catch by hand.
//   node .claude/skills/ui-iterate/shoot.mjs --out <scratchpad>/shots [--base http://localhost:3000] [--dark] [--routes / /threads]
//   --dark sets the theme a visitor chose to dark (localStorage "theme") before every page loads.
// Exit code 1 when any route has an error-level finding.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const require = createRequire(join(process.cwd(), 'package.json'));
const { chromium } = require('playwright');

const argv = process.argv.slice(2);
const opt = (name, dflt) => { const i = argv.indexOf(name); return i < 0 ? dflt : argv[i + 1]; };
const base = opt('--base', 'http://localhost:3000');
const out = opt('--out');
if (!out) { console.error('--out <dir> is required (use the session scratchpad, not the repo)'); process.exit(2); }
const ri = argv.indexOf('--routes');
const routes = ri < 0 ? ['/'] : argv.slice(ri + 1).filter((a) => !a.startsWith('--'));
const dark = argv.includes('--dark');
const viewports = [['desktop', 1440, 900], ['phone', 390, 844]];
mkdirSync(out, { recursive: true });

// Runs in the page. Everything a static check cannot see.
function audit(isPhone) {
  const errors = [], warns = [];
  const W = document.documentElement.clientWidth;
  const fixedAncestor = (el) => { for (let e = el; e; e = e.parentElement) if (getComputedStyle(e).position === 'fixed') return true; return false; };
  const clipped = (el) => { for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) { const o = getComputedStyle(e).overflowX; if (o !== 'visible') return true; } return false; };

  // horizontal overflow, with the widest offender
  if (document.documentElement.scrollWidth > W + 1) {
    const off = [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > W + 1 && !fixedAncestor(e) && !clipped(e); })
      .slice(0, 3).map((e) => `${e.tagName.toLowerCase()}.${String(e.className?.baseVal ?? e.className).split(' ').slice(0, 3).join('.')}`);
    errors.push(`horizontal overflow ${document.documentElement.scrollWidth}px > ${W}px: ${off.join(', ')}`);
  }
  // headings
  const h1 = document.querySelectorAll('h1');
  if (h1.length !== 1) errors.push(`${h1.length} h1 elements`);
  let last = 0;
  for (const h of document.querySelectorAll('h1,h2,h3,h4,h5,h6')) {
    const n = +h.tagName[1]; if (h.closest('[aria-hidden="true"]')) continue;
    if (last && n > last + 1) warns.push(`heading skips h${last} -> h${n}: "${h.textContent.trim().slice(0, 40)}"`); last = n;
  }
  // images and names
  for (const img of document.querySelectorAll('img:not([alt])')) errors.push(`img without alt: ${img.getAttribute('src')?.slice(0, 60)}`);
  for (const el of document.querySelectorAll('a[href], button')) {
    const r = el.getBoundingClientRect(); if (!r.width || getComputedStyle(el).visibility === 'hidden') continue;
    const name = (el.getAttribute('aria-label') || el.textContent || el.querySelector('img[alt]')?.alt || el.title || '').trim();
    if (!name) errors.push(`${el.tagName.toLowerCase()} without an accessible name: ${el.outerHTML.slice(0, 80)}`);
    if (isPhone && (r.width < 44 && r.height < 44) && !el.closest('nav ul, footer p, p, li')) warns.push(`small tap target ${Math.round(r.width)}x${Math.round(r.height)}: "${name.slice(0, 30)}"`);
  }
  for (const a of document.querySelectorAll('a[target="_blank"]')) if (!/noopener/.test(a.rel)) errors.push(`target=_blank without rel=noopener: ${a.href}`);

  // Contrast of visible text against what is actually painted under it. Colours
  // go through a canvas so any CSS syntax (oklab, color-mix, hex) comes back as
  // RGBA. The layers under the text's centre are composited bottom up until an
  // opaque one; an image, a gradient, or a decorative backdrop marked
  // data-backdrop="image" (pointer-events: none hides it from hit testing)
  // makes the text ON-IMAGE, which only an eye can judge.
  const cv = document.createElement('canvas'); cv.width = cv.height = 1;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  const rgba = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const over = (top, under) => top.slice(0, 3).map((c, i) => c * top[3] + under[i] * (1 - top[3]));
  const backdrops = [...document.querySelectorAll('[data-backdrop="image"]')];
  const seen = new Set();
  const opacityOf = new Map(); // an element's opacity times its ancestors', read once per audit
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: (t) => t.textContent.trim().length > 1 ? 1 : 2 });
  const texts = [];
  for (let t; (t = walker.nextNode());) {
    const el = t.parentElement; if (!el || seen.has(el)) continue; seen.add(el);
    if (el.closest('[aria-hidden="true"], .sr-only, script, style, noscript, svg, details:not([open]) > :not(summary)')) continue;
    texts.push([t, el]);
  }
  for (const [t, el] of texts) {
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
    const range = document.createRange(); range.selectNodeContents(t);
    const r = range.getBoundingClientRect(); if (!r.width || !r.height) continue;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden') continue;
    let opacity = 1; for (let e = el; e; e = e.parentElement) opacity *= +getComputedStyle(e).opacity;
    if (opacity < 0.05) continue;
    const label = `"${t.textContent.trim().slice(0, 36)}"`;
    // Text in a box that scrolls or clips (a long line in a code block, a
    // list scrolled inside a sidebar) is measured where it is visible: its
    // midpoint can sit past the box's edge, over whatever is beside it. The
    // visible rectangle starts as the text's and shrinks at each clipping
    // box, both ways; text clipped out entirely is not on screen and skipped.
    let L = r.left, R = r.right, T = r.top, B = r.bottom, hidden = false;
    for (let a = el.parentElement; a && !hidden; a = a.parentElement) {
      const o = getComputedStyle(a);
      if (o.overflowX === 'visible' && o.overflowY === 'visible') continue;
      const q = a.getBoundingClientRect();
      L = Math.max(L, q.left); R = Math.min(R, q.right); T = Math.max(T, q.top); B = Math.min(B, q.bottom);
      hidden = R <= L || B <= T;
    }
    if (hidden) continue;
    // Text painted through background-clip: text (the <Bold> pen mark) has a
    // transparent fill, which children inherit; what shows is a gradient a
    // script cannot measure.
    if (cs.backgroundClip === 'text' || rgba(cs.webkitTextFillColor || cs.color)[3] === 0) { warns.push(`CLIP-TEXT (check by eye): ${label}`); continue; }
    const x = Math.min(innerWidth - 1, Math.max(0, (L + R) / 2)), y = Math.min(innerHeight - 1, Math.max(0, (T + B) / 2));
    const stack = document.elementsFromPoint(x, y);
    const layers = []; let onImage = false, solid = null, solidEl = null;
    // An element that paints nothing (a copy button at opacity 0 until hover)
    // covers nothing either: skip it rather than measure its background.
    const shown = (e) => {
      if (!opacityOf.has(e)) opacityOf.set(e, +getComputedStyle(e).opacity * (e.parentElement ? (shown(e.parentElement), opacityOf.get(e.parentElement)) : 1));
      return opacityOf.get(e) >= 0.05;
    };
    for (const e of stack) {
      if (!shown(e)) continue;
      const s = getComputedStyle(e);
      if (/^(IMG|VIDEO|CANVAS|PICTURE)$/.test(e.tagName) || (s.backgroundImage !== 'none' && e !== el)) { onImage = true; break; }
      const b = rgba(s.backgroundColor);
      if (b[3] >= 0.99) { solid = b; solidEl = e; break; }
      if (b[3] > 0) layers.push(b);
    }
    // A backdrop paints above the solid layer we found when that layer is its
    // ancestor (the page canvas under a fixed leaf image, say).
    // A backdrop that declares data-backdrop-light (its brightest painted
    // colour) is measured against that worst case instead of needing an eye.
    const under = (d) => !solidEl || solidEl.contains(d);
    const hit = onImage ? null : backdrops.find((d) => { const q = d.getBoundingClientRect(); return x >= q.left && x <= q.right && y >= q.top && y <= q.bottom && under(d); });
    if (hit) { if (hit.dataset.backdropLight) { solid = rgba(hit.dataset.backdropLight); } else onImage = true; }
    if (onImage) { warns.push(`ON-IMAGE text (check by eye): ${label}`); continue; }
    let bg = (solid ?? [255, 255, 255, 1]).slice(0, 3);
    for (let i = layers.length - 1; i >= 0; i--) bg = over(layers[i], bg);
    const fg = rgba(cs.color); const text = over([fg[0], fg[1], fg[2], fg[3] * opacity], bg);
    const big = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.66 && +cs.fontWeight >= 700);
    // Outlined type (a white face with an ink edge, the hero's lifted line)
    // reads by its edge: measure the outline too and keep the better of the two.
    const sw = parseFloat(cs.webkitTextStrokeWidth || '0');
    const edge = sw >= 1 ? ratio(over(rgba(cs.webkitTextStrokeColor), bg), bg) : 0;
    const cr = Math.max(ratio(text, bg), edge); const floor = big ? 3 : 4.5;
    if (cr < floor) errors.push(`contrast ${cr.toFixed(2)}:1 < ${floor} for ${label} (text rgb(${text.map(Math.round)}) on rgb(${bg.map(Math.round)}))`);
  }
  scrollTo(0, 0);
  return { errors, warns };
}

const b = await chromium.launch();
let bad = 0;
for (const route of routes) {
  for (const [vp, w, h] of viewports) {
    for (const motion of ['reduce', 'no-preference']) {
      // The phone pass is a touch screen, so (pointer: coarse) and no-hover
      // layouts are what it checks, as a real phone shows them.
      const touch = vp === 'phone' ? { hasTouch: true, isMobile: true } : {};
      const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: motion === 'reduce' ? 2 : 1, reducedMotion: motion, ...touch });
      if (dark) await ctx.addInitScript(() => { try { localStorage.setItem('theme', 'dark'); } catch {} });
      const p = await ctx.newPage();
      const runtime = [];
      p.on('console', (m) => { if (m.type() === 'error') runtime.push(`console: ${m.text().slice(0, 160)}`); });
      p.on('pageerror', (e) => runtime.push(`pageerror: ${e.message.slice(0, 160)}`));
      p.on('response', (r) => { if (r.status() >= 400 && !/_vercel\/insights|favicon/.test(r.url())) runtime.push(`HTTP ${r.status()} ${r.url().slice(0, 100)}`); });
      const res = await p.goto(base + route, { waitUntil: 'networkidle' }).catch((e) => ({ status: () => `nav error ${e.message}` }));
      await p.evaluate(() => document.fonts.ready).catch(() => {});
      // walk the page so scroll reveals fire, then come back
      await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); });
      await p.waitForTimeout(400);
      if (motion === 'reduce') {
        const { errors, warns } = await p.evaluate(audit, vp === 'phone');
        const name = `${route === '/' ? 'home' : route.replace(/^\/|\/$/g, '').replace(/\//g, '_')}-${vp}`;
        await p.screenshot({ path: join(out, `${name}.png`), fullPage: true });
        // The full page is too tall to read at a glance, and a full-page
        // capture paints fixed layers (a background, a sticky header) only
        // once. So also save real scrolled screens (name-1.png, ...): what a
        // visitor sees, one viewport at a time.
        const H = await p.evaluate(() => document.documentElement.scrollHeight);
        for (let y = 0, i = 1; y < H; y += h, i++) {
          await p.evaluate((top) => scrollTo(0, top), y);
          await p.waitForTimeout(150);
          await p.screenshot({ path: join(out, `${name}-${i}.png`) });
        }
        await p.evaluate(() => scrollTo(0, 0));
        const all = [...runtime.map((r) => `ERROR ${r}`), ...errors.map((e) => `ERROR ${e}`), ...warns.map((x) => `warn  ${x}`)];
        if (res?.status?.() !== 200) all.unshift(`ERROR status ${res?.status?.()}`);
        if (all.some((l) => l.startsWith('ERROR'))) bad++;
        console.log(`\n${route} ${vp}  ->  ${join(out, name + '.png')}`);
        console.log(all.length ? [...new Set(all)].slice(0, 40).join('\n') : 'clean');
      } else if (runtime.length) {
        bad++; console.log(`\n${route} ${vp} (motion on)\n${runtime.map((r) => `ERROR ${r}`).join('\n')}`);
      }
      await ctx.close();
    }
  }
}
await b.close();
console.log(`\n${bad ? `${bad} view(s) with errors` : 'all views clean'}`);
process.exitCode = bad ? 1 : 0;
