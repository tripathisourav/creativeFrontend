"use client";

import { MEDIA } from "@/lib/constants";
import useMediaQuery from "@/hooks/useMediaQuery";

export default function useReducedMotion() {
  return useMediaQuery(MEDIA.reducedMotion);
}
