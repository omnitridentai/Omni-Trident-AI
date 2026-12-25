import { useEffect } from "react";

/** Inertia scrolling plus smooth in-page anchor jumps. Skipped for reduced motion. */
export function SmoothScroll({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let cancelled = false;
    let cleanup = () => {};
    void import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      const lenis = new Lenis({ lerp: 0.09 });
      const loop = (time: number) => {
        lenis.raf(time);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      const onClick = (e: MouseEvent) => {
        const link = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
        const hash = link?.getAttribute("href");
        if (!hash || hash.length < 2) return;
        const target = document.querySelector<HTMLElement>(hash);
        if (!target) return;
        e.preventDefault();
        // Lenis already applies the target's CSS scroll-margin. Applying the
        // header offset again leaves an extra navigation-height gap above it.
        lenis.scrollTo(target, { duration: 1.4 });
        history.replaceState(null, "", hash);
      };
      document.addEventListener("click", onClick);
      cleanup = () => {
        document.removeEventListener("click", onClick);
        lenis.destroy();
      };
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      cleanup();
    };
  }, [enabled]);
  return null;
}
