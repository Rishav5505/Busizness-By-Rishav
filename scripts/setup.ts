/** Creates the tables, adds the first content and the first admin. Safe to run again at any time. */
import { existsSync } from 'node:fs';
import { getDb } from '../src/db';
import { admins, posts, projects } from '../src/db/schema';
import { seedPosts, seedProjects } from '../src/db/seed';
import { hashPassword } from '../src/lib/password';

if (existsSync('.env')) process.loadEnvFile('.env');

async function main() {
  const db = await getDb();
  const { migrate } = process.env.DATABASE_URL
    ? await import('drizzle-orm/postgres-js/migrator')
    : await import('drizzle-orm/pglite/migrator');
  await migrate(db as never, { migrationsFolder: './drizzle' });

  if (!(await db.$count(projects))) await db.insert(projects).values(seedProjects);
  /* New projects from the code do not come back by themselves, because you may have deleted some on purpose */
  else if (process.argv.includes('--projects')) { const got = await db.insert(projects).values(seedProjects).onConflictDoNothing({ target: projects.slug }).returning({ title: projects.title }); console.log(got.length ? `Added: ${got.map(p => p.title).join(', ')}` : 'No new projects.'); }
  if (!(await db.$count(posts))) await db.insert(posts).values(seedPosts.map((p, i) => ({ ...p, published: true, publishedAt: new Date(Date.now() - i * 60_000) })));

  if (!(await db.$count(admins))) {
    const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
    if (email && password && password.length >= 10) {
      await db.insert(admins).values({ email: email.trim().toLowerCase(), passwordHash: await hashPassword(password) });
      console.log(`Admin created: ${email}`);
    } else console.log('No admin yet. Set ADMIN_EMAIL and ADMIN_PASSWORD (10+ characters) in .env, then run "npm run db:setup" again.');
  }
  console.log('Database is ready.');
}
main().then(() => process.exit(0), e => { console.error(e); process.exit(1); });
