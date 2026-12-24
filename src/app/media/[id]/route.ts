import { db, hasDb } from "@/lib/db";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!hasDb() || !/^[0-9a-f-]{36}$/.test(id)) return new Response("Not found", { status: 404 });
  const { rows } = await db().query("select type, data from media where id = $1", [id]);
  if (!rows[0]) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(rows[0].data), { headers: { "Content-Type": rows[0].type, "Cache-Control": "public, max-age=31536000, immutable" } });
}
