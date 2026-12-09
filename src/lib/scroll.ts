import { gsap } from "gsap"
import { prefersReducedMotion } from "./motion"
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger"

let scrollTrigger: Promise<typeof ScrollTriggerType> | null = null

/**
 * Loads and registers ScrollTrigger on demand.
 *
 * It sits in its own chunk so the first paint does not wait for it, and every
 * trigger is created after the page has been laid out once. Creating them
 * during the first render made each one force a synchronous layout.
 */
export function loadScrollTrigger() {
  scrollTrigger ??= import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => {
    gsap.registerPlugin(ScrollTrigger)
    return ScrollTrigger
  })
  return scrollTrigger
}

/**
 * Sets the initial hidden state right away and builds the scroll-triggered
 * reveal once ScrollTrigger is ready. Same result as gsap.fromTo with a
 * scrollTrigger, split in two steps. Returns the cleanup for useEffect.
 */
export function scrollReveal(
  scope: React.RefObject<HTMLElement | null>,
  targets: string,
  from: gsap.TweenVars,
  to: gsap.TweenVars,
  start: string,
) {
  // Reduced motion: leave everything visible and in place.
  if (prefersReducedMotion()) return () => {}

  const ctx = gsap.context(() => {
    gsap.set(targets, from)
  }, scope)
  let active = true

  loadScrollTrigger().then(() => {
    if (!active) return
    ctx.add(() => {
      gsap.to(targets, { ...to, scrollTrigger: { trigger: scope.current, start } })
    })
  })

  return () => {
    active = false
    ctx.revert()
  }
}
