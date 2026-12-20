import { Suspense } from "react";
import { notFound } from "next/navigation";
import { projects } from "@/data/projects";
import ProjectPage from "@/components/ProjectPage";
import { site } from "@/data/navigation";

async function ProjectContent({ params }) {
  const { slug } = await params;

  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();

  const project = projects[index];
  const nextIndex = (index + 1) % projects.length;
  const nextProject = projects[nextIndex];

  return <ProjectPage project={project} nextProject={nextProject} />;
}

function ProjectFallback() {
  return (
    <main aria-busy="true" className="min-h-screen bg-paper px-page pb-16 pt-28 text-ink">
      <div className="h-[65vh] animate-pulse bg-ink/5" />
    </main>
  );
}

export default function Page({ params }) {
  return (
    <Suspense fallback={<ProjectFallback />}>
      <ProjectContent params={params} />
    </Suspense>
  );
}

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);

  if (!project) {
    return { title: "Project not found" };
  }

  return {
    title: project.title,
    description: project.description.slice(0, 160),
    openGraph: {
      title: project.title,
      description: project.description,
      images: [
        {
          url: project.heroImage,
          width: 1200,
          height: 630,
          alt: project.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} — ${site.name}`,
      description: project.description.slice(0, 120),
    },
  };
}