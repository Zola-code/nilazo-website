import { after, NextResponse } from "next/server";
import { db, hasDb } from "@/lib/db";
import { readEnquiry, validateEnquiry } from "@/lib/enquiry";
import { notifyEnquiry } from "@/lib/notify";
import { sameOrigin, visitorKey } from "@/lib/request";

export const runtime = "nodejs";
const fail = (status: number, message: string, extra = {}) => NextResponse.json({ message, ...extra }, { status });

export async function POST(req: Request) {
  if (!sameOrigin(req.headers)) return fail(403, "This form can only be sent from our website.");
  const text = await req.text();
  if (text.length > 20_000) return fail(413, "Your message is too long.");
  let raw: Record<string, unknown>;
  try {
    raw = JSON.parse(text);
  } catch {
    return fail(400, "We couldn't read that enquiry. Please try again.");
  }
  const e = readEnquiry(raw);
  // Bots fill the hidden field or submit instantly. Answer as normal and store nothing.
  if (e.website || (typeof raw?.elapsed === "number" && raw.elapsed < 1500)) return NextResponse.json({ ok: true }, { status: 201 });
  const errors = validateEnquiry(e);
  if (Object.keys(errors).length) return fail(422, "Please check the highlighted fields.", { errors });
  if (!hasDb()) {
    console.error("Enquiry refused: DATABASE_URL is not set");
    return fail(503, "Our enquiry form is temporarily unavailable, so your enquiry was not sent.");
  }
  try {
    const key = visitorKey(req.headers);
    const { rows } = await db().query("select count(*)::int as n from enquiries where visitor = $1 and created_at > now() - interval '15 minutes'", [key]);
    if (rows[0].n >= 5) return fail(429, "You've sent several enquiries already. Please wait 15 minutes and try again.");
    await db().query(
      "insert into enquiries (name, business, email, phone, service, engagement, budget, message, visitor) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)",
      [e.name, e.business, e.email, e.phone, e.service, e.engagement, e.budget, e.message, key],
    );
  } catch (err) {
    console.error("Enquiry could not be saved", err);
    return fail(500, "Something went wrong on our side and your enquiry was not sent. Please try again.");
  }
  // The enquiry is safely stored, so an email problem is logged and never shown to the visitor
  after(() => notifyEnquiry(e).catch((err) => console.error("Enquiry email failed", err)));
  return NextResponse.json({ ok: true }, { status: 201 });
}
