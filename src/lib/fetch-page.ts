import 'server-only';
import { lookup as dns, type LookupAddress } from 'node:dns';
import http from 'node:http';
import https from 'node:https';
import { BlockList, isIP } from 'node:net';
import { createBrotliDecompress, createGunzip, createInflate } from 'node:zlib';

/* A visitor chooses the address, so this must never reach anything private: our own server, the cloud provider's
   metadata service or a local network. Every address is checked at the moment of connecting, on every redirect. */
const closed = new BlockList();
for (const [net, bits] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 3]] as const) closed.addSubnet(net, bits, 'ipv4');
/** For IPv6, only ordinary internet addresses are allowed, without the ranges that wrap an IPv4 address */
const open6 = new BlockList(); open6.addSubnet('2000::', 3, 'ipv6');
const wrap6 = new BlockList(); for (const [net, bits] of [['2001::', 23], ['2001:db8::', 32], ['2002::', 16], ['3fff::', 20]] as const) wrap6.addSubnet(net, bits, 'ipv6');
export const isPublic = (ip: string) => isIP(ip) === 4 ? !closed.check(ip, 'ipv4') : isIP(ip) === 6 ? open6.check(ip, 'ipv6') && !wrap6.check(ip, 'ipv6') : false;

export class PageError extends Error {}
export type Page = { url: string; status: number; headers: http.IncomingHttpHeaders; html: string; bytes: number; ms: number; hops: number };
type Rules = { ip: (ip: string) => boolean; port: (p: string) => boolean };
const RULES: Rules = { ip: isPublic, port: p => p === '' || p === '80' || p === '443' };
const MAX = 2_500_000, NO = 'We can only check public websites.';

function one(u: URL, rules: Rules, signal: AbortSignal) {
  return new Promise<{ status: number; headers: http.IncomingHttpHeaders; html: string; bytes: number; ms: number }>((ok, fail) => {
    const host = u.hostname.replace(/^\[|\]$/g, ''), from = performance.now();
    if (!/^https?:$/.test(u.protocol) || u.username || u.password || !rules.port(u.port) || (isIP(host) && !rules.ip(host))) return fail(new PageError(NO));
    const req = (u.protocol === 'https:' ? https : http).get(u, {
      signal, agent: false, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; WebsiteCheck/1.0)', Accept: 'text/html,application/xhtml+xml', 'Accept-Encoding': 'br, gzip, deflate' },
      lookup: (name, o, cb) => dns(name, { ...o, all: true }, (e, list) => {
        const all = (list ?? []) as unknown as LookupAddress[];
        if (e || !all.length) return cb(e ?? new PageError('not found'), '', 4);
        if (!all.every(a => rules.ip(a.address))) return cb(new PageError(NO), '', 4);
        if (o.all) (cb as unknown as (e: null, l: LookupAddress[]) => void)(null, all); else cb(null, all[0].address, all[0].family);
      }),
    }, res => {
      const ms = Math.round(performance.now() - from), code = res.statusCode ?? 0, enc = res.headers['content-encoding'];
      if (code >= 300 && code < 400 && res.headers.location) { res.destroy(); return ok({ status: code, headers: res.headers, html: '', bytes: 0, ms }); }
      const un = enc === 'br' ? createBrotliDecompress() : enc === 'gzip' ? createGunzip() : enc === 'deflate' ? createInflate() : null, parts: Buffer[] = []; let size = 0, bytes = 0;
      res.on('data', (c: Buffer) => { bytes += c.length; }); const body = un ? res.pipe(un) : res;
      const end = () => ok({ status: code, headers: res.headers, html: Buffer.concat(parts).toString('utf8'), bytes, ms });
      body.on('data', (c: Buffer) => { size += c.length; parts.push(c); if (size > MAX) { req.destroy(); end(); } }); body.on('end', end); body.on('error', fail); res.on('error', fail);
    });
    req.on('error', fail);
  });
}
/** Downloads one page. `rules` is replaced only in the unit tests, which use a server on this computer. */
export async function fetchPage(address: string, rules = RULES): Promise<Page> {
  let u: URL; try { u = new URL(address); } catch { throw new PageError('Enter an address like yourshop.com'); }
  const signal = AbortSignal.timeout(12_000); let ms = 0;
  for (let hops = 0; hops < 6; hops++) {
    let r; try { r = await one(u, rules, signal); } catch (e) { if (e instanceof PageError && e.message === NO) throw e; throw new PageError(signal.aborted ? 'The website took more than 12 seconds to answer.' : 'We could not reach that website. Check the spelling and try again.'); }
    ms += r.ms; if (r.html || !(r.status >= 300 && r.status < 400 && r.headers.location)) return { ...r, ms, hops, url: u.href };
    try { u = new URL(r.headers.location, u); } catch { throw new PageError('The website sent us to an address that does not work.'); }
  }
  throw new PageError('The website keeps sending us from one address to the next.');
}
