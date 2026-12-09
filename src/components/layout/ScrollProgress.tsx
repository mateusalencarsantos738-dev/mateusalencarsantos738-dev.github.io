import { useEffect, useRef } from "react"
import { gsap } from "gsap"
import { loadScrollTrigger } from "../../lib/scroll"
import { prefersReducedMotion } from "../../lib/motion"

/**
 * Thin line at the top of the screen that fills as the page is read.
 * mix-blend-difference keeps it visible over both the cream and the black
 * sections without switching colours.
 */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const bar = ref.current
    if (!bar) return
    let active = true
    let tween: gsap.core.Tween | undefined

    loadScrollTrigger().then(() => {
      if (!active) return
      tween = gsap.to(bar, {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: document.documentElement,
          start: "top top",
          end: "bottom bottom",
          scrub: prefersReducedMotion() ? true : 0.4,
        },
      })
    })

    return () => {
      active = false
      tween?.scrollTrigger?.kill()
      tween?.kill()
    }
  }, [])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="scroll-progress pointer-events-none fixed top-0 left-0 right-0 z-[60] h-[2px] bg-white mix-blend-difference"
    />
  )
}
