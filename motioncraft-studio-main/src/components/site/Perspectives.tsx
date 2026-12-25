import { SiteAnchor } from "@/lib/site-url";
import { ArrowUpRight, Layers, Circle, Boxes } from "lucide-react";
import { notes } from "@/lib/company-content";
import { cn } from "@/lib/utils";
import { Lines, Reveal, SectionLabel, SHELL } from "./ui";

export function Perspectives() {
  const icons = [Layers, Circle, Boxes];
  return (
    <section id="perspectives" className="ota-screen-section bg-secondary">
      <div className={cn(SHELL, "grid gap-10 lg:grid-cols-12")}>
        <div className="lg:col-span-3">
          <SectionLabel index="08">Perspectives</SectionLabel>
        </div>
        <h2 className="text-[clamp(2.2rem,5.4vw,5rem)] leading-[0.98] font-bold tracking-[-0.05em] text-navy lg:col-span-9">
          <Lines lines={["Thinking that moves", "us forward."]} />
        </h2>
      </div>
      <div
        className={cn(SHELL, "ota-perspective-grid ota-mobile-rail grid gap-10 md:grid-cols-3")}
        tabIndex={0}
        role="region"
        aria-label="Perspectives. On small screens, swipe or use the arrow keys to explore."
      >
        {notes.map((note, i) => {
          const Art = icons[i] || Layers;
          return (
            <Reveal key={note.slug} delay={i * 0.1}>
              <SiteAnchor
                href={`/perspectives/${note.slug}`}
                className="ota-perspective-card group block"
              >
                <div className={`ota-perspective-art ota-perspective-art-${i}`}>
                  <span className="eyebrow">0{i + 1}</span>
                  <Art
                    aria-hidden="true"
                    strokeWidth={0.6}
                    className="size-28 transition-transform duration-700 group-hover:-rotate-12 group-hover:scale-110"
                  />
                  <ArrowUpRight className="absolute right-6 bottom-6 size-5" />
                </div>
                <p className="eyebrow mt-6 text-grey">{note.category}</p>
                <h3 className="mt-4 text-2xl leading-tight font-semibold tracking-[-0.04em] text-navy lg:text-3xl">
                  {note.title}
                </h3>
                <span className="mt-6 inline-flex items-center gap-4 text-sm font-semibold text-navy">
                  Read perspective
                  <ArrowUpRight className="size-4" />
                </span>
              </SiteAnchor>
            </Reveal>
          );
        })}
      </div>
      <p className={cn(SHELL, "ota-rail-hint")}>Swipe or use arrow keys to explore →</p>
    </section>
  );
}
