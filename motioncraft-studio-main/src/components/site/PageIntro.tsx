import type { ReactNode } from "react";
import { SiteAnchor } from "@/lib/site-url";
import { cn } from "@/lib/utils";
import { SHELL } from "./ui";

export function PageIntro({
  label,
  eyebrow,
  title,
  description,
  visual,
  children,
}: {
  label: string;
  eyebrow: string;
  title: string;
  description: string;
  visual?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className={cn(SHELL, "ota-page-intro")} data-visual={Boolean(visual)}>
      <div>
        <nav className="ota-breadcrumb" aria-label="Breadcrumb">
          <SiteAnchor href="/">Home</SiteAnchor>
          <span>/</span>
          <span>{label}</span>
        </nav>
        <p className="eyebrow ota-page-eyebrow">{eyebrow}</p>
        <h1>
          {title}
          <span className="text-gold">.</span>
        </h1>
        <p className="ota-page-description">{description}</p>
        {children && <div className="ota-page-intro-actions">{children}</div>}
      </div>
      {visual && (
        <div className="ota-page-intro-art" aria-hidden="true">
          {visual}
        </div>
      )}
    </header>
  );
}
