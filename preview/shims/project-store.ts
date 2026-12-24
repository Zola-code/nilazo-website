import { withDemos } from "@/lib/projects";
export const getProjects = async () => withDemos();
export const getProject = async (slug: string) => withDemos().find((p) => p.slug === slug) ?? null;
