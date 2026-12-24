import "server-only";
import { Pool } from "pg";

const g = globalThis as unknown as { nilazoPool?: Pool };
export const hasDb = () => !!process.env.DATABASE_URL;

/** Set DATABASE_CA_CERT if your provider signs its certificate with a private authority. */
export function db() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  g.nilazoPool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 20_000,
    connectionTimeoutMillis: 6_000,
    ...(process.env.DATABASE_CA_CERT && { ssl: { ca: process.env.DATABASE_CA_CERT.replace(/\\n/g, "\n") } }),
  });
  return g.nilazoPool;
}
