"use client";

import { useTransitionContext } from "@/context/TransitionContext";

/** Navigate through the strip-wipe transition: `navigateTo("/about")`. */
export default function useViewTransition() {
  const { navigateTo } = useTransitionContext();
  return { navigateTo };
}
