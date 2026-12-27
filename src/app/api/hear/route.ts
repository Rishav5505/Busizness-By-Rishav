import { allow } from '@/lib/auth';
import { hearWords, modelIsOn } from '@/lib/call/model';

const MOST = 900_000; // about 28 seconds
/** Turns one spoken sentence into text. The sound is passed on and never stored. */
export async function POST(r: Request) {
  const no = (status: number) => new Response(null, { status }), from = r.headers.get('origin');
  if (from && URL.parse(from)?.host !== (r.headers.get('x-forwarded-host') ?? r.headers.get('host'))) return no(403);
  if (!modelIsOn()) return no(404); if (r.headers.get('content-type') !== 'audio/wav' || Number(r.headers.get('content-length') ?? 0) > MOST) return no(400);
  const sound = Buffer.from(await r.arrayBuffer()); if (sound.length < 2000 || sound.length > MOST || sound.toString('latin1', 0, 4) !== 'RIFF') return no(400);
  if (!(await allow('hear', 200, 60))) return no(429);
  const text = await hearWords(sound, new URL(r.url).searchParams.get('lang') === 'hi' ? 'hi' : 'en');
  return text === null ? no(503) : Response.json({ text }, { headers: { 'cache-control': 'private, no-store' } });
}
