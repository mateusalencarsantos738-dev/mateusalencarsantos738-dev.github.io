import { useRef, useState, type MouseEvent } from "react"
import { Maximize2, X } from "lucide-react"

type Imagem = { src: string; alt: string }

// Maior versão listada no srcset ("url 640w, url 1908w"); sem srcset, usa o src.
function maiorVersao(img: HTMLImageElement) {
  const versoes = img.srcset.split(",").map(v => v.trim().split(" ")).filter(v => v[0])
  versoes.sort((a, b) => parseInt(b[1]) - parseInt(a[1]))
  return versoes[0]?.[0] ?? img.src
}

// Botão que cobre a imagem do card e abre a versão grande num <dialog>.
export function ZoomImage() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [imagem, setImagem] = useState<Imagem | null>(null)
  const [ampliada, setAmpliada] = useState(false)

  const abrir = (e: MouseEvent<HTMLButtonElement>) => {
    const img = e.currentTarget.parentElement?.querySelector("img")
    if (!img) return
    setImagem({ src: maiorVersao(img), alt: img.alt })
    setAmpliada(false)
    document.documentElement.style.overflow = "hidden"
    dialog.current?.showModal()
  }

  const fechar = () => dialog.current?.close()

  return (
    <>
      <button
        type="button"
        onClick={abrir}
        aria-label="Ampliar imagem do projeto"
        className="absolute inset-0 z-10 cursor-zoom-in flex items-end justify-end p-3"
      >
        <span className="p-2 rounded-full bg-black/60 text-white md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300">
          <Maximize2 size={16} aria-hidden="true" />
        </span>
      </button>

      <dialog
        ref={dialog}
        onClose={() => {
          document.documentElement.style.overflow = ""
          setImagem(null)
        }}
        aria-label={imagem?.alt}
        data-lenis-prevent
        className="fixed inset-0 m-0 w-full h-full max-w-none max-h-none p-0 bg-black/95 overflow-auto overscroll-contain outline-none"
      >
        {imagem && (
          <>
            <div className="min-w-full min-h-full w-max h-max flex items-center justify-center p-4" onClick={fechar}>
              <img
                src={imagem.src}
                alt={imagem.alt}
                onClick={e => {
                  e.stopPropagation()
                  setAmpliada(v => !v)
                }}
                className={ampliada
                  ? "max-w-none w-[1900px] cursor-zoom-out"
                  : "max-w-[calc(100vw-2rem)] max-h-[calc(100vh-2rem)] w-auto h-auto cursor-zoom-in"}
              />
            </div>
            <button
              type="button"
              onClick={fechar}
              aria-label="Fechar imagem"
              className="fixed top-4 right-4 p-3 rounded-full bg-black/70 text-white border border-white/20 cursor-pointer"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </>
        )}
      </dialog>
    </>
  )
}
