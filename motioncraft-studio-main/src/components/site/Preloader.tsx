import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Emblem, Wordmark } from "./Emblem";
import { EASE, EASE_IO } from "./motion";

const WORDS = ["Ideas", "Intelligence", "Impact"];

export function Preloader({ onDone }: { onDone: () => void }) {
  const reduce = useReducedMotion();
  const [count, setCount] = useState(0);
  const [phase, setPhase] = useState<"loading" | "exit" | "gone">("loading");
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const duration = reduce ? 500 : 3000;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Slow start, confident finish
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      setCount(Math.round(eased * 100));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setPhase("exit");
        done.current();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduce]);

  useEffect(() => {
    document.documentElement.style.overflow = phase === "loading" ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [phase]);

  if (phase === "gone") return null;

  const word = WORDS[count < 34 ? 0 : count < 72 ? 1 : 2] ?? "Impact";

  return (
    <motion.div
      role="status"
      aria-label="Loading OmniTridentAi"
      className="fixed inset-0 z-[100] bg-navy text-cloud"
      initial={false}
      animate={phase === "exit" ? { y: "-118%" } : { y: "0%" }}
      transition={{ duration: reduce ? 0.3 : 1.25, ease: EASE_IO }}
      onAnimationComplete={() => {
        if (phase === "exit") setPhase("gone");
      }}
    >
      <div className="grid-lines-dark absolute inset-0" />
      <svg
        aria-hidden="true"
        viewBox="0 0 1000 1000"
        className="absolute top-1/2 left-1/2 size-[150vmin] -translate-x-1/2 -translate-y-1/2"
        fill="none"
      >
        <circle cx="500" cy="500" r="330" stroke="var(--cloud)" strokeOpacity="0.08" />
        <circle cx="500" cy="500" r="470" stroke="var(--cloud)" strokeOpacity="0.06" />
        <g className="spin-slow" style={{ animationDuration: "14s" }}>
          <circle
            cx="500"
            cy="500"
            r="330"
            stroke="var(--gold)"
            strokeWidth="1.5"
            strokeDasharray="260 1814"
          />
        </g>
        <g className="spin-slow-reverse" style={{ animationDuration: "22s" }}>
          <circle
            cx="500"
            cy="500"
            r="470"
            stroke="var(--gold)"
            strokeOpacity="0.6"
            strokeDasharray="140 2813"
          />
        </g>
      </svg>

      <motion.div
        className="relative flex h-full flex-col justify-between p-6 lg:p-10"
        animate={phase === "exit" ? { opacity: 0, y: -60 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <div className="flex items-center justify-between">
          <Wordmark className="text-lg font-bold tracking-tight" />
          <span className="eyebrow text-cloud/60">A HAMS Group Company</span>
        </div>

        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <Emblem className="w-[min(46vw,300px)] text-cloud" delay={0.15} />
        </div>

        <div>
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="eyebrow mb-3 text-gold">From</p>
              <div className="h-[1.15em] overflow-hidden text-[clamp(2rem,6vw,4.75rem)] leading-[1.1] font-semibold tracking-[-0.04em]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={word}
                    className="block"
                    initial={{ y: "100%" }}
                    animate={{ y: "0%" }}
                    exit={{ y: "-100%" }}
                    transition={{ duration: 0.45, ease: EASE }}
                  >
                    {word}
                    <span className="text-gold">.</span>
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>
            <div
              aria-hidden="true"
              className="text-[clamp(4.5rem,17vw,14rem)] leading-[0.8] font-bold tracking-[-0.06em] tabular-nums"
            >
              {String(count).padStart(3, "0")}
            </div>
          </div>
          <div className="mt-6 h-px w-full bg-cloud/15">
            <div
              className="h-px origin-left bg-gold"
              style={{ transform: `scaleX(${count / 100})` }}
            />
          </div>
        </div>
      </motion.div>

      {/* Curved trailing edge — the HAMS arc motif */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute top-full left-0 -mt-px h-[18vh] w-full"
      >
        <path d="M0 0 H100 Q50 200 0 0 Z" fill="var(--navy)" />
      </svg>
    </motion.div>
  );
}
