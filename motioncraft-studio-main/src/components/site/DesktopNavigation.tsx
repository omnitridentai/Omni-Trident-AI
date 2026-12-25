import { SiteAnchor } from "@/lib/site-url";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Layers, Newspaper } from "lucide-react";
import { sectors, notes } from "@/lib/company-content";
import { projects } from "@/lib/projects";

export function DesktopNavigation() {
  const [active, setActive] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const buttons = useRef<Record<string, HTMLButtonElement | null>>({});
  const groups = [
    {
      name: "Work",
      href: "/work",
      title: "Ideas, out in the world.",
      items: projects.map((project) => ({
        title: project.name,
        description: project.summary,
        href: `/work/${project.slug}`,
      })),
      all: "/work",
    },
    {
      name: "Sectors",
      href: "/sectors",
      title: "Built around your world.",
      items: sectors.map((s) => ({
        title: s.name,
        description: s.label,
        href: `/sectors/${s.slug}`,
      })),
      all: "/sectors",
    },
    {
      name: "Perspectives",
      href: "/perspectives",
      title: "Thinking that moves us forward.",
      items: notes.map((n) => ({
        title: n.category,
        description: n.title,
        href: `/perspectives/${n.slug}`,
      })),
      all: "/perspectives",
    },
  ];
  const group = groups.find((g) => g.name === active);
  function cancel() {
    if (timer.current) clearTimeout(timer.current);
  }
  function closeSoon() {
    cancel();
    timer.current = setTimeout(() => setActive(null), 170);
  }
  useEffect(() => {
    const outside = (e: Event) => {
      if (!(e.target instanceof Node) || !root.current?.contains(e.target)) setActive(null);
    };
    window.addEventListener("pointerdown", outside);
    window.addEventListener("resize", outside);
    return () => {
      window.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", outside);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);
  useEffect(() => {
    if (!active) return;
    const dismiss = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (timer.current) clearTimeout(timer.current);
      buttons.current[active]?.focus();
      setActive(null);
    };
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  }, [active]);
  function trigger(name: string) {
    const item = groups.find((group) => group.name === name);
    if (!item) return null;
    return (
      <div className="ota-nav-group" key={name}>
        <SiteAnchor
          className="ota-nav-link"
          href={item.href}
          onPointerEnter={(e) => {
            if (e.pointerType !== "touch") {
              cancel();
              setActive(name);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive(name);
              requestAnimationFrame(() =>
                root.current?.querySelector<HTMLAnchorElement>(".ota-dropdown-links a")?.focus(),
              );
            }
          }}
        >
          {name}
        </SiteAnchor>
        <button
          ref={(el) => {
            buttons.current[name] = el;
          }}
          type="button"
          className="ota-nav-disclosure"
          aria-label={`Open ${name} menu`}
          aria-expanded={active === name}
          aria-controls="ota-desktop-panel"
          onPointerEnter={(e) => {
            if (e.pointerType !== "touch") {
              cancel();
              setActive(name);
            }
          }}
          onClick={() => {
            cancel();
            setActive(name);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive(name);
              requestAnimationFrame(() =>
                root.current?.querySelector<HTMLAnchorElement>(".ota-dropdown-links a")?.focus(),
              );
            }
          }}
        >
          <ChevronDown className="size-3" />
        </button>
      </div>
    );
  }
  return (
    <div
      ref={root}
      className="ota-desktop-navigation"
      onMouseEnter={cancel}
      onMouseLeave={closeSoon}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          if (active) buttons.current[active]?.focus();
          setActive(null);
        }
      }}
      onBlur={(e) => {
        if (!(e.relatedTarget instanceof Node) || !root.current?.contains(e.relatedTarget))
          setActive(null);
      }}
    >
      <nav className="ota-desktop-links" aria-label="Main">
        <SiteAnchor
          className="ota-nav-link"
          href="/architecture"
          onMouseEnter={() => setActive(null)}
        >
          Architecture
        </SiteAnchor>
        {trigger("Work")}
        {trigger("Sectors")}
        <SiteAnchor className="ota-nav-link" href="/approach" onMouseEnter={() => setActive(null)}>
          Approach
        </SiteAnchor>
        {trigger("Perspectives")}
      </nav>
      {group && (
        <div id="ota-desktop-panel" className="ota-dropdown" data-lenis-prevent>
          <div className="ota-dropdown-main" key={group.name}>
            <p className="eyebrow text-grey">{group.name}</p>
            <h2>{group.title}</h2>
            <div className="ota-dropdown-links">
              {group.items.map((item, i) => (
                <SiteAnchor key={item.href} href={item.href} onClick={() => setActive(null)}>
                  <span className="ota-dropdown-icon">
                    {active === "Perspectives" ? (
                      <Newspaper className="size-5" />
                    ) : (
                      <Layers className="size-5" />
                    )}
                  </span>
                  <span>
                    <strong>{item.title}</strong>
                    <small>{item.description}</small>
                  </span>
                  <ArrowRight className="size-4" />
                  <span className="sr-only">Destination {i + 1}</span>
                </SiteAnchor>
              ))}
            </div>
          </div>
          <aside>
            <p className="eyebrow text-gold">A HAMS Group Company</p>
            <h3>
              Ideas to
              <br />
              Impact.
            </h3>
            <p>Intelligence engineered for measurable human progress.</p>
            <SiteAnchor href={group.all} onClick={() => setActive(null)}>
              Explore {group.name.toLowerCase()}
              <ArrowRight className="size-4" />
            </SiteAnchor>
          </aside>
        </div>
      )}
    </div>
  );
}
