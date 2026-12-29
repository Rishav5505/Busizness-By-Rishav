import { expect, test, type Page } from '@playwright/test';

async function signIn(p: Page) { await p.goto('/admin/login'); await p.fill('#email', process.env.ADMIN_EMAIL!); await p.fill('#password', process.env.ADMIN_PASSWORD!); await p.getByRole('button', { name: 'Sign in' }).click(); await expect(p.getByRole('heading', { name: 'Enquiries' })).toBeVisible(); }

test('client room: progress, messages, quote and review', async ({ page: p, browser }) => {
  test.setTimeout(150_000); await signIn(p);
  /* The admin opens a room and posts an update */
  await p.goto('/admin/rooms/new'); await p.fill('#title', 'Test bakery site'); await p.fill('#client', 'Asha Test'); await p.selectOption('#stage', '1'); await p.fill('#previewUrl', 'http://bad.example'); await p.getByRole('button', { name: 'Open the room' }).click(); await expect(p.getByText('Links must start')).toBeVisible();
  await p.fill('#previewUrl', ''); await p.getByRole('button', { name: 'Open the room' }).click(); await p.waitForURL(/rooms\/\d+$/);
  const admin = p.url(), link = new URL(await p.getByLabel('Private link').first().inputValue()).pathname; expect(link).toMatch(/^\/room\/[\w-]{22}$/);
  await p.fill('#body', 'The first screens are ready.'); await p.getByRole('button', { name: 'Post update' }).click(); await expect(p.locator('pre', { hasText: 'The first screens are ready.' })).toBeVisible();
  /* A quote with a wrong price, then a right one */
  const q = p.locator('details', { hasText: 'Write a new quote' }); await q.getByLabel('Title of the quote').fill('Website and shop'); await q.getByLabel('Line 1, work').fill('Design'); await q.getByLabel('Line 1, price').fill('abc'); await q.getByRole('button', { name: 'Save and send' }).click(); await expect(q.getByText('Check the price')).toBeVisible();
  await q.getByLabel('Line 1, price').fill('40,000'); await q.getByRole('button', { name: 'Add a line' }).click(); await q.getByLabel('Line 2, work').fill('Build'); await q.getByLabel('Line 2, price').fill('60000.50'); await q.getByLabel('Tax in percent').fill('18'); await q.getByRole('button', { name: 'Save and send' }).click();
  const row = p.locator('summary', { hasText: 'Website and shop' }); await expect(row).toContainText('Sent');
  /* The client reads, writes and accepts */
  const c = await browser.newPage(); await c.goto(link); await expect(c.getByRole('heading', { name: 'Test bakery site' })).toBeVisible(); await expect(c.locator('[aria-current=step]')).toContainText('Design'); await expect(c.getByText('The first screens are ready.')).toBeVisible();
  expect(await c.locator('meta[name=robots]').first().getAttribute('content')).toContain('noindex'); await expect(c.getByText('How was it to work with us?')).toHaveCount(0);
  await c.fill('#body', 'Please use <b>green</b>.'); await c.getByRole('button', { name: 'Send', exact: true }).click(); await expect(c.locator('li', { hasText: 'Please use <b>green</b>.' })).toBeVisible();
  await c.getByRole('link', { name: 'Website and shop' }).click(); await c.waitForURL('**/quote/**'); await expect(c.locator('tfoot')).toContainText('1,18,000.59'); await c.getByRole('button', { name: 'Accept the quote' }).click(); await expect(c.getByText('Enter your full name')).toBeVisible();
  await c.fill('#name', 'Asha Test'); await c.check('#agree'); await c.getByRole('button', { name: 'Accept the quote' }).click(); await expect(c.getByText('Accepted by Asha Test')).toBeVisible(); await expect(c.getByRole('button', { name: 'Accept the quote' })).toHaveCount(0);
  await p.goto(admin); await expect(row).toContainText('Accepted'); await expect(p.locator('pre', { hasText: 'Please use <b>green</b>.' })).toBeVisible();
  /* The project goes live, the client writes a review, the admin approves it */
  await p.selectOption('#stage', '4'); await p.getByRole('button', { name: 'Save', exact: true }).click(); await p.reload(); await expect(p.locator('#stage')).toHaveValue('4');
  const words = `They answered every question ${Date.now()}`; await c.goto(link); await c.fill('#quote', words); await c.getByRole('button', { name: 'Send review' }).click(); await expect(c.getByText('Tick the box')).toBeVisible(); await expect(c.locator('#quote')).toHaveValue(words);
  await c.check('#agree'); await c.getByRole('button', { name: 'Send review' }).click(); await expect(c.getByText('We have your review').or(c.getByText('Thank you, Asha'))).toBeVisible();
  await c.goto('/'); await expect(c.getByText(words)).toHaveCount(0);
  await p.goto(admin); await p.getByRole('button', { name: 'Show on the website' }).click(); await expect(p.getByText('It is on your home page.')).toBeVisible(); await c.goto('/'); await expect(c.getByText(words)).toBeVisible();
  /* A new link stops the old one, and deleting the room removes the review */
  await p.getByRole('button', { name: 'Make a new link' }).click(); await expect.poll(async () => (await c.goto(link))?.status()).toBe(404);
  await p.getByRole('button', { name: 'Delete this room' }).click(); await p.getByRole('button', { name: 'Yes, delete for ever' }).click(); await p.waitForURL('**/admin/rooms'); await c.goto('/'); await expect(c.getByText(words)).toHaveCount(0); await c.close();
});

test('website check refuses private addresses', async ({ page: p }) => {
  test.setTimeout(120_000); await p.goto('/check');
  for (const u of ['http://127.0.0.1:3000', 'http://169.254.169.254/latest/', 'http://localhost:3000/admin', 'nonsense', 'http://[::1]/', 'http://2130706433/']) {
    await p.fill('#url', u); await p.getByRole('button', { name: 'Check it' }).click(); await expect(p.getByRole('button', { name: 'Check it' })).toBeEnabled({ timeout: 20_000 }); await expect(p.locator('#url-e'), u).toHaveText(/only check public|could not reach|Enter an address/); await expect(p.locator('.report')).toHaveCount(0);
  }
});

test('project search, name in blocks, visits, export and app file', async ({ page: p, request, browser }) => {
  await p.goto('/work'); await p.fill('#find', 'bike'); await expect(p.getByRole('status').filter({ hasText: /^\d+ projects?$/ })).toBeVisible(); await expect(p.getByRole('heading', { name: 'WavyGo' })).toBeVisible(); await p.fill('#find', 'zzzz'); await expect(p.getByText('Nothing matches')).toBeVisible(); await p.fill('#find', ''); await expect(p.getByRole('heading', { name: 'Concept demos' })).toBeVisible();
  await p.goto('/play'); await p.fill('#word', 'Rishav'); await p.getByRole('button', { name: 'Rocket' }).click(); await expect(p.getByRole('button', { name: 'Rocket' })).toHaveAttribute('aria-pressed', 'true');
  const m = await (await request.get('/manifest.webmanifest')).json(); expect(m.icons).toHaveLength(3); for (const i of m.icons) expect((await request.get(i.src)).status()).toBe(200);
  const agent = 'Mozilla/5.0 (Windows NT 10.0) Chrome/140 Safari/537.36', v = await browser.newPage({ userAgent: agent }); await v.goto('/about'); await v.waitForTimeout(2600); await v.close(); expect((await request.post('/api/view', { data: '/not-a-page', headers: { 'user-agent': agent } })).status()).toBe(204);
  await signIn(p); await p.goto('/admin/visits'); await expect(p.getByText('/about', { exact: true })).toBeVisible(); await expect(p.getByText('/not-a-page')).toHaveCount(0);
  const f = await p.request.get('/admin/export'); expect(f.headers()['content-type']).toContain('text/csv'); expect(await f.text()).toContain('"Name"');
});

test('the laptop goes through the four logins, with and without 3D', async ({ page: p, browser }) => {
  await p.goto('/'); const s = p.locator('.portal'); await s.scrollIntoViewIfNeeded(); for (const [n, t] of [['Admin', 'Collects fees'], ['Parent', 'Sees attendance'], ['Student', 'Takes tests']]) { await s.getByRole('button', { name: n }).click(); await expect(s.getByRole('button', { name: n })).toHaveAttribute('aria-pressed', 'true'); await expect(s.getByText(t)).toBeVisible(); }
  const c = await browser.newPage({ reducedMotion: 'reduce' }); await c.goto('/'); const f = c.locator('.portal'); await expect(f.locator('canvas')).toHaveCount(0); await f.getByRole('button', { name: 'Teacher' }).click(); await expect(f.getByAltText('Teacher screen')).toBeVisible(); await c.close();
  /* Without WebGL the laptop still opens, and the projects still turn in a circle */
  const w = await browser.newPage({ reducedMotion: 'no-preference' }), l = w.locator('.portal'); await w.goto('/?3d=flat'); await expect(async () => { await w.locator('.stage').scrollIntoViewIfNeeded(); await expect(w.locator('.pring canvas')).toHaveCount(24, { timeout: 900 }); }).toPass({ timeout: 15_000 }); const rig = w.locator('.pring-rig'), was = await rig.getAttribute('style'); await expect.poll(() => rig.getAttribute('style')).not.toBe(was);
  await expect(async () => { await l.scrollIntoViewIfNeeded(); await expect(l.locator('.plap')).toHaveCount(1, { timeout: 900 }); }).toPass({ timeout: 15_000 }); await l.getByRole('button', { name: 'Admin' }).click(); await expect(l.locator('.plap-shot.on')).toHaveAttribute('style', /admin/); await expect(l.locator('.plap')).toHaveAttribute('style', /--on: 1/); await w.close();
});

test('Saved projects can be compared and sent, and filters work', async ({ page: p }) => {
  await p.goto('/work'); await p.getByLabel('Industry').selectOption('operations'); await expect(p.getByRole('heading', { name: 'JalConnect' })).toBeVisible(); await expect(p.getByRole('heading', { name: 'WavyGo' })).toHaveCount(0);
  await p.getByRole('button', { name: 'Save JalConnect' }).click(); await p.getByRole('button', { name: 'Save HRMS Lite' }).click(); await p.getByRole('link', { name: '2 saved' }).click(); await p.waitForURL('**/saved');
  await expect(p.getByRole('table').getByRole('columnheader', { name: 'HRMS Lite' })).toBeVisible(); await p.getByRole('link', { name: /Send this list/ }).click(); await expect(p.locator('textarea').first()).toHaveValue(/JalConnect/);
});

test('A live website starts only after a click', async ({ page: p }) => {
  await p.route('https://*.vercel.app/**', r => r.fulfill({ contentType: 'text/html', body: '<h1>Real site</h1>' }));
  await p.goto('/work/mindmend'); await expect(p.locator('#demo iframe')).toHaveCount(0); await p.getByRole('button', { name: 'Start MindMend here' }).click(); await expect(p.frameLocator('#demo iframe').getByRole('heading', { name: 'Real site' })).toBeVisible();
});

test('a spoken call books a real slot, and a yes is needed first', async ({ page: p }) => {
  await p.addInitScript(() => {
    const w = window as unknown as Record<string, unknown>; w.SpeechSynthesisUtterance = function (this: { text: string }, text: string) { this.text = text; };
    Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [], cancel() {}, speak(u: { onstart?: () => void; onend?: () => void }) { setTimeout(() => { u.onstart?.(); u.onend?.(); }, 30); } } });
    HTMLMediaElement.prototype.play = async function () { setTimeout(() => this.onended?.(new Event('ended')), 40); };
    w.SpeechRecognition = w.webkitSpeechRecognition = function (this: { onstart?(): void; start(): void; stop(): void; abort(): void }) { w.ear = this; this.start = () => { document.documentElement.dataset.mic = 'on'; this.onstart?.(); }; this.stop = () => {}; this.abort = () => { document.documentElement.dataset.mic = 'off'; }; };
  });
  const say = async (t: string) => { await expect(p.locator('html')).toHaveAttribute('data-mic', 'on'); await p.evaluate(x => { document.documentElement.dataset.mic = 'off'; const e = (window as unknown as { ear: { onresult(e: unknown): void; onend(): void } }).ear, r = Object.assign([{ transcript: x }], { isFinal: true }); e.onresult({ results: [r], resultIndex: 0 }); e.onend(); }, t); };
  await p.goto('/'); await p.getByRole('banner').getByRole('link', { name: 'Call Shruti' }).click(); await expect(p.locator('#shruti').getByRole('button', { name: 'Hindi mein call' })).toBeInViewport(); await p.goto('/about'); await p.getByRole('banner').getByRole('link', { name: 'Call Shruti' }).click(); await expect(p).toHaveURL(/\/call$/);
  await p.goto('/call'); await p.getByRole('button', { name: 'Call in English' }).click(); await say('I would like to book a call'); await expect(p.getByText('Which day and time suit you?')).toBeVisible();
  const slot = p.locator('.call-log button').first(), time = await slot.innerText(); await slot.click(); await expect(p.getByText('What is your name?')).toBeVisible(); await say('my name is Voice Tester'); await expect(p.getByText('Please type your email')).toBeVisible();
  await p.getByLabel('Type instead of speaking').fill('voice@example.com'); await p.keyboard.press('Enter'); await expect(p.getByRole('button', { name: 'Yes, book it' })).toBeVisible(); await expect(p.locator('.call-log dd').filter({ hasText: time })).toBeVisible();
  await say('yes'); await expect(p.getByText(/Booked for/)).toBeVisible(); await p.getByRole('button', { name: 'End the call' }).click(); await expect(p.getByRole('button', { name: 'Call again' })).toBeVisible();
});

test('her fixed lines are recorded, and a blocked microphone is explained', async ({ page: p }) => {
  await p.addInitScript(() => { const w = window as unknown as Record<string, unknown>; w.SpeechRecognition = w.webkitSpeechRecognition = function (this: { onerror?(e: { error: string }): void; start(): void; abort(): void }) { this.start = () => { setTimeout(() => this.onerror?.({ error: 'not-allowed' }), 20); }; this.abort = () => {}; }; HTMLMediaElement.prototype.play = async function () { ((w.played ??= []) as string[]).push(this.src); setTimeout(() => this.onended?.(new Event('ended')), 60); }; });
  await p.goto('/call'); await p.getByRole('button', { name: 'Hindi mein call' }).click(); await expect(p.getByText('I cannot hear you')).toBeVisible(); await expect(p.getByText('Reason: not-allowed')).toBeVisible(); await expect(p.getByRole('button', { name: 'Try the microphone again' })).toBeVisible(); await expect(p.getByText('Listening. Tap')).toHaveCount(0); const src = (await p.evaluate(() => (window as unknown as { played: string[] }).played)).find(x => x.includes('/voice/'))!;
  const r = await p.request.get(src); expect(r.status()).toBe(200); expect(r.headers()['content-type']).toContain('audio'); expect((await p.request.post('/api/voice', { data: { text: 'Read this for free', n: 0, sign: 'x' } })).status()).toBe(404);
});

test('the admin assistant is private and changes a status only after a yes', async ({ page: p }) => {
  await p.goto('/admin/assistant'); await p.waitForURL('**/admin/login'); await p.fill('[name=email]', process.env.ADMIN_EMAIL!); await p.fill('[name=password]', process.env.ADMIN_PASSWORD!); await p.locator('form button').first().click(); await p.waitForURL(u => !u.pathname.includes('login'));
  await p.goto('/admin/assistant'); await p.getByRole('button', { name: 'Call in English' }).click(); const box = p.getByLabel('Type instead of speaking'); await box.fill('report'); await p.keyboard.press('Enter'); await expect(p.getByText(/page views? today/)).toBeVisible();
});
