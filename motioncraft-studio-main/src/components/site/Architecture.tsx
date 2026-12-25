import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { SiteAnchor } from "@/lib/site-url";
import { Emblem } from "./Emblem";
import { EASE } from "./motion";
import { SectionLabel, SHELL } from "./ui";

import { architecturePillars as STEPS } from "@/lib/site-pages";

export function Architecture() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) =>
    setActive(Math.min(STEPS.length - 1, Math.floor(v * STEPS.length))),
  );
  const rotate = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const step = STEPS[active] ?? STEPS[0];

  return (
    <section id="architecture" ref={ref} className="relative h-[340vh] bg-navy text-cloud">
      <div className="ota-architecture-pinned ota-pinned-screen sticky top-0 flex flex-col overflow-hidden">
        <div className="grid-lines-dark absolute inset-0" />
        <div className={cn(SHELL, "ota-architecture-content relative flex flex-1 flex-col")}>
          <div className="ota-architecture-heading flex items-end justify-between gap-6">
            <div>
              <SectionLabel index="02" dark>
                Our technology
              </SectionLabel>
              <h2 className="mt-5 text-[clamp(1.8rem,4vw,3.5rem)] leading-[1.02] font-bold tracking-[-0.045em]">
                The Trident Intelligence Architecture
                <span className="align-super text-[0.4em] text-gold">™</span>
              </h2>
            </div>
            <div className="text-right text-sm font-semibold tabular-nums">
              <span className="text-3xl tracking-[-0.04em] text-gold">0{active + 1}</span>
              <span className="text-cloud/40"> / 0{STEPS.length}</span>
            </div>
          </div>

          <div className="ota-architecture-grid grid flex-1 items-center">
            <div className="ota-architecture-emblem relative mx-auto aspect-square w-full">
              <motion.svg
                aria-hidden="true"
                viewBox="0 0 1000 1000"
                fill="none"
                className="absolute -inset-[14%] size-[128%]"
                style={{ rotate }}
              >
                <circle cx="500" cy="500" r="430" stroke="var(--cloud)" strokeOpacity="0.1" />
                <circle cx="500" cy="500" r="490" stroke="var(--cloud)" strokeOpacity="0.06" />
                <circle
                  cx="500"
                  cy="500"
                  r="430"
                  stroke="var(--gold)"
                  strokeWidth="2"
                  strokeDasharray="300 2402"
                />
                <circle cx="930" cy="500" r="7" fill="var(--gold)" />
              </motion.svg>
              <Emblem instant highlight={active} signals className="relative w-full text-cloud" />
            </div>

            <div className="ota-architecture-detail relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -30 }}
                  transition={{ duration: 0.5, ease: EASE }}
                >
                  <p className="eyebrow text-gold">Prong 0{active + 1}</p>
                  <h3 className="mt-4 text-[clamp(2rem,5vw,4.5rem)] leading-[0.98] font-bold tracking-[-0.05em]">
                    {step?.name}
                  </h3>
                  <p className="mt-5 text-lg font-medium text-cloud lg:text-2xl lg:tracking-[-0.02em]">
                    {step?.line}
                  </p>
                  <p className="mt-4 max-w-lg text-[0.95rem] leading-relaxed text-cloud/70">
                    {step?.body}
                  </p>
                  <ul className="mt-6 hidden flex-wrap gap-2 sm:flex">
                    {step?.tags.map((t) => (
                      <li
                        key={t}
                        className="rounded-full border border-cloud/20 px-4 py-1.5 text-xs font-medium text-cloud/85"
                      >
                        {t}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="h-px w-full bg-cloud/15">
            <motion.div className="h-px origin-left bg-gold" style={{ scaleX: scrollYProgress }} />
          </div>
        </div>
      </div>
      <div className={cn(SHELL, "ota-architecture-mobile ota-screen-section")}>
        <div>
          <SectionLabel index="02" dark>
            Our technology
          </SectionLabel>
          <h2>
            The Trident Intelligence Architecture<span className="text-gold">™</span>
          </h2>
        </div>
        <div
          className="ota-mobile-rail"
          tabIndex={0}
          role="region"
          aria-label="Our architecture. Swipe or use the arrow keys to explore the three prongs."
        >
          {STEPS.map((pillar, index) => (
            <article key={pillar.name} className="ota-architecture-pillar">
              <div className="ota-architecture-pillar-mark" aria-hidden="true">
                <Emblem instant highlight={index} className="w-full text-cloud" />
              </div>
              <p className="eyebrow text-gold">Prong 0{index + 1}</p>
              <h3>{pillar.name}</h3>
              <p className="ota-architecture-pillar-line">{pillar.line}</p>
              <p>{pillar.body}</p>
              <ul>
                {pillar.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <p className="ota-rail-hint">
          Swipe to explore · <SiteAnchor href="/architecture">View the architecture →</SiteAnchor>
        </p>
      </div>
    </section>
  );
}
