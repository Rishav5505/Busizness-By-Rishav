import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { gzipSync } from 'node:zlib';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { checkup } from '@/lib/checkup';
import { csv } from '@/lib/csv';
import { fetchPage, isPublic } from '@/lib/fetch-page';
import { expired, money, toCents, totals } from '@/lib/money';

let s: Server, base = '';
const local = { ip: () => true, port: () => true };
beforeAll(async () => {
  s = createServer((q, r) => {
    if (q.url === '/go') return r.writeHead(302, { Location: '/' }).end();
    if (q.url === '/loop') return r.writeHead(302, { Location: '/loop' }).end();
    if (q.url === '/big') return r.writeHead(200).end('x'.repeat(6_000_000));
    r.writeHead(200, { 'Content-Type': 'text/html', 'Content-Encoding': 'gzip' }).end(gzipSync('<html><title>A good shop in Patna</title><h1>Hi</h1></html>'));
  });
  await new Promise<void>(ok => s.listen(0, '127.0.0.1', ok)); base = `http://127.0.0.1:${(s.address() as AddressInfo).port}`;
});
afterAll(() => { s.close(); });

test('private addresses are refused, public ones are not', () => {
  for (const ip of ['127.0.0.1', '10.1.2.3', '169.254.169.254', '192.168.1.1', '172.20.0.1', '100.100.0.1', '0.0.0.0', '::1', '::ffff:127.0.0.1', 'fd00::1', 'fe80::1', '64:ff9b::a00:1', '2002:7f00:1::', 'nonsense']) expect(isPublic(ip), ip).toBe(false);
  for (const ip of ['8.8.8.8', '76.76.21.21', '2606:4700::1111']) expect(isPublic(ip), ip).toBe(true);
});
test('the page loader keeps its rules', async () => {
  for (const u of [base, 'ftp://example.com', 'https://a:b@example.com', 'https://example.com:8443']) await expect(fetchPage(u), u).rejects.toThrow('only check public');
  const p = await fetchPage(base + '/go', local); expect(p.hops).toBe(1); expect(p.html).toContain('A good shop'); expect(p.headers['content-encoding']).toBe('gzip');
  await expect(fetchPage(base + '/loop', local)).rejects.toThrow('one address to the next');
  expect((await fetchPage(base + '/big', local)).html.length).toBeLessThan(2_700_000);
});
test('the report reads a page', () => {
  const run = (html: string, x = {}) => Object.fromEntries(checkup({ url: 'https://a.in/', status: 200, headers: {}, html, bytes: html.length, ms: 300, hops: 0, ...x }).map(c => [c.title, c.ok]));
  const about = 'Order fresh cakes online and get them today. '.repeat(2);
  const good = run(`<!doctype html><title>Fresh cakes in Patna &amp; Gaya</title><meta content="${about}" name="description"><meta name=viewport content="width=device-width, initial-scale=1"><meta property="og:image" content="/a.jpg"><svg><title>Icon</title></svg><h1>Cakes</h1><img src=a alt="Cake > tart"><img src=b alt>`, { headers: { 'content-encoding': 'br', 'strict-transport-security': 'max-age=1', 'x-content-type-options': 'nosniff' } });
  expect(Object.entries(good).filter(x => !x[1])).toEqual([]);
  const bad = run('<!-- <h1>no</h1> --><meta name="viewport" content="width=600, user-scalable=no"><meta name="robots" content="noindex"><script>"<h1>x</h1>"</script><img src=a>', { url: 'http://a.in/', status: 500, ms: 4000, bytes: 90_000 });
  expect(Object.entries(bad).filter(x => x[1]).map(x => x[0])).toEqual(['Pictures load when needed']);
});
test('money and dates', () => {
  expect(toCents('₹1,25,000')).toBe(12_500_000); expect(toCents('12.5')).toBe(1250);
  for (const x of ['-5', '', '1.234', 'abc']) expect(toCents(x), x).toBeNull();
  expect(totals([{ name: 'a', cents: 1001 }, { name: 'b', cents: 999 }], 18)).toEqual({ net: 2000, tax: 360, sum: 2360 });
  expect(money(12_500_000, 'INR')).toBe('₹1,25,000'); expect(money(1250, 'USD')).toBe('$12.50');
  expect(expired('2027-01-31', new Date('2027-01-31T18:00:00Z'))).toBe(false); expect(expired('2027-01-31', new Date('2027-01-31T19:00:00Z'))).toBe(true); expect(expired(null)).toBe(false);
});
test('a spreadsheet never runs what a visitor typed', () => {
  expect(csv([['=1+1', 'say "hi" now', 'ok']])).toBe('\ufeff"\'=1+1","say ""hi"" now","ok"');
});
