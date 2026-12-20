"use client";

import { createContext, useContext } from "react";

export const TransitionContext = createContext(null);

export function useTransitionContext() {
  const context = useContext(TransitionContext);
  if (!context) {
    throw new Error("Transition hooks must be used inside <TransitionProvider>.");
  }
  return context;
}
