import { cn } from "@/lib/utils";

/**
 * Hover roll-over: the label slides up while a duplicate slides in.
 * Triggers on its own hover or on any ancestor marked `group/roll`.
 */
export default function RollText({ children, className }) {
  return (
    <span className={cn("group/roll relative inline-block overflow-hidden align-bottom leading-[1.25]", className)}>
      <span className="block transition-transform duration-500 ease-expo group-hover/roll:-translate-y-full group-focus-visible/roll:-translate-y-full">
        {children}
      </span>
      <span
        aria-hidden="true"
        className="absolute left-0 top-0 block translate-y-full transition-transform duration-500 ease-expo group-hover/roll:translate-y-0 group-focus-visible/roll:translate-y-0"
      >
        {children}
      </span>
    </span>
  );
}
