import { db, hasDb } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function GET() {
  if (!hasDb()) return Response.json({ ok: true, database: "not configured" });
  try {
    await db().query("select 1");
    return Response.json({ ok: true, database: "connected" });
  } catch {
    return Response.json({ ok: false, database: "unreachable" }, { status: 503 });
  }
}
