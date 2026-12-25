import { SiteAnchor } from "@/lib/site-url";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { solutions } from "@/lib/company-content";
import { DetailShell } from "@/components/site/DetailShell";
import { CtaLink, Reveal, SectionLabel, SHELL } from "@/components/site/ui";
import { Emblem } from "@/components/site/Emblem";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/solutions/$slug")({
  loader: ({ params }) => {
    const solution = solutions.find((s) => s.slug === params.slug);
    if (!solution) throw notFound();
    return solution;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title || "Solution"} | OmniTridentAi` },
      {
        name: "description",
        content: loaderData?.description || "Applied enterprise intelligence from OmniTridentAi.",
      },
    ],
  }),
  component: SolutionDetail,
});
function SolutionDetail() {
  const s = Route.useLoaderData();
  return (
    <DetailShell>
      <header className={cn(SHELL, "py-14 lg:py-24")}>
        <nav className="ota-breadcrumb" aria-label="Breadcrumb">
          <SiteAnchor href="/">Home</SiteAnchor>
          <span>/</span>
          <SiteAnchor href="/#capabilities">Capabilities</SiteAnchor>
          <span>/</span>
          <span>{s.title}</span>
        </nav>
        <p className="eyebrow mt-14 text-grey">{s.number} / Our capabilities</p>
        <h1 className="mt-6 text-[clamp(3rem,8vw,7.5rem)] leading-none font-bold tracking-[-0.06em] text-navy">
          {s.title}
          <span className="text-gold">.</span>
        </h1>
        <p className="mt-8 max-w-2xl text-lg leading-relaxed text-slate/75">{s.description}</p>
        <ul className="mt-8 flex flex-wrap gap-3">
          {s.tags.map((t) => (
            <li key={t} className="rounded-full border border-rule px-4 py-2 text-xs text-navy">
              {t}
            </li>
          ))}
        </ul>
        <div className="mt-10">
          <CtaLink href={`/contact?interest=${encodeURIComponent(s.title)}`}>
            Discuss your challenge
          </CtaLink>
        </div>
      </header>
      <section className={cn(SHELL, "ota-detail-row")}>
        <SectionLabel index="01">Business problem</SectionLabel>
        <Reveal>
          <h2>{s.problem}</h2>
          <p>{s.problemCopy}</p>
        </Reveal>
      </section>
      <section className="bg-navy py-20 text-cloud lg:py-28">
        <div className={cn(SHELL, "grid items-center gap-16 lg:grid-cols-2")}>
          <Reveal>
            <SectionLabel index="02" dark>
              Intelligence architecture
            </SectionLabel>
            <h2 className="mt-7 text-4xl leading-tight font-bold tracking-[-0.045em] lg:text-5xl">
              {s.architecture}
            </h2>
            <ol className="mt-10">
              {s.layers.map((l, i) => (
                <li className="flex gap-5 border-t border-cloud/20 py-5 text-sm" key={l}>
                  <span className="text-gold">0{i + 1}</span>
                  {l}
                </li>
              ))}
            </ol>
          </Reveal>
          <Emblem instant signals className="mx-auto w-full max-w-sm text-cloud" />
        </div>
      </section>
      <section className={cn(SHELL, "ota-detail-row")}>
        <SectionLabel index="03">Validation & deployed proof</SectionLabel>
        <Reveal>
          <h2>{s.outcome}</h2>
          <p>{s.outcomeCopy}</p>
          <p>
            Specific outcomes are measured against an agreed baseline within your operating context.
          </p>
          <div className="mt-10">
            <CtaLink href={`/contact?interest=${encodeURIComponent(s.title)}`}>
              Define your success measures
            </CtaLink>
          </div>
        </Reveal>
      </section>
    </DetailShell>
  );
}
