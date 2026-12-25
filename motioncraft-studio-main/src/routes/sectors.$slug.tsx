import { createFileRoute, notFound } from "@tanstack/react-router";
import { sectors } from "@/lib/company-content";
import { SiteAnchor } from "@/lib/site-url";
import { DetailShell } from "@/components/site/DetailShell";
import { PageIntro } from "@/components/site/PageIntro";
import { CtaLink, SectionLabel, SHELL } from "@/components/site/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/sectors/$slug")({
  loader: ({ params }) => {
    const sector = sectors.find((item) => item.slug === params.slug);
    if (!sector) throw notFound();
    return sector;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.name || "Sector"} | OmniTridentAi` },
      {
        name: "description",
        content: loaderData?.copy || "Domain intelligence from OmniTridentAi.",
      },
    ],
  }),
  component: SectorDetail,
});
function SectorDetail() {
  const sector = Route.useLoaderData();
  return (
    <DetailShell>
      <PageIntro
        label={sector.name}
        eyebrow={sector.label}
        title={sector.name}
        description={sector.copy}
      >
        <CtaLink href={`/contact?interest=${encodeURIComponent(sector.name)}`}>
          Discuss your operating context
        </CtaLink>
      </PageIntro>
      <section className={cn(SHELL, "ota-page-section")}>
        <SectionLabel index="01">Areas to explore</SectionLabel>
        <div className="ota-page-use-cases">
          {sector.useCases.map((useCase, index) => (
            <article key={useCase}>
              <span className="eyebrow">0{index + 1}</span>
              <h2>{useCase}</h2>
            </article>
          ))}
        </div>
      </section>
      <section className={cn(SHELL, "ota-detail-row")}>
        <SectionLabel index="02">Domain context</SectionLabel>
        <div>
          <h2>{sector.context}</h2>
          <p>
            Useful intelligence starts with the decisions, workflows and people in your
            organization. We define the operational question and the evidence needed to judge an
            improvement before shaping the system.
          </p>
          <p>
            Cloud foundations, applied models and domain knowledge are designed together, with
            security, governance and human review built into the work.
          </p>
          <div className="ota-page-inline-links">
            <SiteAnchor href="/architecture">Explore the architecture →</SiteAnchor>
            <SiteAnchor href="/approach">How we work →</SiteAnchor>
          </div>
        </div>
      </section>
      <section className={cn(SHELL, "ota-page-outro")}>
        <h2>{sector.label}</h2>
        <CtaLink href="/sectors">All sectors</CtaLink>
      </section>
    </DetailShell>
  );
}
