"use client";

import { useRef } from "react";
import useIntro from "@/hooks/useIntro";
import { EASE } from "@/lib/constants";
import { cn } from "@/lib/utils";

/** Counts from 0 to `value` when scrolled into view. The final value is the SSR default. */
export default function CountUp({ value, suffix = "", duration = 1.8, className }) {
  const ref = useRef(null);

  useIntro(
    ref,
    (tl, element) => {
      const text = element.querySelector("[data-count]").firstChild;
      const counter = { current: 0 };
      text.data = "0";
      tl.to(counter, {
        current: value,
        duration,
        ease: EASE.out,
        onUpdate: () => {
          text.data = String(Math.round(counter.current));
        },
      });
    },
    { trigger: "scroll", start: "top 92%" },
  );

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      <span aria-hidden="true">
        <span data-count>{value}</span>
        {suffix}
      </span>
      <span className="sr-only">
        {value}
        {suffix}
      </span>
    </span>
  );
}
