"use client";

import { useContext } from "react";
import { LenisContext } from "@/context/LenisContext";

/**
 * Returns the Lenis controller: { instance, lock, unlock, scrollTo }.
 * lock/unlock are counted, call them in matching pairs (see MobileMenu).
 */
export default function useLenis() {
  return useContext(LenisContext);
}
