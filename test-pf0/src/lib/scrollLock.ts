/* src/lib/scrollLock.ts - Reference-counted scroll lock that also stops Lenis.
 *
 * Lenis listens for wheel events on window, so `overflow: hidden` is not enough.
 * We intercept wheel / touch / scroll keys in the capture phase before Lenis sees
 * them. Anything inside an element marked `data-lenis-prevent` (modal panels)
 * is left alone so it can still scroll natively.
 */
let locks = 0

const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'])

function insideScrollable(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest('[data-lenis-prevent]') !== null
}

function blockPointerScroll(e: Event): void {
  if (insideScrollable(e.target)) return
  e.preventDefault()
  e.stopPropagation()
}

function blockKeys(e: KeyboardEvent): void {
  if (!SCROLL_KEYS.has(e.key) || insideScrollable(e.target)) return
  e.preventDefault()
  e.stopPropagation()
}

const options = { capture: true, passive: false } as const

export function lockScroll(): () => void {
  locks += 1
  if (locks === 1) {
    window.addEventListener('wheel', blockPointerScroll, options)
    window.addEventListener('touchmove', blockPointerScroll, options)
    window.addEventListener('keydown', blockKeys, options)
  }
  let released = false
  return () => {
    if (released) return
    released = true
    locks -= 1
    if (locks === 0) {
      window.removeEventListener('wheel', blockPointerScroll, options)
      window.removeEventListener('touchmove', blockPointerScroll, options)
      window.removeEventListener('keydown', blockKeys, options)
    }
  }
}
