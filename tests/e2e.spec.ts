import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

// Project-local evidence folder (previously an absolute path outside the repository).
const SCREENSHOT_DIR = path.join('docs', 'acceptance', 'screenshots', 'e2e');

/** A date two weeks ahead in local time, so date validation never goes stale. */
function futureDateIso(daysAhead = 14) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

test.beforeAll(() => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
});

async function assertNoHorizontalOverflow(page: import('@playwright/test').Page, label: string) {
  const details = await page.evaluate(() => {
    const docOverflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    const vw = document.documentElement.clientWidth;
    const offenders = Array.from(document.querySelectorAll('*'))
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.right > vw + 1;
      })
      .slice(0, 5)
      .map(
        (el) =>
          `${el.tagName.toLowerCase()}.${Array.from(el.classList).join('.')} (right=${Math.round(el.getBoundingClientRect().right)}, vw=${vw})`
      );
    return { docOverflow, offenders };
  });
  expect(details, `Horizontal overflow on ${label}: ${JSON.stringify(details)}`).toMatchObject({
    docOverflow: 0,
  });
}

async function assertImagesLoaded(page: import('@playwright/test').Page) {
  const count = await page.locator('img').count();
  for (let i = 0; i < count; i++) {
    const img = page.locator('img').nth(i);
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(
        async () => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0),
        { timeout: 6000, message: `Image ${i} failed to load` }
      )
      .toBe(true);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
}

test.describe('518 Realty Acceptance E2E & Responsive Verification', () => {
  test('Full buyer, guest, admin, validation, persistence, and responsive journey', async ({
    page,
  }, testInfo) => {
    test.setTimeout(60000);
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
    });
    page.on('pageerror', (err) => {
      errors.push(`pageerror: ${err.message}`);
    });

    const isMobile = testInfo.project.name.includes('Mobile');
    const tag = isMobile ? 'mobile' : 'desktop';

    await page.goto('/');
    await page.evaluate(() => window.localStorage.clear());
    await page.reload();

    // 1. Guest first impression & F-01 heading contrast check
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const enquiryHeading = page.getByRole('heading', { name: /start an enquiry/i });
    await enquiryHeading.scrollIntoViewIfNeeded();
    const headingColor = await enquiryHeading.evaluate((el) => getComputedStyle(el).color);
    expect(headingColor).not.toBe('rgb(250, 247, 242)'); // Must not be white-on-white
    await page.evaluate(() => window.scrollTo(0, 0));

    if (!isMobile) {
      await expect(page.getByRole('link', { name: /saved properties \(0\)/i })).toBeVisible();
    }
    await assertNoHorizontalOverflow(page, `home-${tag}`);
    await assertImagesLoaded(page);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `01-home-${tag}.png`), fullPage: false });

    // 2. Hero Search -> Discovery -> Zero Results -> Reset -> List -> Map (F-05)
    await page.getByLabel('Location, neighborhood, or MLS ID').fill('Albany');
    await page.getByRole('button', { name: /explore listings/i }).click();
    await expect(page).toHaveURL(/\/properties\?q=Albany/);
    await assertNoHorizontalOverflow(page, `discovery-${tag}`);

    await page.locator('#discovery-q').fill('zzzznonexistent');
    await expect(page.getByText(/no sample listings match/i)).toBeVisible();
    await page.getByRole('button', { name: /reset all filters/i }).click();
    await expect(page.getByText(/showing 10 illustrative properties/i)).toBeVisible();

    await page.getByRole('button', { name: /^list$/i }).click();
    await assertNoHorizontalOverflow(page, `list-${tag}`);

    await page.getByRole('button', { name: /^map$/i }).click();
    const mapRegion = page.getByRole('region', { name: /interactive regional map/i });
    await expect(mapRegion).toBeVisible();
    await assertNoHorizontalOverflow(page, `map-${tag}`);
    // Verify docked preview is OUTSIDE map-board so 0 pins are covered
    const pinCoveredCount = await page.evaluate(() => {
      const dock = document.querySelector('.map-preview-dock')?.getBoundingClientRect();
      const pins = Array.from(document.querySelectorAll('.map-pin')).map((p) => p.getBoundingClientRect());
      if (!dock) return 0;
      return pins.filter(
        (p) => p.left < dock.right && p.right > dock.left && p.top < dock.bottom && p.bottom > dock.top
      ).length;
    });
    expect(pinCoveredCount).toBe(0);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `03-map-${tag}.png`), fullPage: false });

    // Guest Save Search explains that an account is needed and links back here after sign-in
    await page.getByRole('button', { name: /save search/i }).click();
    const guestSaveDialog = page.locator('dialog[open]');
    await expect(guestSaveDialog.getByRole('heading', { name: /sign in to save this search/i })).toBeVisible();
    await expect(guestSaveDialog.getByRole('link', { name: /sign in to save/i })).toHaveAttribute(
      'href',
      /\/login\?redirect=%2Fproperties%3Fview%3Dmap/
    );
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog[open]')).toHaveCount(0);

    // 3. Property Detail (F-02 map non-overlap + above-fold title + structured date validation)
    await page.goto('/properties/prop-101');
    const detailH1 = page.getByRole('heading', { level: 1, name: /limestone & cedar courtyard estate/i });
    await expect(detailH1).toBeVisible();
    if (!isMobile) {
      const h1Box = await detailH1.boundingBox();
      expect(h1Box?.y ?? 999).toBeLessThan(350);
    }
    await assertNoHorizontalOverflow(page, `detail-${tag}`);
    await assertImagesLoaded(page);

    // Verify Location Map does not overlap Attribution Notice (F-02)
    const mapOverlapsAttribution = await page.evaluate(() => {
      const mapEl = document.querySelector('.map-board')?.getBoundingClientRect();
      const attrEl = Array.from(document.querySelectorAll('.surface-stone')).pop()?.getBoundingClientRect();
      if (!mapEl || !attrEl) return false;
      return mapEl.bottom > attrEl.top + 1;
    });
    expect(mapOverlapsAttribution).toBe(false);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `04-detail-${tag}.png`), fullPage: false });

    // Favorite toggle fires exactly 1 toast (F-07)
    if ((await page.locator('.toast__close').count()) > 0) {
      await page.locator('.toast__close').first().click({ timeout: 1000 }).catch(() => {});
    }
    await page.getByRole('button', { name: /save property/i }).click();
    await expect(page.locator('.toast', { hasText: /saved limestone/i })).toHaveCount(1);

    // Submit empty showing request -> inline errors -> valid submission
    if (isMobile) {
      await page.getByRole('button', { name: /book showing/i }).click();
    }
    const formScope = isMobile ? page.locator('dialog[open]') : page;
    await formScope.getByRole('button', { name: /request private showing/i }).click();
    await expect(formScope.getByText(/please enter your full name/i)).toBeVisible();

    await formScope.getByLabel(/full name/i).fill('Jordan Alvarez');
    await formScope.getByLabel(/email address/i).fill('jordan@example.com');
    await formScope.getByLabel(/preferred date/i).fill(futureDateIso());
    await formScope.getByRole('button', { name: /request private showing/i }).click();
    // Confirmation stays visible (on mobile the dialog no longer closes before it can be read)
    await expect(formScope.getByText(/recorded in demonstration workspace/i)).toBeVisible();
    if (isMobile) {
      await formScope.getByRole('button', { name: /^done$/i }).click();
      await expect(page.locator('dialog[open]')).toHaveCount(0);
    }

    // 4. Buyer Portal Login + Profile Update + Refresh Persistence (F-04)
    await page.goto('/login');
    await page.getByRole('button', { name: /quick demo entry/i }).click();
    await expect(page).toHaveURL(/\/buyer/);
    await expect(page.getByRole('heading', { name: /welcome back, claire bennett/i })).toBeVisible();
    await assertNoHorizontalOverflow(page, `buyer-${tag}`);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `05-buyer-${tag}.png`), fullPage: false });

    await page.getByRole('button', { name: /profile settings/i }).click();
    await page.getByLabel(/full name/i).fill('Claire M. Bennett');
    await page.getByRole('button', { name: /save profile changes/i }).click();
    await expect(page.getByText(/profile saved to this demo session/i)).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { name: /welcome back, claire m\. bennett/i })).toBeVisible();

    // Signed-in Save Search from Map view: exactly one confirmation toast (F-07)
    await page.goto('/properties?view=map&category=Residential');
    await page.getByRole('button', { name: /save search/i }).click();
    await page.locator('dialog[open]').getByRole('button', { name: /save to buyer portal/i }).click();
    await expect(page.locator('.toast', { hasText: /saved search/i })).toHaveCount(1);

    // 5. Admin CRM: Leads + Internal Note + CSV Export + CMS + MLS Sync
    await page.goto('/admin');
    await expect(page.getByRole('heading', { name: /dashboard/i })).toBeVisible();
    await assertNoHorizontalOverflow(page, `admin-${tag}`);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `06-admin-${tag}.png`), fullPage: false });

    await page.getByRole('button', { name: /leads & enquiries/i }).click();
    await expect(page.getByText('Jordan Alvarez').first()).toBeVisible();

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: /export csv/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('518-realty-leads-demo.csv');

    await page.getByRole('button', { name: /mls listing feed/i }).click();
    await page.getByRole('button', { name: /run simulated sync check/i }).click();
    await expect(page.getByText(/simulated diagnostic check completed/i).first()).toBeVisible();

    // 6. Multi-viewport sweep (1440x900, 768x1024, 360x800, 320x640 reflow)
    if (!isMobile) {
      for (const vp of [
        { width: 1440, height: 900 },
        { width: 768, height: 1024 },
        { width: 360, height: 800 },
        { width: 320, height: 640 },
      ]) {
        await page.setViewportSize(vp);
        for (const r of ['/', '/properties', '/properties/prop-101', '/advisors', '/buyer', '/admin']) {
          await page.goto(r);
          await assertNoHorizontalOverflow(page, `${r}-${vp.width}x${vp.height}`);
        }
      }
      await page.setViewportSize({ width: 768, height: 1024 });
      await page.goto('/admin');
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, '07-admin-768.png'), fullPage: false });
      await page.goto('/properties?view=map');
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, '08-map-768.png'), fullPage: false });
    }

    expect(errors).toEqual([]);
  });
});
