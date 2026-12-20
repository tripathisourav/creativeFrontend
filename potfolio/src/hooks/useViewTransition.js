"use client";

import { useTransition } from "@/context/TransitionContext";

/**
 * Thin wrapper over the global TransitionContext so existing call sites keep
 * working. Returns { navigateTo } which triggers the strip-wipe page
 * transition through the persistent overlay provider.
 */
const useViewTransition = () => {
  const { navigateTo } = useTransition();
  return { navigateTo };
};

export default useViewTransition;