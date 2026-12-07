import { expect, test, type Page } from '@playwright/test';

// Regression coverage for the December 2026 product-quality pass.
// Each test starts from a clean demo state and checks a user-visible outcome.

async function freshStart(page: Page, path = '/') {
  await page.goto('/');
  await page.evaluate(() => window.localStorage.clear());
  await page.goto(path);
}

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  return errors;
}

test.describe('Navigation and not-found handling', () => {
  test('unknown listing and unknown route show a not-found state instead of another page', async ({ page }) => {
    const errors = trackErrors(page);
    await freshStart(page, '/properties/does-not-exist');
    await expect(page.getByRole('heading', { level: 1, name: /listing isn’t available/i })).toBeVisible();
    await expect(page.getByText('Limestone & Cedar Courtyard Estate')).toHaveCount(0);

    await page.goto('/no-such-page');
    await expect(page).toHaveURL(/\/no-such-page$/);
    await expect(page.getByRole('heading', { level: 1, name: /couldn’t find that page/i })).toBeVisible();
    await expect(page).toHaveTitle(/page not found/i);

    await page.goto('/advisors/does-not-exist');
    await expect(page.getByRole('heading', { level: 1, name: /advisor profile isn’t available/i })).toBeVisible();
    await expect(page.getByText('Hannah Mercer')).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('route changes start at the top of the page and #hash links land on their target', async ({ page }) => {
    await freshStart(page, '/');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.getByRole('link', { name: 'About 518 Realty' }).click();
    await expect(page).toHaveURL(/\/about$/);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);

    await page.goto('/');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.getByRole('link', { name: /faq & privacy notice/i }).click();
    await expect(page).toHaveURL(/\/resources#faq-privacy$/);
    await expect(page.locator('#faq-privacy')).toBeInViewport();
  });
});

test.describe('Property discovery', () => {
  test('active filters appear as removable chips and the price range cannot be inverted', async ({ page }) => {
    await freshStart(page, '/properties?category=Residential&beds=4');
    const chips = page.getByRole('button', { name: /remove filter/i });
    await expect(chips).toHaveCount(2);

    await page.getByRole('button', { name: 'Remove filter: 4+ beds' }).click();
    await expect(page).not.toHaveURL(/beds=/);
    await expect(page).toHaveURL(/category=Residential/);

    await page.getByRole('button', { name: /clear all/i }).click();
    await expect(page.getByText(/showing 10 illustrative properties/i)).toBeVisible();

    // Reveal the collapsible filters on narrow screens
    const filtersToggle = page.getByRole('button', { name: /^filters/i });
    if (await filtersToggle.isVisible()) await filtersToggle.click();
    await page.locator('#filter-min-price').selectOption('1000000');
    await expect(page.locator('#filter-max-price option[value="750000"]')).toBeDisabled();
    await expect(page.locator('#filter-max-price option[value="1500000"]')).toBeEnabled();
  });

  test('guest saves carry into the account on sign-in and the Saved view lists them', async ({ page }) => {
    // Residential fits on one results page (6 listings), so the card is visible without paging.
    await freshStart(page, '/properties?category=Residential');
    await page.getByRole('button', { name: 'Save Sage Shingle Craftsman Porch Home' }).click();

    await page.getByRole('button', { name: /^saved \(1\)/i }).click();
    await expect(page).toHaveURL(/saved=1/);
    await expect(page.getByRole('heading', { level: 1, name: /your saved properties/i })).toBeVisible();
    await expect(page.getByText(/showing 1 illustrative property/i)).toBeVisible();

    await page.goto('/login');
    await page.getByRole('button', { name: /continue as claire bennett/i }).click();
    await expect(page).toHaveURL(/\/buyer/);
    await page.getByRole('button', { name: /saved properties/i }).first().click();
    await expect(page.getByRole('heading', { name: /saved properties \(4\)/i })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sage Shingle Craftsman Porch Home', exact: true })).toBeVisible();
  });

  test('map pins, district labels and the preview dock stay in sync', async ({ page }) => {
    await freshStart(page, '/properties?view=map');
    const map = page.getByRole('region', { name: /interactive regional map/i });
    await expect(map.getByText(/not to geographic scale/i)).toBeVisible();
    await map.getByRole('button', { name: /maple street sunlit residence/i }).click();
    await expect(page.locator('.map-preview-dock')).toContainText('Maple Street Sunlit Residence');
    await expect(map.getByRole('button', { name: /maple street sunlit residence/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    // Pins never overlap the map header
    const overlap = await page.evaluate(() => {
      const header = document.querySelector('.map-board__header')!.getBoundingClientRect();
      return Array.from(document.querySelectorAll('.map-pin')).filter((p) => {
        const r = p.getBoundingClientRect();
        return r.top < header.bottom && r.bottom > header.top && r.left < header.right && r.right > header.left;
      }).length;
    });
    expect(overlap).toBe(0);
    // District labels give the schematic its place context (hidden on phones, where pins win)
    if ((page.viewportSize()?.width ?? 0) >= 640) {
      await expect(map.locator('.map-board__district').first()).toBeVisible();
      expect(await map.locator('.map-board__district').count()).toBeGreaterThan(2);
    } else {
      await expect(map.locator('.map-board__district').first()).toBeHidden();
    }
  });

  test('hovering or focusing a result card highlights its map pin', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Hover-to-highlight applies to the side-by-side desktop map layout');
    await freshStart(page, '/properties?view=map&category=Residential');
    const card = page.locator('[data-property-id="prop-101"]').first();
    await card.hover();
    await expect(page.locator('.map-pin[data-property-id="prop-101"]')).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('Property details', () => {
  test('every gallery photo is reachable via thumbnails and previous/next controls', async ({ page }) => {
    await freshStart(page, '/properties/prop-101');
    await expect(page.getByRole('button', { name: /view photo \d of 4/i })).toHaveCount(4);
    await page.getByRole('button', { name: 'Next photo' }).click();
    await expect(page.locator('.detail-gallery__counter')).toHaveText('2 / 4');
    await page.getByRole('button', { name: 'View photo 4 of 4' }).click();
    await expect(page.locator('.detail-gallery__counter')).toHaveText('4 / 4');
    await page.getByRole('button', { name: 'Next photo' }).click();
    await expect(page.locator('.detail-gallery__counter')).toHaveText('1 / 4');
  });

  test('land listings use a labelled illustration instead of house photography', async ({ page }) => {
    await freshStart(page, '/properties/prop-107');
    await expect(page.getByRole('img', { name: /illustrative parcel plan/i }).first()).toBeVisible();
    await expect(page.getByText(/site photography to be supplied/i)).toBeVisible();
  });
});

test.describe('Enquiries and CRM data honesty', () => {
  test('a guest enquiry reaches the CRM without a fabricated phone and stays out of the demo buyer history', async ({
    page,
  }) => {
    await freshStart(page, '/contact');
    await page.getByLabel(/full name/i).fill('Riley Guest');
    await page.getByLabel(/email address/i).fill('riley@example.com');
    await page.getByLabel(/questions or notes/i).fill('Looking for a quiet office suite near Albany.');
    await page.getByRole('button', { name: /send enquiry/i }).click();
    await expect(page.getByText(/kept in this browser only/i)).toBeVisible();

    await page.goto('/admin?section=leads');
    await page.getByRole('button', { name: 'Open lead: Riley Guest' }).click();
    const inspector = page.getByRole('region', { name: 'Lead details' });
    await expect(inspector.getByRole('heading', { name: 'Riley Guest' })).toBeVisible();
    await expect(inspector.getByText('Not provided')).toBeVisible();
    await expect(inspector.getByText('(518) 555-0100')).toHaveCount(0);

    await page.goto('/login');
    await page.getByRole('button', { name: /continue as claire bennett/i }).click();
    await page.getByRole('button', { name: /enquiry history/i }).first().click();
    await expect(page.getByText(/quiet office suite near albany/i)).toHaveCount(0);
  });
});

test.describe('Buyer portal', () => {
  test('removing a saved search can be undone', async ({ page }) => {
    await freshStart(page, '/login');
    await page.getByRole('button', { name: /continue as claire bennett/i }).click();
    await page.goto('/buyer?tab=searches');
    const deleteButtons = page.getByRole('button', { name: /delete saved search/i });
    const before = await deleteButtons.count();
    expect(before).toBeGreaterThan(0);
    await deleteButtons.first().click();
    await expect(deleteButtons).toHaveCount(before - 1);
    await page.locator('.toast').getByRole('button', { name: 'Undo' }).click();
    await expect(deleteButtons).toHaveCount(before);
  });

  test('profile rejects an invalid email and only enables Save when something changed', async ({ page }) => {
    await freshStart(page, '/login');
    await page.getByRole('button', { name: /continue as claire bennett/i }).click();
    await page.goto('/buyer?tab=profile');
    const save = page.getByRole('button', { name: /save profile changes/i });
    await expect(save).toBeDisabled();
    await page.getByLabel('Email address').fill('not-an-email');
    await save.click();
    await expect(page.getByRole('alert')).toContainText(/valid email/i);
    await expect(page.getByLabel('Email address')).toBeFocused();
  });

  test('sign-in redirects only to same-site paths', async ({ page }) => {
    await freshStart(page, '/login?redirect=//evil.example/steal');
    await page.getByLabel('Email address').fill('claire.bennett@demo-buyer.example');
    await page.getByRole('textbox', { name: 'Password', exact: true }).fill('demo518');
    await page.getByRole('button', { name: /sign in \(demo session\)/i }).click();
    await expect(page).toHaveURL(/localhost:5173\/buyer$/);

    // Encoded tab/newline variants are normalised away by browsers ("/\t/x" -> "//x"): must be rejected
    for (const attack of ['/%09/evil.example', '/%0A/evil.example', '/%5C/evil.example', 'https://evil.example']) {
      await page.getByRole('button', { name: /sign out/i }).click();
      await page.goto(`/login?redirect=${attack}`);
      await page.getByRole('button', { name: /continue as claire bennett/i }).click();
      await expect(page).toHaveURL(/localhost:5173\/buyer$/);
    }

    await page.getByRole('button', { name: /sign out/i }).click();
    await page.goto('/login?redirect=%2Fproperties%3Fview%3Dmap');
    await page.getByRole('button', { name: /continue as claire bennett/i }).click();
    await expect(page).toHaveURL(/\/properties\?view=map$/);
  });
});

test.describe('Admin console', () => {
  test('status filter, scoped lead inspector, note guard and listings CSV export', async ({ page }) => {
    await freshStart(page, '/admin?section=showings');
    // Inspector only shows showing requests in the Showings section
    const inspector = page.getByRole('region', { name: 'Lead details' });
    await expect(inspector.locator('.badge--stone')).toHaveText('Showing Request');

    await page.getByRole('button', { name: /leads & enquiries/i }).click();
    await page.getByRole('group', { name: /filter leads by status/i }).getByRole('button', { name: /^new/i }).click();
    const rows = page.locator('.crm-split tbody tr');
    const statuses = await rows.locator('td[data-label="Status"]').allInnerTexts();
    expect(statuses.length).toBeGreaterThan(0);
    for (const st of statuses) expect(st.trim().toLowerCase()).toBe('new');

    await expect(page.getByRole('button', { name: /save internal note/i })).toBeDisabled();
    await page.getByLabel('Add internal note').fill('Called back, left voicemail.');
    await expect(page.getByRole('button', { name: /save internal note/i })).toBeEnabled();

    await page.getByRole('button', { name: /property listings/i }).click();
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: /export csv/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('518-realty-listings-demo.csv');
  });

  test('Reset Demo asks for confirmation before clearing data', async ({ page }) => {
    // Residential fits on one results page (6 listings), so the card is visible without paging.
    await freshStart(page, '/properties?category=Residential');
    await page.getByRole('button', { name: 'Save Sage Shingle Craftsman Porch Home' }).click();
    await page.getByRole('button', { name: /reset demo/i }).click();
    const dialog = page.locator('dialog[open]');
    await expect(dialog.getByRole('heading', { name: /reset all demonstration data/i })).toBeVisible();
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByRole('button', { name: 'Remove Sage Shingle Craftsman Porch Home from saved' })).toBeVisible();

    await page.getByRole('button', { name: /reset demo/i }).click();
    await page.locator('dialog[open]').getByRole('button', { name: 'Reset Demo Data' }).click();
    await expect(page.getByRole('button', { name: 'Save Sage Shingle Craftsman Porch Home' })).toBeVisible();
  });
});

test.describe('Core flows previously without automated evidence', () => {
  test('sorting by price and paging through results', async ({ page }) => {
    await freshStart(page, '/properties');
    await page.locator('#sort-select').selectOption('price-asc');
    await expect(page.locator('.property-card__price').first()).toHaveText('$295,000');
    await page.locator('#sort-select').selectOption('price-desc');
    await expect(page.locator('.property-card__price').first()).toHaveText('$1,485,000');

    await expect(page.locator('.property-card')).toHaveCount(6);
    await page.getByRole('button', { name: 'Page 2' }).click();
    await expect(page).toHaveURL(/page=2/);
    await expect(page.locator('.property-card')).toHaveCount(4);
    await expect(page.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
  });

  test('lead status, advisor assignment and internal notes persist across reload', async ({ page }) => {
    await freshStart(page, '/admin?section=leads');
    await page.getByRole('button', { name: 'Open lead: Julian Patel' }).click();
    const inspector = page.getByRole('region', { name: 'Lead details' });
    await inspector.getByLabel('Lead Status').selectOption('Contacted');
    await inspector.getByLabel('Assigned Advisor').selectOption({ label: 'Priya Subramanian' });
    await inspector.getByLabel('Add internal note').fill('Sent comparable sales pack.');
    await inspector.getByRole('button', { name: /save internal note/i }).click();
    await expect(inspector.getByText('Sent comparable sales pack.')).toBeVisible();

    await page.reload();
    await page.getByRole('button', { name: 'Open lead: Julian Patel' }).click();
    await expect(inspector.getByLabel('Lead Status')).toHaveValue('Contacted');
    await expect(inspector.getByLabel('Assigned Advisor')).toHaveValue('adv-3');
    await expect(inspector.getByText('Sent comparable sales pack.')).toBeVisible();
  });

  test('CMS featured toggle and headline edits are reflected on the homepage', async ({ page }) => {
    await freshStart(page, '/admin?section=cms');
    await page.getByLabel('Hero Headline').fill('Homes and land across the Capital Region.');
    await page.getByRole('button', { name: /publish cms changes/i }).click();
    const featureToggle = page.getByRole('button', { name: 'Feature Limestone & Cedar Courtyard Estate on homepage' });
    await expect(featureToggle).toHaveAttribute('aria-pressed', 'true');
    await featureToggle.click();
    await expect(featureToggle).toHaveAttribute('aria-pressed', 'false');

    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Homes and land across the Capital Region.');
    const featured = page.getByRole('region', { name: /featured properties/i });
    await expect(featured.getByText('Limestone & Cedar Courtyard Estate')).toHaveCount(0);
  });

  test('CMS and settings forms reject empty required values', async ({ page }) => {
    await freshStart(page, '/admin?section=cms');
    await page.getByLabel('Hero Headline').fill('   ');
    await page.getByRole('button', { name: /publish cms changes/i }).click();
    await expect(page.getByRole('alert')).toContainText(/hero headline cannot be empty/i);
    await expect(page.getByLabel('Hero Headline')).toBeFocused();

    await page.getByRole('button', { name: /^settings$/i }).click();
    await page.getByLabel('Contact Email').fill('not-an-email');
    await page.getByRole('button', { name: /save settings/i }).click();
    await expect(page.getByRole('alert')).toContainText(/valid contact email/i);
  });
});

test.describe('Reviewer follow-up regressions', () => {
  test('a new registration starts clean and quick entry restores the sample buyer', async ({ page }) => {
    // Guest views a property before registering — must NOT leak into the new buyer's Recently Viewed
    await freshStart(page, '/properties/prop-102');
    await page.goto('/register');
    await page.getByLabel('Full name').fill('Morgan Reyes');
    await page.getByLabel('Email address').fill('morgan@example.com');
    await page.getByLabel(/^Password/i).fill('demo-pass');
    await page.getByLabel(/^Confirm password/i).fill('demo-pass');
    await page.getByRole('button', { name: /register account/i }).click();
    await expect(page.getByRole('heading', { name: /welcome back, morgan reyes/i })).toBeVisible();
    await page.getByRole('button', { name: /recently viewed/i }).first().click();
    await expect(page.getByRole('heading', { name: /recently viewed properties \(0\)/i })).toBeVisible();
    await page.getByRole('button', { name: /enquiry history/i }).first().click();
    await expect(page.getByText(/no enquiries yet|haven.t sent any enquiries/i).first()).toBeVisible();

    await page.getByRole('button', { name: /sign out/i }).click();
    await page.goto('/login');
    await page.getByRole('button', { name: /continue as claire bennett/i }).click();
    await expect(page.getByRole('heading', { name: /welcome back, claire bennett/i })).toBeVisible();
  });

  test('an unsaved note never moves to a different lead when the inspector switches', async ({ page }) => {
    await freshStart(page, '/admin?section=leads');
    await page.getByRole('group', { name: /filter leads by status/i }).getByRole('button', { name: /^new/i }).click();
    const inspector = page.getByRole('region', { name: 'Lead details' });
    const firstLead = (await inspector.getByRole('heading', { level: 2 }).innerText()).trim();
    await page.getByLabel('Add internal note').fill('Draft note for the first lead');
    // Changing the status removes this lead from the "New" filter, so the inspector switches.
    await page.getByLabel('Lead Status').selectOption('Contacted');
    await expect(inspector.getByRole('heading', { level: 2 })).not.toHaveText(firstLead);
    await expect(page.getByLabel('Add internal note')).toHaveValue('');
    await expect(page.getByRole('button', { name: /save internal note/i })).toBeDisabled();
  });

  test('toggling a featured listing keeps unsaved CMS edits', async ({ page }) => {
    await freshStart(page, '/admin?section=cms');
    await page.getByLabel('Hero Headline').fill('Unsaved headline draft');
    await page.getByRole('button', { name: 'Feature Limestone & Cedar Courtyard Estate on homepage' }).click();
    await expect(page.getByLabel('Hero Headline')).toHaveValue('Unsaved headline draft');
  });

  test('Undo toast is not removed on a timer, and focus stays in the saved searches section', async ({ page }) => {
    await freshStart(page, '/login');
    await page.getByRole('button', { name: /continue as claire bennett/i }).click();
    await expect(page).toHaveURL(/\/buyer/);
    await page.goto('/buyer?tab=searches');
    const deleteButtons = page.getByRole('button', { name: /^delete saved search/i });
    await expect(deleteButtons.first()).toBeVisible();
    const before = await deleteButtons.count();
    expect(before).toBeGreaterThan(0);
    await deleteButtons.first().click();
    await expect(page.getByRole('heading', { name: 'Saved Searches' })).toBeFocused();
    const undo = page.locator('.toast').getByRole('button', { name: 'Undo' });
    await page.waitForTimeout(6000); // longer than the 4.2s lifetime of plain toasts
    await expect(undo).toBeVisible(); // action toasts are not removed on a timer
    await undo.focus();
    await undo.press('Enter');
    await expect(deleteButtons).toHaveCount(before);
  });

  test('leads CSV neutralises spreadsheet formulas from public form input', async ({ page }) => {
    await freshStart(page, '/contact');
    await page.getByLabel(/full name/i).first().fill('=HYPERLINK("http://x","y")');
    await page.getByLabel(/email address/i).first().fill('formula@example.com');
    await page.getByLabel(/questions or notes/i).first().fill('+1 test message');
    await page.getByRole('button', { name: /send enquiry to advisor/i }).click();
    await expect(page.getByText(/recorded in demonstration workspace/i).first()).toBeVisible();
    await page.goto('/admin?section=leads');
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: /export csv/i }).click();
    const download = await downloadPromise;
    const fs = await import('node:fs');
    const csv = fs.readFileSync((await download.path())!, 'utf-8');
    expect(csv).toContain(`"'=HYPERLINK(""http://x"",""y"")"`);
    expect(csv).not.toMatch(/(^|,)"=/m);
  });
});

test.describe('Product reviewer follow-up regressions', () => {
  test('confirmation dialogs open with focus on the safe Cancel action', async ({ page }) => {
    await freshStart(page, '/properties');
    await page.getByRole('button', { name: /reset demo/i }).click();
    await expect(page.locator('dialog[open]').getByRole('button', { name: 'Cancel' })).toBeFocused();
  });

  test('a successful showing request moves focus to its confirmation', async ({ page, isMobile }) => {
    await freshStart(page, '/properties/prop-101');
    if (isMobile) await page.getByRole('button', { name: /book showing/i }).click();
    const scope = isMobile ? page.locator('dialog[open]') : page;
    await scope.getByLabel(/full name/i).fill('Jordan Alvarez');
    await scope.getByLabel(/email address/i).fill('jordan@example.com');
    const d = new Date();
    d.setDate(d.getDate() + 14);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    await scope.getByLabel(/preferred date/i).fill(iso);
    await scope.getByRole('button', { name: /request private showing/i }).click();
    await expect(scope.getByRole('status').filter({ hasText: /recorded in demonstration workspace/i })).toBeFocused();
  });

  test('the CMS cannot feature more listings than the homepage shows', async ({ page }) => {
    await freshStart(page, '/admin?section=cms');
    const pressed = page.locator('button[aria-label$="on homepage"][aria-pressed="true"]');
    const unpressed = page.locator('button[aria-label$="on homepage"][aria-pressed="false"]');
    // The staff dashboard loads on demand; wait for it before counting.
    await expect(pressed.first()).toBeVisible();
    const featuredCount = await pressed.count();
    expect(featuredCount).toBeLessThanOrEqual(6);
    for (let i = featuredCount; i < 6; i++) await unpressed.first().click();
    await expect(pressed).toHaveCount(6);
    await expect(unpressed.first()).toBeDisabled();
    await expect(page.getByText(/all 6 homepage slots are in use/i)).toBeVisible();
  });

  test('admin leads are listed newest first', async ({ page }) => {
    await freshStart(page, '/admin?section=leads');
    const dates = page.locator('.crm-split tbody td[data-label="Received"]');
    // The staff dashboard loads on demand; wait for it before reading.
    await expect(dates.first()).toBeVisible();
    const received = await dates.allInnerTexts();
    expect(received.length).toBeGreaterThan(1);
    const sorted = [...received].sort((a, b) => b.trim().localeCompare(a.trim()));
    expect(received).toEqual(sorted);
  });
});

test.describe('Complete simulated auth, isolation, and enquiry flows', () => {
  test('login validates invalid credentials and registration validates confirmation and duplicate emails', async ({
    page,
  }) => {
    const errors = trackErrors(page);
    await freshStart(page, '/login');

    // Unknown email rejected
    await page.getByLabel('Email address').fill('nobody@example.com');
    await page.getByRole('textbox', { name: 'Password', exact: true }).fill('demo518');
    await page.getByRole('button', { name: /sign in \(demo session\)/i }).click();
    await expect(page.getByRole('alert')).toContainText(/no demonstration account matches/i);

    // Wrong passcode for seeded demo buyer rejected
    await page.getByLabel('Email address').fill('claire.bennett@demo-buyer.example');
    await page.getByRole('textbox', { name: 'Password', exact: true }).fill('wrongpass');
    await page.getByRole('button', { name: /sign in \(demo session\)/i }).click();
    await expect(page.getByRole('alert')).toContainText(/incorrect demo passcode/i);

    // Switch to Create Account: password confirmation mismatch
    await page.getByRole('button', { name: 'Create Account' }).click();
    await page.getByLabel('Full name').fill('Test Buyer');
    await page.getByLabel('Email address').fill('claire.bennett@demo-buyer.example');
    await page.getByLabel(/^Password/i).fill('pass123');
    await page.getByLabel(/^Confirm password/i).fill('pass456');
    await page.getByRole('button', { name: /register account/i }).click();
    await expect(page.getByRole('alert')).toContainText(/passwords do not match/i);

    // Matching passwords but duplicate email rejected
    await page.getByLabel(/^Confirm password/i).fill('pass123');
    await page.getByRole('button', { name: /register account/i }).click();
    await expect(page.getByRole('alert')).toContainText(/already exists/i);

    // Demo Administrator sign-in via credentials routes to /admin
    await page.getByRole('button', { name: 'Sign In', exact: true }).click();
    await page.getByLabel('Email address').fill('admin@demo-518realty.example');
    await page.getByRole('textbox', { name: 'Password', exact: true }).fill('admin518');
    await page.getByRole('button', { name: /sign in \(demo session\)/i }).click();
    await expect(page).toHaveURL(/\/admin/);
    await expect(page.getByRole('button', { name: /exit admin role/i })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('account switching isolates buyer portfolios and logout hides private data', async ({ page }) => {
    await freshStart(page, '/register');
    await page.getByLabel('Full name').fill('Taylor Brooks');
    await page.getByLabel('Email address').fill('taylor.brooks@example.com');
    await page.getByLabel(/^Password/i).fill('taylor123');
    await page.getByLabel(/^Confirm password/i).fill('taylor123');
    await page.getByRole('button', { name: /register account/i }).click();
    await expect(page.getByRole('heading', { name: /welcome back, taylor brooks/i })).toBeVisible();

    // Save prop-105 only as Taylor
    await page.goto('/properties?category=Residential');
    await page.getByRole('button', { name: 'Save Sage Shingle Craftsman Porch Home' }).click();

    // Logout hides private data immediately
    await page.goto('/buyer');
    await page.getByRole('button', { name: /sign out/i }).click();
    await expect(page.getByRole('heading', { name: /sign in to access your buyer portal/i })).toBeVisible();

    // Switch to Claire Bennett: Claire does not see Taylor's prop-105
    await page.goto('/login');
    await page.getByRole('button', { name: /continue as claire bennett/i }).click();
    await page.getByRole('button', { name: /saved properties/i }).first().click();
    await expect(page.getByRole('heading', { name: /saved properties \(3\)/i })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sage Shingle Craftsman Porch Home', exact: true })).toHaveCount(0);

    // Switch back to Taylor via credentials and verify Taylor's saved item persisted
    await page.getByRole('button', { name: /sign out/i }).click();
    await page.goto('/login');
    await page.getByLabel('Email address').fill('taylor.brooks@example.com');
    await page.getByRole('textbox', { name: 'Password', exact: true }).fill('taylor123');
    await page.getByRole('button', { name: /sign in \(demo session\)/i }).click();
    await page.getByRole('button', { name: /saved properties/i }).first().click();
    await expect(page.getByRole('heading', { name: /saved properties \(1\)/i })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sage Shingle Craftsman Porch Home', exact: true })).toBeVisible();
  });

  test('saved search renaming, email preferences, and admin-to-buyer enquiry status sync persist', async ({
    page,
  }) => {
    await freshStart(page, '/login');
    await page.getByRole('button', { name: /continue as claire bennett/i }).click();

    // Rename saved search
    await page.goto('/buyer?tab=searches');
    await page.getByRole('button', { name: /edit saved search/i }).first().click();
    const editInput = page.locator('input[id^="edit-ss-"]').first();
    await editInput.fill('Saratoga & Loudonville Priority');
    await page.getByRole('button', { name: /^save$/i }).click();
    await expect(page.getByText('Saratoga & Loudonville Priority')).toBeVisible();

    // Toggle email alert preference and reload
    await page.goto('/buyer?tab=notifications');
    const briefCheckbox = page.getByLabel(/monthly 518 realty editorial market brief/i);
    await expect(briefCheckbox).not.toBeChecked();
    await briefCheckbox.check();
    await page.reload();
    await expect(page.getByLabel(/monthly 518 realty editorial market brief/i)).toBeChecked();

    // Submit enquiry as Claire, update status in Admin, verify synced status in Buyer Enquiry History
    await page.goto('/contact');
    await page.getByLabel(/questions or notes/i).fill('Checking buyer-to-admin status sync workflow.');
    await page.getByRole('button', { name: /send enquiry to advisor/i }).click();
    await expect(page.getByText(/recorded in demonstration workspace/i)).toBeVisible();

    await page.goto('/admin?section=leads');
    await page.getByRole('button', { name: 'Open lead: Claire Bennett' }).first().click();
    await page.getByLabel('Lead Status').selectOption('Qualified');

    await page.goto('/buyer?tab=enquiries');
    await expect(page.getByText('Qualified (Demo)').first()).toBeVisible();
    await page.reload();
    await expect(page.getByText('Qualified (Demo)').first()).toBeVisible();
  });

  test('enquiry form validates phone, simulates failure cleanly, and blocks duplicate submissions', async ({
    page,
  }) => {
    await freshStart(page, '/contact');
    await page.getByLabel(/full name/i).fill('Sam Tester');
    await page.getByLabel(/email address/i).fill('sam@example.com');
    await page.getByLabel(/phone number/i).fill('abc');
    await page.getByLabel(/questions or notes/i).fill('Testing phone validation and failure recovery.');
    await page.getByRole('button', { name: /send enquiry to advisor/i }).click();
    await expect(page.getByText(/valid phone number/i)).toBeVisible();

    // Valid phone + simulated failure preserves inputs
    await page.getByLabel(/phone number/i).fill('(518) 555-0192');
    await page.getByLabel(/simulate submission failure/i).check();
    await page.getByRole('button', { name: /send enquiry to advisor/i }).click();
    await expect(page.getByRole('alert')).toContainText(/simulated delivery interruption/i);
    await expect(page.getByLabel(/full name/i)).toHaveValue('Sam Tester');

    // Retry after unchecking succeeds
    await page.getByLabel(/simulate submission failure/i).uncheck();
    await page.getByRole('button', { name: /send enquiry to advisor/i }).click();
    await expect(page.getByText(/recorded in demonstration workspace/i)).toBeVisible();

    // Duplicate identical submission is blocked
    await page.getByRole('button', { name: /submit another message/i }).click();
    await page.getByLabel(/questions or notes/i).fill('Testing phone validation and failure recovery.');
    await page.getByRole('button', { name: /send enquiry to advisor/i }).click();
    await expect(page.getByRole('alert')).toContainText(/already submitted/i);
  });
});

test.describe('Admin CRM complete dummy workflows', () => {
  test('lead sorting, buyer inspector, listings editor, CMS discard, MLS failure simulation, and settings restore', async ({
    page,
  }) => {
    const errors = trackErrors(page);
    await freshStart(page, '/admin?section=leads');

    // Sort leads by Contact Name A-Z
    await page.getByLabel('Sort leads').selectOption('name');
    const firstLeadName = await page.locator('.crm-split tbody tr th div').first().innerText();
    expect(firstLeadName).toBe('Claire Bennett');

    // Buyer accounts search & inspector
    await page.getByRole('button', { name: /buyer accounts/i }).click();
    await page.getByLabel(/search buyer accounts/i).fill('Nora');
    await page.getByRole('button', { name: 'Inspect buyer: Nora Lindqvist' }).click();
    const buyerInspector = page.getByRole('region', { name: 'Buyer profile details' });
    await expect(buyerInspector.getByRole('heading', { name: 'Nora Lindqvist' })).toBeVisible();
    await expect(buyerInspector.getByRole('link', { name: 'Washington Park Corner Brownstone' })).toBeVisible();

    // Listings filter & edit status to Under Contract -> verify on public discovery
    await page.getByRole('button', { name: /property listings/i }).click();
    await page.getByLabel(/search listings/i).fill('Craftsman');
    await page.getByRole('button', { name: 'Edit listing: Sage Shingle Craftsman Porch Home' }).click();
    await page.getByLabel('Listing Status').selectOption('Under Contract');
    await page.getByRole('button', { name: /save listing changes/i }).click();

    // Website CMS discard changes
    await page.getByRole('button', { name: /website content/i }).click();
    const originalHeadline = await page.getByLabel('Hero Headline').inputValue();
    await page.getByLabel('Hero Headline').fill('Temporary Unsaved Headline');
    await page.getByRole('button', { name: /discard changes/i }).click();
    await expect(page.getByLabel('Hero Headline')).toHaveValue(originalHeadline);

    // MLS failure simulation
    await page.getByRole('button', { name: /mls listing feed/i }).click();
    await page.getByRole('button', { name: /simulate sync failure/i }).click();
    await expect(page.getByText('Simulated Error').first()).toBeVisible();

    // Settings restore defaults with confirmation
    await page.getByRole('button', { name: /^settings$/i }).click();
    await page.getByLabel('Brokerage Display Name').fill('518 Custom Test');
    await page.getByRole('button', { name: /save settings/i }).click();
    await page.getByRole('button', { name: /restore default settings/i }).click();
    await page.locator('dialog[open]').getByRole('button', { name: 'Restore Defaults' }).click();
    await expect(page.getByLabel('Brokerage Display Name')).toHaveValue('518 Realty');

    // Public discovery shows edited Under Contract listing
    await page.goto('/properties?status=Under+Contract');
    await expect(page.getByText('Sage Shingle Craftsman Porch Home')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('browser back/forward preserves URL search filters and keyboard skip link reaches main content', async ({
    page,
  }) => {
    await freshStart(page, '/properties');
    const filtersToggle = page.getByRole('button', { name: /^filters/i });
    if (await filtersToggle.isVisible()) await filtersToggle.click();
    await page.locator('#filter-category').selectOption('Commercial');
    await expect(page).toHaveURL(/category=Commercial/);
    await page.goto('/about');
    await page.goBack();
    await expect(page).toHaveURL(/\/properties\?category=Commercial/);
    await expect(page.getByText(/showing 2 illustrative properties/i)).toBeVisible();

    // Keyboard skip link & Tab navigation
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: /skip to main content/i })).toBeFocused();
  });
});
