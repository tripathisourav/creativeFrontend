const img = (id, width = 1200) => `https://images.unsplash.com/${id}?w=${width}&q=80`;

/** All About-page copy lives here. Edit freely. */
export const about = {
  portrait: {
    src: img("photo-1515886657613-9f3515b0c78f", 800),
    alt: "Portrait of a full-stack developer",
  },
  statement:
    "I build intelligent software that turns ambitious AI ideas into reliable, useful products.",
  body: "I am Sourabh Tripathi, an AI Developer and full-stack engineer focused on machine learning, AI/ML systems, agentic AI, and generative AI. I work across modern interfaces, scalable APIs, data pipelines, model integration, and intelligent automation. Every project connects thoughtful engineering with real-world impact, from the first system design to deployment and iteration.",
  cta: { label: "Explore my projects", href: "/work" },
  panels: [
    { src: img("photo-1555066931-4365d14bab8c"), alt: "Code editor showing a software development project" },
    { src: img("photo-1518770660439-4636190af475"), alt: "Electronic circuit board representing AI systems" },
    { src: img("photo-1558494949-ef010cbdcc31"), alt: "Modern server infrastructure" },
  ],
  services: ["Full-stack Development", "Machine Learning", "Generative & Agentic AI"],
  stats: [
    { value: 12, suffix: "+", label: "Projects built" },
    { value: 8, suffix: "+", label: "AI and ML solutions" },
    { value: 3, suffix: "+", label: "Years of development" },
  ],
  clients: ["Full-stack Systems", "AI Applications", "Machine Learning", "LLM Integration", "Agentic Workflows", "Cloud Platforms"],
  contact: { label: "sourabh12abh@gmail.com", href: "mailto:sourabh12abh@gmail.com" },
  marquee: [
    "Full-stack development",
    "Machine learning",
    "AI/ML engineering",
    "Agentic AI",
    "Generative AI",
    "LLM applications",
    "Cloud deployment",
  ],
  experience: [
    {
      period: "2024 — Now",
      role: "AI Developer & Full-stack Engineer",
      company: "Independent",
      summary:
        "Building AI-powered web applications, LLM integrations, machine learning systems, and autonomous agent workflows from design to deployment.",
    },
    {
      period: "2021 — 2024",
      role: "Full-stack Developer",
      company: "Software Projects",
      summary:
        "Developed responsive applications, REST APIs, databases, authentication flows, and scalable cloud-ready features.",
    },
    {
      period: "2019 — 2021",
      role: "Software Development",
      company: "Learning & Practice",
      summary:
        "Built a strong foundation in programming, web technologies, algorithms, data structures, and software engineering.",
    },
    {
      period: "2018",
      role: "Programming Foundations",
      company: "Independent",
      summary: "Started learning software development and problem solving through practical projects and coding exercises.",
    },
  ],
};
