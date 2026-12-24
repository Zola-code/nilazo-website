export type MockId = "logistics" | "store" | "assistant" | "booking";

export type Project = {
  slug: string;
  title: string;
  industry: string;
  summary: string;
  challenge: string;
  solution: string;
  services: string[];
  technology: string[];
  demo: boolean;
  mock?: MockId;
  imageUrl?: string | null;
  /** Optional tall picture for phones */
  imageSmall?: string;
  liveUrl?: string | null;
};

/** Real projects kept in code. They come first, without a demonstration label. Pictures go in public/work. */
export const realProjects: Project[] = [
  {
    slug: "zani-eatery",
    title: "Zani Eatery",
    industry: "Restaurant and takeaway",
    summary: "A 3D restaurant website for Zani Eatery in Katlehong, where scrolling builds the burger, pulls it apart and sets the wings over the fire.",
    challenge: "",
    solution: "A scroll-driven website that works like an animated food advert. Visitors see each layer of the burger labelled, choose one, two or three patties, and read the menu with starting prices. Photos of the real food, opening hours, directions, a phone number and links to order on Mr D and Uber Eats are all on the same page.",
    services: ["Website Development"],
    technology: ["Three.js", "JavaScript", "HTML", "CSS"],
    demo: false,
    imageUrl: "/work/zani-eatery.webp",
    imageSmall: "/work/zani-eatery-small.webp",
    liveUrl: "https://claude.ai/artifact/Uj1iBc7xi68a2NdUehXE1q",
  },
];

/** Demonstration projects. These are concepts built to show capability, not client work. */
export const demoProjects: Project[] = [
  {
    slug: "portline-operations",
    title: "Portline",
    industry: "Logistics",
    summary: "An operations platform that shows every container, truck and depot on one live yard map.",
    challenge: "Depot teams often track containers across spreadsheets, phone calls and paper gate logs, so nobody has the full picture at once.",
    solution: "A single yard view with live depot filters, automatic exception flags and a daily summary written by an AI reporting agent.",
    services: ["Custom Business Software", "AI Business Systems"],
    technology: ["Next.js", "TypeScript", "FastAPI", "PostgreSQL", "Docker"],
    demo: true,
    mock: "logistics",
  },
  {
    slug: "sable-and-thread",
    title: "Sable & Thread",
    industry: "Fashion retail",
    summary: "A calm, fast online store where the product takes the whole screen and checkout takes three steps.",
    challenge: "Small clothing labels lose sales when slow templates bury the product and checkout asks for too much.",
    solution: "A lightweight storefront with a persistent bag, stock that updates as orders arrive, and a payment gateway connection.",
    services: ["E-commerce Solutions", "Digital Marketing"],
    technology: ["Next.js", "Tailwind CSS", "Node.js", "Supabase"],
    demo: true,
    mock: "store",
  },
  {
    slug: "relay-assistant",
    title: "Relay",
    industry: "Professional services",
    summary: "A support assistant that answers from company documents and hands over to a person when it should.",
    challenge: "Support teams spend much of the day answering the same questions while complex cases wait in the queue.",
    solution: "An assistant that cites the document behind each answer, drafts replies for review and escalates anything it is unsure of.",
    services: ["AI Business Systems", "Website Development"],
    technology: ["React", "Python", "OpenAI APIs", "PostgreSQL"],
    demo: true,
    mock: "assistant",
  },
  {
    slug: "morningside-bookings",
    title: "Morningside",
    industry: "Health and wellness",
    summary: "A booking platform that lets clients choose a practitioner and a time in under a minute.",
    challenge: "Practices that book by phone lose appointments after hours and spend mornings returning missed calls.",
    solution: "Online scheduling with live availability, automatic reminders and a simple diary for reception.",
    services: ["Custom Business Software", "Website Management"],
    technology: ["Next.js", "TypeScript", "Django", "PostgreSQL"],
    demo: true,
    mock: "booking",
  },
];

/** Real projects first. Demonstrations fill the section until there are four. */
export function withDemos(published: Project[] = []): Project[] {
  const real = [...published, ...realProjects.filter((r) => !published.some((p) => p.slug === r.slug))];
  return [...real, ...demoProjects.filter((d) => !real.some((r) => r.slug === d.slug)).slice(0, Math.max(0, 4 - real.length))];
}
