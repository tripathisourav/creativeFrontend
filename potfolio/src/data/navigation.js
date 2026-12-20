/**
 * Single source of truth for navigation.
 *
 * Adding a new nav item or page = add an entry here + create the page file.
 * Nothing else needs to change: Navbar, MobileMenu, Footer and the work-page
 * header/footer rows all read from this module.
 */

export const site = {
  name: "SWARAJ SINGH",
  shortName: "SS",
  role: "Fashion & Visual Designer",
  location: "Mumbai, India",
  timezone: "Asia/Kolkata",
  email: "hello@swarajsingh.studio",
  phone: "+91 98765 43210",
  availability: "Available for work",
  description:
    "Portfolio of Swaraj Singh — fashion film, photography and motion design exploring the space between garment, body and emptiness.",
  url: "https://swarajsingh.studio",
};

export const navigation = [
  { label: "Home", href: "/" },
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const socialLinks = [
  { label: "Instagram", href: "https://instagram.com/swarajsingh", handle: "@swarajsingh" },
  { label: "LinkedIn", href: "https://linkedin.com/in/swarajsingh", handle: "in/swarajsingh" },
  { label: "Behance", href: "https://behance.net/swarajsingh", handle: "swarajsingh" },
  { label: "Vimeo", href: "https://vimeo.com/swarajsingh", handle: "swarajsingh" },
];

/**
 * Resolves the page title shown in the transition flash + document metadata.
 * @param {string} pathname - current route path
 * @returns {string}
 */
export function getTitle(pathname) {
  if (pathname === "/") return site.name;
  const item = navigation.find((n) => n.href === pathname);
  if (item) return `${item.label} — ${site.name}`;
  const projectSlug = pathname.startsWith("/projects/")
    ? pathname.slice("/projects/".length)
    : "";
  const project = projects.find((entry) => entry.slug === projectSlug);
  if (project) return `${project.title} — ${site.name}`;
  return `${site.name}`;
}
import { projects } from "@/data/projects";
