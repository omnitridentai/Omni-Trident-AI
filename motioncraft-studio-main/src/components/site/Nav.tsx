import { SiteAnchor } from "@/lib/site-url";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { Emblem, Wordmark } from "./Emblem";
import { EASE } from "./motion";
import { navigationGroups } from "./navigation";

export function Nav({ show, home = true }: { show: boolean; home?: boolean }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const triggers = useRef<Record<string, HTMLButtonElement | null>>({});

  function close() {
    setActive(null);
    setOpen(false);
  }

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);

  useEffect(() => {
    if (!open && !active) return;
    function outside(event: PointerEvent) {
      if (!header.current?.contains(event.target as Node)) close();
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (active) {
        triggers.current[active]?.focus();
        setActive(null);
      } else {
        close();
        toggle.current?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [active, open]);

  return (
    <motion.header
      ref={header}
      className="ota-site-nav"
      inert={!show}
      initial={{ y: -90, opacity: 0 }}
      animate={show ? { y: 0, opacity: 1 } : { y: -90, opacity: 0 }}
      transition={reduce ? { duration: 0 } : { duration: 1, ease: EASE, delay: 0.5 }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
    >
      <SiteAnchor
        href={home ? "#top" : "/"}
        className="ota-nav-brand flex items-center gap-2 text-navy"
        aria-label="OmniTridentAi home"
        onClick={close}
      >
        <Emblem instant className="h-9 w-auto" />
        <Wordmark className="text-lg font-bold tracking-[-0.04em] sm:text-xl" />
      </SiteAnchor>

      <button
        ref={toggle}
        type="button"
        className="ota-mobile-trigger grid size-11 place-items-center rounded-full border border-rule text-navy lg:hidden"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="ota-navigation"
        onClick={() => (open ? close() : setOpen(true))}
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>

      <nav
        id="ota-navigation"
        aria-label={open ? "Mobile" : "Main"}
        data-open={open}
        data-lenis-prevent
      >
        {navigationGroups.map((group) => {
          const expanded = active === group.name;
          const panelId = `ota-menu-${group.name.toLowerCase()}`;
          return (
            <div
              key={group.name}
              className="ota-nav-group"
              onPointerEnter={(event) => {
                if (!open && event.pointerType === "mouse") setActive(group.name);
              }}
              onPointerLeave={(event) => {
                if (
                  !open &&
                  event.pointerType === "mouse" &&
                  !event.currentTarget
                    .querySelector(".ota-dropdown")
                    ?.contains(document.activeElement)
                ) {
                  setActive((current) => (current === group.name ? null : current));
                }
              }}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  setActive((current) => (current === group.name ? null : current));
                }
              }}
            >
              <button
                ref={(el) => {
                  triggers.current[group.name] = el;
                }}
                type="button"
                className="ota-nav-link"
                aria-label={`Open ${group.name} menu`}
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={(event) =>
                  setActive(expanded && (open || event.detail === 0) ? null : group.name)
                }
                onKeyDown={(event) => {
                  if (event.key !== "ArrowDown") return;
                  event.preventDefault();
                  setActive(group.name);
                  requestAnimationFrame(() =>
                    document
                      .getElementById(panelId)
                      ?.querySelector<HTMLAnchorElement>(".ota-dropdown-links a")
                      ?.focus(),
                  );
                }}
              >
                {group.name}
                <ChevronDown className="size-4" aria-hidden="true" />
              </button>
              {expanded && (
                <div id={panelId} className="ota-dropdown" data-lenis-prevent>
                  <div className="ota-dropdown-intro">
                    <h2>{group.title}</h2>
                    <p>{group.intro}</p>
                    {group.name !== "Company" && (
                      <SiteAnchor href={group.overview} onClick={close}>
                        Explore {group.name.toLowerCase()}
                      </SiteAnchor>
                    )}
                  </div>
                  <div className="ota-dropdown-links">
                    {group.items.map((item) => (
                      <SiteAnchor key={item.href} href={item.href} onClick={close}>
                        <strong>{item.title}</strong>
                        {"description" in item && <small>{item.description}</small>}
                      </SiteAnchor>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
        <SiteAnchor href="/contact" className="ota-nav-cta lg:hidden" onClick={close}>
          Book a consultation <ArrowUpRight className="size-5" />
        </SiteAnchor>
      </nav>
      <SiteAnchor href="/contact" className="ota-nav-cta hidden lg:inline-flex" onClick={close}>
        Book a consultation <ArrowUpRight className="size-5" />
      </SiteAnchor>
    </motion.header>
  );
}
