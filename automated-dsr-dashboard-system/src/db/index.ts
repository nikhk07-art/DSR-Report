import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

/**
 * The connection is created lazily on first query.
 *
 * Next.js imports every route module while collecting page data during
 * `next build`, and hosted CI (Netlify, Vercel…) usually has no database
 * credentials at that moment. Throwing at import time would break the build,
 * so the pool is only built when a request actually needs it.
 */

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
  __arenaNextJsDrizzle?: NodePgDatabase<Record<string, never>>;
};

function createPool(): Pool {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL is not set. Add it in your hosting provider's environment variables.",
    );
  }

  // Hosted providers (Neon, Supabase, Railway, RDS…) require TLS; local does not.
  const isLocal = /(localhost|127\.0\.0\.1)/.test(databaseUrl);
  const wantsNoSsl = /sslmode=disable/.test(databaseUrl);

  return new Pool({
    connectionString: databaseUrl,
    ssl: !isLocal && !wantsNoSsl ? { rejectUnauthorized: false } : undefined,
    max: Number(process.env.PG_POOL_MAX ?? 5),
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  });
}

export function getPool(): Pool {
  if (!globalForDb.__arenaNextJsPostgresqlPool) {
    globalForDb.__arenaNextJsPostgresqlPool = createPool();
  }
  return globalForDb.__arenaNextJsPostgresqlPool;
}

function getDb(): NodePgDatabase<Record<string, never>> {
  if (!globalForDb.__arenaNextJsDrizzle) {
    globalForDb.__arenaNextJsDrizzle = drizzle(getPool());
  }
  return globalForDb.__arenaNextJsDrizzle;
}

/** Drop-in replacement for the eager client: `db.select()…` still works. */
export const db = new Proxy({} as NodePgDatabase<Record<string, never>>, {
  get(_target, prop, receiver) {
    return Reflect.get(getDb(), prop, receiver);
  },
  has(_target, prop) {
    return Reflect.has(getDb(), prop);
  },
});

export const pool = new Proxy({} as Pool, {
  get(_target, prop, receiver) {
    return Reflect.get(getPool(), prop, receiver);
  },
});
