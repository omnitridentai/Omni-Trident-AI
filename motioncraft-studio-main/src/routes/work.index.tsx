import { createFileRoute } from "@tanstack/react-router";
import { projects } from "@/lib/projects";
import { DetailShell } from "@/components/site/DetailShell";
import { PageIntro } from "@/components/site/PageIntro";
import { WorkCard } from "@/components/site/WorkCard";
import { CtaLink, SHELL } from "@/components/site/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/work/")({
  head: () => ({
    meta: [
      { title: "Our work | OmniTridentAi" },
      {
        name: "description",
        content:
          "Selected corporate, mobility and healthcare work from OmniTridentAi across the HAMS Group ecosystem.",
      },
    ],
  }),
  component: WorkPage,
});
function WorkPage() {
  return (
    <DetailShell>
      <PageIntro
        label="Work"
        eyebrow="Selected work"
        title="A closer look at what we build"
        description="Work across the HAMS Group ecosystem, shaped around real customers, useful technology and long-term business value."
      >
        <CtaLink href="/contact">Discuss your next idea</CtaLink>
      </PageIntro>
      <section className={cn(SHELL, "ota-work-list")} aria-label="Selected work">
        {projects.map((project) => (
          <article key={project.slug} aria-label={project.name}>
            <WorkCard project={project} />
          </article>
        ))}
      </section>
    </DetailShell>
  );
}
