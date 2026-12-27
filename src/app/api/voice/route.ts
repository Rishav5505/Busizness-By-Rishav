import { z } from 'zod';
import { allow } from '@/lib/auth';
import { isSigned, talk } from '@/lib/call/model';
import { JOIN } from '@/lib/call/types';

const body = z.object({ text: z.string().min(1).max(1600), n: z.number().int().min(0).max(9), sign: z.string().max(100) });
export async function POST(r: Request) {
  const got = body.safeParse(await r.json().catch(() => null)), none = () => new Response(null, { status: 404 });
  if (!got.success || !isSigned(got.data.text, got.data.sign) || !(await allow('voice', 120, 60))) return none();
  const part = got.data.text.split(JOIN).map(x => x.trim()).filter(Boolean)[got.data.n], sound = part && await talk(part);
  return sound ? new Response(new Uint8Array(sound), { headers: { 'content-type': 'audio/wav', 'cache-control': 'private, no-store' } }) : none();
}
