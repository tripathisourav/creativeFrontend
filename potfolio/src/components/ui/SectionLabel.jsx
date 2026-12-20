"use client";

import TextReveal from "./TextReveal";

/**
 * SectionLabel — the small mono eyebrow used above sections, e.g. "(About)".
 * Reveals on scroll by default.
 *
 * @param {object} props
 * @param {string} props.text
 * @param {string} [props.className]
 */
const SectionLabel = ({ text, className = "" }) => {
  return (
    <TextReveal trigger="scroll" splitBy="chars" stagger={0.02} duration={0.4}>
      <span className={`font-mono text-[0.7rem] uppercase tracking-[0.2em] text-[#010101]/50 ${className}`}>
        {text}
      </span>
    </TextReveal>
  );
};

export default SectionLabel;