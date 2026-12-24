import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectPreview } from "@/components/mocks/ProjectPreview";
import { Arrow } from "@/components/ui/icons";
import { getProject, getProjects } from "@/lib/project-store";

export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = async () => (await getProjects()).map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProject(slug);
  return p ? { title: p.demo ? `${p.title} (demonstration)` : p.title, description: p.summary, alternates: { canonical: `/work/${slug}` } } : {};
}

export default async function Work({ params }: Props) {
  const { slug } = await params;
  const all = await getProjects();
  const i = all.findIndex((p) => p.slug === slug);
  if (i < 0) notFound();
  const p = all[i];
  const next = all[(i + 1) % all.length];
  return (
    <article className="pb-24 pt-32 md:pt-44">
      <div className="wrap">
        <Link href="/#portfolio" className="text-muted hover:text-ember">All projects</Link>
        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          <h1 className="text-[clamp(3rem,9vw,8.5rem)] lg:col-span-7">{p.title}</h1>
          <div className="self-end lg:col-span-5">
            <p className="text-muted">{p.industry}</p>
            <p className="lead mt-2">{p.summary}</p>
            {p.demo && <p className="mt-4 border-l-2 border-orange pl-4 text-[0.95rem] text-muted">Demonstration project. This is a concept we built to show our approach. It is not client work, and the names and data in it are samples.</p>}
          </div>
        </div>
        <div className="mt-12 md:mt-20"><ProjectPreview project={p} flat /></div>
        <div className="mt-16 grid gap-12 md:mt-28 lg:grid-cols-12">
          {p.challenge && <section className="lg:col-span-4"><h2 className="text-3xl">The challenge</h2><p className="mt-4 text-muted">{p.challenge}</p></section>}
          {p.solution && <section className={p.challenge ? "lg:col-span-4" : "lg:col-span-7"}><h2 className="text-3xl">{p.demo ? "What we'd build" : "What we built"}</h2><p className="mt-4 text-muted">{p.solution}</p></section>}
          <dl className="lg:col-span-4 lg:col-start-9">
            <div className="border-t border-line py-4"><dt className="text-sm text-muted">Services delivered</dt><dd>{p.services.join(", ")}</dd></div>
            <div className="border-y border-line py-4"><dt className="text-sm text-muted">Technology used</dt><dd>{p.technology.join(", ")}</dd></div>
          </dl>
        </div>
        <div className="mt-14 flex flex-wrap gap-3">
          <Link href="/#contact" className="btn btn-primary">Start a project like this <Arrow /></Link>
          {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">Visit the live site</a>}
        </div>
        {next.slug !== p.slug && <Link href={`/work/${next.slug}`} className="group mt-24 block border-t border-line pt-10"><span className="text-muted">Next project</span><span className="mt-2 block font-display text-[clamp(2.5rem,7vw,6rem)] font-medium leading-none tracking-tight transition-colors group-hover:text-ember">{next.title}</span></Link>}
      </div>
    </article>
  );
}
