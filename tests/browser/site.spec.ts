import { expect, test } from '@playwright/test';

const routes = ['/', '/gallery', '/services', '/price-guide', '/faq', '/about'];

for (const width of [360, 390, 768, 1024, 1440, 1920]) {
  test('public routes render and fit at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    for (const path of routes) {
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(200);
      await expect(page.getByRole('heading', { level: 1 }), path).toHaveCount(1);
      await expect(page.locator('meta[name="description"]'), path).toHaveAttribute('content', /Korattur/i);
      const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(documentWidth, path).toBeLessThanOrEqual(width);
    }
    expect(errors).toEqual([]);
  });
}

test('contact selects a branch before showing verified phone and WhatsApp links', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 680 });
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Open navigation menu' });
  await menu.click();
  await page.getByRole('dialog', { name: 'Navigation menu' }).getByRole('button', { name: 'Contact Now' }).click();
  const contact = page.getByRole('dialog', { name: 'Contact Now' });
  await expect(contact.getByRole('link', { name: /Call/ })).toHaveCount(0);
  await contact.getByRole('button', { name: 'Korattur (Near BV KG Block)' }).click();
  await expect(contact.getByRole('link', { name: /Call/ })).toHaveAttribute('href', 'tel:+919677112878');
  await expect(contact.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute('href', 'https://wa.me/919677112878');
  await page.keyboard.press('Escape');
  await expect(contact).not.toBeVisible();
  await menu.click();
  await page.getByRole('navigation', { name: 'Mobile primary' }).getByRole('link', { name: 'About Us' }).click();
  await expect(page).toHaveURL('/about');
  await expect(page.locator('main').getByRole('link', { name: 'Directions' }).first())
    .toHaveAttribute('href', 'https://share.google/j4mzEfa6xKWc6cEn8');
});

test('gallery filtering and price guide jump links navigate to relevant content', async ({ page }) => {
  await page.goto('/gallery?category=aari-work');
  await expect(page.getByRole('button', { name: /Aari Work Blouses/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('heading', { name: /Aari Work Blouses —/ }).first()).toBeVisible();
  await expect(page.getByRole('heading', { name: /Bridal Wear & Lehengas —/ })).toHaveCount(0);
  const details = page.getByRole('button', { name: 'View Stitching Details' }).first();
  await details.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(details).toBeFocused();
  await page.goto('/price-guide');
  const link = page.locator('main a[href^="#"]').first();
  const href = await link.getAttribute('href');
  expect(href).toBeTruthy();
  await expect(page.locator(href!)).toBeVisible();
});

test('FAQ accordion works from the keyboard', async ({ page }) => {
  await page.goto('/faq');
  const question = page.locator('button[aria-controls^="faq-answer"]').first();
  await question.focus();
  const expandedBefore = await question.getAttribute('aria-expanded');
  await page.keyboard.press('Enter');
  await expect(question).toHaveAttribute('aria-expanded', expandedBefore === 'true' ? 'false' : 'true');
});

test('enquiry client shows the server failure and retains the form at a small viewport', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 620 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Open navigation menu' }).click();
  await page.getByRole('dialog', { name: 'Navigation menu' }).getByRole('button', { name: 'Enquire Now' }).click();
  const form = page.getByRole('dialog', { name: 'Enquire Now' });
  await form.getByLabel('Preferred branch').selectOption({ label: 'Korattur (Bus Terminus)' });
  await form.getByLabel('Name', { exact: true }).fill('Browser Test');
  await form.getByLabel('Mobile number').fill('9000000000');
  await form.getByLabel('Enquiry description').fill('Checking the local enquiry form response.');
  const response = page.waitForResponse((r) => r.url().endsWith('/api/enquiries'));
  await form.getByRole('button', { name: 'Submit Enquiry' }).click();
  expect((await response).status()).toBe(503);
  await expect(form.getByRole('alert')).toContainText('temporarily unavailable');
  await expect(form.getByLabel('Name', { exact: true })).toHaveValue('Browser Test');
});

test('anonymous admin access is redirected and the enquiry API rejects missing fields', async ({ request }) => {
  const admin = await request.get('/admin/enquiries', { maxRedirects: 0 });
  expect(admin.status()).toBe(307);
  expect(admin.headers().location).toContain('/admin/login');
  const login = await request.get('/admin/login');
  expect(login.headers()['x-robots-tag']).toContain('noindex');
  expect(login.headers()['x-content-type-options']).toBe('nosniff');
  const bad = await request.post('/api/enquiries', { data: { name: 'Only one field' } });
  expect(bad.status()).toBe(400);
  expect(bad.headers()['cache-control']).toBe('no-store');
});

test('hero photographs load in their mobile and desktop containers', async ({ page }, testInfo) => {
  const failures: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') failures.push(message.text());
  });
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [path, alt] of [
      ['/', 'Hands guiding fabric through a sewing machine'],
      ['/about', 'Hands cutting fabric with dressmaking shears'],
    ]) {
      await page.goto(path);
      const photo = page.getByRole('img', { name: alt });
      await photo.scrollIntoViewIfNeeded();
      await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
      const bounds = await photo.boundingBox();
      expect(bounds?.width).toBeGreaterThan(0);
      expect(bounds?.width).toBeLessThanOrEqual(width);
      await page.screenshot({ path: testInfo.outputPath((path === '/' ? 'home-' : 'about-') + width + '.png'), animations: 'disabled' });
    }
  }
  expect(failures).toEqual([]);
});

test('enquiry confirmation is shown after a successful API response', async ({ page }) => {
  let release!: () => void;
  const waitForRelease = new Promise<void>((resolve) => { release = resolve; });
  await page.route('**/api/enquiries', async (route) => {
    await waitForRelease;
    await route.fulfill({ status: 201, json: { message: 'Your enquiry has been received.' } });
  });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.getByRole('banner').getByRole('button', { name: 'Enquire Now' }).click();
  const dialog = page.getByRole('dialog', { name: 'Enquire Now' });
  await dialog.getByLabel('Preferred branch').selectOption({ label: 'Korattur (Bus Terminus)' });
  await dialog.getByLabel('Name', { exact: true }).fill('Browser Test');
  await dialog.getByLabel('Mobile number').fill('9000000000');
  await dialog.getByLabel('Enquiry description').fill('Checking confirmation in the browser.');
  await dialog.getByRole('button', { name: 'Submit Enquiry' }).click();
  try {
    await expect(dialog.getByRole('button', { name: 'Submitting…' })).toBeDisabled();
  } finally {
    release();
  }
  await expect(dialog.getByRole('status')).toHaveText('Your enquiry has been received.');
});
