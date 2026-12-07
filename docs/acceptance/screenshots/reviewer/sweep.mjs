// Reviewer sweep: routes x viewports. Measures overflow, broken images, console/page errors,
// headings, touch targets, map pin overlap. Audit-only; writes only into this folder.
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const shots = join(here, 'sweep');
mkdirSync(shots, { recursive: true });
const BASE = 'http://localhost:5173';

const VIEWPORTS = [
  [1440, 900], [1280, 800], [768, 1024], [390, 844], [360, 800], [320, 640],
];
const ROUTES = [
  ['home', '/'],
  ['properties', '/properties'],
  ['properties-list', '/properties?view=list'],
  ['properties-map', '/properties?view=map'],
  ['detail-101', '/properties/prop-101'],
  ['detail-107-land', '/properties/prop-107'],
  ['detail-missing', '/properties/prop-999'],
  ['about', '/about'],
  ['advisors', '/advisors'],
  ['advisor-1', '/advisors/adv-1'],
  ['resources', '/resources'],
  ['insights', '/insights'],
  ['contact', '/contact'],
  ['login', '/login'],
  ['register', '/register'],
  ['buyer-guest', '/buyer'],
  ['buyer-overview', '/buyer', true],
  ['buyer-favorites', '/buyer?tab=favorites', true],
  ['buyer-searches', '/buyer?tab=searches', true],
  ['buyer-enquiries', '/buyer?tab=enquiries', true],
  ['buyer-profile', '/buyer?tab=profile', true],
  ['buyer-notifications', '/buyer?tab=notifications', true],
  ['admin', '/admin'],
  ['admin-leads', '/admin?section=leads'],
  ['admin-showings', '/admin?section=showings'],
  ['admin-buyers', '/admin?section=buyers'],
  ['admin-cms', '/admin?section=cms'],
  ['admin-listings', '/admin?section=listings'],
  ['admin-mls', '/admin?section=mls'],
  ['admin-settings', '/admin?section=settings'],
  ['notfound', '/no-such-page'],
];

const only = process.env.ONLY?.split(',');
const onlyVp = process.env.VP?.split(',');
const shotVp = (process.env.SHOTVP ?? '1440,390,320').split(',');

const browser = await chromium.launch();
const results = [];

for (const [w, h] of VIEWPORTS.filter(([w]) => !onlyVp || onlyVp.includes(String(w)))) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  let errs = [];
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
  page.on('requestfailed', (r) => errs.push('requestfailed: ' + r.url()));
  page.on('response', (r) => { if (r.status() >= 400) errs.push(`http ${r.status()}: ${r.url()}`); });

  for (const [name, path, signedIn] of ROUTES.filter(([n]) => !only || only.includes(n))) {
    await page.goto(BASE + '/');
    await page.evaluate(() => localStorage.clear());
    if (signedIn) {
      await page.goto(BASE + '/login');
      await page.getByRole('button', { name: /Continue as Claire Bennett/i }).click();
      await page.waitForURL(/\/buyer/);
    }
    errs = [];
    await page.goto(BASE + path, { waitUntil: 'networkidle' });
    await page.waitForTimeout(250);
    // force lazy images to load
    await page.evaluate(async () => {
      for (const img of document.querySelectorAll('img')) img.loading = 'eager';
      window.scrollTo(0, document.body.scrollHeight);
      await new Promise((r) => setTimeout(r, 400));
      window.scrollTo(0, 0);
      await new Promise((r) => setTimeout(r, 200));
    });
    const m = await page.evaluate((vw) => {
      const de = document.documentElement;
      const overflowX = de.scrollWidth - de.clientWidth;
      const offenders = [];
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || cs.display === 'none') continue;
        if (r.right > vw + 1) {
          // skip descendants inside scroll containers (intended horizontal scroll)
          let p = el.parentElement, inScroll = false;
          while (p && p !== document.body) {
            const pcs = getComputedStyle(p);
            if (/(auto|scroll|hidden|clip)/.test(pcs.overflowX)) { inScroll = true; break; }
            p = p.parentElement;
          }
          if (!inScroll) offenders.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} right=${Math.round(r.right)}`);
        }
      }
      const broken = [...document.querySelectorAll('img')].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src);
      const noAlt = [...document.querySelectorAll('img')].filter((i) => !i.hasAttribute('alt')).map((i) => i.src);
      const heads = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter((x) => x.getClientRects().length).map((x) => +x.tagName[1]);
      const skips = [];
      for (let i = 1; i < heads.length; i++) if (heads[i] - heads[i - 1] > 1) skips.push(`h${heads[i - 1]}->h${heads[i]}`);
      const h1 = heads.filter((x) => x === 1).length;
      const small = [];
      for (const el of document.querySelectorAll('a[href],button,input,select,textarea,[role=button],[tabindex]:not([tabindex="-1"])')) {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        if (el.closest('p, li, td') && el.tagName === 'A' && !el.className) continue; // inline links exempt
        if (r.width < 24 || r.height < 24) small.push(`${el.tagName.toLowerCase()}"${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 24)}" ${Math.round(r.width)}x${Math.round(r.height)}`);
      }
      // map pin overlap
      const pins = [...document.querySelectorAll('.map-pin')].map((p) => ({ t: p.textContent.trim(), r: p.getBoundingClientRect() }));
      const labels = [...document.querySelectorAll('.map-board__district, .map-board__header, .map-board__header span')].map((p) => ({ t: p.textContent.trim(), r: p.getBoundingClientRect() }));
      const ov = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
      const pinIssues = [];
      for (let i = 0; i < pins.length; i++) {
        for (let j = i + 1; j < pins.length; j++) if (ov(pins[i].r, pins[j].r) > 0) pinIssues.push(`pin ${pins[i].t} x pin ${pins[j].t}`);
        for (const l of labels) if (ov(pins[i].r, l.r) > 0) pinIssues.push(`pin ${pins[i].t} x label "${l.t.slice(0, 30)}"`);
        const board = document.querySelector('.map-board')?.getBoundingClientRect();
        if (board && (pins[i].r.left < board.left || pins[i].r.right > board.right || pins[i].r.top < board.top || pins[i].r.bottom > board.bottom)) pinIssues.push(`pin ${pins[i].t} outside board`);
      }
      const districts = [...document.querySelectorAll('.map-board__district')].map((d) => d.getBoundingClientRect());
      for (let i = 0; i < districts.length; i++) for (let j = i + 1; j < districts.length; j++) if (ov(districts[i], districts[j]) > 0) pinIssues.push('district label overlap');
      return { overflowX, offenders: offenders.slice(0, 6), broken, noAlt, h1, skips: [...new Set(skips)], small: small.slice(0, 12), smallCount: small.length, pins: pins.length, pinIssues, title: document.title };
    }, w);
    const rec = { vp: `${w}x${h}`, route: name, ...m, errs: [...new Set(errs)] };
    results.push(rec);
    if (shotVp.includes(String(w))) {
      await page.screenshot({ path: join(shots, `${name}-${w}.png`), fullPage: true });
    }
    console.log(`${rec.vp} ${name}: ox=${m.overflowX} broken=${m.broken.length} errs=${rec.errs.length} h1=${m.h1} skips=${m.skips.join('|')} small=${m.smallCount} pins=${m.pins} pinIssues=${m.pinIssues.length}`);
  }
  await ctx.close();
}
await browser.close();
writeFileSync(join(here, process.env.OUT ?? 'sweep-results.json'), JSON.stringify(results, null, 2));
