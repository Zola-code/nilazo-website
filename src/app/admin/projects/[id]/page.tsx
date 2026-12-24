import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import type { ProjectRow } from "@/lib/project-store";
import { ProjectForm } from "./ProjectForm";

export default async function Edit({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  let row: ProjectRow | null = null;
  if (id !== "new") {
    if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
    row = (await db().query<ProjectRow>("select * from projects where id = $1", [id])).rows[0];
    if (!row) notFound();
  }
  return (
    <main className="max-w-3xl">
      <Link href="/admin" className="text-muted hover:text-ember">Back to admin</Link>
      <h1 className="mt-4 text-4xl">{row ? `Edit ${row.title}` : "Add project"}</h1>
      <ProjectForm row={row} />
    </main>
  );
}
