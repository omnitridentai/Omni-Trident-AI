import { SiteAnchor, siteUrl } from "@/lib/site-url";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef, type PointerEvent } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { EASE } from "./motion";
import { CtaLink, Lines, SHELL } from "./ui";
import { cn } from "@/lib/utils";

const FACTS = [
  { n: "03", label: "Prongs, one architecture: cloud, models and domain proof" },
  { n: "04", label: "Operating sectors: healthcare, mobility, diagnostics, real estate" },
  { n: "01", label: "Standard of governance, inherited from HAMS Group" },
];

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
          <motion.a
            href="#architecture"
            className="ota-hero-announcement"
            initial={{ opacity: 0, y: 15 }}
            animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
            transition={{ duration: 0.8, delay: 0.4, ease: EASE }}
          >
            <span />
            Intelligence, built for the real world
            <ArrowRight className="size-3" />
          </motion.a>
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
              <CtaLink href="#solutions" tone="gold">
                Explore Solutions
              </CtaLink>
              <SiteAnchor href="#contact" className="inline-flex items-center gap-3 text-sm font-semibold">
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
      <motion.div
        className="ota-hero-facts"
        initial={{ opacity: 0 }}
        animate={{ opacity: ready ? 1 : 0 }}
        transition={{ duration: 1.2, delay: 1.3 }}
      >
        <div className={cn(SHELL, "grid gap-x-10 sm:grid-cols-3 lg:grid-cols-[1fr_1fr_1fr_auto]")}>
          {FACTS.map((f) => (
            <div key={f.n} className="ota-hero-fact">
              <span>{f.n}</span>
              <p>{f.label}</p>
            </div>
          ))}
          <SiteAnchor href="#positioning" className="eyebrow hidden items-center gap-3 lg:flex">
            Scroll
            <span className="grid size-9 place-items-center rounded-full border border-cloud/20">
              <ArrowDown className="size-3.5" />
            </span>
          </SiteAnchor>
        </div>
      </motion.div>
    </section>
  );
}
