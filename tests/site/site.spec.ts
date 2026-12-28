import { expect, test, type Page } from '@playwright/test';

const PAGES = ['/', '/about', '/services', '/solutions', '/work', '/work/oasis', '/technologies', '/check', '/play', '/blog', '/blog/before-you-build-an-ai-assistant', '/careers', '/contact', '/privacy', '/terms'];
const human = (p: Page) => p.waitForTimeout(1700); // the forms ignore anything sent faster than a person can type
const mail = () => `t${Date.now()}@example.com`;

for (const width of [1440, 390]) test(`every page works at ${width}px`, async ({ browser }) => {
  test.setTimeout(240_000); const p = await browser.newPage({ viewport: { width, height: 844 }, reducedMotion: 'reduce' }), bad: string[] = [];
  p.on('pageerror', e => bad.push(p.url() + ' ' + e.message)); p.on('console', m => { if (m.type() === 'error') bad.push(p.url() + ' ' + m.text()); });
  const titles = new Set<string>();
  for (const u of PAGES) {
    expect((await p.goto(u))?.status(), u).toBe(200); await expect(p.locator('h1'), u).toHaveCount(1); titles.add(await p.title());
    expect(await p.locator('meta[name=description]').getAttribute('content'), u).toBeTruthy();
    expect(await p.locator('link[rel=canonical]').getAttribute('href'), u).toMatch(new RegExp(`${u === '/' ? '' : u}/?$`));
    expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${u} scrolls sideways`).toBeLessThanOrEqual(0);
    expect(await p.evaluate(() => [...document.querySelectorAll('img:not([alt])')].length), u).toBe(0);
  }
  expect(titles.size).toBe(PAGES.length); expect(bad).toEqual([]); await p.close();
});

test('project form: shows errors, keeps the text, then saves', async ({ page: p }) => {
  await p.goto('/contact?need=Mobile%20apps'); const f = p.locator('#project'); await expect(f.locator('#need')).toHaveValue('Mobile apps'); await human(p);
  await f.locator('#name').fill('A'); await f.getByRole('button', { name: 'Send project' }).click(); await expect(f.getByText('Enter your name')).toBeVisible(); await expect(f.locator('#name')).toBeFocused(); await expect(f.locator('#need')).toHaveValue('Mobile apps');
  await f.locator('#name').fill('<b>Ravi</b>'); await f.locator('#email').fill(mail()); await f.locator('#message').fill('We need an app for forty field engineers.'); await f.getByRole('button', { name: 'Send project' }).click(); await expect(f.getByRole('status')).toContainText('Thank you, <b>Ravi</b>');
});
test('forms work without JavaScript', async ({ browser }) => {
  const p = await browser.newPage({ javaScriptEnabled: false }); await p.goto('/careers'); await expect(p.locator('h1')).toBeVisible();
  await p.fill('#name', 'No Script'); await p.fill('#email', mail()); await p.fill('#need', 'Designer'); await p.fill('#message', 'I built a small booking tool.'); await p.getByRole('button', { name: 'Send application' }).click(); await expect(p.getByRole('status').first()).toContainText('Thank you'); await p.close();
});
test('a call slot can be booked only once', async ({ browser }) => {
  const a = await browser.newPage(), b = await browser.newPage(); for (const p of [a, b]) { await p.goto('/contact'); await human(p); }
  const pick = async (p: Page) => { const c = p.locator('#call'); await c.locator('button[aria-pressed]').nth(2).click(); await c.locator('fieldset').nth(1).getByRole('button').first().click(); await c.locator('#name').fill('Meera'); await c.locator('#email').fill(mail()); await c.getByRole('button', { name: 'Book the call' }).click(); return c; };
  await expect((await pick(a)).getByRole('status')).toContainText('Booked, Meera'); await expect((await pick(b)).getByText('Someone just took that time')).toBeVisible(); await a.close(); await b.close();
});
test('newsletter: subscribe, confirm, leave', async ({ page: p }) => {
  await p.goto('/terms'); await human(p); await p.fill('#news', 'nope'); await p.getByRole('button', { name: 'Subscribe' }).click(); await expect(p.locator('#news-e')).toContainText('email address'); const e = mail(); await p.fill('#news', e); await p.getByRole('button', { name: 'Subscribe' }).click(); await expect(p.getByText('You are on the list')).toBeVisible();
  await signIn(p); await p.goto('/admin/newsletter'); const row = p.locator('article', { hasText: e }), token = (await row.innerText()).match(/token=([\w-]+)/)![1];
  await p.goto(`/newsletter?token=${token}`); await p.getByRole('button', { name: 'Confirm my address' }).click(); await expect(p.getByText('Your address is confirmed')).toBeVisible();
  await p.reload(); await p.getByRole('button', { name: 'Remove me' }).click(); await expect(p.getByText('has been removed')).toBeVisible();
});
async function signIn(p: Page) { await p.goto('/admin/login'); await p.fill('#email', process.env.ADMIN_EMAIL!); await p.fill('#password', process.env.ADMIN_PASSWORD!); await p.getByRole('button', { name: 'Sign in' }).click(); await expect(p.getByRole('heading', { name: 'Enquiries' })).toBeVisible(); }

test('the admin panel is closed to strangers', async ({ page: p }) => {
  for (const u of ['/admin', '/admin/projects', '/admin/projects/1', '/admin/blog', '/admin/blog/1', '/admin/meetings', '/admin/newsletter', '/admin/settings', '/admin/rooms', '/admin/rooms/1', '/admin/visits', '/admin/export']) { await p.goto(u); expect(p.url(), u).toContain('/admin/login'); }
  await p.fill('#email', 'x@example.com'); await p.fill('#password', 'wrong password'); await p.getByRole('button', { name: 'Sign in' }).click(); await expect(p.getByText('do not match')).toBeVisible();
});
test('admin: article, project and settings reach the site', async ({ page: p }) => {
  test.setTimeout(120_000); await signIn(p);
  await p.goto('/admin/blog/new'); await p.fill('#title', 'A test article'); await p.fill('#body', '## Hello\n\nSome **bold** text and <script>window.bad=1</script> here.'); await p.check('[name=published]'); await p.getByRole('button', { name: 'Save article' }).click(); await p.waitForURL('**/admin/blog');
  await p.goto('/blog/a-test-article'); await expect(p.getByRole('heading', { name: 'Hello' })).toBeVisible(); expect(await p.evaluate(() => (window as unknown as { bad?: number }).bad)).toBeUndefined();
  await p.goto('/admin/blog'); await p.locator('article', { hasText: 'A test article' }).getByText('Edit').click(); await p.getByRole('button', { name: 'Delete article' }).click(); await expect(p.getByRole('button', { name: 'Yes, delete for ever' })).toBeVisible(); await p.getByRole('button', { name: 'Yes, delete for ever' }).click(); await p.waitForURL('**/admin/blog'); expect((await p.goto('/blog/a-test-article'))?.status()).toBe(404);
  await p.goto('/admin/projects/new'); await p.fill('#title', 'Test Salon'); await p.fill('#kind', 'Salon'); await p.fill('#liveUrl', 'javascript:alert(1)'); await p.getByRole('button', { name: 'Save project' }).click(); await expect(p.getByText('Links must start')).toBeVisible();
  await p.fill('#liveUrl', 'https://example.com'); await p.fill('#challenge', 'Too many phone calls.'); await p.setInputFiles('#image', 'public/work/oasis.jpg'); await p.getByRole('button', { name: 'Save project' }).click(); await p.waitForURL('**/admin/projects'); await p.goto('/work/test-salon'); await expect(p.getByText('Too many phone calls.')).toBeVisible();
  await p.goto('/admin/projects'); await p.locator('article', { hasText: 'Test Salon' }).getByText('Edit').click(); await p.getByRole('button', { name: 'Delete project' }).click(); await p.getByRole('button', { name: 'Yes, delete for ever' }).click(); await p.waitForURL('**/admin/projects');
  await p.goto('/admin/settings'); const was = await p.inputValue('#whatsapp'); await p.fill('#whatsapp', '98765 43210'); await p.getByRole('button', { name: 'Save details' }).click(); await expect(p.getByText('Saved', { exact: true })).toBeVisible(); await p.goto('/contact'); expect(await p.content()).toContain('wa.me/919876543210');
  await p.goto('/admin/settings'); await p.fill('#whatsapp', was); await p.getByRole('button', { name: 'Save details' }).click(); await expect(p.getByText('Saved', { exact: true })).toBeVisible();
  await p.goto('/admin'); await p.getByRole('button', { name: 'Sign out' }).click(); await p.waitForURL('**/admin/login');
});
test('menu, demo and search files', async ({ browser, request }) => {
  const p = await browser.newPage({ viewport: { width: 390, height: 800 } }); await p.goto('/'); await p.getByRole('button', { name: 'Open menu' }).click(); await p.locator('#menu').getByRole('link', { name: 'Work' }).click(); await p.waitForURL('**/work'); await expect(p.locator('#menu')).toHaveCount(0);
  await p.goto('/work/grocery'); const f = p.frameLocator('iframe'); await f.locator('[aria-label="Add Tomato"]').click(); await expect(f.locator('.mini')).toContainText('1 item'); await p.close();
  expect(await (await request.get('/sitemap.xml')).text()).toContain('/blog/before-you-build'); expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /admin'); expect(await (await request.get('/api/health')).json()).toEqual({ ok: true });
  const h = (await request.get('/')).headers(); for (const k of ['content-security-policy', 'strict-transport-security', 'x-content-type-options']) expect(h[k], k).toBeTruthy();
});
test('without 3D support the blocks still move and the page works', async ({ playwright, baseURL }) => {
  const b = await playwright.chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--disable-3d-apis'] }), p = await b.newPage({ reducedMotion: 'no-preference' }), bad: string[] = []; p.on('pageerror', e => bad.push(e.message));
  /* A page that is measured before its styles arrive must not lose the scene */
  await p.addInitScript(() => { const d = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetHeight')!; Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { get(this: HTMLElement) { return this.classList.contains('story') && performance.now() < 1500 ? innerHeight : d.get!.call(this); } }); });
  for (const u of ['/', '/?3d=on', '/services?3d=on']) { await p.goto(baseURL + u); await p.waitForTimeout(3500); await expect(p.locator('h1')).toBeVisible(); await expect(p.locator('.scene-on canvas').first()).toBeVisible(); const look = () => p.locator('.scene-on canvas').first().evaluate(c => (c as HTMLCanvasElement).toDataURL().length + (c as HTMLCanvasElement).toDataURL().slice(3000, 3400)), one = await look(); await p.waitForTimeout(600); expect(await look()).not.toBe(one); }
  expect(bad).toEqual([]); await b.close();
});
test('assistant example: answers, shows sources and waits for approval', async ({ page: p }) => {
  await p.goto('/'); await p.getByRole('button', { name: 'Give me 60% off' }).click(); await expect(p.getByText('Stopped by a rule')).toBeVisible(); await expect(p.getByText('Pricing rules')).toBeVisible(); await expect(p.getByText('Waiting for a person')).toBeVisible();
  await p.getByRole('button', { name: 'Pass it to a manager' }).click(); await expect(p.getByText('because you approved it')).toBeVisible(); await p.getByRole('button', { name: 'Replay' }).click(); await expect(p.getByText('Waiting for a person')).toBeVisible();
});
test('planner fills the contact form', async ({ page: p }) => {
  await p.goto('/'); const s = p.locator('#planner'); await s.getByRole('button', { name: 'Online store' }).click(); await s.getByRole('button', { name: '3D product view' }).click(); await s.getByRole('button', { name: 'Stock tracking' }).click(); await s.getByRole('button', { name: 'Stock tracking' }).click(); await s.getByRole('link', { name: 'Send this plan' }).click(); await p.waitForURL('**/contact**');
  await expect(p.locator('#project #need')).toHaveValue('Websites and web platforms'); const t = await p.locator('#project #message').inputValue(); expect(t).toContain('Online store'); expect(t).toContain('3D product view'); expect(t).not.toContain('Stock tracking');
});
test('ask panel answers and closes', async ({ page: p }) => {
  await p.goto('/about'); await p.keyboard.press('Control+k'); await p.fill('#ask', 'what is the price'); const d = p.getByRole('dialog'); await expect(d.getByRole('heading', { name: 'How much does a project cost?' })).toBeVisible(); await p.fill('#ask', 'football score'); await expect(d.getByText('no ready answer')).toBeVisible(); await p.fill('#ask', 'oasis'); await d.getByRole('link', { name: 'Open this' }).click(); await p.waitForURL('**/work/oasis'); await expect(d).toBeHidden();
});
test('light and typeface', async ({ page: p }) => {
  const blue = () => p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--color-blue').trim());
  await p.goto('/'); expect(await p.evaluate(() => getComputedStyle(document.body).opacity)).toBe('1'); const was = await blue(); await p.locator('.story').getByRole('button', { name: 'Green' }).click(); expect(await blue()).not.toBe(was); await p.reload(); expect(await blue()).not.toBe(was);
  await signIn(p); await p.goto('/admin/settings'); await p.locator('[name=typeface][value=classic]').check(); await p.getByRole('button', { name: 'Save details' }).click(); await expect(p.getByText('Saved', { exact: true })).toBeVisible(); await p.goto('/about'); expect(await p.locator('h1').evaluate(e => getComputedStyle(e).fontFamily)).toContain('Fraunces');
  await p.goto('/admin/settings'); await p.locator('[name=typeface][value=mixed]').check(); await p.getByRole('button', { name: 'Save details' }).click(); await expect(p.getByText('Saved', { exact: true })).toBeVisible();
});
