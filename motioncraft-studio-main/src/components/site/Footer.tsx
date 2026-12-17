import { SiteAnchor } from "@/lib/site-url";
import { cn } from "@/lib/utils";
import { Emblem, Wordmark } from "./Emblem";
import { Lines, SHELL } from "./ui";

const LINKS = [
  { href: "#architecture", label: "Architecture" },
  { href: "#solutions", label: "Solutions" },
  { href: "#sectors", label: "Sectors" },
  { href: "#approach", label: "Approach" },
  { href: "#perspectives", label: "Perspectives" },
  { href: "#contact", label: "Consultation" },
];

export function Footer({ home = true }: { home?: boolean }) {
  return (
    <footer className="overflow-hidden bg-navy-deep pt-20 text-cloud">
      <div className={cn(SHELL, "grid gap-12 md:grid-cols-12")}>
        <div className="md:col-span-5">
          <Emblem instant className="h-14 w-auto text-cloud" />
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-cloud/65">
            The HAMS Group intelligence and digital engineering company. Engineered in Kathmandu to
            serve regional and international enterprises.
          </p>
        </div>
        <nav aria-label="Footer" className="md:col-span-3 md:col-start-7">
          <p className="eyebrow text-gold">Explore</p>
          <ul className="mt-5 space-y-3">
            {LINKS.map((l) => (
              <li key={l.href}>
                <SiteAnchor
                  href={`${home ? "" : "/"}${l.href}`}
                  className="text-sm text-cloud/80 transition-colors hover:text-gold"
                >
                  {l.label}
                </SiteAnchor>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-3">
          <p className="eyebrow text-gold">Group</p>
          <p className="mt-5 text-sm leading-relaxed text-cloud/80">
            A HAMS Group Company
            <br />
            Moving Life Forward.
          </p>
          <div className="mt-7 flex flex-col items-start gap-3 text-xs text-cloud/70">
            <SiteAnchor href="mailto:omnitridentai@gmail.com" className="hover:text-gold">
              omnitridentai@gmail.com
            </SiteAnchor>
            <SiteAnchor href="tel:+9779861447517" className="hover:text-gold">
              +977 9861 447 517
            </SiteAnchor>
            <address className="not-italic">Dhumbarahi–04, Kathmandu, Nepal</address>
            <div className="mt-2 flex gap-5">
              <SiteAnchor
                href="https://www.linkedin.com/company/omni-trident-ai-pvt-ltd"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gold"
              >
                LinkedIn ↗
              </SiteAnchor>
              <SiteAnchor
                href="https://www.instagram.com/omnitridentai"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gold"
              >
                Instagram ↗
              </SiteAnchor>
            </div>
          </div>
        </div>
      </div>

      <div className={cn(SHELL, "mt-20")}>
        <div className="h-px bg-gold/40" />
        <p className="mt-6 text-[clamp(2.75rem,15.2vw,15.5rem)] leading-[0.85] font-bold tracking-[-0.065em]">
          <Lines lines={[<Wordmark key="w" />]} />
        </p>
      </div>

      <div
        className={cn(
          SHELL,
          "flex flex-wrap items-center justify-between gap-3 py-8 text-xs text-cloud/50",
        )}
      >
        <span>© 2026 OmniTridentAi Private Limited</span>
        <div className="flex items-center gap-6">
          <span className="eyebrow text-[0.625rem]">Ideas to Impact</span>
          <SiteAnchor href={home ? "#top" : "/#top"} className="text-cloud/70 hover:text-gold">
            Back to top ↑
          </SiteAnchor>
        </div>
      </div>
    </footer>
  );
}
