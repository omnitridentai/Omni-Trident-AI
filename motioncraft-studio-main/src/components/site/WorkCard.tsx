import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/projects";
import { SiteAnchor } from "@/lib/site-url";
import { BrowserPreview } from "./BrowserPreview";

export function WorkCard({ project }: { project: Project }) {
  return (
    <div className="ota-project-card">
      <div className="ota-project-copy">
        <div className="ota-project-category">
          <span>{project.sector}</span>
          <span className="ota-project-status">
            <i />
            {project.status}
          </span>
        </div>
        <h3>{project.name}</h3>
        <p className="ota-project-description">{project.description}</p>
        <ul className="ota-project-services" aria-label="Scope">
          {project.services.map((service) => (
            <li key={service}>{service}</li>
          ))}
        </ul>
        <div className="ota-project-actions">
          <SiteAnchor
            className="ota-project-visit"
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Visit website <ArrowUpRight className="size-4" />
            <span className="sr-only">for {project.name} (opens in a new tab)</span>
          </SiteAnchor>
          <SiteAnchor className="ota-project-details" href={`/work/${project.slug}`}>
            View work <ArrowRight className="size-4" />
            <span className="sr-only">for {project.name}</span>
          </SiteAnchor>
        </div>
      </div>
      <BrowserPreview project={project} />
    </div>
  );
}
