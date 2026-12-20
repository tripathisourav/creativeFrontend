"use client";

import { createContext, useContext } from "react";

/**
 * Lenis Context - exposes the Lenis instance globally
 * Allows components to stop/start smooth scroll and use scrollTo
 */

const LenisContext = createContext(null);

export const useLenisContext = () => {
  const context = useContext(LenisContext);
  if (!context) {
    throw new Error("useLenisContext must be used within LenisProvider");
  }
  return context;
};

export default LenisContext;