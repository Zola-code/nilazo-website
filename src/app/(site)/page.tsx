import type { Metadata } from "next";
import { HomePage } from "@/components/HomePage";
import { JsonLd } from "@/components/JsonLd";
import { getProjects } from "@/lib/project-store";
import { faqs, services } from "@/lib/content";
import { site } from "@/lib/site";

export const revalidate = 300;
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Page() {
  const projects = await getProjects();
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "ProfessionalService",
              "@id": `${site.url}/#organization`,
              name: site.name,
              url: site.url,
              slogan: site.tagline,
              description: site.description,
              logo: `${site.url}/icon.png`,
              ...(site.email && { email: site.email }),
              ...(site.whatsapp && { telephone: `+${site.whatsapp}` }),
              sameAs: site.social.flatMap((s) => (s.href ? [s.href] : [])),
              hasOfferCatalog: { "@type": "OfferCatalog", name: "Services", itemListElement: services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.title, description: s.description } })) },
            },
            { "@type": "WebSite", name: site.name, url: site.url },
            { "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
          ],
        }}
      />
      <HomePage projects={projects} />
    </>
  );
}
