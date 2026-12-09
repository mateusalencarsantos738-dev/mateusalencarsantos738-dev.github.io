import { useEffect, useRef } from "react"
import { gsap } from "gsap"
import { loadScrollTrigger } from "../../lib/scroll"
import { prefersReducedMotion } from "../../lib/motion"
import { RevealText } from "../motion/RevealText"
import { SectionLabel } from "../motion/SectionLabel"

// Ícones do Devicon (licença MIT), versão fixa para não mudar sozinho.
const ICON = (path: string) => `https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/${path}.svg`

type Tech = { name: string; icon: string }

const backend: Tech[] = [
  { name: "Java", icon: ICON("java/java-original") },
  { name: "Python", icon: ICON("python/python-original") },
  { name: "Django", icon: ICON("django/django-plain") },
  { name: "FastAPI", icon: ICON("fastapi/fastapi-original") },
  { name: "PostgreSQL", icon: ICON("postgresql/postgresql-original") },
  { name: "MySQL", icon: ICON("mysql/mysql-original") },
  { name: "Docker", icon: ICON("docker/docker-original") },
  { name: "AWS", icon: ICON("amazonwebservices/amazonwebservices-original-wordmark") },
  { name: "Linux", icon: ICON("linux/linux-original") },
]

const frontend: Tech[] = [
  { name: "TypeScript", icon: ICON("typescript/typescript-original") },
  { name: "JavaScript", icon: ICON("javascript/javascript-original") },
  { name: "React", icon: ICON("react/react-original") },
  { name: "Tailwind", icon: ICON("tailwindcss/tailwindcss-original") },
  { name: "HTML5", icon: ICON("html5/html5-original") },
  { name: "CSS3", icon: ICON("css3/css3-original") },
  { name: "Vite", icon: ICON("vitejs/vitejs-original") },
  { name: "Git", icon: ICON("git/git-original") },
  { name: "GitHub", icon: ICON("github/github-original") },
]

// Velocidade base de cada fileira, em pixels por segundo.
const BASE_SPEED = 42

function TechItem({ tech, hidden }: { tech: Tech; hidden?: boolean }) {
  return (
    <li
      className="tech-item group shrink-0 mr-4 md:mr-6"
      aria-hidden={hidden || undefined}
    >
      <div className="card-shell border rounded-[1.4rem] p-1 transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:-translate-y-1.5">
        <div className="card-core rounded-[calc(1.4rem-0.25rem)] w-[7.5rem] md:w-[8.5rem] h-[7.5rem] md:h-[8.5rem] flex flex-col items-center justify-center gap-3">
          <img
            src={tech.icon}
            alt=""
            width={44}
            height={44}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="tech-icon w-10 h-10 md:w-11 md:h-11 object-contain select-none"
          />
          <span className="font-mono text-[0.6rem] md:text-[0.65rem] font-bold uppercase tracking-[0.14em] opacity-55 transition-opacity duration-300 group-hover:opacity-100">
            {tech.name}
          </span>
        </div>
      </div>
    </li>
  )
}

/**
 * One endless row. The list is rendered twice side by side; the track moves
 * left (or right) and jumps back by exactly one copy, so the loop never shows
 * a seam. Speed reacts to the page scroll and slows down under the mouse.
 */
function MarqueeRow({ items, direction, label }: { items: Tech[]; direction: 1 | -1; label: string }) {
  return (
    <div
      className="marquee-row overflow-hidden py-3"
      data-direction={direction}
      style={{
        maskImage: "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
        WebkitMaskImage: "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
      }}
    >
      <ul className="marquee-track flex w-max will-change-transform" aria-label={label}>
        {items.map(t => <TechItem key={t.name} tech={t} />)}
        {items.map(t => <TechItem key={`${t.name}-copy`} tech={t} hidden />)}
      </ul>
    </div>
  )
}

export function Stack() {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section || prefersReducedMotion()) return

    const rows = Array.from(section.querySelectorAll<HTMLElement>(".marquee-row"))
    const state = rows.map(row => {
      const track = row.querySelector<HTMLElement>(".marquee-track")!
      return {
        row,
        track,
        setX: gsap.quickSetter(track, "x", "px") as (v: number) => void,
        rowDir: Number(row.dataset.direction) as 1 | -1,
        half: track.scrollWidth / 2,
        x: 0,
        hover: { factor: 1 },
      }
    })

    // Scroll influence shared by both rows: direction flips with the scroll,
    // and fast scrolling pushes the speed up, then it eases back.
    const scroll = { dir: 1, boost: 1 }
    let visible = false

    const measure = () => state.forEach(s => { s.half = s.track.scrollWidth / 2 })
    const ro = new ResizeObserver(measure)
    state.forEach(s => ro.observe(s.track))

    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting })
    io.observe(section)

    const tick = (_time: number, deltaMs: number) => {
      if (!visible) return
      const dt = Math.min(deltaMs, 50) / 1000
      // Ease the boost back toward 1 every frame.
      scroll.boost += (1 - scroll.boost) * Math.min(1, dt * 3)
      for (const s of state) {
        if (!s.half) continue
        s.x -= BASE_SPEED * s.rowDir * scroll.dir * scroll.boost * s.hover.factor * dt
        // Wrap inside one copy's width: [-half, 0)
        s.x = ((s.x % s.half) - s.half) % s.half
        s.setX(s.x)
      }
    }
    gsap.ticker.add(tick)

    // Mouse over a row: slow it almost to a stop, so the icons can be read.
    const listeners = state.map(s => {
      const enter = () => gsap.to(s.hover, { factor: 0.12, duration: 0.6, ease: "power2.out", overwrite: true })
      const leave = () => gsap.to(s.hover, { factor: 1, duration: 0.9, ease: "power2.inOut", overwrite: true })
      s.row.addEventListener("pointerenter", enter)
      s.row.addEventListener("pointerleave", leave)
      return { s, enter, leave }
    })

    let active = true
    let trigger: { kill: () => void } | undefined
    const ctx = gsap.context(() => {
      gsap.set(".marquee-row", { opacity: 0, y: 40 })
    }, section)

    loadScrollTrigger().then(ScrollTrigger => {
      if (!active) return
      trigger = ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        onUpdate: self => {
          scroll.dir = self.direction
          const v = Math.abs(self.getVelocity())
          scroll.boost = Math.max(scroll.boost, Math.min(1 + v / 250, 7))
        },
      })
      ctx.add(() => {
        gsap.to(".marquee-row", {
          opacity: 1,
          y: 0,
          duration: 1.2,
          stagger: 0.15,
          ease: "power3.out",
          scrollTrigger: { trigger: ".marquee-row", start: "top 92%", once: true },
        })
      })
    })

    return () => {
      active = false
      gsap.ticker.remove(tick)
      ro.disconnect()
      io.disconnect()
      trigger?.kill()
      listeners.forEach(({ s, enter, leave }) => {
        s.row.removeEventListener("pointerenter", enter)
        s.row.removeEventListener("pointerleave", leave)
        gsap.killTweensOf(s.hover)
      })
      ctx.revert()
      state.forEach(s => gsap.set(s.track, { clearProps: "transform" }))
    }
  }, [])

  return (
    <section id="stack" ref={sectionRef} className="section-light py-24 md:py-32 w-full relative z-10 overflow-hidden">
      <div className="px-4 md:px-8 max-w-7xl mx-auto w-full mb-12 md:mb-16">
        <SectionLabel index="02" label="Tecnologias" className="mb-8" />
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <RevealText
            as="h2"
            text="FERRAMENTAS QUE USO"
            className="text-4xl md:text-6xl font-display font-bold leading-[0.95] tracking-tight"
          />
          <p style={{ color: 'var(--color-muted-foreground)' }} className="text-base md:text-lg max-w-sm text-balance">
            Backend e dados na primeira fileira, interface e ferramentas na segunda. Passe o mouse para ler com calma.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <MarqueeRow items={backend} direction={1} label="Backend, dados e infraestrutura" />
        <MarqueeRow items={frontend} direction={-1} label="Frontend e ferramentas" />
      </div>
    </section>
  )
}
