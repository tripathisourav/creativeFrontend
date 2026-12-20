import { cn } from "@/lib/utils";

/**
 * Label + error wrapper for a form control. The control gets an animated
 * underline on focus. Pass `htmlFor` matching the control's id; the control
 * should set aria-describedby={`${htmlFor}-error`} when `error` is present.
 */
export default function Field({ htmlFor, label, error, hint, children, className }) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={htmlFor} className="font-mono text-[0.75rem] uppercase tracking-wide text-muted">
          {label}
        </label>
        {hint ? <span className="font-mono text-[0.7rem] tabular-nums text-muted">{hint}</span> : null}
      </div>
      <div className="relative border-b border-ink/20 after:absolute after:inset-x-0 after:-bottom-px after:h-px after:origin-left after:scale-x-0 after:bg-ink after:transition-transform after:duration-700 after:ease-expo focus-within:after:scale-x-100">
        {children}
      </div>
      <p id={`${htmlFor}-error`} role={error ? "alert" : undefined} className="min-h-[1.1em] text-[0.8rem] text-red-700">
        {error}
      </p>
    </div>
  );
}
