import { notFound } from "next/navigation";
import ProjectPage from "@/components/sections/project/ProjectPage";
import { projects } from "@/data/projects";

export const generateStaticParams = () => projects.map((project) => ({ slug: project.slug }));

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) return {};

  return {
    title: project.title,
    description: project.description,
    openGraph: { images: [{ url: project.heroImage ?? project.coverImage }] },
  };
}

export default async function Page({ params }) {
  const { slug } = await params;

  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) notFound();

  const project = projects[index];
  const nextProject = projects[(index + 1) % projects.length];

  return <ProjectPage project={project} nextProject={nextProject} />;
}
