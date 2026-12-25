import { createFileRoute } from "@tanstack/react-router";
import { approachSteps, companyValues } from "@/lib/site-pages";
import { DetailShell } from "@/components/site/DetailShell";
import { PageIntro } from "@/components/site/PageIntro";
import { CtaLink, SectionLabel, SHELL } from "@/components/site/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/approach")({
  head: () => ({
    meta: [
      { title: "Our approach | OmniTridentAi" },
      {
        name: "description",
        content:
          "From business problem to intelligence architecture, deployed proof and executive consultation. How OmniTridentAi approaches the work.",
      },
    ],
  }),
  component: ApproachPage,
});
function ApproachPage() {
  return (
    <DetailShell>
      <PageIntro
        label="Approach"
        eyebrow="How we work"
        title="From bold ideas to deployed intelligence"
        description="Begin with a specific operational question. Design the system around it, validate the outcome, and give leadership a clear view of what comes next."
      />
      <section className={cn(SHELL, "ota-page-section")}>
        <SectionLabel index="01">The process</SectionLabel>
        <ol className="ota-page-process">
          {approachSteps.map((step, index) => (
            <li key={step.name}>
              <span className="ota-page-step">0{index + 1}</span>
              <h2>{step.name}</h2>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className={cn(SHELL, "ota-detail-row")}>
        <SectionLabel index="02">What we hold to</SectionLabel>
        <div className="ota-page-values">
          {companyValues.map((value) => (
            <article key={value.name}>
              <h2>{value.name}</h2>
              <p>{value.body}</p>
            </article>
          ))}
        </div>
      </section>
      <section className={cn(SHELL, "ota-page-outro")}>
        <h2>Bring the question you are working on.</h2>
        <CtaLink href="/contact">Book a consultation</CtaLink>
      </section>
    </DetailShell>
  );
}
