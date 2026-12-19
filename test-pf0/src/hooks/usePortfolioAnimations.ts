/* src/hooks/usePortfolioAnimations.ts - Site-wide GSAP choreography (ScrollTrigger + Draggable)
 *
 * SAFETY RULE: no gsap.from() with scroll-triggered opacity anywhere.
 * Every reveal uses fromTo({opacity: 0.99, y: 28} -> {opacity: 1, y: 0})
 * with clearProps, once: true and invalidateOnRefresh, so an element can
 * NEVER be left stuck invisible if a trigger misfires or positions shift.
 */
import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Draggable } from 'gsap/Draggable'
import { BOOT_EVENT, world } from '../lib/world'

gsap.registerPlugin(ScrollTrigger, Draggable)

export function usePortfolioAnimations() {
  useEffect(() => {
    // Reduced motion: leave everything in its natural, fully visible state
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const litDots: HTMLElement[] = []
    let heroFailsafe = 0
    let cleanupHero: () => void = () => {}

    const ctx = gsap.context(() => {
      /* 1. Razor-thin scroll progress bar (scaleX 0 -> 1, scrubbed) */
      gsap.to('[data-progress-bar]', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
      })

      /* 2. Hero entrance: waits (hidden behind the preloader) until the preloader fires
            BOOT_EVENT, then staggers in. A failsafe timer guarantees it always plays,
            and clearProps leaves no residue - the hero can never stay invisible. */
      const heroTl = gsap.timeline({ paused: true })
      gsap.utils.toArray<HTMLElement>('[data-hero]').forEach((el, i) => {
        heroTl.fromTo(
          el,
          { y: 42, opacity: 0 },
          { y: 0, opacity: 1, duration: 1.0, ease: 'power4.out', clearProps: 'transform,opacity' },
          0.1 + i * 0.14
        )
      })
      const playHero = () => {
        if (heroTl.progress() === 0 && !heroTl.isActive()) heroTl.play()
      }
      window.addEventListener(BOOT_EVENT, playHero, { once: true })
      heroFailsafe = window.setTimeout(playHero, 7000)
      cleanupHero = () => {
        window.removeEventListener(BOOT_EVENT, playHero)
        window.clearTimeout(heroFailsafe)
      }

      /* Hero text drifts up while scrolling away; the 3D sculpture does its own
         rotate / pull-back / fade from world.scrollProgress (no DOM transform). */
      gsap.to('[data-hero-content]', {
        y: -90,
        ease: 'none',
        scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: 0.8 },
      })
      ScrollTrigger.create({
        trigger: '#home',
        start: 'top top',
        end: 'bottom top',
        onUpdate: (self) => {
          world.scrollProgress = self.progress
        },
        onRefresh: (self) => {
          world.scrollProgress = self.progress
        },
      })

      /* 3. Section heading reveals - safe fromTo pattern */
      gsap.utils.toArray<HTMLElement>('h2[data-reveal]').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0.99, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: { trigger: el, start: 'top 95%', once: true, invalidateOnRefresh: true },
          }
        )
      })

      /* 4. Selected Projects cards - per-card triggers, staggered delay,
            impossible to get stuck invisible (from state is 0.99, not 0) */
      gsap.utils.toArray<HTMLElement>('[data-project-card]').forEach((el, i) => {
        gsap.fromTo(
          el,
          { opacity: 0.99, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power3.out',
            delay: Math.min(i * 0.08, 0.32),
            clearProps: 'transform,opacity',
            scrollTrigger: { trigger: el, start: 'top 95%', once: true, invalidateOnRefresh: true },
          }
        )
      })

      /* Floating inset preview cards: gentle vertical parallax (no opacity) */
      gsap.utils.toArray<HTMLElement>('[data-project-inset]').forEach((el) =>
        gsap.fromTo(
          el,
          { y: -16 },
          {
            y: 16,
            ease: 'none',
            scrollTrigger: {
              trigger: el.closest('[data-project-card]') || el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
              invalidateOnRefresh: true,
            },
          }
        )
      )

      /* 5. Skills bento cards - same safe pattern */
      gsap.utils.toArray<HTMLElement>('[data-skill-card]').forEach((el, i) => {
        gsap.fromTo(
          el,
          { opacity: 0.99, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power3.out',
            delay: Math.min(i * 0.06, 0.3),
            clearProps: 'transform,opacity',
            scrollTrigger: { trigger: el, start: 'top 95%', once: true, invalidateOnRefresh: true },
          }
        )
      })

      /* 6. Experience timeline: the organic SVG path draws itself downward
            (strokeDashoffset, scrubbed) and every dot lights up as the scroll head passes. */
      gsap.utils.toArray<SVGPathElement>('[data-timeline-path]').forEach((path) => {
        gsap.fromTo(
          path,
          { strokeDashoffset: 1 },
          {
            strokeDashoffset: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: path.closest('[data-timeline-rail]') || path,
              start: 'top 72%',
              end: 'bottom 58%',
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          }
        )
      })
      gsap.utils.toArray<HTMLElement>('[data-timeline-dot]').forEach((dot) => {
        dot.classList.add('is-pending')
        litDots.push(dot)
        ScrollTrigger.create({
          trigger: dot,
          start: 'top 68%',
          invalidateOnRefresh: true,
          onEnter: () => dot.classList.remove('is-pending'),
          onLeaveBack: () => dot.classList.add('is-pending'),
        })
      })

      /* 7. About stats: count-up once in view. Text-only - the element is
            never hidden, so a missed trigger can't blank it out. */
      gsap.utils.toArray<HTMLElement>('[data-stat-value]').forEach((el) => {
        const raw = (el.textContent || '').trim()
        const match = raw.match(/^([\d.]+)(.*)$/)
        if (!match) return
        const end = parseFloat(match[1])
        const suffix = match[2] // '+', 'K+', '%'...
        const decimals = match[1].includes('.') ? 1 : 0
        const counter = { v: 0 }
        gsap.to(counter, {
          v: end,
          duration: 1.8,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 92%', once: true, invalidateOnRefresh: true },
          onUpdate: () => {
            el.textContent = counter.v.toFixed(decimals) + suffix
          },
        })
      })
    })

    /* Draggable tech-marquee strip: grab, drag left/right, smooth return.
       Managed outside gsap.context so instances are killed explicitly. */
    const draggables: { kill: () => void }[] = []
    gsap.utils.toArray<HTMLElement>('[data-marquee-drag]').forEach((el) => {
      el.style.cursor = 'grab'
      draggables.push(
        ...Draggable.create(el, {
          type: 'x',
          inertia: false,
          onDragStart: () => {
            el.style.cursor = 'grabbing'
          },
          onDragEnd: () => {
            el.style.cursor = 'grab'
            gsap.to(el, { x: 0, duration: 0.9, ease: 'power4.out' })
          },
        })
      )
    })

    /* Recalculate every trigger once fonts/Lenis have settled, so positions
       are accurate and nothing stays stuck in its "from" state. */
    const rafId = requestAnimationFrame(() => ScrollTrigger.refresh())
    const timerId = window.setTimeout(() => ScrollTrigger.refresh(), 150)
    document.fonts?.ready.then(() => ScrollTrigger.refresh())

    return () => {
      cancelAnimationFrame(rafId)
      window.clearTimeout(timerId)
      draggables.forEach((d) => d.kill())
      cleanupHero()
      litDots.forEach((dot) => dot.classList.remove('is-pending'))
      ctx.revert()
    }
  }, [])
}
