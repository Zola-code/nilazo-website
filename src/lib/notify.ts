import "server-only";
import type { EnquiryInput } from "./enquiry";

/** Emails each new enquiry through Resend when its key and addresses are set. */
export async function notifyEnquiry(e: EnquiryInput) {
  const { RESEND_API_KEY: key, ENQUIRY_FROM: from, ENQUIRY_TO: to } = process.env;
  if (!key || !from || !to) return;
  const lines = [["Name", e.name], ["Business", e.business], ["Email", e.email], ["Phone", e.phone], ["Service", e.service], ["Engagement", e.engagement], ["Budget", e.budget]].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: to.split(",").map((s) => s.trim()), reply_to: e.email, subject: `New enquiry: ${e.service} (${e.name.replace(/[\r\n]+/g, " ")})`, text: `${lines.join("\n")}\n\n${e.message}` }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Resend answered ${res.status}`);
}
