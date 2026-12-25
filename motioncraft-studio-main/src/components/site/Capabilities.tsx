import { SiteAnchor } from "@/lib/site-url";
import { ArrowUpRight } from "lucide-react";
import { solutions } from "@/lib/company-content";
import { Reveal, SectionLabel, SHELL } from "./ui";
import { cn } from "@/lib/utils";

/** New detail destinations complement the six original solution rows. */
export function Capabilities() {
  return (
    <section id="capabilities" className="ota-screen-section bg-background">
      <div className={SHELL}>
        <SectionLabel index="03">Explore our capabilities</SectionLabel>
      </div>
      <div
        className={cn(SHELL, "ota-capability-links ota-mobile-rail grid gap-4 md:grid-cols-3")}
        tabIndex={0}
        role="region"
        aria-label="Capabilities. On small screens, swipe or use the arrow keys to explore."
      >
        {solutions.map((s) => (
          <Reveal key={s.slug}>
            <SiteAnchor
              href={`/solutions/${s.slug}`}
              className="group flex h-full flex-col border border-rule bg-card p-7 transition-colors hover:border-gold"
            >
              <p className="eyebrow text-grey">Capability {s.number}</p>
              <h3 className="mt-6 text-2xl font-semibold tracking-tight text-navy">{s.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate/75">{s.short}</p>
              <span className="mt-7 inline-flex items-center gap-4 text-xs font-semibold text-navy">
                Explore capability
                <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </SiteAnchor>
          </Reveal>
        ))}
      </div>
      <p className={cn(SHELL, "ota-rail-hint")}>Swipe or use arrow keys to explore →</p>
    </section>
  );
}
