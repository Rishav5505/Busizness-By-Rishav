/** First content for an empty database. After that, edit everything in /admin. */
const demo = (slug: string, title: string, kind: string, color: string, summary: string, features: string[], sort: number) => ({
  slug, title, kind, color, summary, features, sort, isDemo: true, published: true,
  liveUrl: `/demos/${slug}.html`, image: `/work/${slug}.jpg`, phoneImage: `/work/${slug}-m.jpg`,
});

const real = (slug: string, title: string, kind: string, color: string, liveUrl: string, summary: string, features: string[], sort: number) => ({ ...demo(slug, title, kind, color, summary, features, sort), liveUrl, isDemo: false });

export const seedProjects = [
  real('oasis', 'Oasis', 'Coaching institute', '#f07a2b', 'https://oasispatna-ejbz.vercel.app', 'A JEE and NEET institute in Patna, with its website and its whole back office in one system.', ['Student, parent, teacher and admin logins', 'Online tests with negative marking and ranks', 'QR code attendance and live classes', 'Fees, receipts, salaries and expenses', 'Online admissions and enquiry follow-up', 'Doubt solver that reads a photo', 'English and Hindi'], 1),
  real('wavygo', 'WavyGo', 'Bike rental', '#0d5c46', 'https://wavy-go.vercel.app', 'Self-drive bikes and scooters, searched by city and dates and booked online.', ['Search by city, pickup and drop time', 'Bike catalogue with prices', 'Trip budget planner', 'Admin panel for bikes and bookings'], 2),
  real('jeevaleaf', 'JeevaLeaf', 'Plant shop', '#f3c7a6', 'https://newplant-fresh.vercel.app', 'A plant shop that helps you pick the right plant and then keep it alive.', ['Shop with cart and wishlist', 'Plant finder quiz', '3D studio', 'Care library and watering reminders', 'Dark mode'], 3),
  real('safar', 'Safar Chaska', 'Travel company', '#0f6670', 'https://safar-chaska.vercel.app', 'Himalayan trips you can compare by season, plan with a quiz and book online.', ['Trip packages with day plans', 'Season finder', 'Trip quiz', 'Map and booking'], 4),
  demo('furniture', 'Baithak', 'Furniture store', '#2c4a94', 'A furniture shop in 3D. Turn the sofa, change its fabric, then add it to the cart.', ['3D models you can turn and zoom', 'Fabric swatches that change the model', 'Sizes and materials', 'Cart and checkout'], 5),
  demo('nursery', 'Hariyali', 'Plant shop', '#1f5a35', 'A nursery where a 3D plant grows with you as you scroll down the page.', ['3D plant that moves with the scroll', 'Plants by light and care', 'Pots and sizes', 'Cart and checkout'], 6),
  demo('fashion', 'Rangrez Vastra', 'Clothing store', '#232a63', 'A clothing store where shoppers browse by category, pick a size and check out with cash or UPI.', ['Search, category and price sorting', 'Size choice with a size guide', 'Saved items and shopping bag', 'Checkout with address and payment choice'], 10),
  demo('grocery', 'Sabzi Gali', 'Grocery store', '#0f6b35', 'A neighbourhood grocery where the whole month of shopping goes into the basket in a minute.', ['Add and remove straight from the list', 'Progress towards free delivery', 'Monthly basics in one tap', 'Delivery area and time slot'], 20),
  demo('restaurant', 'Tawa Junction', 'Restaurant', '#a81616', 'A family restaurant that takes food orders and table bookings from the same website.', ['Menu with a veg only switch', 'Food ordering with a kitchen note', 'Table booking by day and time', 'Party packages'], 30),
  demo('clinic', 'Muskaan Dental', 'Dental clinic', '#7a1244', 'A dental clinic that shows its prices openly and fills its own appointment book.', ['Treatments with starting prices', 'Three-step appointment booking', 'Dentist profiles', 'Answers to common questions'], 40),
  demo('property', 'Neev Homes', 'Property dealer', '#1746a8', 'A property site with floor plans, an EMI calculator and site visits booked online.', ['Buy and rent search with filters', 'Floor plan on every home', 'EMI calculator', 'Site visit booking'], 50),
];

export const seedPlans = [
  { name: 'Business', price: 9999, startsAt: false, blurb: 'For clinics, property dealers and services', features: ['Up to 5 pages', 'Services, price list or listings', 'Booking or enquiry form', 'Map and call button', '1 month of free changes'], sort: 10 },
  { name: 'Online shop', price: 19999, startsAt: false, blurb: 'For stores and restaurants that take orders', features: ['Up to 100 products', 'Search, filters and cart', 'Orders on WhatsApp', 'Cash and UPI on delivery', '2 months of free changes'], sort: 20 },
  { name: 'Custom', price: 34999, startsAt: true, blurb: 'For businesses that need their own system', features: ['Everything in Online shop', 'Online payment checkout', 'Admin panel and database', 'Pages designed only for you', '3 months of free changes'], sort: 30 },
];
