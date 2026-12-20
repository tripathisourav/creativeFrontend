import { cn } from "@/lib/utils";

/** Small muted mono caption used for row labels and metadata. */
export default function SectionLabel({ as: Tag = "span", className, children }) {
  return <Tag className={cn("font-mono text-[0.75rem] leading-snug text-muted", className)}>{children}</Tag>;
}
