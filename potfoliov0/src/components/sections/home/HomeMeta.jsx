"use client";

import TextReveal from "@/components/ui/TextReveal";
import LocalClock from "@/components/layout/LocalClock";
import { SITE } from "@/lib/constants";
import { pad } from "@/lib/utils";

/** Mono captions pinned to the bottom corners of the home screen. */
export default function HomeMeta({ count }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 px-[var(--gutter)] pb-5 font-mono text-[0.75rem] leading-snug">
      <TextReveal delay={0.4}>
        <p className="font-mono">
          Selected work ({pad(count)})
          <br />
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {SITE.status}
          </span>
        </p>
      </TextReveal>
      <TextReveal delay={0.5} className="text-right">
        <p className="font-mono">
          {SITE.location}
          <br />
          <LocalClock />
        </p>
      </TextReveal>
    </div>
  );
}
