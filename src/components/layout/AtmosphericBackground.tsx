import { useEffect, useRef } from "react"
import { gsap } from "gsap"
import { loadScrollTrigger } from "../../lib/scroll"
import { prefersReducedMotion } from "../../lib/motion"

// ─────────────────────────────────────────────────────────────────────────────
// Network background: drifting nodes linked by thin lines, with small pulses
// of light travelling along the links (like requests between services).
// It shows fully in the Hero, fades out over the cream sections and comes
// back, softer, behind the Contact section.
// ─────────────────────────────────────────────────────────────────────────────
type MoodName = "hero" | "clean" | "contact"
const MOODS: Record<MoodName, number> = { hero: 1, clean: 0, contact: 0.65 }

const CREAM = "253, 251, 247"

type Node = { x: number; y: number; vx: number; vy: number; r: number }
type Pulse = { a: number; b: number; t: number; speed: number }

export function AtmosphericBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx2d = canvas?.getContext("2d")
    if (!canvas || !ctx2d) return

    const reduceMotion = prefersReducedMotion()
    const coarse = window.matchMedia("(pointer: coarse)").matches

    let w = 0
    let h = 0
    let linkDist = 140
    let nodes: Node[] = []
    const pulses: Pulse[] = []
    const mouse = { x: -9999, y: -9999, active: false }
    const view = { opacity: MOODS.hero }
    let pulseClock = 0

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)

      const small = w < 768
      linkDist = small ? 105 : 145
      // Density by screen area, with a ceiling so phones stay light.
      const count = Math.round(Math.min((w * h) / (small ? 11000 : 15000), small ? 38 : 85))
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: Math.random() < 0.15 ? 1.9 : 1.1,
      }))
      pulses.length = 0
    }

    const draw = (dt: number) => {
      ctx2d.clearRect(0, 0, w, h)
      const move = reduceMotion ? 0 : dt * 60

      // Nodes drift and bounce off the edges; near the mouse they are pushed
      // away a little so the cursor opens a small clearing in the web.
      for (const n of nodes) {
        if (mouse.active && !reduceMotion) {
          const dx = n.x - mouse.x
          const dy = n.y - mouse.y
          const d2 = dx * dx + dy * dy
          if (d2 < 120 * 120 && d2 > 1) {
            const f = (1 - Math.sqrt(d2) / 120) * 0.6
            n.x += (dx / Math.sqrt(d2)) * f * move
            n.y += (dy / Math.sqrt(d2)) * f * move
          }
        }
        n.x += n.vx * move
        n.y += n.vy * move
        if (n.x < 0 || n.x > w) { n.vx *= -1; n.x = Math.max(0, Math.min(w, n.x)) }
        if (n.y < 0 || n.y > h) { n.vy *= -1; n.y = Math.max(0, Math.min(h, n.y)) }
      }

      // Links between close nodes; the closer, the brighter.
      ctx2d.lineWidth = 0.7
      const ld2 = linkDist * linkDist
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const d2 = dx * dx + dy * dy
          if (d2 < ld2) {
            const alpha = (1 - Math.sqrt(d2) / linkDist) * 0.24
            ctx2d.strokeStyle = `rgba(${CREAM}, ${alpha})`
            ctx2d.beginPath()
            ctx2d.moveTo(a.x, a.y)
            ctx2d.lineTo(b.x, b.y)
            ctx2d.stroke()
          }
        }
        // The cursor acts as one more node, linking to its neighbours.
        if (mouse.active) {
          const dx = a.x - mouse.x
          const dy = a.y - mouse.y
          const d = Math.sqrt(dx * dx + dy * dy)
          if (d < linkDist * 1.3) {
            ctx2d.strokeStyle = `rgba(${CREAM}, ${(1 - d / (linkDist * 1.3)) * 0.35})`
            ctx2d.beginPath()
            ctx2d.moveTo(a.x, a.y)
            ctx2d.lineTo(mouse.x, mouse.y)
            ctx2d.stroke()
          }
        }
      }

      // Nodes on top of the lines.
      for (const n of nodes) {
        ctx2d.fillStyle = `rgba(${CREAM}, ${n.r > 1.5 ? 0.55 : 0.35})`
        ctx2d.beginPath()
        ctx2d.arc(n.x, n.y, n.r, 0, Math.PI * 2)
        ctx2d.fill()
      }

      if (reduceMotion) return

      // Pulses: every so often a light leaves one node toward a linked one.
      pulseClock += dt
      if (pulseClock > 0.45 && pulses.length < 6 && nodes.length > 1) {
        pulseClock = 0
        const a = Math.floor(Math.random() * nodes.length)
        let best = -1
        let bestD = ld2
        for (let j = 0; j < nodes.length; j++) {
          if (j === a) continue
          const dx = nodes[a].x - nodes[j].x
          const dy = nodes[a].y - nodes[j].y
          const d2 = dx * dx + dy * dy
          if (d2 < bestD && Math.random() < 0.6) { best = j; bestD = d2 }
        }
        if (best >= 0) pulses.push({ a, b: best, t: 0, speed: 0.6 + Math.random() * 0.5 })
      }
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i]
        p.t += dt * p.speed
        const a = nodes[p.a]
        const b = nodes[p.b]
        if (!a || !b || p.t >= 1) { pulses.splice(i, 1); continue }
        const x = a.x + (b.x - a.x) * p.t
        const y = a.y + (b.y - a.y) * p.t
        const fade = Math.sin(p.t * Math.PI)
        ctx2d.fillStyle = `rgba(${CREAM}, ${0.15 * fade})`
        ctx2d.beginPath()
        ctx2d.arc(x, y, 5, 0, Math.PI * 2)
        ctx2d.fill()
        ctx2d.fillStyle = `rgba(${CREAM}, ${0.9 * fade})`
        ctx2d.beginPath()
        ctx2d.arc(x, y, 1.6, 0, Math.PI * 2)
        ctx2d.fill()
      }
    }

    build()
    draw(0)

    // Animation loop on GSAP's ticker. It skips all work while the layer is
    // invisible (cream sections) or the tab is in the background.
    const tick = (_t: number, deltaMs: number) => {
      if (view.opacity < 0.01 || document.hidden) return
      draw(Math.min(deltaMs, 50) / 1000)
    }
    if (!reduceMotion) gsap.ticker.add(tick)

    let resizeTimer = 0
    const onResize = () => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(() => { build(); draw(0) }, 150)
    }
    window.addEventListener("resize", onResize)

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      mouse.x = e.clientX
      mouse.y = e.clientY
      mouse.active = true
    }
    const onLeave = () => { mouse.active = false }
    if (!coarse) {
      window.addEventListener("pointermove", onMove, { passive: true })
      document.documentElement.addEventListener("pointerleave", onLeave)
    }

    // Mood changes per section, same rhythm the clouds had.
    const aboutEl = document.querySelector<HTMLElement>("#about")
    const contactEl = document.querySelector<HTMLElement>("#contact")
    const ctx = gsap.context(() => {})
    let active = true

    const transition = (mood: MoodName) => {
      gsap.to(view, {
        opacity: MOODS[mood],
        duration: reduceMotion ? 0 : 1.5,
        ease: "power2.inOut",
        overwrite: true,
        onUpdate: () => { canvas.style.opacity = String(view.opacity) },
      })
    }

    loadScrollTrigger().then((ScrollTrigger) => {
      if (!active) return
      ctx.add(() => {
        if (aboutEl) {
          ScrollTrigger.create({
            trigger: aboutEl,
            start: "top 70%",
            onEnter: () => transition("clean"),
            onLeaveBack: () => transition("hero"),
          })
        }
        if (contactEl) {
          ScrollTrigger.create({
            trigger: contactEl,
            start: "top 70%",
            onEnter: () => { if (reduceMotion) draw(0); transition("contact") },
            onLeaveBack: () => transition("clean"),
          })
        }
      })
    })

    return () => {
      active = false
      gsap.ticker.remove(tick)
      gsap.killTweensOf(view)
      window.clearTimeout(resizeTimer)
      window.removeEventListener("resize", onResize)
      window.removeEventListener("pointermove", onMove)
      document.documentElement.removeEventListener("pointerleave", onLeave)
      ctx.revert()
    }
  }, [])

  return (
    <div className="fixed inset-0 w-full h-full pointer-events-none -z-10 overflow-hidden bg-background">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full"
        style={{ opacity: MOODS.hero }}
      />

      {/* Vignette: keeps the centre calm so the headline stays readable. */}
      <div
        className="absolute inset-0 z-10"
        style={{
          background: `
            radial-gradient(ellipse at center, rgba(5,5,5,0.1) 0%, rgba(5,5,5,0.6) 100%),
            linear-gradient(to bottom, transparent 0%, transparent 70%, rgba(5,5,5,0.85) 100%)
          `,
        }}
      />
    </div>
  )
}
