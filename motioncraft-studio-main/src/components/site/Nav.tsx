import { SiteAnchor } from "@/lib/site-url";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Emblem, Wordmark } from "./Emblem";
import { EASE } from "./motion";
import { SHELL } from "./ui";
import { DesktopNavigation } from "./DesktopNavigation";

const LINKS = [
  { href: "#architecture", label: "Architecture" },
  { href: "#solutions", label: "Solutions" },
  { href: "#sectors", label: "Sectors" },
  { href: "#approach", label: "Approach" },
];

export function Nav({ show, home = true }: { show: boolean; home?: boolean }) {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => setScrolled(v > 40));
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        document.querySelector<HTMLButtonElement>('[aria-label="Close menu"]')?.focus();
      }
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);
  const href = (hash: string) => `${home ? "" : "/"}${hash}`;

  return (
    <motion.header
      className={cn(
        "ota-site-nav fixed inset-x-0 top-0 z-50 border-b transition-colors duration-500",
        home && !scrolled && !open && "ota-nav-on-hero",
        scrolled || open
          ? "border-rule bg-background/85 backdrop-blur-md"
          : "border-transparent bg-transparent",
      )}
      initial={{ y: -90, opacity: 0 }}
      animate={show ? { y: 0, opacity: 1 } : { y: -90, opacity: 0 }}
      transition={{ duration: 1, ease: EASE, delay: 0.5 }}
    >
      <div className={cn(SHELL, "flex h-18 items-center justify-between gap-6")}>
        <SiteAnchor
          href={href("#top")}
          className="ota-nav-brand flex items-center gap-3 text-navy"
          aria-label="OmniTridentAi home"
        >
          <Emblem instant className="h-9 w-auto" />
          <span className="flex flex-col leading-none">
            <Wordmark className="text-[1.15rem] font-bold tracking-[-0.03em]" />
            <span className="eyebrow mt-1 hidden text-[0.5625rem] text-grey sm:block">
              Ideas to Impact
            </span>
          </span>
        </SiteAnchor>

        <DesktopNavigation home={home} />

        <div className="flex items-center gap-2">
          <SiteAnchor
            href={href("#contact")}
            className="ota-nav-cta hidden h-10 items-center rounded-full bg-navy px-5 text-sm font-semibold text-cloud transition-colors duration-300 hover:bg-gold hover:text-navy-deep sm:inline-flex"
          >
            Book a consultation
          </SiteAnchor>
          <button
            type="button"
            className="ota-mobile-trigger grid size-10 place-items-center rounded-full border border-rule text-navy lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            aria-label="Mobile"
            className="overflow-hidden border-t border-rule bg-background lg:hidden"
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <div className={cn(SHELL, "flex flex-col py-4")}>
              {[
                ...LINKS,
                { href: "#perspectives", label: "Perspectives" },
                { href: "#contact", label: "Book a consultation" },
              ].map((l) => (
                <SiteAnchor
                  key={l.href}
                  href={href(l.href)}
                  onClick={() => setOpen(false)}
                  className="border-b border-rule py-4 text-2xl font-semibold tracking-tight text-navy last:border-0"
                >
                  {l.label}
                </SiteAnchor>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
