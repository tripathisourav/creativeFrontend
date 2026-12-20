"use client";

import { useReducedMotion } from "@/hooks/useMediaQuery";

/**
 * RollText — link hover effect where the label slides up and a duplicate
 * slides in from below. CSS-driven (see .roll-text in globals.css) so it
 * stays in sync with the shared easing tokens; renders plain text under
 * reduced motion.
 *
 * Works inside a `.group` parent (Navbar links) or standalone on its own hover.
 *
 * @param {object} props
 * @param {string} props.text
 * @param {string} [props.className]
 */
const RollText = ({ text, className = "" }) => {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={`roll-text ${className}`}>
      <span className="roll-text-face">{text}</span>
      <span aria-hidden="true" className="roll-text-face roll-text-face--clone">
        {text}
      </span>
    </span>
  );
};

export default RollText;