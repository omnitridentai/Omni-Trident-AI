// Project copy and screenshots from the existing OmniTrident AI portfolio.
// Source: omsurgicalconcern/omnitridentai-website, src/data/site.ts.
export const projects = [
  {
    slug: "hams-group",
    name: "HAMS Group",
    sector: "Corporate",
    status: "Live",
    liveUrl: "https://hamsgroup.com.np/",
    screenshot: "/projects/project-hams-group.png",
    summary: "One digital home for a diverse group of businesses in Nepal.",
    description:
      "A corporate website bringing HAMS Group’s businesses, leadership and vision together in one accessible destination.",
    details: [
      "HAMS Group brings together businesses across healthcare, mobility, medical devices, education, technology and agriculture. The website introduces the group and helps visitors explore its companies and the sectors they serve.",
      "Clear navigation connects the group overview, leadership and business portfolio, giving customers and partners a straightforward way to learn about HAMS Group and find the right company to contact.",
    ],
    services: ["Web design", "Development", "Corporate website"],
  },
  {
    slug: "hams-motors",
    name: "HAMs Motors",
    sector: "Automotive",
    status: "Ongoing",
    liveUrl: "https://www.hams.com.np/",
    screenshot: "/projects/project-hams-motors.png",
    summary: "A clearer digital experience for an evolving mobility business.",
    description:
      "A connected digital presence designed to make the brand, its vehicles and customer journey easier to navigate.",
    details: [
      "HAMs Motors needed a digital experience capable of bringing its growing mobility portfolio into one clear, confident destination. The project focuses on helping customers understand the brand, explore vehicles and move naturally towards an enquiry.",
      "We are shaping the website around practical product discovery, strong visual storytelling and a flexible content structure. The result is designed to support today’s vehicle lineup while giving the business room to expand into new categories and customer journeys.",
    ],
    services: ["Web design", "Development", "Digital strategy"],
  },
  {
    slug: "qjmotor",
    name: "QJMotor",
    sector: "Automotive",
    status: "Ongoing",
    liveUrl: "https://www.qjmotornepal.com/",
    screenshot: "/projects/project-qjmotor.png",
    summary: "A focused product and brand experience for motorcycle customers.",
    description:
      "A product-led experience that gives riders a direct path from exploration to enquiry while keeping the brand distinctive.",
    details: [
      "The QJMotor experience is built for riders comparing models, specifications and the character of each motorcycle. Our direction puts the product first, using clear navigation and strong imagery to make exploration feel immediate rather than technical.",
      "Behind the visual layer, the structure is designed to keep model information consistent and easy to maintain. Calls to action connect product interest with the next practical step, creating a smoother path from first visit to dealership enquiry.",
    ],
    services: ["Web design", "Development", "Content system"],
  },
  {
    slug: "om-surgical-concern",
    name: "OM Surgical Concern",
    sector: "Healthcare",
    status: "Ongoing",
    liveUrl: "https://www.omsurgicalconcern.com/",
    screenshot: "/projects/project-om--surgicalconcern.png",
    summary: "A dependable digital presence for a specialist healthcare supplier.",
    description:
      "A structured healthcare catalogue and company experience built around clarity, trust and practical product discovery.",
    details: [
      "OM Surgical Concern serves healthcare professionals who need accurate information and dependable access to specialist equipment. The website is being organised around clarity, making it easier to understand the company, browse product categories and begin a direct conversation.",
      "The design balances a modern digital presence with the restraint expected in healthcare. Clear hierarchy, readable product information and a scalable catalogue foundation help the business communicate trust while preparing for continued growth.",
    ],
    services: ["UX strategy", "Web development", "Product catalogue"],
  },
  {
    slug: "bhandari-surgical-house",
    name: "Bhandari Surgical House",
    sector: "Healthcare",
    status: "Ongoing",
    liveUrl: "https://www.bhandarisurgicalhouse.com/",
    screenshot: "/projects/project-bhandari-surgical-house.png",
    summary: "A modern digital foundation for a long-standing surgical business.",
    description:
      "A straightforward company and catalogue platform designed to support customers, partners and future digital growth.",
    details: [
      "Bhandari Surgical House needed a digital foundation that reflects the experience of the business while making its offering easier to navigate online. The project brings company information, product discovery and customer contact into one coherent experience.",
      "We are designing the platform to remain straightforward for visitors and manageable for the internal team. A flexible content and catalogue structure gives the business a reliable base for adding products, sharing updates and expanding future digital services.",
    ],
    services: ["Digital direction", "Interface design", "Development"],
  },
] as const;

export type Project = (typeof projects)[number];
