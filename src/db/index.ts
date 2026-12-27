import { mkdirSync } from 'node:fs';
import { drizzle as pgDrizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from './schema';

export type DB = PostgresJsDatabase<typeof schema>;
const store = globalThis as unknown as { __db?: Promise<DB> };

async function connect(): Promise<DB> {
  const url = process.env.DATABASE_URL, hosted = process.env.VERCEL || process.env.NETLIFY || process.env.SITE_ID; // SITE_ID is set by Netlify
  if (url) {
    const { default: postgres } = await import('postgres');
    // prepare:false keeps this working behind connection poolers such as Neon and Supabase
    return pgDrizzle(postgres(url, { prepare: false, max: hosted ? 3 : 10, onnotice: () => {} }), { schema });
  }
  if (hosted) throw new Error('DATABASE_URL is missing. Add it to the environment variables of your hosting project.');
  // No address given: use a PostgreSQL that runs inside Node and saves to .data/
  mkdirSync('.data', { recursive: true });
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  return drizzle(new PGlite('.data/pg'), { schema }) as unknown as DB;
}

/** One shared connection per process. Usage: const db = await getDb() */
export const getDb = () => (store.__db ??= connect().catch(e => { store.__db = undefined; throw e; }));
