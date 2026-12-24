import { demoProjects } from "@/lib/projects";
export const getProjects = async () => demoProjects;
export const getProject = async (slug: string) => demoProjects.find((p) => p.slug === slug) ?? null;
