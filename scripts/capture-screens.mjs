// Captures full-page screenshots of key routes at the acceptance viewports.
// Usage: node scripts/capture-screens.mjs <outputDir> [baseUrl]
// Requires the dev server to be running (npm run dev). Uses the project's
// existing @playwright/test dependency; no extra packages.
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const outDir = process.argv[2] ?? 'docs/acceptance/screenshots/capture';
const baseUrl = process.argv[3] ?? 'http://localhost:5173';

const VIEWPORTS = [
  { name: '1440', width: 1440, height: 900 },
  { name: '1280', width: 1280, height: 800 },
  { name: '768', width: 768, height: 1024 },
  { name: '390', width: 390, height: 844 },
  { name: '360', width: 360, height: 800 },
  { name: '320', width: 320, height: 640 },
];

const ROUTES = [
  { name: 'home', path: '/' },
  { name: 'properties', path: '/properties' },
  { name: 'properties-map', path: '/properties?view=map' },
  { name: 'detail', path: '/properties/prop-101' },
  { name: 'detail-land', path: '/properties/prop-107' },
  { name: 'buyer', path: '/buyer', signedIn: true },
  { name: 'admin', path: '/admin' },
  { name: 'admin-leads', path: '/admin?section=leads' },
];

const onlyViewports = process.env.VIEWPORTS?.split(',');
const onlyRoutes = process.env.ROUTES?.split(',');
const fullPage = process.env.FULLPAGE !== '0';

mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
const problems = [];

for (const vp of VIEWPORTS.filter((v) => !onlyViewports || onlyViewports.includes(v.name))) {
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  const page = await context.newPage();
  page.on('pageerror', (err) => problems.push(`[${vp.name}] pageerror ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') problems.push(`[${vp.name}] console ${msg.text()}`);
  });

  for (const route of ROUTES.filter((r) => !onlyRoutes || onlyRoutes.includes(r.name))) {
    await page.goto(baseUrl + '/');
    await page.evaluate(() => window.localStorage.clear());
    if (route.signedIn) {
      await page.goto(baseUrl + '/login');
      await page.getByRole('button', { name: /Continue as Claire Bennett/i }).click();
    }
    await page.goto(baseUrl + route.path, { waitUntil: 'networkidle' });
    // Allow lazy images inside the viewport to settle.
    await page.evaluate(async () => {
      for (const img of Array.from(document.images)) img.loading = 'eager';
      await Promise.all(
        Array.from(document.images).map((img) =>
          img.complete ? null : new Promise((r) => { img.onload = r; img.onerror = r; })
        )
      );
    });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 0) problems.push(`[${vp.name}] ${route.path} horizontal overflow ${overflow}px`);
    await page.screenshot({ path: join(outDir, `${route.name}-${vp.name}.png`), fullPage });
  }
  await context.close();
}

await browser.close();
console.log(problems.length ? problems.join('\n') : 'No console errors, page errors or horizontal overflow detected.');
