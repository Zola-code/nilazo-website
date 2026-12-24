import type { Glyph } from "./glyphs";

export type ServiceId = "website" | "ecommerce" | "ai" | "marketing" | "management" | "software";

export type Service = {
  id: ServiceId;
  number: string;
  title: string;
  short: string;
  description: string;
  includes: string[];
  model: string;
  /** Services this one feeds or depends on, shown in the ecosystem scene. */
  connects: ServiceId[];
  together: string;
  /** Value used by the enquiry form. */
  formValue: string;
};

export const services: Service[] = [
  {
    id: "website",
    number: "01",
    title: "Website Development",
    short: "Websites",
    description:
      "We design and develop beautiful, responsive, high-performance websites that establish powerful digital identities.",
    includes: ["Business websites", "Corporate websites", "Portfolio websites", "Landing pages", "Custom web applications", "Website redesigns"],
    model: "Once-off development fee",
    connects: ["marketing", "management", "ecommerce"],
    together: "Your website is where marketing sends people, where the store lives, and what our management team keeps fast and secure.",
    formValue: "Website Development",
  },
  {
    id: "ecommerce",
    number: "02",
    title: "E-commerce Solutions",
    short: "E-commerce",
    description: "We build online shopping experiences that help businesses sell products and services digitally.",
    includes: ["Online stores", "Payment gateway integration", "Product management", "Inventory systems", "Order management", "Customer dashboards"],
    model: "Setup fee and recurring maintenance",
    connects: ["website", "software", "marketing"],
    together: "The store takes the order, custom software moves the stock, and marketing brings the customer back.",
    formValue: "E-commerce",
  },
  {
    id: "ai",
    number: "03",
    title: "AI Business Systems",
    short: "AI systems",
    description: "We develop intelligent business systems that automate operations and improve decision-making.",
    includes: ["AI-powered business assistants", "AI customer support", "Business intelligence dashboards", "AI document processing", "Intelligent reporting", "Custom AI agents"],
    model: "Implementation fee and monthly subscription",
    connects: ["software", "website", "ecommerce"],
    together: "AI reads from your software, answers customers on your website, and spots patterns in your store's orders.",
    formValue: "AI Business Systems",
  },
  {
    id: "marketing",
    number: "04",
    title: "Digital Marketing",
    short: "Marketing",
    description: "We help businesses attract customers, improve visibility and generate more opportunities.",
    includes: ["Search engine optimisation", "Social media management", "Paid advertising", "Content strategy", "Brand positioning", "Lead generation"],
    model: "Monthly retainer and campaign fees",
    connects: ["website", "ecommerce", "ai"],
    together: "Campaigns land on pages built to convert, and AI reporting shows which ones earned their budget.",
    formValue: "Digital Marketing",
  },
  {
    id: "management",
    number: "05",
    title: "Website Management",
    short: "Management",
    description: "We keep business websites secure, updated, optimised and performing efficiently.",
    includes: ["Website maintenance", "Hosting management", "Security monitoring", "Backups", "Performance optimisation", "Technical support"],
    model: "Monthly recurring subscription",
    connects: ["website", "ecommerce", "software"],
    together: "One team watches everything we launch, so the website, the store and the software stay online and up to date.",
    formValue: "Website Management",
  },
  {
    id: "software",
    number: "06",
    title: "Custom Business Software",
    short: "Software",
    description: "We engineer digital platforms that solve specific business challenges.",
    includes: ["Custom CRM systems", "Business management software", "Booking platforms", "SaaS applications", "Internal management systems", "API integrations"],
    model: "Development fee and recurring software subscription",
    connects: ["ai", "ecommerce", "management"],
    together: "Your own platform becomes the source of truth that AI, orders and support all work from.",
    formValue: "Custom Software",
  },
];

export const formServices = [...services.map((s) => s.formValue), "Multiple Services"] as const;

export const capabilities: { label: string; icon: Glyph }[] = [
  { label: "Digital Strategy", icon: "chart" },
  { label: "Web Development", icon: "globe" },
  { label: "AI Solutions", icon: "chat" },
  { label: "Business Automation", icon: "gear" },
  { label: "Digital Marketing", icon: "search" },
  { label: "Software Engineering", icon: "code" },
];

export const principles = [
  { title: "Innovation", text: "We embrace emerging technologies to create better possibilities.", stage: "The idea" },
  { title: "Intelligence", text: "We use data, automation and AI to make businesses smarter.", stage: "The system" },
  { title: "Impact", text: "We build solutions designed to deliver meaningful business outcomes.", stage: "The ecosystem" },
];

export const processSteps: { title: string; text: string; icon: Glyph }[] = [
  { title: "Discover", icon: "search", text: "We understand your business, objectives, challenges and opportunities." },
  { title: "Strategise", icon: "chart", text: "We develop a clear digital strategy and identify the right technology." },
  { title: "Design", icon: "pen", text: "We create intuitive interfaces and exceptional digital experiences." },
  { title: "Develop", icon: "code", text: "We engineer, integrate and build your digital solution." },
  { title: "Launch", icon: "rocket", text: "We test, optimise and deploy your solution." },
  { title: "Grow", icon: "users", text: "We provide ongoing support, improvements and opportunities for growth." },
];

export const stack = [
  { layer: "Frontend", items: ["React", "Next.js", "TypeScript", "Tailwind CSS"], note: "What your customers see and touch." },
  { layer: "AI and Automation", items: ["OpenAI APIs", "AI agents", "Workflow automation"], note: "The layer that answers, sorts and decides." },
  { layer: "Backend", items: ["Node.js", "Python", "Django", "FastAPI"], note: "Business rules, integrations and security." },
  { layer: "Database", items: ["PostgreSQL", "Supabase", "MongoDB"], note: "Where your information lives safely." },
  { layer: "Infrastructure", items: ["Vercel", "AWS", "Docker", "GitHub"], note: "Hosting, delivery and version control." },
];

export const reasons = [
  { title: "Solutions tailored to your business", text: "We start from how you work today and build around it, not from a template." },
  { title: "Modern and scalable technology", text: "Proven, widely supported tools, so what we build can grow with you." },
  { title: "AI-driven innovation", text: "We add AI where it removes real work, and say so when it would not." },
  { title: "Exceptional user experiences", text: "Interfaces people understand the first time, on any device." },
  { title: "Business-focused development", text: "Every feature is tied to an outcome you care about." },
  { title: "Long-term technical support", text: "We stay after launch to maintain, secure and improve." },
];

export const engagements = [
  {
    name: "Starter",
    for: "For individuals, startups and small businesses establishing their digital presence.",
    fits: ["Business or portfolio website", "Landing pages", "Essential search optimisation", "Launch support"],
  },
  {
    name: "Growth",
    for: "For growing businesses that need advanced websites, automation and digital marketing.",
    fits: ["Advanced website or online store", "Workflow automation", "Ongoing digital marketing", "Website management"],
  },
  {
    name: "Enterprise",
    for: "For organisations requiring custom software, integrations, AI systems and comprehensive digital transformation.",
    fits: ["Custom software and SaaS platforms", "AI systems and agents", "API and system integrations", "Digital transformation roadmap"],
  },
];

export const faqs = [
  { q: "What services does Nilazo offer?", a: "Six core services: website development, e-commerce solutions, AI business systems, digital marketing, website management and custom business software. You can use one on its own or combine several into a single solution." },
  { q: "How does the development process work?", a: "We work in six steps: discover, strategise, design, develop, launch and grow. You approve the direction at each step before we move to the next, and support can continue after launch." },
  { q: "How much does a website cost?", a: "It depends on the number of pages, the features and the integrations you need. We don't publish a fixed price because a landing page and an online store are very different projects. Send us your requirements and we'll prepare a custom quote." },
  { q: "Can Nilazo build custom business software?", a: "Yes. We build CRM systems, booking platforms, internal management systems, SaaS applications and API integrations, designed around the way your business already operates." },
  { q: "Do you offer monthly website maintenance?", a: "Yes. Website management is a monthly subscription covering updates, hosting management, security monitoring, backups, performance optimisation and technical support." },
  { q: "Can you integrate AI into an existing business?", a: "Yes. We begin with the tasks that take up the most time, such as customer questions, document processing or reporting, then connect AI to the tools you already use where possible." },
  { q: "Do you work with international clients?", a: "Yes. We are a proudly African agency set up to work remotely with clients around the world, with meetings and handovers handled online." },
  { q: "How can I start a project?", a: "Complete the enquiry form on this page with a short description of what you need. We'll review it and reply to arrange a discovery conversation." },
];

export const nav = [
  { label: "About", href: "/#about" },
  { label: "Services", href: "/#services" },
  { label: "Portfolio", href: "/#portfolio" },
  { label: "Process", href: "/#process" },
  { label: "Contact", href: "/#contact" },
];
