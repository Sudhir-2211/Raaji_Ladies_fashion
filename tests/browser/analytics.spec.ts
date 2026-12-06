import { expect, test, type BrowserContext, type Page } from '@playwright/test';

const origin = 'https://www.raajifashion.studio';
const id = 'G-PSYPJ74J85';
const preference = 'raaji-analytics-consent-v1';
const analyticsBuild = process.env.RAAJI_TEST_ANALYTICS === 'production';

async function routeSite(context: BrowserContext, baseURL: string) {
  let tagRequests = 0;
  await context.route(/^https:\/\/www\.raajifashion\.studio\//, async (route) => {
    const { pathname, search } = new URL(route.request().url());
    const response = await route.fetch({
      url: baseURL + pathname + search,
      headers: { ...route.request().headers(), host: 'www.raajifashion.studio' },
      maxRedirects: 0,
    });
    await route.fulfill({ response });
  });
  await context.route('https://www.googletagmanager.com/**', (route) => {
    tagRequests++;
    return route.fulfill({ contentType: 'application/javascript', body: '' });
  });
  await context.route(/^https:\/\/[^/]*(?:google-analytics|analytics\.google)\.com\//, (route) => route.abort());
  return () => tagRequests;
}

async function events(page: Page, name?: string) {
  return page.evaluate((eventName) => (window.dataLayer ?? [])
    .map((entry) => Array.from(entry as ArrayLike<unknown>))
    .filter(([command, type]) => command === 'event' && (!eventName || type === eventName))
    .map(([, type, parameters]) => ({ type, parameters })), name);
}

async function openSettings(page: Page) {
  await page.getByRole('button', { name: 'Analytics privacy' }).click();
}

test('local, admin and login pages never load the analytics tag', async ({ page, context, baseURL }) => {
  const tagRequests = await routeSite(context, baseURL!);
  await context.addInitScript(({ key }) => localStorage.setItem(key, 'granted'), { key: preference });
  for (const url of ['/', origin + '/admin/login', origin + '/admin/enquiries']) {
    const response = await page.goto(url);
    await expect(page.locator('h1')).toBeVisible();
    expect(response?.headers()['content-security-policy']).not.toContain('googletagmanager');
    await expect(page.getByRole('button', { name: 'Analytics privacy' })).toHaveCount(0);
    expect(await events(page)).toEqual([]);
  }
  expect(tagRequests()).toBe(0);
});

test('a non-production build stays disabled even on the canonical origin', async ({ page, context, baseURL }) => {
  test.skip(analyticsBuild, 'Run on an unconfigured or Preview build.');
  const tagRequests = await routeSite(context, baseURL!);
  await context.addInitScript(({ key }) => localStorage.setItem(key, 'granted'), { key: preference });
  const response = await page.goto(origin);
  await expect(page.locator('h1')).toBeVisible();
  expect(response?.headers()['content-security-policy']).not.toContain('googletagmanager');
  await expect(page.getByRole('button', { name: 'Analytics privacy' })).toHaveCount(0);
  expect(await events(page)).toEqual([]);
  expect(tagRequests()).toBe(0);
});

test('consent controls tag loading, six page views and category tracking', async ({ page, context, baseURL }) => {
  test.skip(!analyticsBuild, 'Run on a simulated Vercel Production build.');
  const tagRequests = await routeSite(context, baseURL!);
  await page.setViewportSize({ width: 360, height: 740 });
  const response = await page.goto(origin + '/?name=PrivateValue#private-fragment');
  expect(response?.headers()['content-security-policy']).toContain('https://www.googletagmanager.com');
  await expect(page.getByRole('region', { name: 'Analytics privacy' })).toBeVisible();
  expect(tagRequests()).toBe(0);
  expect(await events(page)).toEqual([]);
  await page.getByRole('button', { name: 'Decline analytics' }).press('Enter');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Analytics privacy' })).toHaveAttribute('aria-expanded', 'false');
  expect(tagRequests()).toBe(0);

  await openSettings(page);
  await expect(page.getByRole('heading', { name: 'Analytics privacy' })).toBeFocused();
  await page.getByRole('button', { name: 'Allow analytics' }).press('Enter');
  await expect.poll(tagRequests).toBe(1);
  await expect.poll(() => events(page, 'page_view')).toEqual([{
    type: 'page_view',
    parameters: { page_location: origin + '/', page_title: 'Home | Raaji Ladies Fashion', page_referrer: '', send_to: id },
  }]);
  const initialization = await page.evaluate(() => (window.dataLayer ?? [])
    .map((entry) => Array.from(entry as ArrayLike<unknown>))
    .filter(([command]) => command === 'set' || command === 'js' || command === 'config'));
  const privateDefaults = expect.objectContaining({
    send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
    page_location: origin + '/', page_referrer: '',
  });
  expect(initialization).toEqual([
    ['set', privateDefaults], ['js', expect.anything()], ['config', id, privateDefaults],
  ]);

  await page.getByRole('button', { name: /Select Aari Work/ }).press('Enter');
  expect(await events(page, 'gallery_view')).toEqual([expect.objectContaining({
    parameters: expect.objectContaining({ category_id: 'aari-work', action: 'home_category' }),
  })]);
  await page.setViewportSize({ width: 1440, height: 900 });
  const nav = page.getByRole('navigation', { name: 'Footer navigation' });
  for (const [label, path] of [['About Us', '/about'], ['FAQ', '/faq'], ['Price Guide', '/price-guide'], ['Services', '/services']]) {
    await nav.getByRole('link', { name: label, exact: true }).click();
    await expect(page).toHaveURL(origin + path);
  }
  await page.getByRole('navigation', { name: 'On this page' }).getByRole('link', { name: /Bridal/ }).click();
  await expect(page).toHaveURL(origin + '/services#bridal');
  await page.locator('#bridal').getByRole('link', { name: 'View Designs' }).first().click();
  await expect(page).toHaveURL(origin + '/gallery?category=bridal');
  await expect.poll(() => events(page, 'service_view')).toEqual([
    expect.objectContaining({ parameters: expect.objectContaining({ category_id: 'bridal', action: 'jump_to_category' }) }),
    expect.objectContaining({ parameters: expect.objectContaining({ category_id: 'bridal', action: 'view_designs' }) }),
  ]);
  const aari = page.getByRole('button', { name: /Aari Work Blouses/ });
  await aari.click();
  await expect(page).toHaveURL(origin + '/gallery?category=aari-work');
  await aari.click();
  await expect.poll(() => events(page, 'gallery_view')).toEqual([
    expect.objectContaining({ parameters: expect.objectContaining({ category_id: 'aari-work', action: 'home_category' }) }),
    expect.objectContaining({ parameters: expect.objectContaining({ category_id: 'bridal', action: 'category' }) }),
    expect.objectContaining({ parameters: expect.objectContaining({ category_id: 'aari-work', action: 'category' }) }),
  ]);
  expect((await events(page, 'page_view')).map(({ parameters }) => (parameters as { page_location: string }).page_location))
    .toEqual(['/', '/about', '/faq', '/price-guide', '/services', '/gallery'].map((path) => origin + path));
  expect(tagRequests()).toBe(1);

  await context.addCookies([
    { name: '_ga', value: 'test', url: origin },
    { name: '_ga_PSYPJ74J85', value: 'test', url: origin },
  ]);
  await openSettings(page);
  await page.getByRole('button', { name: 'Decline analytics' }).click();
  expect((await context.cookies(origin)).filter(({ name }) => name.startsWith('_ga'))).toEqual([]);
  await nav.getByRole('link', { name: 'Home', exact: true }).click();
  await expect(page).toHaveURL(origin + '/');
  expect(await events(page, 'page_view')).toHaveLength(6);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Analytics privacy' })).toHaveAttribute('aria-expanded', 'false');
  expect(tagRequests()).toBe(1);
  expect(await events(page)).toEqual([]);
});

test('consented contact and successful enquiry events contain approved fields only', async ({ page, context, baseURL }) => {
  test.skip(!analyticsBuild, 'Run on a simulated Vercel Production build.');
  await routeSite(context, baseURL!);
  let responseStatus = 400;
  let submitRequests = 0;
  await page.route('**/api/enquiries', (route) => {
    submitRequests++;
    return route.fulfill({ status: responseStatus, json: { message: 'Fixture response' } });
  });
  await page.addInitScript(() => {
    document.addEventListener('click', (event) => {
      if (event.target instanceof Element && event.target.closest('a[data-contact-event]')) event.preventDefault();
    });
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(origin + '/about?email=private@example.test#private-value');
  await page.getByRole('button', { name: 'Allow analytics' }).click();

  const header = page.getByRole('banner');
  await header.getByRole('button', { name: 'Contact Now' }).click();
  const contact = page.getByRole('dialog', { name: 'Contact Now' });
  const branch = contact.getByRole('button', { name: 'Korattur (Bus Terminus)' });
  await branch.click();
  await branch.click();
  await contact.getByRole('link', { name: /^Call / }).press('Enter');
  await contact.getByRole('link', { name: 'WhatsApp' }).click();
  await contact.getByRole('link', { name: 'Directions' }).click();
  await page.keyboard.press('Escape');

  await header.getByRole('button', { name: 'Enquire Now' }).click();
  const form = page.getByRole('dialog', { name: 'Enquire Now' });
  await form.getByLabel('Preferred branch').selectOption({ label: 'Korattur (Bus Terminus)' });
  await form.getByLabel('Name', { exact: true }).fill('Private Customer');
  await form.getByLabel('Mobile number').fill('9000000000');
  await form.getByLabel('Enquiry description').fill('This is a private enquiry message.');
  const submit = form.getByRole('button', { name: 'Submit Enquiry' });
  await submit.click();
  await expect(form.getByRole('alert')).toContainText('Fixture response');
  expect(await events(page, 'generate_lead')).toEqual([]);
  responseStatus = 201;
  await submit.click();
  await expect(form.getByRole('status')).toContainText('Your enquiry has been received.');
  expect(submitRequests).toBe(2);
  const recorded = await events(page);
  expect(recorded.map(({ type }) => type))
    .toEqual(['page_view', 'branch_select', 'phone_click', 'whatsapp_click', 'directions_click', 'branch_select', 'generate_lead']);
  for (const { parameters } of recorded.slice(1, 5)) {
    expect(parameters).toEqual(expect.objectContaining({
      interaction_source: 'contact_modal', branch_id: '99999999-9999-9999-9999-999999999991',
    }));
  }
  expect(recorded.at(-1)?.parameters).toEqual({
    page_location: origin + '/about', page_title: 'About Us | Raaji Ladies Fashion', page_referrer: '', send_to: id,
  });
  expect(JSON.stringify(recorded)).not.toMatch(/Private Customer|9000000000|private enquiry|private@example|private-value|wa\.me|\btel:/);
});
