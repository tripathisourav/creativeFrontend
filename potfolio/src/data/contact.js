/**
 * All Contact-page copy lives here — nothing is hardcoded in JSX.
 */

import { site, socialLinks } from "./navigation";

export const contact = {
  hero: {
    eyebrow: "(Contact)",
    heading: "Let's work together.",
    intro:
      "For commissions, collaborations and conversations about fashion film, photography and motion. Tell me what you are building — I answer within two working days.",
    image:
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&q=90",
    imageAlt: "Studio still life — fabric and light",
    insetImage:
      "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=800&q=80",
    insetImageAlt: "Close-up of a garment detail in motion",
    indexNumber: "01",
  },

  specBlocks: [
    { label: "Email", value: site.email, href: `mailto:${site.email}` },
    { label: "Phone", value: site.phone, href: `tel:${site.phone.replace(/\s/g, "")}` },
    { label: "Location", value: site.location },
    { label: "Hours", value: "Mon — Fri, 10:00 — 19:00 IST" },
    { label: "Socials", value: socialLinks.map((s) => s.label).join(" / ") },
    { label: "Colophon", value: `Designed & built by ${site.name}` },
  ],

  form: {
    projectTypes: [
      "Fashion Film",
      "Photography",
      "Brand Identity",
      "Motion Graphics",
      "Art Direction",
      "Other",
    ],
    budgets: ["< ₹1L", "₹1L — ₹5L", "₹5L — ₹15L", "₹15L+", "Let's discuss"],
    labels: {
      name: "Your name",
      email: "Email address",
      message: "Project details",
      submit: "Send message",
      sending: "Sending…",
      success: "Message sent. I will reply soon.",
      error: "Something went wrong. Please try again.",
    },
    placeholders: {
      name: "Ada Lovelace",
      email: "ada@example.com",
      message: "Tell me about the project, timeline and references…",
    },
  },

  /**
   * Serif overlay list — every word is a link (Lotta Stone style).
   */
  overlay: {
    image:
      "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=2000&q=90",
    imageAlt: "Full-bleed editorial frame",
    words: [
      { text: site.email, href: `mailto:${site.email}` },
      { text: "Instagram", href: socialLinks[0].href },
      { text: "LinkedIn", href: socialLinks[1].href },
      { text: "Behance", href: socialLinks[2].href },
      { text: "Vimeo", href: socialLinks[3].href },
      { text: "Fashion Film", href: "/work" },
      { text: "Photography", href: "/work" },
      { text: "Motion", href: "/work" },
      { text: "Art Direction", href: "/about" },
      { text: "Collaborate", href: "mailto:hello@swarajsingh.studio" },
    ],
  },

  footer: {
    wordmark: site.name,
    note: `© ${site.name}. All rights reserved.`,
  },
};