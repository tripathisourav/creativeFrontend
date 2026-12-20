"use client";

import { useSyncExternalStore } from "react";

const DEFAULT_WIDTH = 1280;
const DEFAULT_HEIGHT = 800;

const subscribe = (notify) => {
  window.addEventListener("resize", notify);
  return () => window.removeEventListener("resize", notify);
};

/** Window width in px (primitive snapshot, so it never causes extra renders). */
export const useViewportWidth = () =>
  useSyncExternalStore(subscribe, () => window.innerWidth, () => DEFAULT_WIDTH);

export const useViewportHeight = () =>
  useSyncExternalStore(subscribe, () => window.innerHeight, () => DEFAULT_HEIGHT);
