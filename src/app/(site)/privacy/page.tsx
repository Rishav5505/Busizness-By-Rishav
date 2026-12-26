import type { Metadata } from 'next';
import { getSettings } from '@/lib/data';

export const metadata: Metadata = { title: 'Privacy' };
export default async function Privacy() {
  const { brand, email } = await getSettings();
  return <section className="wrap sec prose"><h1 style={{ fontSize: 'clamp(3rem, 8vw, 6rem)' }}>Privacy</h1><h2>What we keep</h2><p>When you send an enquiry, {brand} saves what you typed: your name, mobile number, business and message. We use it to reply to you and to prepare your quote.</p><h2>What we do not do</h2><p>We do not sell your details and we do not run advertising trackers on this website.</p><h2>Limits on repeat messages</h2><p>To stop spam, we keep a scrambled form of your internet address for up to one hour after you send an enquiry.</p><h2>Removing your details</h2><p>Ask us to delete your enquiry and we will. {email ? `Write to ${email}.` : 'Use the enquiry form to reach us.'}</p></section>;
}
