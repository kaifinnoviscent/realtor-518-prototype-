import { expect, test, type Page } from '@playwright/test';

// Plain-language help, resource guides, content management, analytics and layout checks.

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

test('a message from an agent profile is assigned to that agent', async ({ page }) => {
  await freshStart(page);
  await page.getByRole('link', { name: 'Message Priya' }).click();
  await expect(page).toHaveURL(/advisors\/adv-3#contact/);
  await page.getByLabel(/full name/i).fill('Casey Router');
  await page.getByLabel(/email address/i).fill('casey@example.com');
  await page.getByLabel(/questions or notes/i).fill('Relocating next spring, looking for a townhome.');
  await page.getByRole('button', { name: /send enquiry/i }).click();
  await expect(page.getByText(/kept in this browser only/i)).toBeVisible();

  await page.goto('/admin?section=leads');
  await page.getByRole('button', { name: 'Open lead: Casey Router' }).click();
  await expect(page.getByLabel('Assigned Advisor')).toHaveValue('adv-3');

  await page.getByLabel('Show leads handled by').selectOption('adv-2');
  await expect(page.getByRole('button', { name: 'Open lead: Casey Router' })).toHaveCount(0);
});

test('help buttons explain terms and stay on screen', async ({ page }) => {
  const errors = trackErrors(page);
  await freshStart(page, '/admin?section=leads');
  await expect(page.getByText('A “lead” is a person who contacted you', { exact: false })).toBeVisible();

  await page.getByRole('button', { name: 'Help: lead stages' }).first().click();
  const panel = page.locator('.infotip__panel:popover-open');
  await expect(panel).toContainText('Nobody has replied to this person yet.');
  const box = (await panel.boundingBox())!;
  const viewport = page.viewportSize()!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);

  // Closing the help panel is remembered.
  await page.getByText('What is this page?').click();
  await page.reload();
  await expect(page.getByText('A “lead” is a person who contacted you', { exact: false })).toBeHidden();
  expect(errors).toEqual([]);
});

test('buyer and seller guides: calculators and checklist', async ({ page }) => {
  const errors = trackErrors(page);
  await freshStart(page, '/resources?tab=buyer');
  await expect(page.getByRole('heading', { name: 'Buying a home in 6 steps' })).toBeVisible();

  await page.getByLabel('Home price ($)').fill('400000');
  await page.getByLabel('Down payment ($)').fill('80000');
  await page.getByLabel('Interest rate (% per year)').fill('6');
  // 320,000 at 6% over 30 years.
  await expect(page.locator('.calc-result')).toContainText('$1,919');
  await page.getByLabel('Down payment ($)').fill('500000');
  await expect(page.locator('.calc-result')).toContainText('larger than the home price');

  await page.getByLabel('I have chosen an agent').check();
  await page.reload();
  await expect(page.getByLabel('I have chosen an agent')).toBeChecked();
  await expect(page.getByText('1 of 7 done')).toBeVisible();

  await page.getByRole('button', { name: 'I’m selling' }).click();
  await expect(page.getByText('0 of 7 done')).toBeVisible();
  await page.getByLabel('Expected sale price ($)').fill('500000');
  await page.getByLabel('Mortgage still owed ($)').fill('200000');
  await page.getByLabel('Agent commission (%)').fill('5');
  await page.getByLabel('Other selling costs ($)').fill('10000');
  await expect(page.locator('.calc-result')).toContainText('$265,000');
  expect(errors).toEqual([]);
});

test('staff can draft, publish, edit page text and delete an article', async ({ page }) => {
  const errors = trackErrors(page);
  await freshStart(page, '/admin?section=cms&tab=articles');
  await page.getByRole('button', { name: 'Write new article' }).click();
  await page.getByRole('button', { name: 'Publish article' }).click();
  await expect(page.getByRole('alert')).toContainText('Give the article a title.');

  await page.getByLabel('Article title').fill('Winter viewing tips');
  await page.getByLabel('Short summary').fill('What to check when it is cold.');
  await page.getByLabel('Section heading').fill('Heating');
  await page.getByLabel('Section text').fill('Ask how old the furnace is.');
  await page.getByRole('button', { name: 'Save as draft' }).click();

  await page.goto('/insights');
  await expect(page.getByRole('heading', { name: 'Winter viewing tips' })).toHaveCount(0);

  await page.goto('/admin?section=cms&tab=articles');
  await page.getByRole('button', { name: 'Edit article: Winter viewing tips' }).click();
  await page.getByRole('button', { name: 'Publish article' }).click();
  await page.goto('/insights');
  await expect(page.getByRole('heading', { name: 'Winter viewing tips' })).toBeVisible();

  await page.goto('/admin?section=cms&tab=pages');
  await page.getByLabel('Story heading').fill('Our story, in plain words');
  await page.getByRole('button', { name: 'Publish page text' }).click();
  await page.goto('/about');
  await expect(page.getByRole('heading', { name: 'Our story, in plain words' })).toBeVisible();

  await page.goto('/admin?section=cms&tab=articles');
  await page.getByRole('button', { name: 'Delete article: Winter viewing tips' }).click();
  await page.locator('dialog[open]').getByRole('button', { name: 'Delete article' }).click();
  await page.goto('/insights');
  await expect(page.getByRole('heading', { name: 'Winter viewing tips' })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('analytics counts real visits and the property page has its own title', async ({ page }) => {
  await freshStart(page, '/admin?section=analytics');
  await expect(page.getByRole('button', { name: 'Clear counts' })).toBeDisabled();
  await page.goto('/properties/prop-101');
  await expect(page).toHaveTitle(/Limestone & Cedar Courtyard Estate/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/properties\/prop-101$/);

  await page.goto('/admin?section=analytics');
  const tile = page.locator('.metric-tile', { hasText: 'Property views' });
  await expect(tile.locator('.metric-tile__value')).toHaveText('1');
  await expect(page.getByText('Limestone & Cedar Courtyard Estate').first()).toBeVisible();
  await page.getByRole('button', { name: 'Clear counts' }).click();
  await expect(tile.locator('.metric-tile__value')).toHaveText('0');
});

test('saved search shows matches and an alert email preview', async ({ page }) => {
  await freshStart(page, '/login');
  await page.getByRole('button', { name: /continue as claire bennett|quick demo entry/i }).first().click();
  await page.goto('/buyer?tab=searches');
  await expect(page.getByText(/matching now/).first()).toBeVisible();
  await page.goto('/buyer?tab=notifications');
  await expect(page.locator('.email-preview')).toContainText('claire.bennett@demo-buyer.example');
  await page.getByLabel(/saved search matching listings digest/i).uncheck();
  await expect(page.getByText(/saved search emails are turned off/i)).toBeVisible();
});

test('new and changed screens do not scroll sideways', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Viewports are set explicitly here.');
  test.setTimeout(90000);
  const routes = [
    '/',
    '/guide',
    '/resources',
    '/resources?tab=seller',
    '/admin',
    '/admin?section=leads',
    '/admin?section=listings',
    '/admin?section=cms&tab=pages',
    '/admin?section=cms&tab=articles',
    '/admin?section=analytics',
    '/buyer?tab=notifications',
    '/properties/prop-101',
  ];
  await freshStart(page, '/login');
  await page.getByRole('button', { name: /continue as claire bennett|quick demo entry/i }).first().click();
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator('h1')).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(overflow, `${route} at ${width}px`).toBe(0);
    }
  }
});

test('status help stays reachable on phone and laptop widths', async ({ page }) => {
  const errors = trackErrors(page);
  await freshStart(page, '/login');
  await page.getByRole('button', { name: /continue as claire bennett|quick demo entry/i }).first().click();
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/admin?section=listings');
    await expect(page.getByRole('button', { name: 'Help: property statuses' })).toBeVisible();
    await page.goto('/buyer?tab=enquiries');
    await expect(page.getByRole('button', { name: 'Help: request progress' })).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test('Enter does not publish an article and reset brings the explanations back', async ({ page }) => {
  await freshStart(page, '/resources?tab=buyer');
  await page.getByLabel('I have chosen an agent').check();

  await page.goto('/admin?section=cms&tab=articles');
  await page.getByText('What is this page?').click();
  await page.getByRole('button', { name: 'Write new article' }).click();
  await page.getByLabel('Short summary').fill('Not ready yet.');
  await page.getByLabel('Section heading').fill('Draft heading');
  await page.getByLabel('Section text').fill('Draft text.');
  await page.getByLabel('Article title').fill('Half finished article');
  await page.getByLabel('Article title').press('Enter');
  await expect(page.getByRole('heading', { name: 'New article' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Edit article: Half finished article' })).toHaveCount(0);

  await page.goto('/');
  await page.getByRole('button', { name: /reset demo/i }).click();
  await page.locator('dialog[open]').getByRole('button', { name: 'Reset Demo Data' }).click();
  await page.goto('/admin?section=cms&tab=articles');
  await expect(page.getByText('Change the words on your website yourself', { exact: false })).toBeVisible();
  await page.goto('/resources?tab=buyer');
  await expect(page.getByLabel('I have chosen an agent')).not.toBeChecked();
});

test('an unknown buyer tab in the address shows the dashboard, not a blank page', async ({ page }) => {
  const errors = trackErrors(page);
  await freshStart(page, '/login');
  await page.getByRole('button', { name: /continue as claire bennett|quick demo entry/i }).first().click();
  await page.goto('/buyer?tab=__proto__');
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Dashboard' }).first()).toHaveAttribute('aria-current', 'page');
  expect(errors).toEqual([]);
});
