"use client";

import { useCallback, useSyncExternalStore } from "react";

const PLACEHOLDER = "--:--";
const getServerSnapshot = () => PLACEHOLDER;

/** "14:32" in the given time zone, refreshed every 20 seconds. */
export default function useClock(timeZone) {
  const format = useCallback(
    () =>
      new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone,
      }).format(new Date()),
    [timeZone],
  );

  const subscribe = useCallback((notify) => {
    const id = setInterval(notify, 20000);
    return () => clearInterval(id);
  }, []);

  return useSyncExternalStore(subscribe, format, getServerSnapshot);
}
