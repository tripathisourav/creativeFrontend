import RollText from "@/components/ui/RollText";
import TransitionLink from "@/components/ui/TransitionLink";
import { cn } from "@/lib/utils";

const Arrow = ({ className }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    className={cn("absolute inset-0 h-full w-full transition-transform duration-500 ease-expo", className)}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
  >
    <path d="M2 8h12M9 3l5 5-5 5" />
  </svg>
);

/** Link with a rolling label and an arrow that slides on hover. */
export default function ArrowLink({ href, children, className, ...props }) {
  return (
    <TransitionLink href={href} className={cn("group/roll inline-flex items-center gap-3", className)} {...props}>
      <RollText>{children}</RollText>
      <span aria-hidden="true" className="relative inline-block h-4 w-4 overflow-hidden">
        <Arrow className="group-hover/roll:translate-x-full" />
        <Arrow className="-translate-x-full group-hover/roll:translate-x-0" />
      </span>
    </TransitionLink>
  );
}
