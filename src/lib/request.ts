import "server-only";
import { createHmac } from "node:crypto";

export const secret = () => {
  const s = process.env.APP_SECRET;
  if (!s || s.length < 32) throw new Error("APP_SECRET must be set to at least 32 characters");
  return s;
};
/** First hop from the platform's proxy. Only a keyed hash of it is ever stored. */
export function visitorKey(h: Headers) {
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  return createHmac("sha256", secret()).update(ip).digest("hex").slice(0, 32);
}
export function sameOrigin(h: Headers) {
  const origin = h.get("origin");
  const host = h.get("x-forwarded-host") ?? h.get("host");
  try {
    return !!origin && new URL(origin).host === host;
  } catch {
    return false;
  }
}
