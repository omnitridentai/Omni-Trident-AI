import { ArrowUpRight, ArrowUp } from "lucide-react";
import { SiteAnchor } from "@/lib/site-url";
import { cn } from "@/lib/utils";
import { Emblem, Wordmark } from "./Emblem";
import { SHELL } from "./ui";
import { navigationLinks } from "@/lib/navigation";

const LINKS = [...navigationLinks, { href: "/contact", label: "Consultation" }];

export function Footer({ home = true }: { home?: boolean }) {
  return (
    <footer className="ota-footer">
      <div className={cn(SHELL, "ota-footer-content")}>
        <div className="ota-footer-about">
          <SiteAnchor
            href={home ? "#top" : "/"}
            className="ota-footer-brand"
            aria-label="OmniTridentAi home"
          >
            <Emblem instant className="h-12 w-auto text-cloud" />
            <span className="eyebrow">Ideas to Impact</span>
          </SiteAnchor>
          <p>Applied intelligence and digital engineering, built around the people who use it.</p>
          <span className="ota-footer-group">
            <i aria-hidden="true" />A HAMS Group Company
          </span>
        </div>
        <nav aria-label="Footer" className="ota-footer-navigation">
          <h2 className="eyebrow">Explore</h2>
          <ul>
            {LINKS.map((link) => (
              <li key={link.href}>
                <SiteAnchor href={link.href}>
                  {link.label}
                  <ArrowUpRight aria-hidden="true" />
                </SiteAnchor>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ota-footer-contact">
          <h2 className="eyebrow">Find us here</h2>
          <SiteAnchor href="mailto:omnitridentai@gmail.com">
            omnitridentai@gmail.com
            <ArrowUpRight aria-hidden="true" />
          </SiteAnchor>
          <SiteAnchor href="tel:+9779861447517">
            +977 9861 447 517
            <ArrowUpRight aria-hidden="true" />
          </SiteAnchor>
          <address>
            Dhumbarahi–04
            <br />
            Kathmandu, Nepal
          </address>
          <div className="ota-footer-socials">
            <SiteAnchor
              href="https://www.linkedin.com/company/omni-trident-ai-pvt-ltd"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
              <ArrowUpRight aria-hidden="true" />
              <span className="sr-only"> (opens in a new tab)</span>
            </SiteAnchor>
            <SiteAnchor
              href="https://www.instagram.com/omnitridentai"
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram
              <ArrowUpRight aria-hidden="true" />
              <span className="sr-only"> (opens in a new tab)</span>
            </SiteAnchor>
          </div>
        </div>
      </div>
      <div className={cn(SHELL, "ota-footer-signature")} aria-hidden="true">
        <Wordmark />
      </div>
      <div className={cn(SHELL, "ota-footer-bottom")}>
        <span>© 2026 OmniTridentAi Private Limited</span>
        <span className="ota-footer-origin">Engineered in Kathmandu.</span>
        <SiteAnchor href={home ? "#top" : "/#top"}>
          Back to top
          <ArrowUp aria-hidden="true" />
        </SiteAnchor>
      </div>
    </footer>
  );
}
