import { MEDIA } from "@/lib/constants";

export const cn = (...classes) => classes.filter(Boolean).join(" ");

export const pad = (value, length = 2) => String(value).padStart(length, "0");

const canMatch = () => typeof window !== "undefined" && typeof window.matchMedia === "function";

export const prefersReducedMotion = () => canMatch() && window.matchMedia(MEDIA.reducedMotion).matches;

export const isCoarsePointer = () => canMatch() && window.matchMedia(MEDIA.coarse).matches;

export const isInternalHref = (href) =>
  typeof href === "string" && href.startsWith("/") && !href.startsWith("//");

export const isExternalHttp = (href) => typeof href === "string" && /^https?:\/\//.test(href);

/** "/work/?a=1#b" -> "/work" */
export const toPathname = (href) => {
  try {
    return new URL(href, "http://local").pathname.replace(/\/+$/, "") || "/";
  } catch {
    return "/";
  }
};

export const isModifiedEvent = (event) =>
  event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button > 0;

/**
 * Minimal observable value, consumed with useSyncExternalStore so imperative
 * code (timelines) can publish state without re-rendering the tree.
 */
export const createSignal = (initial) => {
  let value = initial;
  const listeners = new Set();
  return {
    get: () => value,
    set: (next) => {
      if (next === value) return;
      value = next;
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
};

export const debounce = (fn, wait) => {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn(...args), wait);
  };
};
