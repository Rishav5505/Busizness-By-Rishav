import type { Page } from './fetch-page';

export type Check = { group: 'Search' | 'Phones' | 'Speed' | 'Trust'; title: string; ok: boolean; text: string };
const plain = (s = '') => s.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&#0?39;|&rsquo;|&apos;/g, '’').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const attr = (tag: string, name: string) => { const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i')); return m ? m[1] ?? m[2] ?? m[3] ?? '' : new RegExp(`\\s${name}(?=[\\s/>])`, 'i').test(tag.replace(/"[^"]*"|'[^']*'/g, '')) ? '' : null; };

/** Reads the HTML of one page. It cannot see what scripts add later, and the report says so. */
export function checkup(p: Page): Check[] {
  const html = p.html.replace(/<!--[\s\S]*?-->/g, ''), body = html.replace(/<(script|style|svg|template|noscript)\b[\s\S]*?<\/\1\s*>/gi, ''), tags = (n: string, from = html) => from.match(new RegExp(`<${n}\\b(?:"[^"]*"|'[^']*'|[^>"'])*>`, 'gi')) ?? [];
  const meta = (k: string) => plain(attr(tags('meta').find(t => (attr(t, 'name') ?? attr(t, 'property'))?.toLowerCase() === k) ?? '', 'content') ?? '');
  const title = plain(body.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]), about = meta('description'), view = meta('viewport'), h1 = tags('h1', body).length, img = tags('img', body), blind = img.filter(t => attr(t, 'alt') === null).length, lazy = img.filter(t => attr(t, 'loading') === 'lazy').length;
  const secure = p.url.startsWith('https://'), hidden = /noindex/i.test(meta('robots') + String(p.headers['x-robots-tag'] ?? '')), kb = Math.round(p.bytes / 1024), sec = (p.ms / 1000).toFixed(1), packed = Boolean(p.headers['content-encoding']);
  return [
    { group: 'Search', title: 'Page title', ok: title.length >= 10 && title.length <= 65, text: !title ? 'There is no title. It is the blue line people click in Google.' : title.length < 10 ? `“${title}” is very short. Say what you sell and where.` : title.length > 65 ? `It has ${title.length} characters, so Google will cut it. Aim for 65 or fewer.` : `“${title}”` },
    { group: 'Search', title: 'Description for Google', ok: about.length >= 50 && about.length <= 170, text: !about ? 'It is missing, so Google picks its own words from your page.' : about.length < 50 ? 'It is too short to give people a reason to click.' : about.length > 170 ? `It has ${about.length} characters. Google shows about 160.` : 'It is there, and the length is right.' },
    { group: 'Search', title: 'One main heading', ok: h1 === 1, text: h1 === 1 ? 'The page has one clear main heading.' : h1 ? `The page has ${h1} main headings. One tells Google what the page is about.` : 'We found no main heading in the page.' },
    { group: 'Search', title: 'Open to Google', ok: !hidden, text: hidden ? 'The page tells Google to stay away, so it will not appear in search.' : 'Google may list this page.' },
    { group: 'Search', title: 'Preview when shared', ok: Boolean(meta('og:image')), text: meta('og:image') ? 'Links on WhatsApp and Facebook can show a picture.' : 'A link on WhatsApp or Facebook shows no picture.' },
    { group: 'Phones', title: 'Fits a phone screen', ok: /width\s*=\s*device-width/i.test(view), text: /width\s*=\s*device-width/i.test(view) ? 'The page adapts to the width of a phone.' : 'The page does not tell phones its width, so text may look tiny.' },
    { group: 'Phones', title: 'Zoom is allowed', ok: !/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0*)?\b/i.test(view), text: /user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0*)?\b/i.test(view) ? 'Zoom is switched off. People with weak eyesight need it.' : 'Visitors can zoom in.' },
    { group: 'Phones', title: 'Pictures are described', ok: blind === 0, text: !img.length ? 'We found no pictures in the page itself.' : blind ? `${blind} of ${img.length} pictures have no description for blind visitors and for Google.` : `All ${img.length} pictures have a description or are marked as decoration.` },
    { group: 'Speed', title: 'First answer', ok: p.ms < 1200, text: `The website answered our server in ${sec} seconds.${p.ms < 1200 ? '' : ' Under one second feels fast.'}` },
    { group: 'Speed', title: 'Compressed page', ok: packed || kb < 10, text: packed ? `The page is compressed and weighs ${kb} KB, without pictures.` : `The page is sent uncompressed at ${kb} KB. Compression often makes it several times smaller.` },
    { group: 'Speed', title: 'Pictures load when needed', ok: img.length < 6 || lazy > 0, text: img.length < 6 ? 'There are few pictures in the page, so this matters little.' : lazy ? `${lazy} of ${img.length} pictures wait until they are needed.` : `All ${img.length} pictures load at once, also the ones far down the page.` },
    { group: 'Trust', title: 'Secure connection', ok: secure, text: secure ? 'The website uses https.' : 'The website opens without https, and browsers mark it as not secure.' },
    { group: 'Trust', title: 'Protection against misuse', ok: Boolean(p.headers['strict-transport-security']) && p.headers['x-content-type-options'] === 'nosniff', text: p.headers['strict-transport-security'] && p.headers['x-content-type-options'] === 'nosniff' ? 'The two most common safety settings are on.' : 'One or two common safety settings are missing. They take a developer a few minutes.' },
    { group: 'Trust', title: 'Page works', ok: p.status >= 200 && p.status < 300, text: p.status >= 200 && p.status < 300 ? 'The page opens without an error.' : `The website answered with error ${p.status}.` },
  ];
}
