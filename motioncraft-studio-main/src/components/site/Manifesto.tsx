import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { cn } from "@/lib/utils";
import { SectionLabel, SHELL } from "./ui";

const TEXT =
  "We turn complex ideas into practical AI and enterprise technology that helps people work smarter and businesses move forward.";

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
    <section id="positioning" className="ota-screen-section bg-background">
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
    </section>
  );
}
