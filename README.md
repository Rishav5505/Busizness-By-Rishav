# Nukkad Web

Apna business website: 3D animation, live demos, enquiry form, database aur admin panel.

**Bana hai:** Next.js 16, React 19, TypeScript, PostgreSQL (Drizzle ORM), GSAP, WebGL aur three.js.

## Computer par chalana

Node.js 20.9 ya naya chahiye.

```bash
npm install
cp .env.example .env      # Windows: copy .env.example .env
```

`.env` me `ADMIN_EMAIL` aur `ADMIN_PASSWORD` (10+ characters) bharo. `DATABASE_URL` khali chhod do, local database khud ban jayega.

```bash
npm run dev
```

- Website: http://localhost:3000
- Admin: http://localhost:3000/admin

## Online karna (Vercel + Neon)

1. [neon.tech](https://neon.tech) par project banao aur **pooled** connection string copy karo.
2. [vercel.com/new](https://vercel.com/new) par ye GitHub repo import karo.
3. Environment Variables me daalo: `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SITE_URL` (jaise `https://aapkadomain.in`).
4. Deploy dabao. Tables, projects, prices aur pehla admin build ke time khud ban jate hain.
5. `/admin/settings` me business name, WhatsApp, phone aur email bharo.

Vercel ka Hobby plan sirf personal kaam ke liye hai. Business ke liye Pro plan lo, ya neeche wala VPS tareeka use karo.

## Apne server (VPS) par

```bash
cp .env.example .env      # admin details, SITE_URL aur DB_PASSWORD bharo
docker compose up -d --build
```

Port 3000 ke aage Nginx ya Caddy lagao, HTTPS ke saath. Admin login sirf HTTPS (ya localhost) par chalta hai.

## Admin panel se kya badal sakte ho

- Enquiry dekhna, status aur note likhna
- Projects jodna, badalna, photo lagana, GitHub se import karna
- Plans aur prices
- Business name, phone, WhatsApp, email, address

Password bhool gaye? `.env` me naya `ADMIN_PASSWORD` likho aur `npm run admin` chalao.

## Code kahan hai

| Jagah | Kya hai |
|---|---|
| `src/app/(site)` | Public pages |
| `src/app/admin` | Admin panel |
| `src/app/actions.ts`, `src/app/admin/actions.ts` | Backend |
| `src/db` | Tables aur pehla content |
| `src/components` | Shutter, portals, 3D sofa, form |
| `src/three/stage.ts` | 3D engine. Badalne ke baad `npm run build:3d` |
| `public/demos` | 7 demo websites |

## Dhyan rakho

- `.env` kabhi GitHub par mat daalna.
- Photos aur 3D models ke credits `public/photos/CREDITS.md` me hain. 3D demos ke footer wali credit line mat hatana.
- Demo websites ke orders kahin nahi jate, wo sirf dikhane ke liye hain.
