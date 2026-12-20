import { NAV_LINKS } from "@/data/navigation";
import { projects } from "@/data/projects";
import { SITE } from "@/lib/constants";

export default function sitemap() {
  const pages = NAV_LINKS.map((link) => link.href);
  const projectPages = projects.map((project) => `/projects/${project.slug}`);
  return [...pages, ...projectPages].map((path) => ({ url: `${SITE.url}${path}` }));
}
