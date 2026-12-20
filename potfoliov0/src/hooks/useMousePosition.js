"use client";

import { useEffect, useRef } from "react";

/**
 * Latest pointer position as a ref (no re-renders). `moved` flips to true on
 * the first pointermove so consumers can avoid animating from (0, 0).
 */
export default function useMousePosition() {
  const position = useRef({ x: 0, y: 0, moved: false });

  useEffect(() => {
    const onMove = (event) => {
      position.current.x = event.clientX;
      position.current.y = event.clientY;
      position.current.moved = true;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return position;
}
