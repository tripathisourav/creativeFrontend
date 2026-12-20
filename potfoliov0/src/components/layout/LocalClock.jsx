"use client";

import useClock from "@/hooks/useClock";
import { SITE } from "@/lib/constants";

/** "14:32 IST" in the site's home time zone. */
export default function LocalClock({ className }) {
  const time = useClock(SITE.timeZone);
  return (
    <span className={className}>
      <span className="tabular-nums">{time}</span> {SITE.timeZoneLabel}
    </span>
  );
}
