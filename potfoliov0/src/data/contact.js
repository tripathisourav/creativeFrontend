const img = (id, width = 1200) => `https://images.unsplash.com/${id}?w=${width}&q=80`;

/** All Contact-page copy and form options live here. Edit freely. */
export const contact = {
  heading: "Let's work together.",
  intro:
    "Tell me about the AI product, full-stack application, or software system you want to build.",
  email: "sourabh12abh@gmail.com",
  phone: "",
  location: "Based in India, working worldwide",
  availability: "Available for development opportunities",
  credit: "Designed & built by Sourabh Tripathi ®",
  images: {
    main: { src: img("photo-1555066931-4365d14bab8c", 1000), alt: "Developer working in a code editor" },
    inset: { src: img("photo-1518770660439-4636190af475", 600), alt: "Electronic circuit board for intelligent systems" },
    wall: { src: img("photo-1558494949-ef010cbdcc31", 2000), alt: "Modern technology infrastructure" },
  },
  socials: [
    { label: "GitHub", href: "https://github.com/tripathisourav" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/sourabh-tripathi-088124305/" },
    { label: "X", href: "https://x.com/Souravtripathi_" },
    { label: "Instagram", href: "https://www.instagram.com/sourabhtripathi_/" },
  ],
  projectTypes: ["Full-stack web app", "Machine learning", "Agentic AI", "Generative AI", "LLM integration", "Something else"],
  budgets: ["Under $2k", "$2k – $5k", "$5k – $10k", "$10k +", "Not sure yet"],
  wall: [
    { label: "Email", href: "mailto:sourabh12abh@gmail.com", note: "01", italic: true },
    { label: "Instagram", href: "https://www.instagram.com/sourabhtripathi_/", note: "02" },
    { label: "Full-stack", href: "/work", note: "03", italic: true },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/sourabh-tripathi-088124305/", note: "04" },
    { label: "Machine Learning", href: "/work", note: "05" },
    { label: "X", href: "https://x.com/Souravtripathi_", note: "06", italic: true },
    { label: "Generative AI", href: "/work", note: "07" },
    { label: "GitHub", href: "https://github.com/tripathisourav", note: "08" },
  ],
};
