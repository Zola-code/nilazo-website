import { engagements, formServices } from "./content";

/** Shared by the browser form and the API, so both apply the same rules. */
export type EnquiryField = "name" | "business" | "email" | "phone" | "service" | "engagement" | "budget" | "message" | "website";
export type EnquiryInput = Record<EnquiryField, string>;

const limits: Record<EnquiryField, number> = { name: 120, business: 160, email: 254, phone: 40, service: 60, engagement: 40, budget: 120, message: 5000, website: 200 };

/** Coerces unknown JSON into trimmed strings. */
export function readEnquiry(raw: unknown): EnquiryInput {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return Object.fromEntries(Object.keys(limits).map((k) => [k, typeof o[k] === "string" ? (o[k] as string).trim() : ""])) as EnquiryInput;
}

export function validateEnquiry(input: EnquiryInput) {
  const v = readEnquiry(input);
  const e: Partial<Record<EnquiryField, string>> = {};
  if (v.name.length < 2) e.name = "Enter your full name.";
  if (!v.email) e.email = "Enter your email address.";
  else if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>".]{2,}$/.test(v.email)) e.email = "Enter a valid email address, such as name@company.com.";
  if (v.phone && (!/^[+()\d\s.-]+$/.test(v.phone) || v.phone.replace(/\D/g, "").length < 7)) e.phone = "Enter a valid phone number, including the country code.";
  if (!(formServices as readonly string[]).includes(v.service)) e.service = "Choose the service you need.";
  if (v.engagement && !engagements.some((x) => x.name === v.engagement)) e.engagement = "Choose an option from the list.";
  if (v.message.length < 20) e.message = "Tell us a little more, at least 20 characters.";
  for (const k of Object.keys(limits) as EnquiryField[]) if (!e[k] && v[k].length > limits[k]) e[k] = `Keep this under ${limits[k]} characters.`;
  return e;
}
