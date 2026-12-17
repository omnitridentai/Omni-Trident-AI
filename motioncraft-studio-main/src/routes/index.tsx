import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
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
import { Solutions } from "@/components/site/Solutions";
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

  return (
    <>
      <Preloader onDone={() => setReady(true)} />
      <SmoothScroll enabled={ready} />
      <Nav show={ready} />
      <main id="main-content">
        <Hero ready={ready} />
        <Marquee />
        <Manifesto />
        <Architecture />
        <Solutions />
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
