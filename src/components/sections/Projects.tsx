import { useEffect, useRef } from "react"
import { gsap } from "gsap"
import { scrollReveal, loadScrollTrigger } from "../../lib/scroll"
import { prefersReducedMotion } from "../../lib/motion"
import { RevealText } from "../motion/RevealText"
import { SectionLabel } from "../motion/SectionLabel"
import { ArrowUpRight, Lock } from "lucide-react"
import { ZoomImage } from "../ui/ZoomImage"

// Versões WebP geradas por scripts/otimizar-imagens.py (public/img/).
const srcSet = (base: string, widths: number[]) =>
  widths.map(w => `/img/${base}-${w}.webp ${w}w`).join(", ")

// Largura do card: no celular ocupa a tela menos as margens; no desktop, 7 de 12 colunas.
// Imagens com object-cover numa caixa 4/3 são mais largas que o card, então o
// "sizes" leva em conta a proporção de cada uma.
const SIZES_CARD = "(min-width: 768px) min(56vw, 700px), calc(100vw - 48px)"

// Capturas de painel com texto miúdo: pede uma versão maior que o card, para ficar nítida.
const SIZES_PAINEL = "(min-width: 768px) min(84vw, 1045px), 150vw"

const projectsWithLiveSites = [
  {
    name: "Festeja",
    description: "Projeto de extensão do IFPI para ajudar equipes a organizar festejos comunitários, acompanhar vendas e estoque e prestar contas do evento.",
    tags: ["Flutter", "Django", "PostgreSQL", "Node.js"],
    image: {
      src: "/img/festeja-painel-1000.webp",
      srcSet: srcSet("festeja-painel", [640, 1000, 1400, 1909]),
      sizes: SIZES_PAINEL,
      alt: "Painel do Festeja com submissões de trabalhos, prazos e ações rápidas",
      width: 1909,
      height: 961,
    },
    links: [
      { label: "Acessar o site", url: "https://festeja.armcorporation.com.br/" },
    ],
  },
  {
    name: "Forno & Fatia",
    description: "Demonstração de um site para pizzaria artesanal, com cardápio digital para explorar sabores e escolher a próxima pizza.",
    tags: ["HTML", "CSS", "JavaScript"],
    image: {
      src: "/img/forno-e-fatia-home-1200.webp",
      srcSet: srcSet("forno-e-fatia-home", [640, 1200]),
      sizes: SIZES_CARD,
      alt: "Página inicial do Forno & Fatia com acesso ao cardápio",
      width: 1200,
      height: 900,
    },
    links: [
      { label: "Ver demonstração", url: "https://forno-e-fatia.pages.dev/" },
      { label: "Ver no GitHub", url: "https://github.com/mateusalencarsantos738-dev/forno-e-fatia" },
    ],
  },
]

export function Projects() {
  const containerRef = useRef<HTMLElement>(null)

  useEffect(() => scrollReveal(
    containerRef,
    ".project-text",
    { y: 60, opacity: 0 },
    { y: 0, opacity: 1, duration: 1.2, stagger: 0.2, ease: "power3.out" },
    "top 70%",
  ), [])

  // Each screenshot opens like a window as it enters the screen, while the
  // image inside drifts slower than the page (parallax). The ghost word
  // slides sideways with the scroll.
  useEffect(() => {
    const section = containerRef.current
    if (!section || prefersReducedMotion()) return
    let active = true
    const ctx = gsap.context(() => {}, section)

    loadScrollTrigger().then(() => {
      if (!active) return
      ctx.add(() => {
        gsap.utils.toArray<HTMLElement>(".project-media").forEach(media => {
          gsap.fromTo(media,
            { clipPath: "inset(14% 10% 14% 10% round 2rem)", opacity: 0.4 },
            {
              clipPath: "inset(0% 0% 0% 0% round 2rem)",
              opacity: 1,
              ease: "none",
              scrollTrigger: { trigger: media, start: "top 95%", end: "top 45%", scrub: 0.6 },
            },
          )
          const img = media.querySelector(".project-img")
          if (img) {
            gsap.fromTo(img,
              { scale: 1.18, yPercent: -6 },
              {
                scale: 1,
                yPercent: 6,
                ease: "none",
                scrollTrigger: { trigger: media, start: "top bottom", end: "bottom top", scrub: true },
              },
            )
          }
        })
        gsap.utils.toArray<HTMLElement>(".project-text").forEach(text => {
          const tags = text.querySelectorAll(".project-tag")
          gsap.from(tags, {
            opacity: 0,
            y: 14,
            duration: 0.6,
            stagger: 0.06,
            scrollTrigger: { trigger: text, start: "top 80%", once: true },
          })
        })
        gsap.to(".ghost-parallax", {
          xPercent: -12,
          ease: "none",
          scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true },
        })
      })
    })

    return () => {
      active = false
      ctx.revert()
    }
  }, [])

  return (
    <section id="projects" ref={containerRef} className="section-dark py-32 md:py-48 w-full relative z-10 overflow-hidden">
      {/* ── Ghost background word — editorial technique from reference ── */}
      {/* Large, low-opacity word creates presence without competing with content */}
      <div aria-hidden="true" className="ghost-parallax absolute inset-0 pointer-events-none z-0">
      <div
        aria-hidden="true"
        data-text="WORK"
        className="ghost-text ghost-word ghost-work-mobile-fix select-none pointer-events-none absolute -top-4 -left-6 md:-left-8 md:-translate-y-[20px] md:translate-x-[29px] font-display font-bold leading-none z-0"
        style={{
          fontSize: 'clamp(8rem, 22vw, 15rem)',
          color: '#FDFBF7',
          opacity: 0.04,
          letterSpacing: '-0.02em',
          whiteSpace: 'nowrap',
        }}
      />
      </div>
      <div className="px-4 md:px-8 max-w-7xl mx-auto w-full relative z-10">
        <div className="mb-16 md:mb-24">
          <SectionLabel index="03" label="Projetos" className="mb-8" />
          <RevealText
            as="h2"
            text="PROJETOS EM DESTAQUE"
            className="text-4xl md:text-6xl font-display font-bold leading-[0.95] tracking-tight"
          />
        </div>

        <div className="flex flex-col gap-12 md:gap-24">
          {/* Project 0: Lastro Financeiro (público, individual) */}
          <div className="project-card group grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
            <div className="project-text md:col-span-5 flex flex-col items-start md:pl-8">
              <div className="flex flex-wrap gap-2 mb-6">
                {["FastAPI", "React", "TypeScript", "PostgreSQL", "MCP"].map(tag => (
                  <span key={tag} className="project-tag px-3 py-1 rounded-full text-xs font-medium" style={{ border: '1px solid var(--color-border)' }}>
                    {tag}
                  </span>
                ))}
              </div>

              <h3 className="text-3xl md:text-4xl font-display font-bold mb-4">Lastro Financeiro</h3>
              <p style={{ color: 'var(--color-muted-foreground)' }} className="text-lg mb-8 text-balance">
                Projeto pessoal de finanças que roda no computador do usuário, com os dados guardados localmente. Controla contas, cartões com compras parceladas, orçamentos por ciclo, metas e patrimônio, e tem um servidor MCP para assistentes de IA consultarem e registrarem dados.
              </p>

              <a
                href="https://github.com/mateusalencarsantos738-dev/lastro-financeiro"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 font-medium hover:opacity-70 transition-opacity duration-300"
              >
                <span>Ver no GitHub</span>
                <div className="p-2 rounded-full" style={{ border: '1px solid var(--color-border)' }}>
                  <ArrowUpRight size={16} />
                </div>
              </a>
            </div>

            <div className="md:col-span-7">
              <div className="project-media card-shell rounded-[2rem] p-2 border overflow-hidden">
                <div className="card-core w-full aspect-[4/3] rounded-[calc(2rem-0.5rem)] relative overflow-hidden group-hover:scale-[1.02] transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] flex items-center justify-center">
                   <img
                     src="/img/lastro-financeiro-1000.webp"
                     srcSet={srcSet("lastro-financeiro", [640, 1000, 1500])}
                     sizes="(min-width: 768px) min(63vw, 790px), calc(113vw - 54px)"
                     width={1500}
                     height={1000}
                     loading="lazy"
                     decoding="async"
                     alt="Lastro Financeiro: visão geral com dados fictícios"
                     className="project-img w-full h-full object-cover object-left-top"
                   />
                   <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                   <ZoomImage />
                </div>
              </div>
            </div>
          </div>

          {projectsWithLiveSites.map((project, index) => (
            <div key={project.name} className="project-card group grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
              <div className={`project-text md:col-span-5 flex flex-col items-start ${index === 0 ? "md:order-2" : "md:pl-8"}`}>
                <div className="flex flex-wrap gap-2 mb-6">
                  {project.tags.map(tag => (
                    <span key={tag} className="project-tag px-3 py-1 rounded-full text-xs font-medium" style={{ border: '1px solid var(--color-border)' }}>
                      {tag}
                    </span>
                  ))}
                </div>

                <h3 className="text-3xl md:text-4xl font-display font-bold mb-4">{project.name}</h3>
                <p style={{ color: 'var(--color-muted-foreground)' }} className="text-lg mb-8 text-balance">
                  {project.description}
                </p>

                <div className="flex flex-wrap gap-x-6 gap-y-3">
                  {project.links.map(link => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${link.label} de ${project.name}`}
                      className="flex items-center gap-3 font-medium hover:opacity-70 transition-opacity duration-300"
                    >
                      <span>{link.label}</span>
                      <div className="p-2 rounded-full" style={{ border: '1px solid var(--color-border)' }}>
                        <ArrowUpRight size={16} aria-hidden="true" />
                      </div>
                    </a>
                  ))}
                </div>
              </div>

              <div className="md:col-span-7">
                <div className="project-media card-shell rounded-[2rem] p-2 border overflow-hidden">
                  <div className="card-core w-full rounded-[calc(2rem-0.5rem)] relative overflow-hidden group-hover:scale-[1.02] transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)]">
                    <img {...project.image} loading="lazy" decoding="async" className="project-img block w-full h-auto" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <ZoomImage />
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Project 1: TRI.bunal */}
          <div className="project-card group grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
            <div className="md:col-span-7 order-2 md:order-1">
              <div className="project-media card-shell rounded-[2rem] p-2 border overflow-hidden">
                <div className="card-core w-full aspect-[1908/961] rounded-[calc(2rem-0.5rem)] relative overflow-hidden group-hover:scale-[1.02] transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] flex items-center justify-center">
                   <img
                     src="/img/tribunal-1000.webp"
                     srcSet={srcSet("tribunal", [640, 1000, 1400, 1908])}
                     sizes={SIZES_PAINEL}
                     width={1908}
                     height={961}
                     loading="lazy"
                     decoding="async"
                     alt="TRI.bunal"
                     className="project-img w-full h-full object-cover"
                   />
                   <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                   <ZoomImage />
                </div>
              </div>
            </div>
            
            <div className="project-text md:col-span-5 order-1 md:order-2 flex flex-col items-start">
              <div className="flex flex-wrap gap-2 mb-6">
                {["Django", "PostgreSQL", "OpenCV", "Celery", "Redis"].map(tag => (
                  <span key={tag} className="project-tag px-3 py-1 rounded-full text-xs font-medium" style={{ border: '1px solid var(--color-border)' }}>
                    {tag}
                  </span>
                ))}
              </div>
              
              <h3 className="text-3xl md:text-4xl font-display font-bold mb-4">TRI.bunal</h3>
              <p style={{ color: 'var(--color-muted-foreground)' }} className="text-lg mb-8 text-balance">
                Projeto acadêmico focado em análise avançada utilizando processamento de imagens e tarefas assíncronas. Uma solução backend robusta projetada para escalabilidade e performance.
              </p>
              
              <div className="flex items-center gap-3 font-medium opacity-40 cursor-default" aria-label="Projeto privado">
                <span>Projeto privado</span>
                <div className="p-2 rounded-full" style={{ border: '1px solid var(--color-border)' }}>
                  <Lock size={16} />
                </div>
              </div>
            </div>
          </div>

          {/* Project 2: X9 Cidadão */}
          <div className="project-card group grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
            <div className="project-text md:col-span-5 flex flex-col items-start md:pl-8">
              <div className="flex flex-wrap gap-2 mb-6">
                {["Java", "JavaFX", "MVC", "DAO"].map(tag => (
                  <span key={tag} className="project-tag px-3 py-1 rounded-full text-xs font-medium" style={{ border: '1px solid var(--color-border)' }}>
                    {tag}
                  </span>
                ))}
              </div>
              
              <h3 className="text-3xl md:text-4xl font-display font-bold mb-4">X9 Cidadão</h3>
              <p style={{ color: 'var(--color-muted-foreground)' }} className="text-lg mb-8 text-balance">
                Aplicação desktop desenvolvida para registro estruturado de problemas urbanos. Arquitetura MVC com integração de banco de dados nativa via DAO.
              </p>
              
              <div className="flex items-center gap-3 font-medium opacity-40 cursor-default" aria-label="Projeto privado">
                <span>Projeto privado</span>
                <div className="p-2 rounded-full" style={{ border: '1px solid var(--color-border)' }}>
                  <Lock size={16} />
                </div>
              </div>
            </div>

            <div className="md:col-span-7">
              <div className="project-media card-shell rounded-[2rem] p-2 border overflow-hidden">
                <div className="card-core w-full aspect-[4/3] rounded-[calc(2rem-0.5rem)] relative overflow-hidden group-hover:scale-[1.02] transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] flex items-center justify-center">
                   <img
                     src="/img/x9-946.webp"
                     srcSet={srcSet("x9", [640, 946])}
                     sizes={SIZES_CARD}
                     width={946}
                     height={727}
                     loading="lazy"
                     decoding="async"
                     alt="X9 Cidadão"
                     className="project-img w-full h-full object-cover"
                   />
                   <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                   <ZoomImage />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
