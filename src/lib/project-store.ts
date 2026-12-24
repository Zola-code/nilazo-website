import "server-only";
import { cache } from "react";
import { db, hasDb } from "./db";
import { withDemos, type Project } from "./projects";

export type ProjectRow = {
  id: string; slug: string; title: string; industry: string; summary: string; challenge: string; solution: string;
  services: string[]; technology: string[]; image_url: string | null; live_url: string | null; published: boolean; sort: number;
};
const toProject = (r: ProjectRow): Project => ({ slug: r.slug, title: r.title, industry: r.industry, summary: r.summary, challenge: r.challenge, solution: r.solution, services: r.services, technology: r.technology, imageUrl: r.image_url, liveUrl: r.live_url, demo: false });

export const getProjects = cache(async (): Promise<Project[]> => {
  let real: Project[] = [];
  if (hasDb()) {
    try {
      const { rows } = await db().query<ProjectRow>("select * from projects where published order by sort, created_at desc");
      real = rows.map(toProject);
    } catch (e) {
      console.error("Could not load projects, showing demonstrations", e);
    }
  }
  return withDemos(real);
});

export async function getProject(slug: string) {
  return (await getProjects()).find((p) => p.slug === slug) ?? null;
}
