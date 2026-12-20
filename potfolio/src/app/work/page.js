import WorkSection from "@/components/sections/work/WorkSection";
import { site } from "@/data/navigation";

export const metadata = {
  title: "Work",
  description: `Selected fashion film, photography and visual design projects by ${site.name}.`,
};

export default function WorkPage() {
  return <WorkSection />;
}
