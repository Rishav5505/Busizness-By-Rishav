import 'server-only';

/** Sends through Resend when RESEND_API_KEY and NOTIFY_FROM are set. A mail problem never breaks a form, because the data is already saved. */
export async function sendMail(to: string | undefined, subject: string, text: string, replyTo?: string) {
  const { RESEND_API_KEY: key, NOTIFY_FROM: from } = process.env;
  if (!key || !from || !to) return false;
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', signal: AbortSignal.timeout(6000), headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to, subject: subject.replace(/[\r\n]+/g, ' ').slice(0, 200), text, ...(replyTo && { reply_to: replyTo }) }),
    });
    if (!r.ok) console.error('email failed', r.status);
    return r.ok;
  } catch (e) { console.error('email failed', e); return false; }
}
export const notifyOwner = (subject: string, data: Record<string, string>, replyTo?: string) =>
  sendMail(process.env.NOTIFY_TO, subject, Object.entries(data).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n'), replyTo);
export const mailIsOn = () => Boolean(process.env.RESEND_API_KEY && process.env.NOTIFY_FROM);
