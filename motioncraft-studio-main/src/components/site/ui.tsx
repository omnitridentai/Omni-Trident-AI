import { SiteAnchor } from "@/lib/site-url";
import { motion, useMotionValue, useSpring } from "motion/react";
import type { PointerEvent, ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { EASE } from "./motion";

export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-12% 0px" }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

/** Masked line-by-line reveal. With `show` it is driven by state, otherwise by scroll. */
export function Lines({
  lines,
  className = "",
  show,
  delay = 0,
}: {
  lines: ReactNode[];
  className?: string;
  show?: boolean;
  delay?: number;
}) {
  const shown = { y: "0%" };
  const hidden = { y: "112%" };
  return (
    <span className={cn("block", className)}>
      {lines.map((line, i) => (
        <span key={i} className="-mb-[0.14em] block overflow-hidden pb-[0.14em]">
          <motion.span
            className="block"
            initial={hidden}
            {...(show === undefined
              ? { whileInView: shown, viewport: { once: true, margin: "-10% 0px" } }
              : { animate: show ? shown : hidden })}
            transition={{ duration: 1.15, ease: EASE, delay: delay + i * 0.1 }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export function Magnetic({ children, className = "" }: { children: ReactNode; className?: string }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 180, damping: 14 });
  const sy = useSpring(y, { stiffness: 180, damping: 14 });
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.3);
    y.set((e.clientY - r.top - r.height / 2) * 0.3);
  };
  return (
    <motion.div
      className={cn("inline-block", className)}
      style={{ x: sx, y: sy }}
      onPointerMove={move}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

export function CtaLink({
  href,
  children,
  tone = "navy",
}: {
  href: string;
  children: ReactNode;
  tone?: "navy" | "gold";
}) {
  return (
    <Magnetic>
      <SiteAnchor
        href={href}
        className={cn(
          "group relative inline-flex h-14 items-center gap-4 overflow-hidden rounded-full pr-2 pl-7 text-[0.95rem] font-semibold focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden",
          tone === "navy" ? "bg-navy text-cloud" : "bg-gold text-navy-deep",
        )}
      >
        <span
          className={cn(
            "absolute inset-0 translate-y-full rounded-full transition-transform duration-500 ease-out group-hover:translate-y-0",
            tone === "navy" ? "bg-gold" : "bg-cloud",
          )}
        />
        <span
          className={cn(
            "relative transition-colors duration-300",
            tone === "navy" && "group-hover:text-navy-deep",
          )}
        >
          {children}
        </span>
        <span
          className={cn(
            "relative grid size-10 place-items-center rounded-full transition-transform duration-500 group-hover:rotate-45",
            tone === "navy" ? "bg-cloud text-navy" : "bg-navy text-cloud",
          )}
        >
          <ArrowUpRight className="size-4" />
        </span>
      </SiteAnchor>
    </Magnetic>
  );
}

export function SectionLabel({
  index,
  children,
  dark = false,
}: {
  index: string;
  children: ReactNode;
  dark?: boolean;
}) {
  return (
    <div className={cn("eyebrow flex items-center gap-4", dark ? "text-cloud/70" : "text-grey")}>
      <span className={dark ? "text-gold" : "text-navy"}>{index}</span>
      <span className="h-px w-10 bg-gold" />
      <span>{children}</span>
    </div>
  );
}

export const SHELL = "mx-auto w-full max-w-[1400px] px-6 lg:px-10";
