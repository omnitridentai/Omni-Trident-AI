import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { projects, type Project } from "@/lib/projects";
import { SiteAnchor } from "@/lib/site-url";
import { cn } from "@/lib/utils";
import { SectionLabel, SHELL } from "./ui";
import { WorkCard } from "./WorkCard";

function WorkSlide({
  project,
  index,
  position,
  active,
}: {
  project: Project;
  index: number;
  position: MotionValue<number>;
  active: boolean;
}) {
  // Every screenshot stays mounted. The next card blends over the previous one
  // directly from scroll progress, with no exit/enter pause or image reload.
  const opacity = useTransform(position, [index - 1, index], [0, 1]);
  const y = useTransform(position, (value) => Math.max(-1, Math.min(1, index - value)) * 28);
  return (
    <motion.article
      style={{ opacity, y, zIndex: index + 1 }}
      inert={!active}
      aria-hidden={!active}
      aria-label={project.name}
      data-project={project.slug}
      data-active={active}
    >
      <WorkCard project={project} />
    </motion.article>
  );
}

function WorkHeading({ id }: { id: string }) {
  return (
    <div className="ota-project-heading">
      <SectionLabel index="03" dark>
        Selected work
      </SectionLabel>
      <h2 id={id}>
        Ideas, out in <span>the world.</span>
      </h2>
    </div>
  );
}

export function Work() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: root, offset: ["start start", "end end"] });
  const targetPosition = useTransform(scrollYProgress, (value) => {
    const raw = value * projects.length;
    const index = Math.min(projects.length - 1, Math.floor(raw));
    const transition = Math.max(0, Math.min(1, (raw - index - 0.6) / 0.4));
    return Math.min(projects.length - 1, index + transition * transition * (3 - 2 * transition));
  });
  const position = useSpring(targetPosition, { stiffness: 140, damping: 28, mass: 0.6 });

  useEffect(() => {
    const screen = window.matchMedia(
      "(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)",
    );
    const update = () => setPinned(screen.matches);
    update();
    screen.addEventListener("change", update);
    return () => screen.removeEventListener("change", update);
  }, []);
  useMotionValueEvent(position, "change", (value) => {
    if (pinned) setActive(Math.max(0, Math.min(projects.length - 1, Math.round(value))));
  });
  function selectProject(index: number) {
    const section = root.current;
    if (!section) return;
    const start = section.getBoundingClientRect().top + window.scrollY;
    const distance = section.offsetHeight - window.innerHeight;
    window.scrollTo({
      top: start + distance * ((index + 0.2) / projects.length),
      behavior: reduce ? "auto" : "smooth",
    });
  }
  return (
    <section
      ref={root}
      id="work"
      className="ota-projects"
      aria-labelledby={pinned ? "work-title" : "work-mobile-title"}
      data-pinned={pinned}
      style={{ "--project-count": projects.length } as CSSProperties}
    >
      <span id="projects" className="ota-work-legacy-anchor" aria-hidden="true" />
      <div className="grid-lines-dark ota-project-grid" aria-hidden="true" />
      <div className={cn(SHELL, "ota-project-viewport")}>
        <WorkHeading id="work-title" />
        <div className="ota-project-stage">
          {projects.map((project, index) => (
            <WorkSlide
              key={project.slug}
              project={project}
              index={index}
              position={position}
              active={index === active}
            />
          ))}
        </div>
        <div className="ota-project-navigation">
          <span className="ota-project-counter">
            <strong>0{active + 1}</strong> / 0{projects.length}
          </span>
          <div className="ota-project-progress" aria-label="Choose work">
            {projects.map((project, index) => (
              <button
                key={project.slug}
                type="button"
                aria-label={`Show ${project.name}`}
                aria-current={index === active ? "true" : undefined}
                onClick={() => selectProject(index)}
              >
                <span />
              </button>
            ))}
          </div>
          <SiteAnchor className="ota-project-scroll-hint" href="/work">
            View all work <ArrowUpRight className="size-3" />
          </SiteAnchor>
        </div>
      </div>
      <div className={cn(SHELL, "ota-project-mobile ota-screen-section")}>
        <WorkHeading id="work-mobile-title" />
        <div
          className="ota-project-rail ota-mobile-rail"
          tabIndex={0}
          role="region"
          aria-label="Our work. Swipe or use the arrow keys to explore."
        >
          {projects.map((project) => (
            <article key={project.slug} aria-label={project.name}>
              <WorkCard project={project} />
            </article>
          ))}
        </div>
        <p className="ota-rail-hint">
          Swipe to explore · <SiteAnchor href="/work">View all work →</SiteAnchor>
        </p>
      </div>
    </section>
  );
}
