import { useEffect, type ReactNode } from "react"
import type Lenis from "lenis"
import { gsap } from "gsap"
import { loadScrollTrigger } from "../../lib/scroll"

gsap.defaults({ ease: "power3.out", duration: 0.85 })

export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    if (reduceMotion) {
      return
    }

    let lenis: Lenis | undefined
    let active = true

    // Store the ticker function reference so it can be properly removed on cleanup
    const tickerFn = (time: number) => {
      lenis?.raf(time * 1000)
    }

    // Lenis and ScrollTrigger load after the first paint (separate chunk).
    Promise.all([loadScrollTrigger(), import("lenis")]).then(([ScrollTrigger, { default: LenisClass }]) => {
      if (!active) return

      lenis = new LenisClass({
        lerp: 0.08,
        wheelMultiplier: 0.9,
      })

      lenis.on("scroll", ScrollTrigger.update)

      gsap.ticker.add(tickerFn)
      gsap.ticker.lagSmoothing(0)
    })

    return () => {
      active = false
      lenis?.destroy()
      // Use the same reference to actually remove the listener
      gsap.ticker.remove(tickerFn)
    }
  }, [])

  return <>{children}</>
}
