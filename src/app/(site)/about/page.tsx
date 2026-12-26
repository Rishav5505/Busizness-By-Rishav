import type { Metadata } from 'next';
import Link from 'next/link';
import { getSettings } from '@/lib/data';

export const metadata: Metadata = { title: 'About', description: 'Who we are and how we work.' };
const RULES = [['The phone comes first', 'Most of your customers will never open the site on a computer. We design the small screen first and stretch it later.'], ['Fixed price, in writing', 'You know what you pay and what you get before we start.'], ['You hold the keys', 'Domain, code and logins are handed over to you. You can leave whenever you like.'], ['No promises we cannot keep', 'We will not sell you the first place on Google. We will build a site that is fast, clear and easy to find.']];
export default async function About() {
  const { brand } = await getSettings();
  return (<>
    <section className="top"><div className="wrap"><h1>Software engineers for the shop on the corner</h1><p className="lead">{brand} designs, codes and hosts websites and software for businesses people walk past every day: the coaching centre, the bike rental, the clinic upstairs.</p></div></section>
    <figure className="band"><img src="/photos/vendor.jpg" alt="A vegetable seller sitting beside his scale and cash box" width={1464} height={823} /></figure>
    <section className="wrap sec facts"><h2>How we work</h2><ul>{RULES.map(([t, d]) => <li key={t} style={{ paddingBlock: 20 }}><h3>{t}</h3><p className="soft">{d}</p></li>)}</ul></section>
    <section className="enq"><div className="wrap sec"><h2 style={{ marginBottom: 28 }}>Have a project in mind?</h2><Link className="btn" href="/contact">Get a website</Link></div></section>
  </>);
}
