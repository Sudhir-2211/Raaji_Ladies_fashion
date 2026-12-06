import { expect, test } from '@playwright/test';

const routes = ['/', '/gallery', '/services', '/price-guide', '/faq', '/about'];
const directions = [
  { branch: 'Korattur (Bus Terminus)', place: 'ChIJiXPE84hjUjoRyhgcgolqgAI' },
  { branch: 'Korattur (Near BV KG Block)', place: 'ChIJgV8MyItjUjoRWkkMcbABLxA' },
];
const mapsUrl = (place: string) => 'https://www.google.com/maps/search/?' + new URLSearchParams({
  api: '1', query: 'Raaji Ladies Fashion, Korattur', query_place_id: place,
});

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
  await expect(contact.getByRole('link', { name: 'Directions' })).toHaveAttribute('href', mapsUrl(directions[1].place));
  await page.keyboard.press('Escape');
  await expect(contact).not.toBeVisible();
  await menu.click();
  await page.getByRole('navigation', { name: 'Mobile primary' }).getByRole('link', { name: 'About Us' }).click();
  await expect(page).toHaveURL('/about');
  await expect(page.locator('main').getByRole('link', { name: 'Directions' }).first())
    .toHaveAttribute('href', mapsUrl(directions[0].place));
});

test('about links scroll to their sections and both directions open the exact Google Maps listing', async ({ page, context }) => {
  await context.route('https://www.google.com/maps/search/**', (route) => route.fulfill({
    status: 200, contentType: 'text/plain', body: 'Google Maps destination checked separately',
  }));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/about');
  await page.getByRole('link', { name: 'Our story', exact: true }).click();
  await expect(page).toHaveURL(/#our-story$/);
  await page.getByRole('link', { name: 'Visit the shop', exact: true }).click();
  await expect(page).toHaveURL(/#branches$/);
  const footerMaps = page.getByRole('contentinfo').getByRole('link', { name: 'View on Maps' });
  for (const [index, location] of directions.entries()) {
    const branch = page.locator('#branches article').filter({ has: page.getByRole('heading', { name: location.branch }) });
    const destination = mapsUrl(location.place);
    await expect(footerMaps.nth(index)).toHaveAttribute('href', destination);
    const [popup] = await Promise.all([
      page.waitForEvent('popup'),
      branch.getByRole('link', { name: 'Directions' }).click(),
    ]);
    await popup.waitForURL(destination);
    await popup.close();
  }

  await page.getByRole('banner').getByRole('button', { name: 'Contact Now' }).click();
  const contact = page.getByRole('dialog', { name: 'Contact Now' });
  for (const location of directions) {
    await contact.getByRole('button', { name: location.branch }).click();
    await expect(contact.getByRole('link', { name: 'Directions' })).toHaveAttribute('href', mapsUrl(location.place));
  }
  await contact.getByRole('button', { name: 'Close contact' }).click();
  await expect(contact).not.toBeVisible();
});

test('all main navigation items and each homepage category can be activated', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Primary navigation' });
  for (const path of routes) {
    const link = nav.locator('a[href="' + path + '"]');
    await link.click();
    await expect(page).toHaveURL(path);
    await expect(link).toHaveAttribute('aria-current', 'page');
  }
  await nav.getByRole('link', { name: 'Home' }).click();
  const selection = page.getByRole('button', { name: /^Select / });
  await expect(selection).toHaveCount(4);
  for (const button of await selection.all()) {
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
  }
  const collection = page.locator('main a[href^="/gallery?category="]').last();
  const href = await collection.getAttribute('href');
  await collection.click();
  await expect(page).toHaveURL(href!);
});

test('FAQ search, topic selection and reset controls respond to clicks', async ({ page }) => {
  await page.goto('/faq');
  const search = page.getByLabel('Search questions or tailoring topics');
  await search.fill('zz-empty-test');
  await expect(page.locator('button[aria-controls^="faq-answer"]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Clear search input' }).click();
  await expect(search).toHaveValue('');
  for (const topic of await page.locator('main button[aria-pressed]').all()) {
    await topic.click();
    await expect(topic).toHaveAttribute('aria-pressed', 'true');
  }
});

test('the Raaji wordmark loads in the header and the logo links return home', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/about');
  const brandLink = (region: 'banner' | 'contentinfo') =>
    page.getByRole(region).getByRole('link', { name: 'Raaji Ladies Fashion', exact: true });
  const mark = brandLink('banner').locator('img');
  await expect(mark).toHaveAttribute('src', /raaji-wordmark\.webp/);
  await expect.poll(() => mark.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  const menu = page.getByRole('button', { name: 'Open navigation menu' });
  await menu.click();
  const drawer = page.getByRole('dialog', { name: 'Navigation menu' });
  await expect(drawer.locator('img')).toHaveAttribute('src', /raaji-emblem\.webp/);
  await drawer.getByRole('button', { name: 'Close menu' }).click();
  await expect(drawer).not.toBeVisible();
  await brandLink('banner').click();
  await expect(page).toHaveURL('/');
  await page.goto('/faq');
  await expect(brandLink('contentinfo').locator('img')).toHaveAttribute('src', /raaji-emblem\.webp/);
  await brandLink('contentinfo').click();
  await expect(page).toHaveURL('/');
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', /\/icon\.png/);
  await page.goto('/admin/login');
  await expect(page.getByRole('heading', { name: 'Admin Login' })).toBeVisible();
  await expect(page.locator('main img')).toHaveAttribute('src', /raaji-emblem\.webp/);
});

test('the short mobile menu scrolls to its actions and reduced motion disables entrances', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 460 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.animate-page-enter').first()).toHaveCSS('animation-name', 'none');

  const menu = page.getByRole('button', { name: 'Open navigation menu' });
  await menu.click();
  const drawer = page.getByRole('dialog', { name: 'Navigation menu' });
  await expect(drawer).toHaveCSS('animation-name', 'none');
  const enquire = drawer.getByRole('button', { name: 'Enquire Now' });
  await enquire.scrollIntoViewIfNeeded();
  await expect(enquire).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
});

test('service jumps work and unavailable prices point to a consultation', async ({ page }) => {
  for (const path of ['/services']) {
    await page.goto(path);
    const links = page.getByRole('navigation', { name: 'On this page' }).getByRole('link');
    expect(await links.count()).toBeGreaterThan(0);
    for (const link of await links.all()) {
      const href = await link.getAttribute('href');
      expect(href).toMatch(/^#/);
      await expect(page.locator('[id=' + JSON.stringify(href!.slice(1)) + ']')).toBeAttached();
      await link.click();
      await expect(page).toHaveURL(path + href);
    }
    for (const image of await page.locator('main img').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    }
    await expect(page.locator('#blouses img')).toHaveAttribute('src', /blouse-tailoring\.webp/);
  }
  await expect(page.locator('#blouses')).toContainText('Pricing confirmed at consultation');
  await page.goto('/price-guide');
  const prices = page.getByRole('list', { name: 'Tailoring prices' });
  await expect(prices.getByRole('listitem').filter({ has: page.getByText('Blouse Tailoring', { exact: true }) })).toContainText('Ask for an estimate');
  await expect(prices).not.toContainText('₹');
});

test('both proprietor portraits and the developer portrait load on About', async ({ page }) => {
  await page.goto('/about');
  for (const name of ['R. Jayaprakash', 'J. Muthulakshmi', 'Sudhir Kumar J']) {
    const photo = page.getByRole('img', { name, exact: true });
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  }
});

test('services and gallery offer an estimate on WhatsApp for both branches', async ({ page }) => {
  for (const path of ['/services', '/gallery']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: 'Have a design in mind?' })).toBeVisible();
    for (const phone of ['919840577561', '919677112878']) {
      const chat = page.locator('main a[href^="https://wa.me/' + phone + '?text="]');
      await expect(chat).toHaveCount(1);
      const url = new URL((await chat.getAttribute('href'))!);
      expect(url.searchParams.get('text')).toContain('tailoring estimate');
    }
  }
});

test.describe('gallery before hydration', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });

  test('initial HTML contains the unfiltered and category-specific gallery cards', async ({ page }) => {
    await page.goto('/gallery');
    await expect(page.getByRole('button', { name: /All Works/ })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: 'View Stitching Details' })).toHaveCount(24);

    await page.goto('/gallery?category=aari-work');
    await expect(page.getByRole('button', { name: /Aari Work Blouses/ })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('heading', { name: /^Aari Work Blouses\b/ }).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: /^Bridal Wear & Lehengas\b/ })).toHaveCount(0);
  });
});

test('gallery filters, history and stitching details work after hydration', async ({ page }) => {
  await page.goto('/gallery?category=aari-work');
  await expect(page.getByRole('button', { name: /Aari Work Blouses/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('heading', { name: /^Aari Work Blouses\b/ }).first()).toBeVisible();
  await expect(page.getByRole('heading', { name: /^Bridal Wear & Lehengas\b/ })).toHaveCount(0);
  const details = page.getByRole('button', { name: 'View Stitching Details' }).first();
  await details.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(details).toBeFocused();
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(page).toHaveURL('/gallery');
  await expect(page.getByRole('button', { name: /All Works/ })).toHaveAttribute('aria-pressed', 'true');
  await page.goBack();
  await expect(page.getByRole('button', { name: /Aari Work Blouses/ })).toHaveAttribute('aria-pressed', 'true');
  await page.goForward();
  await expect(page.getByRole('button', { name: /All Works/ })).toHaveAttribute('aria-pressed', 'true');
  const before = await page.getByRole('button', { name: 'View Stitching Details' }).count();
  await page.getByRole('button', { name: 'Load more designs' }).click();
  await expect.poll(() => page.getByRole('button', { name: 'View Stitching Details' }).count()).toBeGreaterThan(before);
  for (const category of await page.locator('main button[aria-pressed]').all()) {
    await category.click();
    await expect(category).toHaveAttribute('aria-pressed', 'true');
  }
  for (const label of ['Fabric', 'Occasion']) {
    const select = page.getByRole('combobox', { name: label, exact: true });
    if (await select.count()) {
      const firstOption = await select.locator('option').nth(1).getAttribute('value');
      if (firstOption) {
        await select.selectOption(firstOption);
        await expect(select).toHaveValue(firstOption);
      }
    }
  }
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
  for (const route of ['', '/business', '/categories', '/services', '/prices', '/gallery', '/faqs', '/branches', '/enquiries']) {
    const admin = await request.get('/admin' + route, { maxRedirects: 0 });
    expect(admin.status(), route).toBe(307);
    expect(admin.headers().location, route).toContain('/admin/login');
  }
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
