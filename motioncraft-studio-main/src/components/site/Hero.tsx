import { SiteAnchor, siteUrl } from "@/lib/site-url";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef, type PointerEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { EASE } from "./motion";
import { CtaLink, Lines, SHELL } from "./ui";
import { cn } from "@/lib/utils";

export function Hero({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -50]);
  function onMove(e: PointerEvent<HTMLElement>) {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--light-x", `${((e.clientX - r.left) / r.width) * 100}%`);
    e.currentTarget.style.setProperty("--light-y", `${((e.clientY - r.top) / r.height) * 100}%`);
  }
  return (
    <section
      id="top"
      ref={ref}
      onPointerMove={onMove}
      className="ota-blue-hero relative isolate overflow-hidden"
    >
      <motion.div
        className="ota-hero-scene"
        style={{ y: reduce ? 0 : imageY }}
        initial={{ opacity: 0, scale: 1.045 }}
        animate={ready ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.045 }}
        transition={{ duration: reduce ? 0 : 2.2, ease: EASE }}
      >
        <img
          className="ota-scene-dark"
          src={siteUrl("/brand/sculpture-dark.webp")}
          width={1659}
          height={948}
          alt="OmniTridentAi cloud and gold circuit sculpture within a continuous navy architectural gallery"
          fetchPriority="high"
        />
      </motion.div>
      <div className="ota-hero-atmosphere" />
      <div className="ota-hero-pointer" />
      <div className="grid-lines-dark pointer-events-none absolute inset-0 -z-1 opacity-40" />
      <div className={cn(SHELL, "ota-hero-body")}>
        <motion.div className="ota-hero-copy" style={{ y: reduce ? 0 : copyY }}>
          <motion.p
            className="eyebrow ota-hero-endorsement"
            initial={{ opacity: 0 }}
            animate={{ opacity: ready ? 1 : 0 }}
            transition={{ duration: 0.9, delay: 0.55 }}
          >
            A HAMS Group Company
          </motion.p>
          <h1 className="ota-hero-title">
            <Lines
              show={ready}
              delay={0.4}
              lines={[
                "Ideas to",
                <span key="impact" className="text-gold">
                  Impact.
                </span>,
              ]}
            />
          </h1>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: 1, ease: EASE, delay: 0.85 }}
          >
            <p className="ota-hero-description">
              Intelligence engineered for
              <br /> measurable human progress.
            </p>
            <div className="ota-hero-actions">
              <CtaLink href="#work" tone="gold">
                Explore Work
              </CtaLink>
              <SiteAnchor
                href="#contact"
                className="inline-flex items-center gap-3 text-sm font-semibold"
              >
                Let’s build what’s next
                <ArrowUpRight className="size-4" />
              </SiteAnchor>
            </div>
            <p className="ota-hero-principles">
              Human-centered <i /> Production-minded <i /> HAMS-backed
            </p>
          </motion.div>
        </motion.div>
        <div className="ota-object-note" aria-hidden="true">
          <span />
          The Trident
          <br />
          Intelligence Architecture
        </div>
      </div>
    </section>
  );
}
