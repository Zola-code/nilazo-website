import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/project-store";
import { site } from "@/lib/site";
export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  return ["", "/privacy", "/terms", ...projects.map((p) => `/work/${p.slug}`)].map((p) => ({ url: site.url + p, priority: p ? 0.5 : 1 }));
}
