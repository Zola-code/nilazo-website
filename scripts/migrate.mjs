// Applies db/migrations/*.sql in order, once each. Usage: DATABASE_URL=... npm run db:migrate
import { readdir, readFile } from "node:fs/promises";
import pg from "pg";

if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL first");
const ca = process.env.DATABASE_CA_CERT?.replace(/\\n/g, "\n");
const client = new pg.Client({ connectionString: process.env.DATABASE_URL, ...(ca && { ssl: { ca } }) });
await client.connect();
try {
  await client.query("create table if not exists migrations (name text primary key, at timestamptz default now())");
  const dir = new URL("../db/migrations/", import.meta.url);
  for (const f of (await readdir(dir)).filter((n) => n.endsWith(".sql")).sort()) {
    if ((await client.query("select 1 from migrations where name = $1", [f])).rowCount) continue;
    await client.query("begin");
    try {
      await client.query(await readFile(new URL(f, dir), "utf8"));
      await client.query("insert into migrations (name) values ($1)", [f]);
      await client.query("commit");
      console.log("applied", f);
    } catch (e) {
      await client.query("rollback");
      throw e;
    }
  }
  console.log("database is up to date");
} finally {
  await client.end();
}
