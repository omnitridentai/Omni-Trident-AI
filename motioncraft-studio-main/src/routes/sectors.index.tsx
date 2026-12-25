import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, HeartPulse, Building2, Route as Mobility, Landmark } from "lucide-react";
import { sectors } from "@/lib/company-content";
import { SiteAnchor } from "@/lib/site-url";
import { DetailShell } from "@/components/site/DetailShell";
import { PageIntro } from "@/components/site/PageIntro";
import { SHELL } from "@/components/site/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/sectors/")({
  head: () => ({
    meta: [
      { title: "Sectors | OmniTridentAi" },
      {
        name: "description",
        content:
          "Applied intelligence for healthcare, enterprise, mobility, infrastructure and public services.",
      },
    ],
  }),
  component: SectorsPage,
});
function SectorsPage() {
  const icons = [HeartPulse, Building2, Mobility, Landmark];
  return (
    <DetailShell>
      <PageIntro
        label="Sectors"
        eyebrow="Who we serve"
        title="Built around your world"
        description="Healthcare, enterprise, mobility and public institutions face different operational questions. Our work brings cloud, applied intelligence and domain knowledge together around the people who use it."
      />
      <section className={cn(SHELL, "ota-page-sector-grid")} aria-label="Explore our sectors">
        {sectors.map((sector, index) => {
          const Icon = icons[index] || Landmark;
          return (
            <SiteAnchor
              key={sector.slug}
              className="ota-page-sector-card"
              href={`/sectors/${sector.slug}`}
            >
              <Icon className="ota-page-sector-icon" strokeWidth={1.2} />
              <p className="eyebrow">{sector.context}</p>
              <h2>{sector.name}</h2>
              <p>{sector.copy}</p>
              <span>
                Explore sector <ArrowUpRight className="size-4" />
              </span>
            </SiteAnchor>
          );
        })}
      </section>
    </DetailShell>
  );
}
