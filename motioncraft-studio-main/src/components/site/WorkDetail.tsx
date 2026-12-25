import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/projects";
import { SiteAnchor } from "@/lib/site-url";
import { cn } from "@/lib/utils";
import { DetailShell } from "./DetailShell";
import { BrowserPreview } from "./BrowserPreview";
import { CtaLink, Reveal, SectionLabel, SHELL } from "./ui";

export function WorkDetail({ project }: { project: Project }) {
  return (
    <DetailShell>
      <header className={cn(SHELL, "py-12 lg:py-20")}>
        <nav className="ota-breadcrumb" aria-label="Breadcrumb">
          <SiteAnchor href="/">Home</SiteAnchor>
          <span>/</span>
          <SiteAnchor href="/work">Work</SiteAnchor>
          <span>/</span>
          <span>{project.name}</span>
        </nav>
        <p className="eyebrow mt-12 text-grey">
          {project.sector} · {project.status}
        </p>
        <h1 className="mt-6 text-[clamp(2.8rem,7vw,7rem)] leading-none font-bold tracking-[-0.055em] text-navy">
          {project.name}
          <span className="text-gold">.</span>
        </h1>
        <p className="mt-7 max-w-2xl text-lg leading-relaxed text-slate/75">{project.summary}</p>
        <SiteAnchor
          className="mt-8 inline-flex items-center gap-4 rounded-full bg-navy px-6 py-4 text-sm font-semibold text-cloud hover:bg-gold hover:text-navy"
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Visit website <ArrowUpRight className="size-4" />
          <span className="sr-only">(opens in a new tab)</span>
        </SiteAnchor>
      </header>
      <div className={cn(SHELL, "pb-14")}>
        <BrowserPreview project={project} natural priority />
      </div>
      <section className={cn(SHELL, "ota-detail-row")}>
        <div>
          <SectionLabel index="01">Scope</SectionLabel>
          <ul className="mt-8 grid gap-4 text-sm text-navy">
            {project.services.map((service) => (
              <li key={service}>{service}</li>
            ))}
          </ul>
        </div>
        <Reveal>
          <h2>About the work</h2>
          <p>{project.description}</p>
          {project.details.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <div className="mt-10">
            <CtaLink href="/contact">Discuss similar work</CtaLink>
          </div>
        </Reveal>
      </section>
    </DetailShell>
  );
}
