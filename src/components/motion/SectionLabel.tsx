import { useEffect, useRef, type ElementType } from "react"
import { gsap } from "gsap"
import { loadScrollTrigger } from "../../lib/scroll"
import { prefersReducedMotion } from "../../lib/motion"

type Props = {
  index: string
  label: string
  as?: ElementType
  className?: string
}

/**
 * "02 ───────── TECNOLOGIAS": section number, a line that draws itself from
 * left to right, and the section name. Gives every section the same
 * editorial rhythm.
 */
export function SectionLabel({ index, label, as: Tag = "div", className = "" }: Props) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return

    const ctx = gsap.context(() => {
      gsap.set(".sl-line", { scaleX: 0 })
      gsap.set(".sl-text", { opacity: 0, y: 12 })
    }, el)
    let active = true

    loadScrollTrigger().then(() => {
      if (!active) return
      ctx.add(() => {
        gsap.timeline({ scrollTrigger: { trigger: el, start: "top 88%", once: true } })
          .to(".sl-text", { opacity: 0.6, y: 0, duration: 0.7, stagger: 0.12 })
          .to(".sl-line", { scaleX: 1, duration: 1.2, ease: "power3.inOut" }, 0.1)
      })
    })

    return () => {
      active = false
      ctx.revert()
    }
  }, [])

  return (
    <Tag ref={ref} className={`flex items-center gap-4 font-mono text-[0.65rem] font-bold uppercase tracking-[0.2em] ${className}`}>
      <span className="sl-text opacity-60">{index}</span>
      <span aria-hidden="true" className="sl-line h-px flex-1 origin-left bg-current opacity-20" />
      <span className="sl-text opacity-60">{label}</span>
    </Tag>
  )
}
