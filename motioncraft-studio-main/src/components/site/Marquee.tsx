import { motion, useScroll, useSpring, useTransform, useVelocity } from "motion/react";

const TAGLINES = [
  "Practical AI. Measurable Impact.",
  "Beyond Algorithms. Built for Outcomes.",
  "Where Enterprise Data Becomes Clarity.",
  "Built for Scale. Tuned for Impact.",
  "Intelligence That Moves Life Forward.",
  "Smarter Systems. Stronger Outcomes.",
];

export function Marquee() {
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { stiffness: 80, damping: 30 });
  const skewX = useTransform(velocity, [-3000, 3000], [14, -14], { clamp: true });

  return (
    <div aria-hidden="true" className="overflow-hidden border-y border-gold/40 bg-navy py-6 text-cloud">
      <motion.div style={{ skewX }}>
        <div className="marquee-track flex w-max">
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0 items-center">
              {TAGLINES.map((t) => (
                <span key={t} className="flex items-center text-2xl font-semibold tracking-[-0.03em] md:text-4xl">
                  <span className="px-8 md:px-12">{t}</span>
                  <span className="size-2.5 rounded-full bg-gold" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
