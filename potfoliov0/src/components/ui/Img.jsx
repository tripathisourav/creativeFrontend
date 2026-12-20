"use client";

import Image from "next/image";
import { refreshScroll } from "@/lib/scroll";
import { cn } from "@/lib/utils";

/**
 * Fill-mode next/image: the parent must be `relative` with a size.
 * Refreshes ScrollTrigger positions when the image finishes loading.
 */
export default function Img({ src, alt = "", sizes = "100vw", eager = false, className, onLoad, ...props }) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      draggable={false}
      className={cn("select-none object-cover", className)}
      onLoad={(event) => {
        refreshScroll();
        onLoad?.(event);
      }}
      {...props}
    />
  );
}
