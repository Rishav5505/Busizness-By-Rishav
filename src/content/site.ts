import type { Tone } from './look';
import type { ShapeName } from '@/components/three/shapes';

/** Everything the public pages say that is not in the database. Edit the text here. */
export const BRAND = 'Rishav Labs'; // working name: change it in /admin/settings
export const TAGLINE = 'AI, software and 3D web engineering';

/** The four ideas in the scrolling scene. Words between *stars* use the serif. */

export const NAV = [['/services', 'Services'], ['/solutions', 'Solutions'], ['/work', 'Work'], ['/technologies', 'Technologies'], ['/blog', 'Blog'], ['/about', 'About']] as const;

export type Service = { id: string; title: string; line: string; text: string; gets: string[]; fits: string; shape: ShapeName };
export const SERVICES: Service[] = [
  { id: 'ai', title: 'AI agents and assistants', line: 'Answers from your own data, day and night.', text: 'We connect language models to your documents, database and tools, then limit what they may do. Every answer can point to its source, and a person approves anything that matters.', gets: ['Question answering over your documents', 'Agents that work across several tools', 'Support and sales assistants', 'Test sets that measure answer quality'], fits: 'Teams that answer the same questions or copy data between tools every day.', shape: 'network' },
  { id: 'web', title: 'Websites and web platforms', line: 'Fast, clear and easy to update yourself.', text: 'From a company website to a full customer portal. We design the screens, write the front end and back end, and give you an admin panel to run it yourself.', gets: ['Company and product websites', 'Customer portals and dashboards', 'Online stores and booking', 'Search setup and structured data'], fits: 'Companies whose website no longer matches the quality of their work.', shape: 'screen' },
  { id: 'software', title: 'Custom business software', line: 'One system instead of five spreadsheets.', text: 'We map how your team works today, then build the system around it: roles, approvals, payments, reports and reminders, with one source of truth underneath.', gets: ['ERP and internal tools', 'Role-based logins and approvals', 'Payments, invoices and reports', 'Links to the tools you already use'], fits: 'Operations that have outgrown spreadsheets and chat groups.', shape: 'layers' },
  { id: '3d', title: '3D and interactive experiences', line: 'Let people turn and change your product online.', text: 'Real-time 3D that runs on ordinary phones. Good for products that are hard to explain with photos, and for launches that people should remember.', gets: ['3D product viewers and configurators', 'Interactive launch pages', 'Data and process visuals', 'A light version for older phones'], fits: 'Product, furniture, property and hardware brands.', shape: 'knot' },
  { id: 'mobile', title: 'Mobile apps', line: 'One app for your customers or your team.', text: 'We build installable web apps and packaged Android apps from the same code, with offline support, notifications and camera access where the job needs them.', gets: ['Installable web apps', 'Android apps', 'Push notifications', 'QR scanning and offline use'], fits: 'Teams and customers who work from a phone.', shape: 'phone' },
  { id: 'cloud', title: 'Cloud, hosting and care', line: 'We keep it running after launch.', text: 'We set up hosting, backups, monitoring and safe releases in accounts that you own. After launch we fix, update and improve on a simple monthly plan.', gets: ['Hosting set up in your accounts', 'Backups and monitoring', 'Security updates', 'Speed and cost checks'], fits: 'Anyone without a technical team in house.', shape: 'helix' },
];

export type Solution = { shape: ShapeName; id: string; title: string; problem: string; answer: string; parts: string[]; projects: string[] };
export const SOLUTIONS: Solution[] = [
  { id: 'education', shape: 'cap', title: 'Education and coaching', problem: 'Attendance, tests, fees and parent updates live in different registers.', answer: 'One system with a login for students, parents, teachers and the office.', parts: ['Online tests and results', 'QR attendance', 'Fees and receipts', 'Admissions and enquiries'], projects: ['oasis'] },
  { id: 'travel', shape: 'car', title: 'Travel and rentals', problem: 'Bookings arrive by phone and chat, and two people get the same slot.', answer: 'Search by date and place, live availability, and one booking list for the whole team.', parts: ['Date and city search', 'Trip packages', 'Online booking', 'Fleet or inventory panel'], projects: ['wavygo', 'safar'] },
  { id: 'commerce', shape: 'bag', title: 'Retail and commerce', problem: 'Photos cannot answer every question, so people leave without buying.', answer: 'A store with guided choice, 3D products and a checkout that works on a small phone.', parts: ['Product finder', '3D viewer and fabric or colour choice', 'Cart and checkout', 'Order management'], projects: ['jeevaleaf', 'furniture', 'nursery', 'fashion', 'grocery'] },
  { id: 'services', shape: 'house', title: 'Clinics, property and services', problem: 'Staff spend the day on the phone, moving appointments around.', answer: 'Visitors see prices and open times, then book by themselves.', parts: ['Appointment booking', 'Listings with filters', 'Calculators', 'Reminders'], projects: ['mindmend', 'clinic', 'property', 'restaurant'] },
  { id: 'operations', shape: 'network', title: 'Teams and operations', problem: 'Staff, stock and deliveries are tracked in chats and spreadsheets that never agree.', answer: 'One panel where each role sees its own work and the owner sees all of it.', parts: ['Role-based logins', 'Attendance and calendars', 'Orders and deliveries', 'Charts and PDF reports'], projects: ['jalconnect', 'hrms', 'labour', 'findash', 'cybervigil'] },
];

export const STACK: { group: string; why: string; items: { name: string; use: string; in?: string[] }[] }[] = [
  { group: 'AI', why: 'We pick the smallest model that passes your test set, then keep the option to change it.', items: [{ name: 'Large language models', use: 'Through the provider that suits your data rules' }, { name: 'Google Gemini', use: 'Doubt solving from a photo', in: ['oasis'] }, { name: 'Retrieval (RAG)', use: 'Answers grounded in your documents' }, { name: 'Python', use: 'Data work, evaluation and model services' }] },
  { group: 'Front end', why: 'Typed components, small bundles and pages that work before the scripts arrive.', items: [{ name: 'React', use: 'Interfaces', in: ['oasis', 'mindmend', 'jalconnect', 'wavygo', 'jeevaleaf', 'safar', 'hrms', 'labour'] }, { name: 'Next.js', use: 'This website' }, { name: 'TypeScript', use: 'This website' }, { name: 'Tailwind CSS', use: 'Design systems', in: ['oasis', 'jeevaleaf'] }] },
  { group: '3D and motion', why: 'Motion has a job: show how a thing works, or where you are.', items: [{ name: 'Three.js', use: 'Real-time 3D', in: ['jeevaleaf', 'furniture', 'nursery'] }, { name: 'React Three Fiber', use: 'The scenes on this website' }, { name: 'GSAP', use: 'Scroll sequences' }, { name: 'Motion', use: 'Interface motion', in: ['wavygo', 'safar'] }] },
  { group: 'Back end', why: 'Boring on purpose. Easy to hire for, easy to hand over.', items: [{ name: 'Node.js', use: 'APIs and real-time messages', in: ['oasis', 'mindmend', 'jalconnect', 'wavygo', 'jeevaleaf', 'safar'] }, { name: 'PostgreSQL', use: 'Bookings, orders and reports' }, { name: 'Python and FastAPI', use: 'APIs and data work', in: ['hrms'] }, { name: 'Socket.IO', use: 'Live chat and updates', in: ['mindmend', 'jalconnect'] }, { name: 'MongoDB', use: 'Flexible records', in: ['oasis', 'wavygo', 'jeevaleaf', 'safar'] }, { name: 'Socket.IO', use: 'Live notifications', in: ['oasis'] }] },
  { group: 'Mobile and payments', why: 'Tools that work well for customers in India and abroad.', items: [{ name: 'Capacitor', use: 'Android app from web code', in: ['wavygo'] }, { name: 'Installable web apps', use: 'Offline use and notifications', in: ['oasis'] }, { name: 'Razorpay', use: 'Online payments', in: ['oasis', 'jalconnect', 'jeevaleaf'] }, { name: 'Stripe', use: 'International payments' }] },
  { group: 'Hosting and safety', why: 'Your accounts, your data, your keys.', items: [{ name: 'Vercel', use: 'Web hosting', in: ['oasis', 'wavygo', 'jeevaleaf', 'safar'] }, { name: 'Docker', use: 'Runs on any server' }, { name: 'Automated tests', use: 'Checked before every release' }, { name: 'Backups and monitoring', use: 'Set up at launch' }] },
];

export const PROCESS = [
  ['Understand', 'A call about the problem, the people who have it and what success looks like. You get a written summary with scope, price and dates.'],
  ['Prototype', 'You click through the main screens before we write production code. Changes are cheap here, so we make them here.'],
  ['Build', 'Work goes to a private link every week. You see progress, not status reports.'],
  ['Launch and care', 'We move it to your accounts, train your team and stay for fixes and improvements.'],
] as const;

export const FAQ = [
  ['How much does a project cost?', 'It depends on scope, so we price after the first call. You get a fixed price for a fixed scope in writing, before any work starts.'],
  ['How long does it take?', 'A company website usually takes a few weeks, and a custom system a few months. Your proposal includes dates for each stage.'],
  ['Do you work with clients outside India?', 'Yes. We work in English, share progress in writing and offer call times that you see in your own time zone.'],
  ['Who owns the code and data?', 'You do, once the final invoice is paid. Hosting, domain and database are set up in your accounts.'],
  ['Can you work with our existing system?', 'Usually. We look at the code or the API first, then tell you honestly whether to extend it or replace it.'],
  ['Is our data safe with AI features?', 'We agree on which data may leave your systems before we build. Private data can stay out of the model, and access is limited to what the task needs.'],
] as const;

export const VALUES = [['Say it plainly', 'No jargon in proposals and no surprises on invoices. If an idea will not work, we say so on the first call.'], ['Ship small, ship weekly', 'A working link every week beats a big reveal at the end.'], ['You hold the keys', 'Code, accounts and data belong to you. You can leave whenever you like.'], ['Fast is a feature', 'We test on ordinary phones and slow connections, because that is what your customers use.']] as const;

export const BUDGETS = ['Under $1,000', '$1,000 to $5,000', '$5,000 to $15,000', '$15,000 to $50,000', 'Over $50,000', 'Not sure yet'];
export const TIMELINES = ['As soon as possible', 'In 1 to 3 months', 'In 3 to 6 months', 'Just exploring'];

/** Add real quotes here, with written permission. While this is empty, the site shows clearly marked placeholders. */
export const TESTIMONIALS: { quote: string; name: string; role: string }[] = [];
/** Add open roles here. While this is empty, the careers page takes general applications. */
export const JOBS: { title: string; type: string; place: string; text: string }[] = [];

/** Every service, industry, step and page has its own light, so no two look the same */
export const TONE: Record<string, Tone> = { ai: 'violet', web: 'blue', software: 'green', '3d': 'pink', mobile: 'orange', cloud: 'sea', education: 'orange', travel: 'green', commerce: 'pink', services: 'sea', operations: 'violet' };
export const STEP_TONES: Tone[] = ['sea', 'violet', 'pink', 'orange'];
