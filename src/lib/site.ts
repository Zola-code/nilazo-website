/** Business details come from environment variables. Anything unset is left off the public site. */
const v = (s: string | undefined) => (s && s.trim() ? s.trim() : null);

export const site = {
  name: "Nilazo",
  url: v(process.env.NEXT_PUBLIC_SITE_URL) ?? "http://localhost:3000",
  tagline: "We Build Digital. We Engineer Growth.",
  description:
    "Nilazo is an AI-powered digital solutions agency. We design websites, e-commerce, AI business systems, automation and custom software that move businesses forward.",
  email: v(process.env.NEXT_PUBLIC_CONTACT_EMAIL),
  /** International format, digits only. */
  whatsapp: v(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER)?.replace(/\D/g, "") || null,
  social: [
    { name: "LinkedIn", href: v(process.env.NEXT_PUBLIC_LINKEDIN_URL) },
    { name: "Instagram", href: v(process.env.NEXT_PUBLIC_INSTAGRAM_URL) },
    { name: "Facebook", href: v(process.env.NEXT_PUBLIC_FACEBOOK_URL) },
  ],
  plausibleDomain: v(process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN),
  /** Shows where missing business details will go. Leave off in production. */
  showPlaceholders: process.env.NEXT_PUBLIC_SHOW_PLACEHOLDERS === "1",
};
