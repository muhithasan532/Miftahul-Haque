import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

/**
 * Postgres connection handling, tuned for serverless hosting.
 *
 * Supabase's pooler has two ports: 5432 is *session mode*, which pins one
 * server-side connection per client and caps the total at `pool_size`
 * (15 by default) — exceeding it fails every query with
 * `(EMAXCONNSESSION) max clients reached in session mode`. Port 6543 is
 * *transaction mode*, which multiplexes many short-lived clients and is the
 * documented choice for serverless/edge functions.
 *
 * Serverless platforms also start many isolated instances, each with its own
 * module scope, so a default `pg.Pool` (max 10) multiplied by concurrency
 * exhausts the session limit. We therefore:
 *   1. switch Supabase pooler URLs to the transaction-mode port,
 *   2. keep the pool small and close idle sockets,
 *   3. cache the pool on `globalThis` so warm invocations and dev hot reloads
 *      reuse the same connections.
 *
 * Set PG_POOLER_MODE=session to opt out of (1), or PG_POOL_MAX to change (2).
 */

const rawUrl = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;

if (!rawUrl) {
  throw new Error("DATABASE_URL is required");
}

const isServerless = Boolean(
  process.env.VERCEL ||
    process.env.AWS_LAMBDA_FUNCTION_NAME ||
    process.env.NETLIFY ||
    process.env.CF_PAGES ||
    process.env.K_SERVICE,
);

function resolveDatabaseUrl(url: string): string {
  if (process.env.PG_POOLER_MODE === "session") return url;

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return url;
  }

  const isSupabasePooler = /(^|\.)pooler\.supabase\.com$/i.test(parsed.hostname);
  if (!isSupabasePooler) return url;
  // Absent port means pg's default 5432, i.e. session mode.
  if (parsed.port && parsed.port !== "5432") return url;

  parsed.port = "6543";
  return parsed.toString();
}

export const databaseUrl = resolveDatabaseUrl(rawUrl);

if (databaseUrl !== rawUrl && process.env.NODE_ENV !== "test") {
  console.info("[db] using Supabase transaction-mode pooler (port 6543) to stay within connection limits");
}

const globalForDb = globalThis as typeof globalThis & {
  __portfolioPgPool?: Pool;
};

function createPool() {
  const pool = new Pool({
    connectionString: databaseUrl,
    max: Number(process.env.PG_POOL_MAX ?? (isServerless ? 5 : 10)),
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 15_000,
    allowExitOnIdle: true,
  });

  // An idle client dropped by the network/pooler must not crash the process.
  pool.on("error", (err) => {
    console.error("[db] idle client error:", err.message);
  });

  return pool;
}

export const pool = globalForDb.__portfolioPgPool ?? createPool();
globalForDb.__portfolioPgPool = pool;

export const db = drizzle(pool);
