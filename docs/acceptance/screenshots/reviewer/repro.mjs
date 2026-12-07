// Reviewer targeted repros (B4 gate). Each check runs twice from a fresh context.
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, 'repro');
mkdirSync(out, { recursive: true });
const BASE = 'http://localhost:5173';
const browser = await chromium.launch();
const log = {};
const rec = (k, v) => { (log[k] ??= []).push(v); console.log(k, JSON.stringify(v)); };

async function fresh(vp = { width: 1280, height: 800 }, signedIn = false) {
  const ctx = await browser.newContext({ viewport: vp, acceptDownloads: true });
  const page = await ctx.newPage();
  await page.goto(BASE + '/');
  await page.evaluate(() => localStorage.clear());
  if (signedIn) {
    await page.goto(BASE + '/login');
    await page.getByRole('button', { name: /Continue as Claire Bennett/i }).click();
    await page.waitForURL(/\/buyer/);
  }
  return { ctx, page };
}

for (let run = 1; run <= 2; run++) {
  // 1. Map: keyboard-select a pin while the mouse rests over the results list.
  {
    const { ctx, page } = await fresh();
    await page.goto(BASE + '/properties?view=map', { waitUntil: 'networkidle' });
    const list = await page.locator('.map-split__list').boundingBox();
    await page.mouse.move(list.x + list.width / 2, list.y + 200); // pointer resting on the list
    await page.waitForTimeout(300);
    const target = page.locator('.map-pin', { hasText: '$295k' });
    await target.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1500); // smooth scroll settles
    const after = await page.evaluate(() => ({
      pressed: [...document.querySelectorAll('.map-pin[aria-pressed=true]')].map((p) => p.textContent),
      dock: document.querySelector('.map-preview-dock')?.textContent.slice(0, 60),
    }));
    rec('map-pin-hover-hijack', { run, chose: '$295k', ...after });
    if (run === 1) await page.screenshot({ path: join(out, 'map-pin-hover-hijack-1280.png') });
    await ctx.close();
  }

  // 2. Saved-search delete -> Undo toast: focus target + lifetime.
  {
    const { ctx, page } = await fresh({ width: 1280, height: 800 }, true);
    await page.goto(BASE + '/buyer?tab=searches', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /Delete saved search Weekend/ }).focus();
    await page.keyboard.press('Enter');
    const t0 = Date.now();
    const focus = await page.evaluate(() => document.activeElement.tagName);
    let tabs = 0, reached = false;
    for (; tabs < 60; tabs++) {
      await page.keyboard.press('Tab');
      if (await page.evaluate(() => document.activeElement?.classList.contains('toast__action'))) { reached = true; break; }
    }
    const tReach = Date.now() - t0;
    // hover over the toast and see if it persists past 8s
    const toast = page.locator('.toast').first();
    if (await toast.count()) await toast.hover();
    await page.waitForTimeout(Math.max(0, 8600 - (Date.now() - t0)));
    const stillThere = await page.locator('.toast__action').count();
    rec('undo-toast', { run, focusAfterDelete: focus, tabsToUndo: reached ? tabs + 1 : 'not reached', msToReach: tReach, undoPresentAfter8_6sWithHover: stillThere });
    await ctx.close();
  }

  // 3. Showing request success: where does focus go?
  {
    const { ctx, page } = await fresh();
    await page.goto(BASE + '/properties/prop-104', { waitUntil: 'networkidle' });
    await page.getByLabel(/^Full name/).fill('Test Reviewer');
    await page.getByLabel(/^Email address/).fill('reviewer@example.com');
    await page.getByLabel(/^Preferred date/).fill('2026-12-15');
    await page.getByRole('button', { name: /Request Private Showing/ }).click();
    await page.waitForTimeout(400);
    const f = await page.evaluate(() => ({ active: document.activeElement.tagName + ' ' + (document.activeElement.textContent || '').slice(0, 30) }));
    rec('showing-success-focus', { run, ...f });
    await ctx.close();
  }

  // 4. CMS: feature a 7th listing -> homepage silently drops one.
  {
    const { ctx, page } = await fresh();
    await page.goto(BASE + '/admin?section=cms', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Feature', exact: true }).first().click();
    const heading = await page.locator('h2,h3').filter({ hasText: 'Featured Homepage Listings' }).textContent();
    const pressedCount = await page.locator('button[aria-pressed=true]', { hasText: 'Featured' }).count();
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    const shown = await page.evaluate(() => {
      const sec = [...document.querySelectorAll('section')].find((s) => /Featured properties/.test(s.textContent));
      return [...sec.querySelectorAll('h3')].map((h) => h.textContent);
    });
    rec('cms-7th-featured', { run, heading, pressedCount, homepageCount: shown.length, kinderhookShown: shown.some((s) => /Kinderhook/.test(s)) });
    await ctx.close();
  }

  // 5. CSV exports fire downloads (temp, discarded with context).
  if (run === 1) {
    const { ctx, page } = await fresh();
    for (const sec of ['leads', 'showings', 'buyers', 'listings']) {
      await page.goto(BASE + '/admin?section=' + sec, { waitUntil: 'networkidle' });
      const btn = page.getByRole('button', { name: /Export CSV|CSV/ });
      const n = await btn.count();
      if (!n) { rec('csv', { sec, button: 'none' }); continue; }
      const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 4000 }).catch(() => null), btn.first().click()]);
      let lines = null;
      if (dl) { const p = await dl.path(); const fs = await import('node:fs'); lines = fs.readFileSync(p, 'utf8').split('\n').length; }
      rec('csv', { sec, download: dl?.suggestedFilename() ?? null, lines });
    }
    await ctx.close();
  }

  // 6. Mobile: where does the first listing card start on /properties?
  if (run === 1) {
    for (const vp of [{ width: 390, height: 844 }, { width: 320, height: 640 }]) {
      const { ctx, page } = await fresh(vp);
      await page.goto(BASE + '/properties', { waitUntil: 'networkidle' });
      const top = await page.evaluate(() => Math.round(document.querySelector('.property-card, article')?.getBoundingClientRect().top));
      const ribbon = await page.evaluate(() => Math.round(document.querySelector('.demo-ribbon')?.getBoundingClientRect().height));
      rec('mobile-first-card', { vp: vp.width + 'x' + vp.height, firstCardTop: top, viewportH: vp.height, ribbonHeight: ribbon });
      await ctx.close();
    }
  }

  // 7. Confirm dialog initial focus.
  {
    const { ctx, page } = await fresh();
    await page.goto(BASE + '/admin?section=settings', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Reset All Demo Data' }).focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    const a = await page.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.textContent);
    await page.keyboard.press('Escape');
    const back = await page.evaluate(() => document.activeElement.textContent);
    rec('confirm-dialog-focus', { run, initialFocus: a, afterEsc: back });
    await ctx.close();
  }
}

// 8. Contrast of new UI tokens (computed values from live DOM).
{
  const { ctx, page } = await fresh();
  await page.goto(BASE + '/properties?q=Albany&category=residential', { waitUntil: 'networkidle' });
  const res = await page.evaluate(() => {
    const parse = (c) => { const m = c.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m[3] ?? 1 }; };
    const lum = ({ r, g, b }) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
    const bgOf = (el) => { let e = el; while (e) { const c = parse(getComputedStyle(e).backgroundColor); if (c.a > 0.9) return c; e = e.parentElement; } return { r: 255, g: 255, b: 255 }; };
    const blend = (fg, bg) => fg.a >= 1 ? fg : { r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a) };
    const ratio = (el) => { const bg = bgOf(el); const fg = blend(parse(getComputedStyle(el).color), bg); const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x); return { fg: getComputedStyle(el).color, bg: `rgb(${bg.r},${bg.g},${bg.b})`, ratio: +((a + 0.05) / (b + 0.05)).toFixed(2) }; };
    const out = {};
    const chip = document.querySelector('.filter-chip, .filter-chips button, .filter-chips span');
    if (chip) out.filterChip = ratio(chip);
    const clear = [...document.querySelectorAll('button')].find((b) => /Clear all/.test(b.textContent));
    if (clear) out.clearAll = ratio(clear);
    return out;
  });
  await page.goto(BASE + '/properties?view=map', { waitUntil: 'networkidle' });
  const map = await page.evaluate(() => {
    const parse = (c) => { const m = c.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m[3] ?? 1 }; };
    const lum = ({ r, g, b }) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
    const d = document.querySelector('.map-board__district');
    const h = document.querySelector('.map-board__header span');
    const s = document.querySelector('.map-board__scale-note');
    const info = (el) => el && { color: getComputedStyle(el).color, bg: getComputedStyle(el).backgroundColor, font: getComputedStyle(el).fontSize + ' ' + getComputedStyle(el).fontWeight, boardBg: getComputedStyle(document.querySelector('.map-board')).backgroundColor + ' / ' + getComputedStyle(document.querySelector('.map-board')).backgroundImage.slice(0, 120) };
    return { district: info(d), header: info(h), scale: info(s) };
  });
  rec('contrast', { ...res, map });
  // sample the rendered pixels behind a district label via screenshot clip
  const box = await page.locator('.map-board__district').first().boundingBox();
  if (box) await page.screenshot({ path: join(out, 'district-label-zoom.png'), clip: { x: box.x - 6, y: box.y - 6, width: box.width + 12, height: box.height + 12 } }).catch(() => {});
  await ctx.close();
}

await browser.close();
writeFileSync(join(here, 'repro-results.json'), JSON.stringify(log, null, 2));
