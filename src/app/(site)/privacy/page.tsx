import type { Metadata } from "next";
import { site } from "@/lib/site";
export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" } };
export default function Privacy() {
  const contact = site.email ? <a href={`mailto:${site.email}`}>{site.email}</a> : <>the <a href="/#contact">enquiry form</a></>;
  return (
    <article className="wrap prose-legal max-w-3xl! pb-24 pt-36 md:pt-48">
      <h1 className="text-[clamp(1.66rem,4.08vw,3.06rem)]">Privacy Policy</h1>
      <p className="mt-6">Last updated 24 December 2026. This policy explains what Nilazo collects through this website, why, and the choices you have.</p>
      <h2>What we collect</h2>
      <ul>
        <li>What you send in the enquiry form: your name, email address and project description, and, if you choose, your business name, phone number and budget.</li>
        <li>A one-way code derived from your internet address when you send the form. It lets us limit repeated submissions. We do not store the address itself.</li>
        {site.plausibleDomain && <li>Anonymous visit statistics through Plausible Analytics, which uses no cookies and does not identify you.</li>}
      </ul>
      <h2>Why we use it</h2>
      <p>We use enquiry details to reply to you, prepare a quote and discuss your project. We do not sell your information or use it for unrelated marketing.</p>
      <h2>Who can see it</h2>
      <p>Our team, and the service providers that host this website, store its database and deliver our email. They may process information in other countries and act only on our instructions.</p>
      <h2>How long we keep it</h2>
      <p>We keep enquiries for as long as we need them to respond and to manage any project that follows, then delete them unless the law requires us to keep them.</p>
      <h2>Your rights</h2>
      <p>Depending on where you live, laws such as POPIA or the GDPR give you the right to ask for a copy of your information, correct it, have it deleted, or object to how we use it. Contact us through {contact}. You may also complain to your local data protection authority.</p>
      <h2>Cookies</h2>
      <p>This website sets no advertising or tracking cookies. A sign-in cookie is used only by our own staff.</p>
      <h2>Changes</h2>
      <p>If this policy changes, we will update this page and the date above.</p>
    </article>
  );
}
