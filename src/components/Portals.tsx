'use client';
import { useState } from 'react';

const ROLES = [
  ['student', 'Student', 'Takes tests with negative marking, joins live classes, keeps a daily streak and asks doubts with a photo.'],
  ['parent', 'Parent', 'Sees attendance, test scores and fees at a glance, pays online and chats with teachers.'],
  ['teacher', 'Teacher', 'Runs the timetable, takes attendance by QR code, enters marks and builds tests from a question bank.'],
  ['admin', 'Admin', 'Collects fees, follows up on enquiries, approves admissions and tracks salaries and expenses.'],
] as const;

/** Four screens standing one behind the other. Picking a role brings its screen to the front. */
export function Portals() {
  const [on, setOn] = useState(0);
  return (
    <section className="portals" aria-label="Oasis portals"><div className="wrap">
      <div className="pt"><h2>One institute, four ways in</h2><p className="lead">Oasis is a coaching institute in Patna. Its website is also the software behind the desk. Pick a login.</p></div>
      <div className="roles" role="group" aria-label="Choose a login">{ROLES.map(([k, n], i) => <button key={k} type="button" aria-pressed={on === i} onClick={() => setOn(i)}>{n}</button>)}</div>
      <p className="lead what" aria-live="polite">{ROLES[on][2]}</p>
      <div className="deck"><div className="screens">{ROLES.map(([k, n], i) => { const d = (i - on + 4) % 4; return <button key={k} type="button" tabIndex={-1} aria-hidden={d > 0} onClick={() => setOn(i)} style={{ '--d': d } as React.CSSProperties}><img src={`/work/oasis/${k}.webp`} alt={`Oasis ${n.toLowerCase()} portal`} width={1600} height={1000} loading="lazy" /></button>; })}</div></div>
      <p className="note">Real screens from the software, filled with sample names and numbers.</p>
    </div></section>
  );
}
