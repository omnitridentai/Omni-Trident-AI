import { ArrowLeft, ArrowRight, ArrowUpRight, LockKeyhole, Plus, RotateCw } from "lucide-react";
import type { Project } from "@/lib/projects";
import { SiteAnchor, siteUrl } from "@/lib/site-url";
import { cn } from "@/lib/utils";

export function BrowserPreview({
  project,
  natural = false,
  priority = false,
}: {
  project: Project;
  natural?: boolean;
  priority?: boolean;
}) {
  const domain = new URL(project.liveUrl).hostname.replace(/^www\./, "");
  return (
    <figure
      className={cn("ota-browser-frame", !natural && "ota-project-preview")}
      data-natural={natural}
    >
      <div className="ota-browser-tabs" aria-hidden="true">
        <span className="ota-browser-lights">
          <i />
          <i />
          <i />
        </span>
        <span className="ota-browser-tab">
          <span>{project.name.slice(0, 1)}</span>
          {project.name}
        </span>
        <Plus className="size-3" />
      </div>
      <div className="ota-browser-toolbar">
        <span className="ota-browser-history" aria-hidden="true">
          <ArrowLeft />
          <ArrowRight />
          <RotateCw />
        </span>
        <span className="ota-browser-address">
          <LockKeyhole aria-hidden="true" />
          https://{domain}
        </span>
        <SiteAnchor
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${project.name} website in a new tab`}
        >
          <ArrowUpRight className="size-3.5" />
        </SiteAnchor>
      </div>
      <div className="ota-browser-screen">
        <img
          src={siteUrl(project.screenshot)}
          alt={`Complete ${project.name} website screenshot`}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
        />
      </div>
    </figure>
  );
}
