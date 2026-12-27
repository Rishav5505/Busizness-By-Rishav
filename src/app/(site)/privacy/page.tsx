import type { Metadata } from 'next';
import { modelIsOn } from '@/lib/call/model';
import { getSettings } from '@/lib/data';
import { Mix } from '@/components/Mix';

export const metadata: Metadata = { title: 'Privacy policy', description: 'What this website stores, why, for how long, and how to have it removed.', alternates: { canonical: '/privacy' } };
export default async function Privacy() {
  const { brand, email } = await getSettings();
  return <article className="wrap max-w-[820px]! pt-36 pb-28 sm:pt-52"><h1 className="h-page"><Mix>Privacy policy</Mix></h1><p className="lead mt-6">Last updated 27 December 2026</p><div className="prose mt-12 max-w-none">
    <h2>What we store</h2><ul><li>Forms: the details you type, such as name, email, phone, company and message.</li><li>Calls: your name, email, time zone, topic and the time you chose.</li><li>Client pages: the messages, quotes and review you write in the private page of your project.</li><li>Newsletter: your email address and whether you confirmed it.</li></ul>
    <h2>Why</h2><p>{brand} uses these details to reply to you, prepare a proposal, hold the call you booked or send the articles you asked for. We do not sell them and we do not use them for advertising.</p>
    <h2>Who can see them</h2><p>Our team, and the companies that host this website, its database and its email. They process the data on our behalf.</p>
    <h2>Cookies and tracking</h2><p>This website sets no advertising or analytics cookies. One cookie exists for our own staff, and only after they sign in. We count how often each page is opened per day. That count holds no address, no device and nothing else about you.</p><h2>Website check</h2><p>When you check a website, our server opens that one page and shows you the result. We do not keep the address or the result.</p>
    <h2>Calls with the AI assistant</h2><p>Your browser turns your voice into text, and some browsers use their maker’s servers for that. {modelIsOn() && 'On iPhones, and in browsers that cannot do this, the page sends each spoken sentence to our server, and a Google Gemini model turns it into text. This includes a name that you say. We do not keep the sound. '}Our server reads the text to answer you{modelIsOn() && ', and a Google Gemini model helps with open questions and gives the assistant her voice. Names, email addresses and messages that you give for a booking are not passed to it'}. A question about the world, such as who a person was, is looked up on Wikipedia without anything about you. We do not record or keep the conversation. We only store a call or a message that you confirmed.</p>
    <h2>Limits against misuse</h2><p>When you send a form, call the assistant or check a website, we keep a scrambled form of your internet address for up to one hour. It lets us stop repeated automatic messages.</p>
    <h2>How long</h2><p>We keep enquiries while we are talking with you and afterwards for as long as our records require. You can ask us to delete yours at any time. Newsletter addresses are removed when you unsubscribe.</p>
    <h2>Your choices</h2><p>You can ask for a copy of your details, a correction or deletion. {email ? <>Write to <a href={`mailto:${email}`}>{email}</a>.</> : <>Use the <a href="/contact">contact page</a>.</>}</p>
  </div></article>;
}
