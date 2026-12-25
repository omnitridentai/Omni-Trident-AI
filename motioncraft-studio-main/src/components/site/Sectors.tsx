import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Lines, Reveal, SectionLabel, SHELL } from "./ui";

const SECTORS = [
  {
    name: "Enterprise & Banking Leaders",
    pain: "Fragmented legacy data, slow manual workflows and high risk in AI adoption.",
    value:
      "Production-grade enterprise AI, predictive analytics and intelligent automation with clear ROI.",
  },
  {
    name: "Healthcare & Diagnostic Institutions",
    pain: "Clinician burnout, administrative bottlenecks and siloed patient records.",
    value:
      "Domain-tested clinical decision support, hospital workflow intelligence and diagnostic data platforms.",
  },
  {
    name: "Infrastructure, Mobility & Smart Developers",
    pain: "The need for predictive asset management, smart building telemetry and connected customer journeys.",
    value:
      "IoT-integrated cloud intelligence and digital twins built for modern townships and mobility networks.",
  },
  {
    name: "Government & Development Partners",
    pain: "Scalable digital public infrastructure and transparent service delivery.",
    value:
      "Secure, sovereign-ready cloud platforms and citizen-centric digital transformation programs.",
  },
];

function Card({ s, i }: { s: (typeof SECTORS)[number]; i: number }) {
  return (
    <article className="ota-sector-card group relative flex w-full shrink-0 flex-col justify-between overflow-hidden rounded-sm border border-rule bg-card p-8 transition-colors duration-500 hover:border-gold md:w-[min(74vw,880px)] lg:p-12">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-8 right-8 text-[14rem] leading-none font-bold tracking-[-0.08em] text-navy/[0.045] transition-colors duration-500 group-hover:text-gold/20 lg:top-10 lg:right-12 lg:text-[20rem]"
      >
        {i + 1}
      </span>
      <div className="relative">
        <p className="eyebrow text-grey">Sector 0{i + 1}</p>
        <h3 className="mt-5 max-w-xl text-[clamp(1.7rem,3.6vw,3.25rem)] leading-[1.02] font-bold tracking-[-0.045em] text-navy">
          {s.name}
        </h3>
      </div>
      <div className="relative mt-12 grid gap-8 border-t border-rule pt-8 md:grid-cols-2">
        <div>
          <p className="eyebrow text-grey">The friction</p>
          <p className="mt-3 text-[0.975rem] leading-relaxed text-slate/80">{s.pain}</p>
        </div>
        <div>
          <p className="eyebrow flex items-center gap-2 text-navy">
            <span className="size-1.5 rounded-full bg-gold" />
            What we deploy
          </p>
          <p className="mt-3 text-[0.975rem] leading-relaxed font-medium text-navy">{s.value}</p>
        </div>
      </div>
    </article>
  );
}

export function Sectors() {
  const ref = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [dist, setDist] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, (v) => -v * dist);

  useEffect(() => {
    const measure = () => {
      const el = track.current;
      if (el) setDist(Math.max(0, el.scrollWidth - window.innerWidth));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const heading = (
    <div className={cn(SHELL, "ota-sector-heading grid gap-8 lg:grid-cols-12")}>
      <div className="lg:col-span-3">
        <SectionLabel index="04">Who we serve</SectionLabel>
      </div>
      <h2 className="text-[clamp(2rem,4.4vw,4rem)] leading-[1] font-bold tracking-[-0.05em] text-navy lg:col-span-9">
        <Lines lines={["Built for the people", "accountable for outcomes."]} />
      </h2>
    </div>
  );

  return (
    <section id="sectors" className="bg-secondary">
      {/* Phones: a simple stack */}
      <div className="ota-sector-mobile ota-screen-section md:hidden">
        {heading}
        <div
          className={cn(SHELL, "ota-mobile-rail")}
          tabIndex={0}
          role="region"
          aria-label="Who we serve. Swipe or use the arrow keys to explore sectors."
        >
          {SECTORS.map((s, i) => (
            <Reveal key={s.name}>
              <Card s={s} i={i} />
            </Reveal>
          ))}
        </div>
        <p className={cn(SHELL, "ota-rail-hint")}>Swipe or use arrow keys to explore →</p>
      </div>

      {/* Larger screens: pinned sideways scroll */}
      <div ref={ref} className="relative hidden h-[360vh] md:block">
        <div className="ota-pinned-screen ota-sector-screen sticky top-0 flex flex-col justify-center overflow-hidden">
          {heading}
          <motion.div
            ref={track}
            style={{ x }}
            className="flex w-max gap-8 px-6 lg:px-[max(2.5rem,calc((100vw-1400px)/2+2.5rem))]"
          >
            {SECTORS.map((s, i) => (
              <Card key={s.name} s={s} i={i} />
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
