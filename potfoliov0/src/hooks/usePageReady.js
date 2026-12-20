"use client";

import { useSyncExternalStore } from "react";
import { useTransitionContext } from "@/context/TransitionContext";

const getServerSnapshot = () => false;

/**
 * True once the current page is visible (preloader finished / transition
 * revealing). Mount animations wait for this instead of using fixed delays.
 */
export default function usePageReady() {
  const { readySignal } = useTransitionContext();
  return useSyncExternalStore(readySignal.subscribe, readySignal.get, getServerSnapshot);
}
