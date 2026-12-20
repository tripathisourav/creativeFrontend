/**
 * All About-page copy lives here — nothing is hardcoded in JSX.
 * Edit freely; the page composition reads from this module.
 */

export const about = {
  hero: {
    eyebrow: "(About)",
    portrait:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80",
    portraitAlt: "Portrait of Swaraj Singh in the studio",
    statement:
      "I am Swaraj Singh — a fashion and visual designer working between film, photography and motion. My practice is a quiet investigation of form, void and the space a garment occupies while worn.",
    body: "Over the past five years I have built a body of work that treats clothing as architecture and the body as landscape. Working with directors, stylists and independent labels across three continents, I craft images that sit somewhere between documentary and dream — precise enough to hold, strange enough to linger. Every project begins with a question about presence: what does it mean to be seen?",
    cta: {
      label: "Explore my projects",
      href: "/work",
    },
    sideImage:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1600&q=90",
    sideImageAlt: "Editorial fashion frame from the Archive FF24 collection",
  },

  services: [
    "Photography",
    "Fashion Film",
    "Brand Identity",
    "Motion Graphics",
    "Art Direction",
    "Creative Direction",
    "Styling",
    "Set Design",
  ],

  infoRows: [
    {
      label: "Services",
      values: ["Photography", "Brand Identity", "Motion Graphics", "Art Direction"],
    },
    {
      label: "Based in",
      values: ["Mumbai, India", "Available worldwide"],
    },
    {
      label: "Clients",
      values: ["Independent Labels", "Fashion Films", "Editorial", "Brands"],
    },
  ],

  stats: [
    { value: 48, suffix: "+", label: "Projects completed" },
    { value: 23, suffix: "", label: "Clients worldwide" },
    { value: 5, suffix: "", label: "Years of experience" },
    { value: 12, suffix: "", label: "Awards & features" },
  ],

  timeline: [
    {
      period: "2024 — Present",
      title: "Independent Studio",
      description:
        "Running a solo practice: fashion films, editorial campaigns and visual identity for independent labels. The Archive FF24 retrospective premiered at two festivals.",
    },
    {
      period: "2022 — 2024",
      title: "Creative Director — Nimbus Collective",
      description:
        "Led visual direction for a collective of twelve designers. Shipped the Concrete Bloom series across five cities and rebuilt the studio's motion language.",
    },
    {
      period: "2020 — 2022",
      title: "Senior Designer — Frame & Void",
      description:
        "Art direction and photography for seasonal campaigns. Developed the White Noise conceptual series, featured in three international publications.",
    },
    {
      period: "2019 — 2020",
      title: "Junior Designer — Atelier Norte",
      description:
        "First professional role. Learned the craft of image-making on set: lighting, styling coordination and post-production pipelines.",
    },
  ],

  clients: [
    "Archive FF24",
    "Nimbus Collective",
    "Frame & Void",
    "Atelier Norte",
    "Solitude Studies",
    "Maison Void",
    "Studio K",
    "Northbound",
  ],

  contact: {
    label: "Have a project in mind?",
    cta: "Start a conversation",
    href: "/contact",
  },
};