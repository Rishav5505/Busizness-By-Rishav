# Nukkad Web

A business website for selling web and software projects, with 3D animation, live demos, an enquiry form, a database and an admin panel.

**Built with:** Next.js 16, React 19, TypeScript, PostgreSQL (Drizzle ORM), GSAP, WebGL and three.js.

## Features

- Animated WebGL shutter that lifts as you scroll
- Project showcase with links to live websites
- Interactive view of four software portals: student, parent, teacher and admin
- 3D sofa that visitors can turn and change the fabric of
- Seven demo websites, two of them in 3D
- Enquiry form with validation and rate limiting
- Admin panel for enquiries, projects, prices and contact details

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

- Website: http://localhost:3000
- Admin panel: http://localhost:3000/admin

## Deploy to Vercel with Neon

1. Create a project on [neon.tech](https://neon.tech) and copy the **pooled** connection string.
2. Import this repository at [vercel.com/new](https://vercel.com/new).
3. Add these environment variables: `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `SITE_URL` (for example `https://yourdomain.com`).
4. Deploy. The build creates the tables, the starting content and the first admin.
5. Open `/admin/settings` and fill in the business name, WhatsApp number, phone and email.

Vercel's Hobby plan is for personal use only. For a business, use the Pro plan or your own server.

## Deploy to your own server

```bash
cp .env.example .env      # fill in the admin details, SITE_URL and DB_PASSWORD
docker compose up -d --build
```

Put Nginx or Caddy with HTTPS in front of port 3000. The admin login works only over HTTPS or on localhost.

## Reset the admin password

Set a new `ADMIN_PASSWORD` in `.env`, then run `npm run admin`.

## Project structure

| Path | Contents |
|---|---|
| `src/app/(site)` | Public pages |
| `src/app/admin` | Admin panel |
| `src/app/actions.ts`, `src/app/admin/actions.ts` | Backend logic |
| `src/db` | Database tables and starting content |
| `src/components` | Shutter, portals, 3D sofa and form |
| `src/three/stage.ts` | 3D engine. Run `npm run build:3d` after changing it |
| `public/demos` | Demo websites |

## Notes

- Never commit `.env`.
- Photo and 3D model credits are in `public/photos/CREDITS.md`. Keep the credit line in the footer of the 3D demos.
- The demo websites are samples. Orders placed in them are not sent anywhere.
