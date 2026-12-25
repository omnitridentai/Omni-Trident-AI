import { ArrowUp, ArrowUpRight, Instagram, Linkedin } from "lucide-react";
import { SiteAnchor } from "@/lib/site-url";
import { Emblem, Wordmark } from "./Emblem";
import { navigationGroups } from "./navigation";

export function Footer({ home = true }: { home?: boolean }) {
  return (
    <footer className="ota-footer">
      <nav aria-label="Footer" className="ota-footer-links">
        {navigationGroups.map((group) => (
          <div key={group.name}>
            <h3>{group.name}</h3>
            {group.items.map((item) => (
              <SiteAnchor key={item.href} href={item.href}>
                {item.title}
              </SiteAnchor>
            ))}
            {group.name !== "Company" && (
              <SiteAnchor className="ota-footer-more" href={group.overview}>
                Explore {group.name.toLowerCase()} <ArrowUpRight className="size-4" />
              </SiteAnchor>
            )}
          </div>
        ))}
      </nav>

      <div className="ota-footer-contact">
        <div>
          <SiteAnchor href={home ? "#top" : "/"} className="flex items-center gap-3">
            <Emblem instant className="h-10 w-auto" />
            <Wordmark className="text-2xl font-bold tracking-tight" />
          </SiteAnchor>
          <p className="max-w-sm">
            Applied intelligence and digital engineering, built around the people who use it.
          </p>
          <span>A HAMS Group Company</span>
        </div>
        <div>
          <h3>Get in touch</h3>
          <SiteAnchor href="mailto:omnitridentai@gmail.com">omnitridentai@gmail.com</SiteAnchor>
          <SiteAnchor href="tel:+9779861447517">+977 9861 447 517</SiteAnchor>
          <address className="not-italic">Dhumbarahi–04, Kathmandu, Nepal</address>
          <div className="ota-footer-socials">
            <SiteAnchor
              href="https://www.linkedin.com/company/omni-trident-ai-pvt-ltd"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
            >
              <Linkedin className="size-5" />
            </SiteAnchor>
            <SiteAnchor
              href="https://www.instagram.com/omnitridentai"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <Instagram className="size-5" />
            </SiteAnchor>
          </div>
        </div>
      </div>

      <div className="ota-footer-bottom">
        <span>© {new Date().getFullYear()} OmniTridentAi Private Limited</span>
        <span>Engineered in Kathmandu.</span>
        <SiteAnchor href={home ? "#top" : "/#top"} className="flex items-center gap-2">
          Back to top <ArrowUp className="size-4" />
        </SiteAnchor>
      </div>
      <div
        className="ota-footer-wordmark"
        aria-hidden="true"
        onPointerMove={({ currentTarget, clientX }) => {
          currentTarget.style.setProperty(
            "--highlight-x",
            `${clientX - currentTarget.getBoundingClientRect().left}px`,
          );
        }}
      >
        OmniTridentAi
        <span>OmniTridentAi</span>
      </div>
    </footer>
  );
}
