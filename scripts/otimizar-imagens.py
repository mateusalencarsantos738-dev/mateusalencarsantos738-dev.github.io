"""Gera as versões WebP otimizadas das imagens usadas no site.

Uso: python3 scripts/otimizar-imagens.py   (precisa do Pillow)
Os originais ficam em public/ intactos; as saídas vão para public/img/.
"""
from pathlib import Path
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
PUBLIC = RAIZ / "public"
SAIDA = PUBLIC / "img"
SAIDA.mkdir(exist_ok=True)

# (origem, nome base, larguras, qualidade)
CAPTURAS = [
    # A maior largura de cada lista é a do original, para não perder nitidez em telas 2x.
    ("lastro-financeiro.png", "lastro-financeiro", [640, 1000, 1500], 80),
    ("Tribunal.png", "tribunal", [640, 1000, 1400, 1908], 92),
    ("x9.jpeg", "x9", [640, 946], 78),
    ("festeja-painel.webp", "festeja-painel", [640, 1000, 1400, 1909], 92),
    ("forno-e-fatia-home.webp", "forno-e-fatia-home", [640, 1200], 80),
]


def salvar(img: Image.Image, destino: Path, q: int) -> None:
    img.save(destino, "WEBP", quality=q, method=6)
    print(f"{destino.relative_to(RAIZ)}  {img.size[0]}x{img.size[1]}  {destino.stat().st_size // 1024} KiB")


def rgb(img: Image.Image) -> Image.Image:
    if img.mode in ("RGBA", "LA", "P"):
        img = img.convert("RGBA")
        fundo = Image.new("RGB", img.size, (9, 9, 9))  # cor do card-core (#090909)
        fundo.paste(img, mask=img.split()[-1])
        return fundo
    return img.convert("RGB")


for origem, base, larguras, q in CAPTURAS:
    img = rgb(Image.open(PUBLIC / origem))
    for w in larguras:
        w = min(w, img.width)
        h = round(img.height * w / img.width)
        salvar(img.resize((w, h), Image.LANCZOS), SAIDA / f"{base}-{w}.webp", q)

# Nuvens do fundo: mesmo tamanho, só troca de formato (ficam com opacidade baixa).
for nome in ("clouds-far", "clouds-near"):
    img = Image.open(PUBLIC / "assets/images" / f"{nome}.jpg").convert("RGB")
    salvar(img, SAIDA / f"{nome}.webp", 72)

# Foto do selo de contato: aparece com 32x32 px.
foto = Image.open(PUBLIC / "Mateus2.png").convert("RGBA")
h = 96
w = round(foto.width * h / foto.height)
foto.resize((w, h), Image.LANCZOS).save(SAIDA / "mateus-96.webp", "WEBP", quality=82, method=6)
print(f"public/img/mateus-96.webp  {w}x{h}")

# Ícone da aba: o PNG original tem 1254x1254 (422 KiB).
icone = Image.open(PUBLIC / "m2.png").convert("RGB")
icone.resize((48, 48), Image.LANCZOS).save(PUBLIC / "favicon-48.png", optimize=True)
icone.resize((180, 180), Image.LANCZOS).save(PUBLIC / "apple-touch-icon.png", optimize=True)
print("public/favicon-48.png, public/apple-touch-icon.png")
