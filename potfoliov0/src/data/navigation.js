import { projects } from "@/data/projects";
import { SITE } from "@/lib/constants";
import { toPathname } from "@/lib/utils";

/**
 * The only place that lists pages. Add an item here (plus its page file) and
 * the navbar, mobile menu, footer, work-page header and transition title all
 * pick it up.
 */
export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

/** Routes that draw their own header/footer, so the global navbar steps aside. */
export const CHROMELESS_ROUTES = ["/work"];

export const BACK_HREF = "/";

/** Title flashed in the middle of the screen during a page transition. */
export const getRouteTitle = (href) => {
  const path = toPathname(href);
  const link = NAV_LINKS.find((item) => item.href === path);
  if (link) return link.label;

  const project = projects.find((item) => path === `/projects/${item.slug}`);
  return project ? project.title : SITE.name;
};
