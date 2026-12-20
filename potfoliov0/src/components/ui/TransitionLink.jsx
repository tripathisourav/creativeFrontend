"use client";

import Link from "next/link";
import useViewTransition from "@/hooks/useViewTransition";
import { isInternalHref, isModifiedEvent } from "@/lib/utils";

/**
 * next/link that routes through the strip-wipe transition. Modified clicks
 * (new tab, etc.) and external links keep their native behaviour.
 * `onNavigate` runs right before the transition starts (e.g. close a menu).
 */
export default function TransitionLink({ href, onNavigate, onClick, children, ...props }) {
  const { navigateTo } = useViewTransition();

  const handleClick = (event) => {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      isModifiedEvent(event) ||
      props.target === "_blank" ||
      !isInternalHref(href)
    ) {
      return;
    }
    event.preventDefault();
    onNavigate?.();
    navigateTo(href);
  };

  return (
    <Link href={href} onClick={handleClick} {...props}>
      {children}
    </Link>
  );
}
