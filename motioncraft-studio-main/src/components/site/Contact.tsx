import type { ReactNode } from "react";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { SiteAnchor } from "@/lib/site-url";
import { cn } from "@/lib/utils";
import { SectionLabel, SHELL } from "./ui";

export function Contact({ children }: { children?: ReactNode }) {
  return (
    <section id="contact" className="ota-contact-section" aria-labelledby="contact-title">
      <div className="grid-lines-dark ota-contact-grid" aria-hidden="true" />
      <div className={cn(SHELL, "ota-contact-layout")}>
        <div className="ota-contact-copy">
          <SectionLabel index="09" dark>
            Start a conversation
          </SectionLabel>
          <h2 id="contact-title">
            Bring the idea.
            <br />
            We’ll engineer
            <br />
            the <span>impact.</span>
          </h2>
          <p className="ota-contact-intro">
            Tell us what you’re working on. We’ll help you find a practical path from the first
            question to a working solution.
          </p>
          <div className="ota-contact-channels">
            <p className="eyebrow">Prefer a direct conversation?</p>
            <SiteAnchor href="mailto:omnitridentai@gmail.com">
              <Mail aria-hidden="true" />
              <span>
                <small>Email our team</small>omnitridentai@gmail.com
              </span>
              <ArrowUpRight aria-hidden="true" />
            </SiteAnchor>
            <SiteAnchor href="tel:+9779861447517">
              <Phone aria-hidden="true" />
              <span>
                <small>Give us a call</small>+977 9861 447 517
              </span>
              <ArrowUpRight aria-hidden="true" />
            </SiteAnchor>
            <p className="ota-contact-location">
              <MapPin aria-hidden="true" />
              <span>Dhumbarahi–04, Kathmandu, Nepal</span>
            </p>
          </div>
        </div>
        <div className="ota-contact-card">
          <div className="ota-contact-card-heading">
            <span className="eyebrow">Your next step</span>
            <h3 id="enquiry-title">Tell us about your idea.</h3>
            <p>A little context is all we need to get started.</p>
          </div>
          {children}
        </div>
      </div>
    </section>
  );
}
