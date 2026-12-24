import Link from "next/link";
import type { Project } from "@/lib/projects";
import { Headline } from "../ui/Headline";
import { Arrow } from "../ui/icons";
import { ProjectPreview } from "../mocks/ProjectPreview";

export function Portfolio({ projects }: { projects: Project[] }) {
  const demos = projects.some((p) => p.demo);
  return (
    <section id="portfolio" aria-labelledby="portfolio-title" className="bg-graphite py-24 md:py-40">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12">
          <Headline id="portfolio-title" text="Built With Purpose. Designed for Impact." className="lg:col-span-8" />
          {demos && <p className="lead self-end text-muted lg:col-span-4">Projects marked as demonstrations are concepts we built to show how we work. They are not client projects. Try them, they respond.</p>}
        </div>
        <ul className="mt-16 space-y-24 md:mt-28 md:space-y-40">
          {projects.map((p, i) => (
            <li key={p.slug} className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
              <div className={`min-w-0 lg:col-span-8 ${i % 2 ? "lg:order-2" : ""}`}><ProjectPreview project={p} flip={i % 2 === 1} /></div>
              <div className="lg:col-span-4">
                <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.95rem] text-muted">
                  {p.industry}
                  {p.demo && <span className="rounded-md bg-cyan px-2.5 py-0.5 text-sm font-medium text-charcoal">Demonstration project</span>}
                </p>
                <h3 className="mt-4 text-[clamp(2.2rem,3.6vw,3.5rem)]">{p.title}</h3>
                <p className="mt-4 text-white/80">{p.summary}</p>
                <dl className="mt-7 text-[0.95rem]">
                  <div className="border-t border-line py-3"><dt className="text-sm text-muted">Services delivered</dt><dd>{p.services.join(", ")}</dd></div>
                  <div className="border-t border-line py-3"><dt className="text-sm text-muted">Technology used</dt><dd>{p.technology.join(", ")}</dd></div>
                </dl>
                <Link href={`/work/${p.slug}`} aria-label={`View project: ${p.title}`} className="btn btn-ghost mt-6">View project <Arrow /></Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
