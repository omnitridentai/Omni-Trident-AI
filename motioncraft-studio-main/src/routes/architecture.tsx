import { createFileRoute } from "@tanstack/react-router";
import { architecturePillars } from "@/lib/site-pages";
import { DetailShell } from "@/components/site/DetailShell";
import { PageIntro } from "@/components/site/PageIntro";
import { Emblem } from "@/components/site/Emblem";
import { CtaLink, Reveal, SectionLabel, SHELL } from "@/components/site/ui";
import { SiteAnchor } from "@/lib/site-url";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/architecture")({
  head: () => ({
    meta: [
      { title: "The Trident architecture | OmniTridentAi" },
      {
        name: "description",
        content:
          "Cloud infrastructure, applied AI models and operational domain proof, engineered as one system.",
      },
    ],
  }),
  component: ArchitecturePage,
});
function ArchitecturePage() {
  const capabilities = ["cloud-platforms", "enterprise-ai", "domain-intelligence"];
  return (
    <DetailShell>
      <PageIntro
        label="Architecture"
        eyebrow="Our technology"
        title="The Trident architecture"
        description="Cloud infrastructure, applied AI models and operational domain proof, engineered as one system. Each prong gives the others a stronger foundation."
        visual={<Emblem instant signals className="w-full text-navy" />}
      />
      {architecturePillars.map((pillar, index) => (
        <section key={pillar.name} className={cn(SHELL, "ota-detail-row")}>
          <SectionLabel index={`0${index + 1}`}>Prong {index + 1}</SectionLabel>
          <Reveal>
            <h2>{pillar.name}</h2>
            <p className="ota-page-lead">{pillar.line}</p>
            <p>{pillar.body}</p>
            <ul className="ota-page-tags">
              {pillar.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
            <SiteAnchor className="ota-page-text-link" href={`/solutions/${capabilities[index]}`}>
              Explore this capability →
            </SiteAnchor>
          </Reveal>
        </section>
      ))}
      <section className={cn(SHELL, "ota-page-outro")}>
        <h2>Start with the operational question.</h2>
        <CtaLink href="/contact">Explore your architecture</CtaLink>
      </section>
    </DetailShell>
  );
}
