import HomeMeta from "@/components/sections/home/HomeMeta";
import InfiniteCarousel from "@/components/sections/home/InfiniteCarousel";
import { projects } from "@/data/projects";

export default function Home() {
  return (
    <main id="main" className="relative h-svh w-full overflow-hidden">
      <h1 className="sr-only">Sourabh Tripathi — selected work</h1>
      <InfiniteCarousel projects={projects} />
      <HomeMeta count={projects.length} />
    </main>
  );
}
