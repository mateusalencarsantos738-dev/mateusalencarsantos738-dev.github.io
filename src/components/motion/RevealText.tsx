import { useEffect, useRef, type ElementType } from "react"
import { gsap } from "gsap"
import { loadScrollTrigger } from "../../lib/scroll"
import { prefersReducedMotion } from "../../lib/motion"

type Props = {
  text: string
  as?: ElementType
  className?: string
  /** Extra classes for each word (e.g. a muted colour on one line). */
  wordClassName?: string
  /** Seconds to wait after the trigger fires. */
  delay?: number
  start?: string
}

/**
 * Heading whose words rise from behind a mask when it scrolls into view.
 * Each word sits in an overflow-hidden box, so it looks like it slides out
 * of the line itself. The text stays real text for screen readers and SEO.
 */
export function RevealText({
  text,
  as: Tag = "span",
  className,
  wordClassName = "",
  delay = 0,
  start = "top 85%",
}: Props) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return

    const words = el.querySelectorAll(".rt-word")
    const ctx = gsap.context(() => {
      gsap.set(words, { yPercent: 115, rotate: 4 })
    }, el)
    let active = true

    loadScrollTrigger().then(() => {
      if (!active) return
      ctx.add(() => {
        gsap.to(words, {
          yPercent: 0,
          rotate: 0,
          duration: 1.1,
          stagger: 0.07,
          delay,
          ease: "power4.out",
          scrollTrigger: { trigger: el, start, once: true },
        })
      })
    })

    return () => {
      active = false
      ctx.revert()
    }
  }, [delay, start])

  const words = text.split(" ")

  return (
    <Tag ref={ref} className={className}>
      {words.map((word, i) => (
        <span key={i}>
          <span className="inline-block overflow-hidden align-bottom pb-[0.1em] -mb-[0.1em]">
            <span className={`rt-word inline-block origin-bottom-left will-change-transform ${wordClassName}`}>
              {word}
            </span>
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  )
}
