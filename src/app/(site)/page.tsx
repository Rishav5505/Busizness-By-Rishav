import Link from 'next/link';
import { EnquiryForm } from '@/components/EnquiryForm';
import { Motion } from '@/components/Motion';
import { Portals } from '@/components/Portals';
import { Shots } from '@/components/Shots';
import { Shutter } from '@/components/Shutter';
import { Turntable } from '@/components/Turntable';
import { getPlans, getProjects } from '@/lib/data';
import { inkOn, rupees } from '@/lib/util';

const PLACES = [[0, 0, 0], [-27, 4, -170], [27, 4, -170], [-46, 9, -340], [46, 9, -340]];
const HOW = [['Pick a direction', 'Start from a demo or tell us what you have in mind. You get a fixed price before any work begins.'], ['Send your details', 'Name, logo, photos and price list. Photos from your phone are fine.'], ['Check it live', 'You get a private link and open it on your own phone. Tell us what to change.'], ['Open the shutter', 'We connect your domain, hand over the logins and show you where orders arrive.']];
const FAQ = [['Do I need to know computers?', 'No. Orders and enquiries reach your phone, and you reply the way you do now.'], ['Is the website mine?', 'Yes. The domain is registered in your name, and you get the code and logins once the final payment is done.'], ['What do I pay every year?', 'Domain and hosting, at their actual cost. We tell you the amount before you say yes.'], ['Can customers pay online?', 'Yes, with the Custom plan. You need an account with a payment gateway in your business name, and the gateway charges its own fee.'], ['Will I come first on Google?', 'Nobody can promise that. We make the site fast, give each page a clear title and help you list your shop on Google Maps, so people nearby can find you.']];

export default async function Home() {
  const [work, plans] = await Promise.all([getProjects(), getPlans()]);
  return (<>
    <section className="hero"><div className="stage">
      <div className="inside"><div><h2>Come in. Try everything.</h2><p className="lead">Tap a website and use it, the way a customer would.</p></div>
        <div className="shelf">{work.filter(p => p.image).slice(0, 5).map((p, i) => <Link key={p.id} href={`/work/${p.slug}`} style={{ '--x': PLACES[i][0], '--y': PLACES[i][1], '--z': PLACES[i][2] } as React.CSSProperties}><img src={p.image} alt={`Open ${p.title}, ${p.kind.toLowerCase()}`} width={1920} height={1200} /></Link>)}</div></div>
      <Shutter>
        <h1 aria-label="We open your shop online">{'We open your shop online'.split(' ').map((w, i) => <span key={i}>{w}{' '}</span>)}</h1>
        <div className="low"><p className="lead">Websites, 3D product pages and business software, designed and coded by engineers for Indian businesses.</p><div className="acts"><Link className="btn hot" href="/contact">Get a website</Link><Link className="btn line" href="/work">See the work</Link></div></div>
        <button className="handle" type="button">Lift the shutter</button>
      </Shutter>
    </div></section>

    <section className="work" id="work" aria-label="Our work"><div className="scroller"><div className="track">
      <div className="intro"><h2>Walk through the work</h2><p className="lead">Coaching institutes, bike rentals, plant shops, hill trips. Open any of them and look around.</p><Link className="link" href="/work">See everything</Link></div>
      {work.slice(0, 7).map(p => <article className="panel" key={p.id} style={{ '--c': p.color, '--i': inkOn(p.color) } as React.CSSProperties}>
        <div className="txt"><h3>{p.title}</h3><p style={{ fontWeight: 600 }}>{p.kind}{p.isDemo ? ', demo' : ''}</p><p>{p.summary}</p><Link className="btn white" href={`/work/${p.slug}`}>Open {p.title}</Link></div><Shots p={p} />
      </article>)}
    </div></div></section>

    {work.some(p => p.slug === 'oasis') && <Portals />}

    <section className="wrap" style={{ paddingTop: 'clamp(64px, 10vw, 150px)' }}><h2 style={{ maxWidth: '12em' }}>Follow one order through your website</h2>
      <div className="path"><div className="scene" data-on="0" aria-hidden="true">
        <div className="card" style={{ '--h': '#0f6b35' } as React.CSSProperties}><header><span>Sabzi Gali</span><span>Basket</span></header><div className="b"><div className="ln"><span>Tomato, 1 kg</span><span>₹38</span></div><div className="ln"><span>Chakki atta, 5 kg</span><span>₹245</span></div><div className="ln"><span>Fresh paneer, 200 g</span><span>₹90</span></div><div className="ln t"><span>Total</span><span>₹373</span></div><div className="fake">Place order</div></div></div>
        <div className="card" style={{ '--h': '#075e54' } as React.CSSProperties}><header><span>New order</span><span>9:41 am</span></header><div className="b"><div className="msg"><strong>Order SG4182</strong><br />3 items, ₹373, cash on delivery<br />Sector 14, tomorrow 7 am to 10 am</div><div className="reply">Thank you! We will be there by 9.</div></div></div>
        <div className="card"><header><span>Your admin panel</span><span>Today</span></header><div className="b"><div className="ln"><span>SG4182, Sector 14</span><span className="pill new">New</span></div><div className="ln"><span>SG4179, Palam Vihar</span><span className="pill">Packed</span></div><div className="ln"><span>SG4176, Sector 22</span><span className="pill won">Delivered</span></div><div className="ln t"><span>3 orders</span><span>₹1,284</span></div></div></div>
      </div>
        <ol className="steps"><li><h3>A customer orders from home</h3><p className="lead">The site opens fast on an ordinary phone. No app to install and no account to make.</p></li><li><h3>Your phone tells you</h3><p className="lead">The full order arrives as a message, with the address, time and payment choice already filled in.</p></li><li><h3>Nothing gets forgotten</h3><p className="lead">With an admin panel, each order is saved in your database. Mark it packed or delivered, and see what the day brought in.</p></li></ol></div>
    </section>

    {work.some(p => p.slug === 'furniture') && <Turntable />}

    <section className="plans" id="plans"><div className="wrap sec"><h2>Pay once. Own it.</h2><p className="lead" style={{ margin: '18px 0 clamp(32px, 5vw, 64px)' }}>Clear prices for most shops. Domain and hosting are extra, at actual cost.</p>
      {plans.map(p => <div className="plan" key={p.id}><div><h3>{p.name}</h3><b>{p.startsAt && <small>from </small>}{rupees(p.price)}</b></div><div><p style={{ fontWeight: 600, marginBottom: 8 }}>{p.blurb}</p><ul>{p.features.map(f => <li key={f}>{f}</li>)}</ul></div><Link className="btn white" href={`/contact?plan=${encodeURIComponent(p.name)}`}>Choose {p.name}</Link></div>)}
    </div></section>

    <figure className="band"><img src="/photos/market.jpg" alt="Printed clothes hanging at the front of a market shop" width={1464} height={823} loading="lazy" /></figure>
    <section className="wrap sec" id="how"><h2>From hello to open</h2><ol className="how"><span className="rule" aria-hidden="true" />{HOW.map(([t, d]) => <li key={t}><h3>{t}</h3><p className="soft">{d}</p></li>)}</ol></section>
    <section className="wrap ask" style={{ paddingBottom: 'clamp(64px, 10vw, 150px)' }}><h2>Before you ask</h2><div>{FAQ.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
    <section className="enq" id="start"><div className="wrap sec ask"><div><h2>Tell us about your business</h2><p className="lead" style={{ marginTop: 18 }}>Five short answers. We read them ourselves and call you back.</p></div><EnquiryForm kinds={[...new Set(work.map(p => p.kind))]} plans={plans.map(p => p.name)} /></div></section>
    <Motion />
  </>);
}
