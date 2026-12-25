import { createFileRoute } from "@tanstack/react-router";
import { useState, type KeyboardEvent } from "react";
import { Approach } from "@/components/site/Approach";
import { Architecture } from "@/components/site/Architecture";
import { Contact } from "@/components/site/Contact";
import { Footer } from "@/components/site/Footer";
import { Hero } from "@/components/site/Hero";
import { Manifesto } from "@/components/site/Manifesto";
import { Marquee } from "@/components/site/Marquee";
import { Nav } from "@/components/site/Nav";
import { Preloader } from "@/components/site/Preloader";
import { Sectors } from "@/components/site/Sectors";
import { SmoothScroll } from "@/components/site/SmoothScroll";
import { Work } from "@/components/site/Work";
import { Capabilities } from "@/components/site/Capabilities";
import { Perspectives } from "@/components/site/Perspectives";
import { EnquiryForm } from "@/components/site/EnquiryForm";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "OmniTridentAi — Ideas to Impact | Applied AI & Cloud Engineering" },
      {
        name: "description",
        content:
          "OmniTridentAi turns complex ideas and enterprise data into deployed, human-centered AI systems. Applied AI, cloud architecture and domain-proven intelligence from HAMS Group.",
      },
      { property: "og:title", content: "OmniTridentAi — Ideas to Impact" },
      {
        property: "og:description",
        content:
          "Intelligent enterprise solutions built for measurable human progress. A HAMS Group Company.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [ready, setReady] = useState(false);

  function handleRailKeyDown(event: KeyboardEvent<HTMLElement>) {
    const rail = event.target;
    if (
      !(rail instanceof HTMLElement) ||
      !rail.classList.contains("ota-mobile-rail") ||
      rail.scrollWidth <= rail.clientWidth ||
      !["ArrowLeft", "ArrowRight"].includes(event.key)
    )
      return;

    event.preventDefault();
    rail.scrollBy({
      left: rail.clientWidth * (event.key === "ArrowRight" ? 1 : -1),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }

  return (
    <>
      <Preloader onDone={() => setReady(true)} />
      <SmoothScroll enabled={ready} />
      <Nav show={ready} />
      <main id="main-content" className="ota-home" onKeyDown={handleRailKeyDown}>
        <Hero ready={ready} />
        <Marquee />
        <Manifesto />
        <Architecture />
        <Work />
        <Capabilities />
        <Sectors />
        <Approach />
        <Perspectives />
        <Contact>
          <EnquiryForm />
        </Contact>
      </main>
      <Footer />
    </>
  );
}
