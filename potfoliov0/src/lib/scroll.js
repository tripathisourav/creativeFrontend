import { ScrollTrigger } from "@/libs/gsap";
import { debounce } from "@/lib/utils";

/** Debounced ScrollTrigger.refresh, safe to call from every image onLoad. */
export const refreshScroll = debounce(() => ScrollTrigger.refresh(), 150);
