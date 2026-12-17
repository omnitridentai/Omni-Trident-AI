import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Lines, Reveal, SectionLabel, SHELL } from "./ui";

export function Contact({ children }: { children?: ReactNode }) {
  return (
    <section id="contact" className="relative overflow-hidden bg-navy py-28 text-cloud lg:py-40">
      <div className="grid-lines-dark absolute inset-0" />
      <svg
        aria-hidden="true"
        viewBox="0 0 1000 1000"
        fill="none"
        className="absolute -right-[30vmin] -bottom-[50vmin] size-[120vmin]"
      >
        <circle cx="500" cy="500" r="380" stroke="var(--cloud)" strokeOpacity="0.08" />
        <circle cx="500" cy="500" r="490" stroke="var(--cloud)" strokeOpacity="0.06" />
        <g className="spin-slow">
          <circle cx="500" cy="500" r="380" stroke="var(--gold)" strokeWidth="1.5" strokeDasharray="320 2068" />
        </g>
      </svg>
      <div className={cn(SHELL, "relative grid gap-14 lg:grid-cols-12")}>
        <div className="lg:col-span-6">
          <SectionLabel index="08" dark>
            Executive consultation
          </SectionLabel>
          <h2 className="mt-8 text-[clamp(2.6rem,6.4vw,6rem)] leading-[0.94] font-bold tracking-[-0.055em]">
            <Lines
              lines={[
                "Bring the idea.",
                "We'll engineer",
                <>
                  the impact<span className="text-gold">.</span>
                </>,
              ]}
            />
          </h2>
          <Reveal delay={0.2}>
            <p className="mt-8 max-w-md text-lg leading-relaxed text-cloud/70">
              Tell us the operational question you are trying to answer. We will come back with a
              clear view of the intelligence architecture it needs.
            </p>
          </Reveal>
        </div>
        <Reveal className="lg:col-span-5 lg:col-start-8" delay={0.15}>
          {children}
        </Reveal>
      </div>
    </section>
  );
}
