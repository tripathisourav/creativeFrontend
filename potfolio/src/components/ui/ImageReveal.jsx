"use client";

import { useRef } from "react";
import gsap, { useGSAP, ScrollTrigger } from "@/libs/gsap";
import { useReducedMotion } from "@/hooks/useMediaQuery";
import Image from "next/image";

/**
 * ImageReveal — clip-path wipe on scroll with an inner scale settle.
 * The classic "curtain lift" used across the site for portraits and covers.
 *
 * @param {object} props
 * @param {string} props.src
 * @param {string} props.alt
 * @param {string} [props.className] - wrapper classes (controls aspect/size)
 * @param {string} [props.imgClassName] - image classes (object-cover etc.)
 * @param {boolean} [props.priority] - preload flag for above-the-fold images
 * @param {string} [props.sizes] - responsive image sizing hint
 * @param {string} [props.start] - ScrollTrigger start (default "top 85%")
 */
const ImageReveal = ({
  src,
  alt,
  className = "",
  imgClassName = "",
  priority = false,
  sizes = "100vw",
  start = "top 85%",
}) => {
  const wrapperRef = useRef(null);
  const imgRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      const wrapper = wrapperRef.current;
      const img = imgRef.current;
      if (!wrapper || !img) return;

      if (reducedMotion) {
        gsap.set([wrapper, img], { clipPath: "inset(0% 0% 0% 0%)", scale: 1 });
        return;
      }

      gsap.fromTo(
        wrapper,
        { clipPath: "inset(100% 0% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.4,
          ease: "expo.out",
          scrollTrigger: { trigger: wrapper, start, once: true },
        },
      );

      gsap.fromTo(
        img,
        { scale: 1.35 },
        {
          scale: 1,
          duration: 1.6,
          ease: "expo.out",
          scrollTrigger: { trigger: wrapper, start, once: true },
        },
      );
    },
    { scope: wrapperRef, dependencies: [start, reducedMotion] },
  );

  return (
    <div ref={wrapperRef} className={`relative overflow-hidden ${className}`}>
      <Image
        ref={imgRef}
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        preload={priority}
        onLoad={() => ScrollTrigger.refresh()}
        className={`object-cover will-change-transform ${imgClassName}`}
      />
    </div>
  );
};

export default ImageReveal;