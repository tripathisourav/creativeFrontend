import Img from "@/components/ui/Img";

/**
 * One full-screen stacked section per gallery image. The container starts
 * rotated; ProjectPage scrubs it to 0 as the section scrolls in.
 */
export default function ProjectGallery({ project }) {
  return project.gallery.map((src, index) => (
    <section key={src} data-stack className="h-svh w-full">
      <div data-rotate className="relative h-full w-full origin-bottom-left rotate-[30deg]">
        <Img
          src={src}
          alt={`${project.title}, image ${index + 1} of ${project.gallery.length}`}
          sizes="100vw"
        />
      </div>
    </section>
  ));
}
