import { SiteAnchor } from "@/lib/site-url";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Lines, Reveal, SectionLabel, SHELL } from "./ui";
import { Capabilities } from "./Capabilities";

const ITEMS = [
  {
    name: "Healthcare AI Solutions",
    body: "Clinical decision support, hospital workflow intelligence and diagnostic data platforms.",
  },
  {
    name: "Predictive Enterprise Analytics",
    body: "Fragmented legacy data turned into forecasts leaders can act on.",
  },
  {
    name: "Intelligent Automation",
    body: "Slow manual workflows re-engineered into governed, auditable systems.",
  },
  {
    name: "Sovereign Cloud Platforms",
    body: "Secure, sovereign-ready infrastructure for public and regulated institutions.",
  },
  {
    name: "Smart Infrastructure Telemetry",
    body: "IoT-integrated cloud intelligence and digital twins for townships and mobility networks.",
  },
  {
    name: "Custom AI Engineering",
    body: "Models designed, deployed and scaled around one specific operational question.",
  },
];

export function Solutions() {
  return (
    <section id="solutions" className="bg-background py-28 lg:py-40">
      <div className={cn(SHELL, "grid gap-10 lg:grid-cols-12")}>
        <div className="lg:col-span-3">
          <SectionLabel index="03">Solutions</SectionLabel>
        </div>
        <h2 className="text-[clamp(2.2rem,5.4vw,5rem)] leading-[0.98] font-bold tracking-[-0.05em] text-navy lg:col-span-9">
          <Lines lines={["Beyond algorithms.", "Built for outcomes."]} />
        </h2>
      </div>

      <ul className={cn(SHELL, "mt-16 lg:mt-24")}>
        {ITEMS.map((item, i) => (
          <li key={item.name}>
            <Reveal delay={i * 0.04}>
              <SiteAnchor
                href="#contact"
                className="group relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-5 overflow-hidden border-t border-rule py-7 last:border-b lg:grid-cols-12 lg:gap-x-10 lg:py-9"
              >
                <span className="absolute inset-0 origin-bottom scale-y-0 bg-navy transition-transform duration-500 ease-out group-hover:scale-y-100" />
                <span className="relative pl-2 text-xs font-semibold text-grey tabular-nums transition-colors duration-300 group-hover:text-gold lg:col-span-1 lg:pl-5">
                  0{i + 1}
                </span>
                <span className="relative min-w-0 text-[clamp(1.35rem,3.2vw,2.75rem)] leading-tight font-semibold tracking-[-0.04em] text-navy transition-[color,translate] duration-500 group-hover:translate-x-3 group-hover:text-cloud lg:col-span-6">
                  {item.name}
                </span>
                <span className="relative col-span-2 col-start-2 row-start-2 mt-2 text-sm leading-relaxed text-slate/75 transition-colors duration-300 group-hover:text-cloud/75 lg:col-span-4 lg:col-start-auto lg:row-start-auto lg:mt-0">
                  {item.body}
                </span>
                <span className="relative mr-2 grid size-10 shrink-0 place-items-center justify-self-end rounded-full border border-navy/20 text-navy transition-all duration-500 group-hover:rotate-45 group-hover:border-gold group-hover:bg-gold group-hover:text-navy-deep lg:col-span-1 lg:mr-5 lg:size-12">
                  <ArrowUpRight className="size-4" />
                </span>
              </SiteAnchor>
            </Reveal>
          </li>
        ))}
      </ul>
      <div className={SHELL}>
        <Capabilities />
      </div>
    </section>
  );
}
