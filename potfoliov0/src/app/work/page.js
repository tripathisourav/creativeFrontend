import WorkPage from "@/components/sections/work/WorkPage";
import { projects } from "@/data/projects";

export const metadata = {
  title: "Work",
  description: "Let's work Together build systems and bring ideas to real world",
};

export default function Page() {
  return <WorkPage projects={projects} />;
}
