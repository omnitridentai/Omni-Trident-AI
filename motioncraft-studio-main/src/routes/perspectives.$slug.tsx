import { SiteAnchor } from "@/lib/site-url";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { notes } from "@/lib/company-content";
import { DetailShell } from "@/components/site/DetailShell";
import { CtaLink, Reveal, SHELL } from "@/components/site/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/perspectives/$slug")({
  loader: ({ params }) => {
    const note = notes.find((n) => n.slug === params.slug);
    if (!note) throw notFound();
    return note;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title || "Perspective"} | OmniTridentAi` },
      {
        name: "description",
        content: loaderData?.summary || "Ideas, architecture and applied intelligence.",
      },
    ],
  }),
  component: Perspective,
});
function Perspective() {
  const note = Route.useLoaderData();
  return (
    <DetailShell>
      <header className={cn(SHELL, "py-14 lg:py-24")}>
        <nav className="ota-breadcrumb" aria-label="Breadcrumb">
          <SiteAnchor href="/">Home</SiteAnchor>
          <span>/</span>
          <SiteAnchor href="/#perspectives">Perspectives</SiteAnchor>
        </nav>
        <p className="eyebrow mt-14 text-grey">{note.category} / OmniTridentAi</p>
        <h1 className="mt-7 max-w-5xl text-[clamp(2.6rem,6vw,6rem)] leading-[1.03] font-bold tracking-[-0.055em] text-navy">
          {note.title}
        </h1>
        <p className="mt-8 max-w-2xl text-xl leading-relaxed text-slate/75">{note.summary}</p>
      </header>
      <article className="ota-article-body">
        {note.paragraphs.map((p) => (
          <Reveal key={p}>
            <p>{p}</p>
          </Reveal>
        ))}
        <div className="mt-12">
          <CtaLink href="/#perspectives">All perspectives</CtaLink>
        </div>
      </article>
    </DetailShell>
  );
}
