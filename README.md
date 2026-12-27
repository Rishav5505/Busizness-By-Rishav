# Business website

A dark, 3D-led website for an AI and software company, with a lead pipeline behind it: project enquiries, call booking, newsletter, blog and an admin panel.

**Built with:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, shadcn/ui, Three.js, React Three Fiber, Drei, GSAP ScrollTrigger, Motion, Lenis, Lucide, Zod, PostgreSQL and Drizzle ORM.

## What is inside

- **Pages:** Home, About, Services, Solutions, Work, case studies, Technologies, Blog, Careers, Contact, Privacy, Terms
- **3D:** one set of 729 metal blocks forms every scene. In the opening scene, scrolling takes a cube apart and rebuilds it as a screen. The blocks react to the pointer, and a click or tap sends a shock wave through them. On the way down they become a knot, a wave, a gem, a graduation cap, a car, a shopping bag, a house, a magnifying glass, a building, a rocket, a globe, a question mark and a word. Add a shape in `src/components/three/shapes.ts`.
- **AI call** at `/call`: visitors call Shruti, an AI assistant shown as a moving ball of 3D blocks, in English or Hindi. It rings, she picks up, and she books a real call slot, takes a message, checks a website, shows matching projects and answers the usual questions. She also does sums, small talk and looks up general questions on Wikipedia, with the source. Nothing is saved before the visitor says yes. Her usual lines are recorded in a natural voice (`public/voice`, made with Kokoro, Apache 2.0), so they sound the same on every device. The browser turns speech into text, and visitors can also type. After you change a line in `src/lib/call/brain.ts`, follow the four steps at the top of `scripts/voice/record.py`; a unit test tells you when a recording is missing
- **Free conversation (optional):** add `GEMINI_API_KEY` to let a language model handle open questions. The fixed code in `src/lib/call/brain.ts` still does the jobs, and takes over if the model fails. The same key gives her a natural voice for lines that are not recorded
- **Admin assistant** at `/admin/assistant`: ask about new enquiries, calls and visits by voice. This data is never sent to an outside AI
- **Eleven real projects and seven concept demos:** each has a case study. The texts and pictures are in `src/db/seed.ts` and `public/work`
- **Project wall:** every project on a tilted 3D wall that slides while you scroll
- **Try it here:** a case study can run the live website inside the page, on a computer or phone screen. It loads only after a click, and only from `*.vercel.app` (see `frame-src` in `next.config.ts`)
- **Saved projects** at `/saved`: visitors save what they like, compare it side by side and send the list with their enquiry
- **Filters on the work page:** search, industry, technology, live or demo
- **3D laptop:** scrolling opens it and moves through the real screens of a project. Screens and texts are in `src/content/inside.ts`. Parts of each screen float out. The laptop is drawn in code, so there is no model to download
- **Assistant example:** a scripted conversation that looks things up, shows its sources and waits for a person to approve
- **Project planner:** visitors tap what they need, a 3D model grows with each part, and the plan is filled into the contact form
- **Ask panel:** answers from the site's own services, questions and articles (Ctrl+K). It is a search, not a chatbot, so it needs no AI key
- **Free website check** at `/check`: visitors type an address and get fourteen results in plain words. The server refuses private addresses, checks every redirect and keeps nothing
- **Client rooms:** a private page for each client with progress, updates, messages, quotes and, once live, a review form. You manage them in `/admin/rooms`
- **Quotes:** line items, tax, last day, online acceptance and a print version. An answered quote cannot be changed
- **Reviews:** written by clients in their room and shown on the home page only after you approve them
- **Your name in 3D** at `/play`: any word in blocks, ready models and a picture to save
- **Visits:** page views per day in `/admin/visits`, without cookies and without storing anything about the visitor
- **Look:** six typefaces and four light colours, chosen in `/admin/settings`. The default pairs heavy capitals (Archivo) with a fine serif (Playfair). Put `*stars*` around the words of a heading that should use the serif. Visitors can switch the light, and every 3D block follows
- **Leads:** message, project and job application forms, a call calendar in the visitor's time zone, newsletter with confirmation, WhatsApp link, email alerts
- **Admin panel** at `/admin`: enquiries (with CSV export), clients, visits, calls, blog, projects (with GitHub import), newsletter, settings
- **Seven demo websites** in `public/demos`, two of them in 3D

## Run it locally

You need Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env      # Windows: copy .env.example .env
```

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (at least 10 characters) in `.env`. Leave `DATABASE_URL` empty to use a local database that is created for you.

```bash
npm run dev
```

Website: http://localhost:3000. Admin panel: http://localhost:3000/admin

## Before you launch

1. In `/admin/settings`, set the business name (the default is a working name), email, WhatsApp and social links.
2. In `src/content/site.ts`, check services, process, questions, budgets and call hours (call hours are in `src/lib/slots.ts`).
3. Add real client quotes to `TESTIMONIALS` in the same file. The section stays hidden until there is at least one.
4. Case studies show a marked placeholder for results. Replace it in `src/app/(site)/work/[slug]/page.tsx` once you have approved numbers.
5. Have the privacy policy and terms checked for your country.

## Deploy for free: Netlify with Neon

Netlify's Free plan allows commercial projects, and it runs the pages and the backend together. `netlify.toml` holds the settings.

1. Create a project on [neon.tech](https://neon.tech) and copy the **pooled** connection string.
2. On [app.netlify.com](https://app.netlify.com), choose **Add new project**, then **Import an existing project**, and pick this repository.
3. Add the environment variables `DATABASE_URL`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` (10 or more characters).
4. Deploy. The build creates the tables, the starting content and the first admin.
5. After you connect your own domain, set `SITE_URL` to it and deploy again.

The Free plan has a monthly credit limit. The site pauses until the next month when it is used up, and every production deploy uses credits, so push several changes together.

## Deploy to Vercel with Neon

1. Create a project on [neon.tech](https://neon.tech) and copy the **pooled** connection string.
2. Import this repository at [vercel.com/new](https://vercel.com/new).
3. Add `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `SITE_URL` (for example `https://yourdomain.com`).
4. Optional: `RESEND_API_KEY`, `NOTIFY_FROM` and `NOTIFY_TO` for email.
5. Deploy. The build creates the tables, the starting content and the first admin.

New projects that arrive with a later version of the code are not added to an existing database by themselves. Run `npm run db:projects` once to add them. It never changes projects you already have.

Vercel's Hobby plan is for personal use only. For a business, use the Pro plan or your own server.

## Deploy to your own server

```bash
cp .env.example .env      # fill in the admin details, SITE_URL and DB_PASSWORD
docker compose up -d --build
```

Put Nginx or Caddy with HTTPS in front of port 3000, and let it set `X-Real-IP`, which the rate limits use. The admin login works only over HTTPS or on localhost.

## Checks

```bash
npm run lint
npm run typecheck
npm test                  # unit tests
npm run build && npm start
npm run test:site         # browser tests against the running site, on a test database
```

The browser tests need `ADMIN_EMAIL` and `ADMIN_PASSWORD`, and Chrome (`npx playwright install chromium`, or set `CHROME_PATH`).

## How the 3D stays light

- A still picture shows first. The scene loads when it is near and is removed when it is far away.
- Rendering stops when the scene is off screen or the tab is hidden.
- Small devices get fewer blocks. If frames are slow, the site switches to the light version, then to the picture.
- People who prefer reduced motion get a still scene.
- Add `?3d=on` to an address to force the full version for testing.

## Project structure

| Path | Contents |
|---|---|
| `src/content/site.ts` | Text of services, solutions, technologies, process and questions |
| `src/content/look.ts`, `src/content/planner.ts` | Typefaces, light colours and planner choices |
| `src/app/(site)` | Public pages |
| `src/app/admin` | Admin panel |
| `src/app/actions.ts` | Forms, booking and newsletter on the server |
| `src/lib/fetch-page.ts`, `src/lib/checkup.ts` | Website check: safe download and the rules |
| `src/lib/rooms.ts`, `src/app/room-actions.ts` | Client rooms, quotes and reviews |
| `src/lib/schemas.ts`, `src/lib/slots.ts` | Validation and call times |
| `src/db`, `drizzle` | Tables, starting content and migrations |
| `src/components/three` | The block engine and its shapes |
| `src/three` | Project ring and 3D product viewer. Run `npm run build:3d` after changing `stage.ts` |

## Notes

- Never commit `.env`.
- Reset an admin password: set a new `ADMIN_PASSWORD` in `.env`, then run `npm run admin`.
- Photo and 3D model credits are in `public/photos/CREDITS.md`. Keep the credit line in the footer of the 3D demos.
- `npm audit` reports a moderate issue in `drizzle-kit`, a development tool that is not part of the running site.
