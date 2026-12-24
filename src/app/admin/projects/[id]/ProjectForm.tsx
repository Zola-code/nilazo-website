"use client";
import { useActionState, useState } from "react";
import type { ProjectRow } from "@/lib/project-store";
import { deleteProject, saveProject } from "../../actions";

export function ProjectForm({ row }: { row: ProjectRow | null }) {
  const [s, act, busy] = useActionState(saveProject, {});
  const [sure, setSure] = useState(false);
  // Controlled values survive a failed save, which would otherwise reset the form
  const [v, setV] = useState<Record<string, string>>({ title: row?.title ?? "", slug: row?.slug ?? "", industry: row?.industry ?? "", summary: row?.summary ?? "", challenge: row?.challenge ?? "", solution: row?.solution ?? "", services: row?.services.join(", ") ?? "", technology: row?.technology.join(", ") ?? "", live_url: row?.live_url ?? "", sort: String(row?.sort ?? 0) });
  const [published, setPublished] = useState(row?.published ?? false);
  const input = (k: string, label: string, hint = "", area = false) => {
    const p = { name: k, value: v[k], onChange: (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value }), className: "field mt-2" };
    return <label className="block font-medium">{label}{hint && <span className="font-normal text-muted"> {hint}</span>}{area ? <textarea rows={3} {...p} /> : <input {...p} />}</label>;
  };
  return (
    <>
      <form action={act} className="mt-8 grid gap-5">
        <input type="hidden" name="id" value={row?.id ?? ""} /><input type="hidden" name="image_url" value={row?.image_url ?? ""} />
        {input("title", "Project title")}
        {input("slug", "Web address", "(made from the title if left empty)")}
        {input("industry", "Industry")}
        {input("summary", "Summary", "(one or two sentences)", true)}
        {input("challenge", "The challenge", "", true)}
        {input("solution", "What was built", "", true)}
        {input("services", "Services delivered", "(separate with commas)")}
        {input("technology", "Technology used", "(separate with commas)")}
        {input("live_url", "Live link", "(optional)")}
        <label className="block font-medium">Screenshot <span className="font-normal text-muted">(PNG, JPEG or WebP, up to 4 MB, landscape{row?.image_url ? ", replaces the current one" : ""})</span><input type="file" name="image" accept="image/png,image/jpeg,image/webp" className="field mt-2" /></label>
        {input("sort", "Order", "(lower numbers appear first)")}
        <label className="flex items-center gap-3 font-medium"><input type="checkbox" name="published" className="size-5 accent-orange" checked={published} onChange={(e) => setPublished(e.target.checked)} />Published on the website</label>
        {s.error && <p role="alert" className="text-[#a3231c]">{s.error}</p>}
        <button className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Save project"}</button>
      </form>
      {row && (
        <form action={deleteProject} className="mt-10 border-t border-line pt-8">
          <input type="hidden" name="id" value={row.id} />
          {sure ? <div className="flex flex-wrap items-center gap-3"><p>Delete {row.title} permanently?</p><button className="btn btn-ghost">Yes, delete it</button><button type="button" className="btn btn-ghost" onClick={() => setSure(false)}>Keep it</button></div> : <button type="button" className="btn btn-ghost" onClick={() => setSure(true)}>Delete project</button>}
        </form>
      )}
    </>
  );
}
