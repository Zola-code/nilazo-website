import type { Project } from "@/lib/projects";
import { About } from "./sections/About";
import { Capabilities } from "./sections/Capabilities";
import { Contact } from "./sections/Contact";
import { Ecosystem } from "./sections/Ecosystem";
import { Engagement } from "./sections/Engagement";
import { Faq } from "./sections/Faq";
import { Hero } from "./sections/Hero";
import { Portfolio } from "./sections/Portfolio";
import { Process } from "./sections/Process";
import { Services } from "./sections/Services";
import { Stack } from "./sections/Stack";
import { Why } from "./sections/Why";

export function HomePage({ projects }: { projects: Project[] }) {
  return (
    <>
      <Hero />
      <Capabilities />
      <About />
      <Services />
      <Ecosystem />
      <Process />
      <Portfolio projects={projects} />
      <Stack />
      <Why />
      <Engagement />
      <Faq />
      <Contact />
    </>
  );
}
