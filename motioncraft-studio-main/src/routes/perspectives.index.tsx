import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Layers, Circle, Boxes } from "lucide-react";
import { notes } from "@/lib/company-content";
import { SiteAnchor } from "@/lib/site-url";
import { DetailShell } from "@/components/site/DetailShell";
import { PageIntro } from "@/components/site/PageIntro";
import { SHELL } from "@/components/site/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/perspectives/")({
  head: () => ({
    meta: [
      { title: "Perspectives | OmniTridentAi" },
      {
        name: "description",
        content:
          "Notes on enterprise architecture, human-centered intelligence and progress across the HAMS Group ecosystem.",
      },
    ],
  }),
  component: PerspectivesPage,
});
function PerspectivesPage() {
  const icons = [Layers, Circle, Boxes];
  return (
    <DetailShell>
      <PageIntro
        label="Perspectives"
        eyebrow="Thinking that moves us forward"
        title="A clearer view of what comes next"
        description="Notes on architecture, people and the practical work of turning enterprise ideas into useful intelligence."
      />
      <section className={cn(SHELL, "ota-page-notes")} aria-label="Perspectives">
        {notes.map((note, index) => {
          const Icon = icons[index] || Layers;
          return (
            <article key={note.slug}>
              <SiteAnchor href={`/perspectives/${note.slug}`}>
                <div className={`ota-perspective-art ota-perspective-art-${index}`}>
                  <Icon aria-hidden="true" className="size-28" strokeWidth={0.7} />
                  <ArrowUpRight className="absolute right-6 bottom-6 size-5" />
                </div>
                <p className="eyebrow">{note.category}</p>
                <h2>{note.title}</h2>
                <p>{note.summary}</p>
                <span>
                  Read perspective <ArrowUpRight className="size-4" />
                </span>
              </SiteAnchor>
            </article>
          );
        })}
      </section>
    </DetailShell>
  );
}
