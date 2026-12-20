import AboutSection from "@/components/sections/about/AboutSection";
import { site } from "@/data/navigation";

export const metadata = {
  title: "About",
  description: `About ${site.name}, a fashion and visual designer working across film, photography and motion.`,
};

export default function AboutPage() {
  return <AboutSection />;
}
