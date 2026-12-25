import { motion, useScroll } from "motion/react";
import { useRef } from "react";
import { cn } from "@/lib/utils";
import { EASE } from "./motion";
import { Lines, Reveal, SectionLabel, SHELL } from "./ui";

import {
  approachSteps as STEPS,
  companyValues as VALUES,
  companyVoice as VOICE,
} from "@/lib/site-pages";

export function Approach() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "end 0.55"] });

  return (
    <>
      <section id="approach" className="ota-screen-section bg-background">
        <div className={cn(SHELL, "grid gap-10 lg:grid-cols-12")}>
          <div className="lg:col-span-3">
            <SectionLabel index="05">Approach</SectionLabel>
          </div>
          <h2 className="text-[clamp(2.2rem,5.4vw,5rem)] leading-[0.98] font-bold tracking-[-0.05em] text-navy lg:col-span-9">
            <Lines lines={["From bold ideas", "to deployed intelligence."]} />
          </h2>
        </div>

        <div ref={ref} className={cn(SHELL, "ota-approach-steps")}>
          <div className="relative hidden h-px bg-rule lg:block">
            <motion.div
              className="absolute inset-0 origin-left bg-gold"
              style={{ scaleX: scrollYProgress }}
            />
          </div>
          <ol
            className="ota-mobile-rail grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8"
            tabIndex={0}
            aria-label="Our approach. On small screens, swipe or use the arrow keys to explore."
          >
            {STEPS.map((s, i) => (
              <li key={s.name}>
                <Reveal delay={i * 0.1} className="relative border-t border-rule pt-8 lg:border-0">
                  <span className="absolute -top-[5px] left-0 hidden size-2.5 rounded-full bg-gold ring-4 ring-background lg:block" />
                  <p className="text-5xl font-bold tracking-[-0.06em] text-navy/15 tabular-nums">
                    0{i + 1}
                  </p>
                  <h3 className="mt-4 text-xl font-bold tracking-[-0.03em] text-navy">{s.name}</h3>
                  <p className="mt-3 text-[0.95rem] leading-relaxed text-slate/75">{s.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
        <p className={cn(SHELL, "ota-rail-hint")}>Swipe or use arrow keys to explore →</p>
      </section>

      <section id="values" className="ota-screen-section bg-background">
        <div className={cn(SHELL, "grid gap-12 lg:grid-cols-12")}>
          <div className="lg:col-span-3">
            <SectionLabel index="06">What we hold to</SectionLabel>
          </div>
          <ul
            className="ota-mobile-rail lg:col-span-9"
            tabIndex={0}
            aria-label="Our values. On small screens, swipe or use the arrow keys to explore."
          >
            {VALUES.map((v, i) => (
              <li key={v.name}>
                <Reveal
                  delay={i * 0.05}
                  className="group grid gap-x-10 gap-y-2 border-t border-rule py-7 last:border-b md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]"
                >
                  <h3 className="flex items-baseline gap-4 text-2xl font-bold tracking-[-0.035em] text-navy lg:text-3xl">
                    <span className="h-px w-0 self-center bg-gold transition-[width] duration-500 group-hover:w-8" />
                    {v.name}
                  </h3>
                  <p className="text-[0.95rem] leading-relaxed text-slate/75">{v.body}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
        <p className={cn(SHELL, "ota-rail-hint")}>Swipe or use arrow keys to explore →</p>
      </section>

      <section id="voice" className="ota-screen-section bg-background">
        <div className={cn(SHELL, "grid gap-12 lg:grid-cols-12")}>
          <div className="lg:col-span-3">
            <SectionLabel index="07">How we speak</SectionLabel>
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-slate/75">
              Like a principal systems architect briefing a board: crisp, evidence-led, calm and
              focused on outcomes.
            </p>
          </div>
          <div
            className="ota-mobile-rail grid gap-5 lg:col-span-9"
            tabIndex={0}
            role="region"
            aria-label="How we speak. On small screens, swipe or use the arrow keys to explore."
          >
            {VOICE.map((v, i) => (
              <Reveal
                key={v.say}
                delay={i * 0.08}
                className="grid gap-px overflow-hidden rounded-sm border border-rule bg-rule md:grid-cols-2"
              >
                <div className="bg-card p-7">
                  <p className="eyebrow text-grey">We avoid</p>
                  <p className="relative mt-3 inline text-lg leading-snug font-medium text-grey">
                    <motion.span
                      className="bg-[linear-gradient(var(--gold),var(--gold))] bg-[position:0_55%] bg-no-repeat"
                      initial={{ backgroundSize: "0% 2px" }}
                      whileInView={{ backgroundSize: "100% 2px" }}
                      viewport={{ once: true, margin: "-15% 0px" }}
                      transition={{ duration: 1.1, ease: EASE, delay: 0.4 + i * 0.08 }}
                    >
                      “{v.avoid}”
                    </motion.span>
                  </p>
                </div>
                <div className="bg-navy p-7 text-cloud">
                  <p className="eyebrow text-gold">We say</p>
                  <p className="mt-3 text-lg leading-snug font-medium">“{v.say}”</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
        <p className={cn(SHELL, "ota-rail-hint")}>Swipe or use arrow keys to explore →</p>
      </section>
    </>
  );
}
