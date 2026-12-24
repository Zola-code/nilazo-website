// Standalone preview of the site for sharing. It has no server, so the form reports that nothing was sent.
import { createRoot } from "react-dom/client";
import { useEffect, useState, type ReactNode } from "react";
import { HomePage } from "@/components/HomePage";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SmoothScroll, scrollToId } from "@/components/SmoothScroll";
import { demoProjects } from "@/lib/projects";
import Privacy from "@/app/(site)/privacy/page";
import Terms from "@/app/(site)/terms/page";
import Work from "@/app/(site)/work/[slug]/page";

const realFetch = window.fetch.bind(window);
window.fetch = (async (u: RequestInfo | URL, o?: RequestInit) =>
  String(u) === "/api/enquiries"
    ? new Response(JSON.stringify({ message: "This is a preview, so nothing was sent. On the live site this saves the enquiry to your database." }), { status: 503 })
    : realFetch(u, o)) as typeof fetch;

async function view(hash: string): Promise<{ key: string; node: ReactNode }> {
  if (hash === "privacy") return { key: hash, node: <Privacy /> };
  if (hash === "terms") return { key: hash, node: <Terms /> };
  const p = demoProjects.find((x) => hash === `work-${x.slug}`);
  if (p) return { key: hash, node: await Work({ params: Promise.resolve({ slug: p.slug }) }) };
  return { key: "home", node: <HomePage projects={demoProjects} /> };
}
function App() {
  const [v, setV] = useState<{ key: string; node: ReactNode } | null>(null);
  useEffect(() => {
    let current = "";
    const go = async () => {
      const id = location.hash.slice(1);
      const next = await view(id);
      if (next.key !== current) {
        current = next.key;
        setV(next);
        window.scrollTo(0, 0);
        if (next.key === "home" && id) setTimeout(() => scrollToId(id), 400);
      }
    };
    go();
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, []);
  return (
    <SmoothScroll>
      <Header />
      <main id="main" key={v?.key} className="min-h-screen">{v?.node}</main>
      <Footer />
    </SmoothScroll>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
