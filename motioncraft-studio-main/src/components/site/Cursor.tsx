import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState } from "react";

/** A gold ring that trails the pointer and swells over anything clickable. Mouse only. */
export function Cursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 320, damping: 28, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 320, damping: 28, mass: 0.5 });
  const [active, setActive] = useState(false);
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setOn(true);
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const el = e.target as HTMLElement | null;
      setActive(Boolean(el?.closest("a, button, [data-cursor]")));
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [x, y]);

  if (!on) return null;
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[90] -mt-4 -ml-4 size-8 rounded-full border border-gold"
      style={{ x: sx, y: sy }}
      animate={{
        scale: active ? 2 : 1,
        backgroundColor: active ? "color-mix(in oklab, var(--gold) 22%, transparent)" : "rgba(0,0,0,0)",
      }}
      transition={{ duration: 0.25 }}
    />
  );
}
