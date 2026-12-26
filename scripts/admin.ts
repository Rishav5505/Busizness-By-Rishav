/** Adds an admin or resets a password: set ADMIN_EMAIL and ADMIN_PASSWORD in .env, then run "npm run admin". */
import { existsSync } from 'node:fs';
import { eq } from 'drizzle-orm';
import { getDb } from '../src/db';
import { admins, sessions } from '../src/db/schema';
import { hashPassword } from '../src/lib/password';

if (existsSync('.env')) process.loadEnvFile('.env');

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase(), password = process.env.ADMIN_PASSWORD ?? '';
  if (!email || password.length < 10) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (10+ characters) in .env first.');
  const db = await getDb(), passwordHash = await hashPassword(password);
  const [a] = await db.insert(admins).values({ email, passwordHash }).onConflictDoUpdate({ target: admins.email, set: { passwordHash } }).returning();
  await db.delete(sessions).where(eq(sessions.adminId, a.id)); // sign out old logins
  console.log(`Password saved for ${email}`);
}
main().then(() => process.exit(0), e => { console.error(e.message); process.exit(1); });
