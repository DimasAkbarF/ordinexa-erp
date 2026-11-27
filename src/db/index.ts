import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzleNodePg } from "drizzle-orm/node-postgres";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { Pool } from "pg";
import * as schema from "./schema";

function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL belum disetel. Salin .env.example ke .env.local dan isi URL PostgreSQL (InstaBox atau Neon).",
    );
  }
  return url;
}

/**
 * Deteksi apakah connection string menuju Neon Serverless HTTP (*.neon.tech)
 * atau PostgreSQL TCP standar (InstaBox, Docker lokal, VPS).
 */
export function isNeonDatabaseUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.hostname.endsWith(".neon.tech");
  } catch {
    return url.includes("neon.tech");
  }
}

export type NexoraDb = PgDatabase<PgQueryResultHKT, typeof schema>;

let dbInstance: NexoraDb | null = null;
let pgPool: Pool | null = null;

/**
 * Lazy-initialized Dual-Driver Drizzle client:
 * - Neon (*.neon.tech) -> drizzle-orm/neon-http
 * - InstaBox / Docker / TCP Postgres -> drizzle-orm/node-postgres (Pool)
 */
export function getDb(): NexoraDb {
  if (!dbInstance) {
    const url = getDatabaseUrl();
    if (isNeonDatabaseUrl(url)) {
      const sql = neon(url);
      dbInstance = drizzleNeon(sql, { schema });
    } else {
      pgPool = new Pool({ connectionString: url, max: 10 });
      dbInstance = drizzleNodePg(pgPool, { schema });
    }
  }
  return dbInstance;
}
