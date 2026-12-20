"use client";

import { useRef } from "react";
import gsap, { SplitText, useGSAP } from "@/libs/gsap";
import { EASE, MEDIA } from "@/lib/constants";

/** Paragraph whose words fade from 20% to 100% as it scrolls through view. */
export default function ScrubWords({ children, className }) {
  const ref = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MEDIA.motionOk, () => {
        const split = new SplitText(ref.current, { type: "words" });
        gsap.set(split.words, { opacity: 0.2 });
        gsap.to(split.words, {
          opacity: 1,
          ease: EASE.linear,
          stagger: 0.1,
          scrollTrigger: { trigger: ref.current, start: "top 85%", end: "bottom 55%", scrub: true },
        });
        return () => split.revert();
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <p ref={ref} className={className}>
      {children}
    </p>
  );
}
