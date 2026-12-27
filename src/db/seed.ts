/** First content for an empty database. After that, edit everything in /admin. */
type Story = { challenge: string; approach: string; stack: string[] };
const DEMO_STACK = ['JavaScript', 'HTML and CSS'];
const STORY: Record<string, Story> = {
  oasis: { challenge: 'A coaching institute has four kinds of users with very different days: students want tests and notes, parents want attendance and fees, teachers want less paperwork, and the office wants everything in one place.', approach: 'We built one product with four logins on a shared database. An absence marked by a teacher reaches the parent at once. A test result feeds the rank list, the report card and the parent view without anyone copying a number.', stack: ['React', 'Node.js', 'Express', 'MongoDB', 'Socket.IO', 'Google Gemini', 'Razorpay'] },
  wavygo: { challenge: 'Renting a bike in a new city means phone calls, unclear prices and no way to know what is free on your dates.', approach: 'Search starts with the city and the dates, so people only see bikes they can book. A budget planner works out trip cost before payment, and an admin panel manages bikes and bookings.', stack: ['React', 'Node.js', 'Express', 'MongoDB', 'Motion', 'Capacitor'] },
  jeevaleaf: { challenge: 'Most people do not know which plant suits their room, and many lose the plant within weeks.', approach: 'A short quiz matches plants to light and routine. A 3D studio pairs plants with pots, and a care calendar reminds owners to water after the sale.', stack: ['React', 'Three.js', 'Tailwind CSS', 'Node.js', 'MongoDB', 'Razorpay'] },
  safar: { challenge: 'Himalayan trips depend on season, fitness and time off, which a list of packages does not explain.', approach: 'Visitors start with the month or a quiz, compare trips day by day, see them on a map and then book. The dark, photographic design keeps attention on the mountains.', stack: ['React', 'Node.js', 'Express', 'MongoDB', 'Motion', 'Lenis'] },
  mindmend: { challenge: 'People who need support often stop at the first step: finding a therapist, fixing a time and keeping notes between sessions.', approach: 'Patients book a session, join the video call and chat in one account. A mood tracker and a meditation library help between sessions, and therapists get a calendar, session notes and the progress of each patient.', stack: ['React', 'Node.js', 'Express', 'MongoDB', 'Socket.IO', 'Chart.js'] },
  jalconnect: { challenge: 'In a housing society, drinking water is ordered by phone, bottles go missing and nobody is sure who has paid.', approach: 'Residents order bottles, pay from a wallet and set repeat orders. The vendor sees every delivery, the guard logs it at the gate and the office handles complaints. Each of them has a separate login.', stack: ['React', 'Node.js', 'Express', 'MongoDB', 'Socket.IO', 'Razorpay'] },
  hrms: { challenge: 'Small teams keep staff lists in one sheet and attendance in another.', approach: 'One light system holds employees, daily attendance and a work calendar. The overview shows who is in today, and lists go out as a PDF.', stack: ['React', 'Python', 'FastAPI', 'MongoDB'] },
  labour: { challenge: 'A platform for daily workers has to check people, follow jobs and settle disputes, all at the same time.', approach: 'The admin panel brings workers, contractors, jobs, deals and verifications together, with charts for demand and a search that works by name, skill or phone.', stack: ['React', 'Tailwind CSS', 'Recharts'] },
  cybervigil: { challenge: 'Most small websites never find out which doors on their server are open.', approach: 'A final-year engineering project. It runs an Nmap scan on an address, rates each open port and prepares a PDF report. When the scanner is not available, it shows sample results.', stack: ['React', 'Node.js', 'Express', 'MongoDB', 'Nmap'] },
  findash: { challenge: 'Bank statements list every payment but do not answer simple questions.', approach: 'The dashboard groups payments by type, draws the cash flow and lets an admin add or edit entries while a viewer can only look. You can try it on this page.', stack: ['React', 'Tailwind CSS', 'Recharts'] },
  greenplants: { challenge: 'A first online plant shop needs the basics to work before anything clever.', approach: 'Shoppers browse, log in, fill a cart and place an order, and the owner manages stock and orders. JeevaLeaf is the newer shop that grew out of the same idea.', stack: ['React', 'Node.js', 'Express', 'MongoDB'] },
  furniture: { challenge: 'Fabric, scale and shape are hard to judge from three photos.', approach: 'Each piece is a real 3D model. Turn it, change the fabric and the room colour follows. A still image stands in on devices without 3D support.', stack: ['Three.js', 'WebGL', 'JavaScript'] },
  nursery: { challenge: 'Plant shops look alike, so the product has to do the talking.', approach: 'One 3D plant stays on screen while you scroll, and each turn of the plant explains a step of its care.', stack: ['Three.js', 'WebGL', 'JavaScript'] },
  fashion: { challenge: 'Shoppers leave when they cannot find their size or do not trust the fit.', approach: 'Category, price and size are one tap away, with a size guide next to the choice and a short checkout.', stack: DEMO_STACK },
  grocery: { challenge: 'A monthly grocery list can be forty items long.', approach: 'Items are added straight from the list, common baskets go in with one tap, and the page shows how far free delivery is.', stack: DEMO_STACK },
  restaurant: { challenge: 'Restaurants need orders and table bookings without two separate tools.', approach: 'One menu serves both. Guests order food or reserve a table by day and time from the same page.', stack: DEMO_STACK },
  clinic: { challenge: 'Patients call to ask about price and time before they ever book.', approach: 'Starting prices are shown openly, and an appointment takes three short steps.', stack: DEMO_STACK },
  property: { challenge: 'Buyers visit homes that they could have ruled out online.', approach: 'Every home has a floor plan, a monthly payment calculator and a site visit form.', stack: DEMO_STACK },
};
const demo = (slug: string, title: string, kind: string, color: string, summary: string, features: string[], sort: number) => ({
  slug, title, kind, color, summary, features, sort, ...STORY[slug], isDemo: true, published: true,
  liveUrl: `/demos/${slug}.html`, image: `/work/${slug}.jpg`, phoneImage: `/work/${slug}-m.jpg`,
});

const real = (slug: string, title: string, kind: string, color: string, liveUrl: string, summary: string, features: string[], sort: number) => ({ ...demo(slug, title, kind, color, summary, features, sort), liveUrl, isDemo: false });

const drop = <T extends { slug: string }>(p: T) => ['labour', 'greenplants'].includes(p.slug) ? { ...p, phoneImage: '' } : p; // no good phone picture yet
export const seedProjects = [
  real('oasis', 'Oasis', 'Coaching institute', '#f07a2b', 'https://oasispatna-ejbz.vercel.app', 'A JEE and NEET institute in Patna, with its website and its whole back office in one system.', ['Student, parent, teacher and admin logins', 'Online tests with negative marking and ranks', 'QR code attendance and live classes', 'Fees, receipts, salaries and expenses', 'Online admissions and enquiry follow-up', 'Doubt solver that reads a photo', 'English and Hindi'], 1),
  real('mindmend', 'MindMend', 'Therapy and wellness', '#5b3fd6', 'https://therpy-web-4anr.vercel.app', 'Online therapy with booking, video sessions, chat and a mood tracker in one place.', ['Session booking and video calls', 'Chat between patient and therapist', 'Mood tracker', 'Meditation and self-help library', 'Community forum and rewards', 'Therapist calendar, notes and patient progress'], 2),
  real('jalconnect', 'JalConnect', 'Water delivery for societies', '#0a7fc2', 'https://water-distubution-system.vercel.app', 'Drinking water for apartment societies, from the order to the empty bottle.', ['Resident, vendor, admin and guard logins', 'Wallet and online payment', 'Scheduled and repeat orders', 'Bottle returns', 'Complaints and live chat'], 3),
  real('wavygo', 'WavyGo', 'Bike rental', '#0d5c46', 'https://wavy-go.vercel.app', 'Self-drive bikes and scooters, searched by city and dates and booked online.', ['Search by city, pickup and drop time', 'Bike catalogue with prices', 'Trip budget planner', 'Admin panel for bikes and bookings'], 4),
  real('jeevaleaf', 'JeevaLeaf', 'Plant shop', '#f3c7a6', 'https://newplant-fresh.vercel.app', 'A plant shop that helps you pick the right plant and then keep it alive.', ['Shop with cart and wishlist', 'Plant finder quiz', '3D studio', 'Care library and watering reminders', 'Dark mode'], 5),
  real('safar', 'Safar Chaska', 'Travel company', '#0f6670', 'https://safar-chaska.vercel.app', 'Himalayan trips you can compare by season, plan with a quiz and book online.', ['Trip packages with day plans', 'Season finder', 'Trip quiz', 'Map and booking'], 6),
  real('hrms', 'HRMS Lite', 'Staff and attendance', '#4a43d9', 'https://hrm-comapny.vercel.app', 'Employees, attendance and the work calendar of a small company in one light system.', ['Employee list with search and departments', 'Daily attendance', 'Work calendar', 'Notifications and weekly chart', 'PDF export'], 7),
  real('labour', 'Labour Chowk', 'Hiring platform admin', '#4530e6', 'https://dashbord-labour.vercel.app', 'The control room of a platform that connects daily workers with contractors.', ['Workers and contractors', 'Job board and deals', 'Verifications and disputes', 'Demand charts and reports'], 8),
  real('cybervigil', 'CyberVigil', 'Security scanner', '#0b7f8c', 'https://final-year-ten-delta.vercel.app', 'A scanner that finds open ports, rates the risk and writes the report.', ['Nmap port scan', 'Risk level for every finding', 'PDF report', 'Scan history'], 9),
  real('findash', 'FinDashboard', 'Finance dashboard', '#2360e8', '/demos/findash/index.html', 'Income, spending and balance in rupees, with charts you can read in a second.', ['Balance, income and expense cards', 'Cash flow and category charts', 'Search, sort and filter', 'Admin and viewer roles', 'Dark theme'], 10),
  real('greenplants', 'Green Plants', 'Plant shop', '#12803f', '', 'An early plant shop with a cart, logins, orders and an owner panel.', ['Plant catalogue', 'Cart and checkout', 'Customer login', 'Orders and stock for the owner'], 11),
  demo('furniture', 'Baithak', 'Furniture store', '#2c4a94', 'A furniture shop in 3D. Turn the sofa, change its fabric, then add it to the cart.', ['3D models you can turn and zoom', 'Fabric swatches that change the model', 'Sizes and materials', 'Cart and checkout'], 12),
  demo('nursery', 'Hariyali', 'Plant shop', '#1f5a35', 'A nursery where a 3D plant grows with you as you scroll down the page.', ['3D plant that moves with the scroll', 'Plants by light and care', 'Pots and sizes', 'Cart and checkout'], 13),
  demo('fashion', 'Rangrez Vastra', 'Clothing store', '#232a63', 'A clothing store where shoppers browse by category, pick a size and check out with cash or UPI.', ['Search, category and price sorting', 'Size choice with a size guide', 'Saved items and shopping bag', 'Checkout with address and payment choice'], 15),
  demo('grocery', 'Sabzi Gali', 'Grocery store', '#0f6b35', 'A neighbourhood grocery where the whole month of shopping goes into the basket in a minute.', ['Add and remove straight from the list', 'Progress towards free delivery', 'Monthly basics in one tap', 'Delivery area and time slot'], 20),
  demo('restaurant', 'Tawa Junction', 'Restaurant', '#a81616', 'A family restaurant that takes food orders and table bookings from the same website.', ['Menu with a veg only switch', 'Food ordering with a kitchen note', 'Table booking by day and time', 'Party packages'], 30),
  demo('clinic', 'Muskaan Dental', 'Dental clinic', '#7a1244', 'A dental clinic that shows its prices openly and fills its own appointment book.', ['Treatments with starting prices', 'Three-step appointment booking', 'Dentist profiles', 'Answers to common questions'], 40),
  demo('property', 'Neev Homes', 'Property dealer', '#1746a8', 'A property site with floor plans, an EMI calculator and site visits booked online.', ['Buy and rent search with filters', 'Floor plan on every home', 'EMI calculator', 'Site visit booking'], 50),
].map(drop);

export const seedPosts = [
  { slug: 'before-you-build-an-ai-assistant', title: 'Five things to prepare before you build an AI assistant', topic: 'AI', excerpt: 'Most assistant projects slow down because of missing documents and unclear rules, not because of the model.', body: `A language model can write well on day one. What it cannot do is know your refund rules, your price list or which customers get special terms. That part comes from you, and it decides how good the assistant will be.

## 1. Pick one job

"An assistant for the company" is too wide to test. "Answers delivery questions from customers using our policy document" can be built, measured and improved. Start with one job that happens many times a week.

## 2. Collect the source documents

Put the documents that hold the right answers in one folder. Remove old versions. If two documents disagree, the assistant will repeat the disagreement, so settle it first.

## 3. Write fifty real questions

Take them from your inbox or call notes, and write the correct answer next to each one. This list becomes the test set. Without it, nobody can say whether a change made the assistant better or worse.

## 4. Decide what it must never do

Examples: never promise a discount, never give medical advice, never change an order without a person approving it. These limits belong in the code around the model, not only in its instructions.

## 5. Name an owner

Someone on your team should read a sample of conversations each week and fix the documents when an answer is wrong. In most cases the fix is a better document, not a better model.

## A sensible first step

Bring the folder and the fifty questions to the first meeting. A small working version can then be tested against your own data early, before you commit to a larger build.` },
  { slug: '3d-on-the-web-without-a-slow-page', title: 'How to use 3D on a website without slowing it down', topic: '3D', excerpt: 'The checklist we follow so that a 3D scene does not cost you visitors on ordinary phones.', body: `3D can explain a product better than ten photos. It can also make a page so heavy that people leave before it loads. The difference is mostly in how it is loaded and when it runs.

## Show the page first

Text, buttons and a still image should appear before any 3D code arrives. The scene then fades in over the image. If the visitor's device has no 3D support, the image simply stays.

## Load the scene only when it is near

A scene halfway down the page should not download until the visitor scrolls towards it. This one change often saves more than any model optimisation.

## Stop drawing when nobody is looking

A scene that keeps rendering off screen drains the battery and makes scrolling stutter. Pause it when it leaves the screen or when the tab is hidden.

## Reuse shapes

A thousand copies of one small block can be drawn in a single step. A thousand different objects cannot. The scenes on this website use that idea: one block, repeated.

## Limit the resolution

Phone screens have very dense pixels. Drawing at full density can mean nine times the work of a normal screen, for a difference that few people notice. We cap it.

## Respect the motion setting

Some people feel unwell when things move on screen, and their device tells the browser so. For them, the scene should hold still.

## Measure on a real phone

A fast laptop hides every mistake. Test on a mid-range Android phone with a normal connection, and fix what you feel there first.` },
  { slug: 'spreadsheet-or-custom-software', title: 'When a spreadsheet is enough, and when it is time for software', topic: 'Software', excerpt: 'Custom software is not always the answer. Here is how to tell.', body: `Spreadsheets are underrated. They are cheap, everyone knows them and you can change them in a minute. Many businesses should keep using them. Some have already paid for software twice over, in lost hours.

## Keep the spreadsheet if

- One or two people update it.
- A mistake is easy to spot and cheap to fix.
- The process still changes every month.

Building software around a process that is still moving means paying to rebuild it.

## Think about software if

- Several people edit the same file and versions go missing.
- The same number is typed into more than one place.
- Some people should not see everything in the file.
- A missed row costs real money, such as an unpaid invoice or a double booking.

## Try the middle step

Before a full build, check whether a ready-made tool covers most of what you need. If it does, use it. Custom work makes sense when your process is the thing that sets you apart, or when you are bending three tools to do one job.

## Count the hours

For one week, note the time your team spends copying, checking and correcting. Multiply by a year. That figure tells you what a sensible budget looks like, and sometimes it tells you to do nothing.` },
];
