import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import type { ProjectRow } from "@/lib/project-store";
import { logout, setHandled } from "./actions";

export const dynamic = "force-dynamic";
type Enquiry = { id: string; name: string; business: string; email: string; phone: string; service: string; engagement: string; budget: string; message: string; handled: boolean; created_at: Date };

export default async function Admin() {
  await requireAdmin();
  const [projects, enquiries] = await Promise.all([
    db().query<ProjectRow>("select * from projects order by sort, created_at desc"),
    db().query<Enquiry>("select * from enquiries order by handled, created_at desc limit 200"),
  ]);
  return (
    <main>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl">Nilazo admin</h1>
        <div className="flex gap-3"><Link className="btn btn-ghost" href="/">View site</Link><form action={logout}><button className="btn btn-ghost">Sign out</button></form></div>
      </div>
      <section className="mt-14">
        <div className="flex items-center justify-between gap-4"><h2 className="text-2xl">Projects</h2><Link className="btn btn-primary" href="/admin/projects/new">Add project</Link></div>
        <p className="mt-3 max-w-xl text-muted">Published projects appear first on the site. Demonstration projects fill the section until you have four of your own.</p>
        <ul className="mt-6">
          {projects.rows.map((p) => (
            <li key={p.id} className="border-t border-line"><Link href={`/admin/projects/${p.id}`} className="flex items-center justify-between gap-4 py-4 hover:text-cyan"><span className="text-lg">{p.title} <span className="text-muted">{p.industry}</span></span><span className={p.published ? "text-cyan" : "text-muted"}>{p.published ? "Published" : "Draft"}</span></Link></li>
          ))}
          {!projects.rows.length && <li className="border-t border-line py-6 text-muted">No projects yet. Add your first one.</li>}
        </ul>
      </section>
      <section className="mt-16">
        <h2 className="text-2xl">Enquiries</h2>
        <ul className="mt-6 space-y-3">
          {enquiries.rows.map((e) => (
            <li key={e.id} className="rounded-2xl bg-graphite p-5">
              <details>
                <summary className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1"><span className="text-lg">{e.name}{e.business && <span className="text-muted">, {e.business}</span>}</span><span className="text-[0.95rem] text-muted">{e.handled ? "Handled" : "New"}, {e.service}, {e.created_at.toISOString().slice(0, 16).replace("T", " ")} UTC</span></summary>
                <p className="mt-4 whitespace-pre-wrap">{e.message}</p>
                <p className="mt-4 text-muted"><a className="text-white underline" href={`mailto:${encodeURIComponent(e.email).replace("%40", "@")}`}>{e.email}</a>{[e.phone, e.budget && `Budget: ${e.budget}`, e.engagement].filter(Boolean).map((x) => `, ${x}`)}</p>
                <form action={setHandled} className="mt-4"><input type="hidden" name="id" value={e.id} /><input type="hidden" name="handled" value={e.handled ? "0" : "1"} /><button className="btn btn-ghost">{e.handled ? "Mark as new" : "Mark as handled"}</button></form>
              </details>
            </li>
          ))}
          {!enquiries.rows.length && <li className="text-muted">Enquiries from the website form will appear here.</li>}
        </ul>
      </section>
    </main>
  );
}
