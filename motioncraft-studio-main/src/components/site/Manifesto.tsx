import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { cn } from "@/lib/utils";
import { Reveal, SectionLabel, SHELL } from "./ui";
import { EASE } from "./motion";

const TEXT =
  "We turn complex ideas into practical AI and enterprise technology that helps people work smarter and businesses move forward.";

const STATEMENTS = [
  {
    title: "Vision",
    body: "To be South Asia's trusted AI partner, advancing people and businesses.",
  },
  {
    title: "Mission",
    body: "Build practical AI and cloud platforms that turn ideas into outcomes.",
  },
  {
    title: "Promise",
    body: "Clear thinking. Reliable execution. Technology that makes a measurable difference.",
  },
];

function Word({
  word,
  progress,
  range,
}: {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.13, 1]);
  return (
    <motion.span style={{ opacity }} className="inline">
      {word}{" "}
    </motion.span>
  );
}

export function Manifesto() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.5"] });
  const words = TEXT.split(" ");

  return (
    <section id="positioning" className="bg-background py-28 lg:py-44">
      <div className={cn(SHELL, "grid gap-12 lg:grid-cols-12")}>
        <div className="lg:col-span-3">
          <SectionLabel index="01">Positioning</SectionLabel>
        </div>
        <p
          ref={ref}
          className="text-justify text-[clamp(1.7rem,3.7vw,3.6rem)] leading-[1.14] font-semibold tracking-[-0.035em] text-navy lg:col-span-9"
        >
          {words.map((w, i) => (
            <Word
              key={i}
              word={w}
              progress={scrollYProgress}
              range={[i / words.length, Math.min(1, (i + 4) / words.length)]}
            />
          ))}
        </p>
      </div>

      <div className={cn(SHELL, "mt-24 grid gap-12 lg:mt-36 lg:grid-cols-12")}>
        <div className="grid gap-10 md:grid-cols-3 lg:col-span-9 lg:col-start-4">
          {STATEMENTS.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.12}>
              <motion.div
                className="h-px origin-left bg-gold"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, ease: EASE, delay: 0.2 + i * 0.12 }}
              />
              <h3 className="eyebrow mt-6 text-navy">{s.title}</h3>
              <p className="mt-4 text-justify text-[0.975rem] leading-relaxed text-slate/80">
                {s.body}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
