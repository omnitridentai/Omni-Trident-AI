import { notes, sectors, solutions } from "@/lib/company-content";
import { projects } from "@/lib/projects";
import { navigationLinks } from "@/lib/navigation";

export const navigationGroups = [
  {
    name: "Work",
    title: "Ideas, out in the world.",
    intro: "Explore the digital experiences we’ve built for our partners.",
    overview: "/work",
    items: projects.map((project) => ({
      title: project.name,
      description: project.summary,
      href: `/work/${project.slug}`,
    })),
  },
  {
    name: "Solutions",
    title: "Intelligence, made useful.",
    intro: "Explore our AI, cloud and domain expertise.",
    overview: "/#capabilities",
    items: solutions.map((s) => ({
      title: s.title,
      description: s.short,
      href: `/solutions/${s.slug}`,
    })),
  },
  {
    name: "Sectors",
    title: "Built around your world.",
    intro: "See how we apply intelligence in each sector.",
    overview: "/sectors",
    items: sectors.map((s) => ({
      title: s.name,
      description: s.label,
      href: `/sectors/${s.slug}`,
    })),
  },
  {
    name: "Perspectives",
    title: "Thinking that moves us forward.",
    intro: "Read our perspectives on AI, engineering and the HAMS Group.",
    overview: "/perspectives",
    items: notes.map((n) => ({
      title: n.category,
      description: n.title,
      href: `/perspectives/${n.slug}`,
    })),
  },
  {
    name: "Company",
    title: "OmniTridentAi",
    intro: "A HAMS Group company based in Kathmandu, Nepal.",
    overview: "/approach",
    items: [
      ...navigationLinks
        .filter((link) => link.href === "/architecture" || link.href === "/approach")
        .map((link) => ({ title: link.label, href: link.href })),
      { title: "Book a consultation", href: "/contact" },
    ],
  },
];
