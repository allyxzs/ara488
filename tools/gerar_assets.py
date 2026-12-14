#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (820x460) a partir da saída
real e determinística de `./bin/ara488 demo` — a frase desenhada nas
fichas é a da demo (exemplo de semente fixa, nunca senha utilizável).

Uso: python3 tools/gerar_assets.py   (requer Pillow)
"""
import math
import re
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
L, A = 820, 460
CREME = (253, 246, 227)
FUNDO = (247, 234, 210)
VERMELHO = (176, 58, 46)
VERMELHO_ESCURO = (123, 36, 28)
MARROM = (74, 44, 26)
CORES = [(192, 57, 43), (244, 208, 63), (34, 153, 84), (36, 113, 163), (202, 111, 30), (142, 68, 173)]


def fonte(nome, tamanho):
    caminhos = [
        f"/usr/share/fonts/truetype/dejavu/{nome}",
        f"/usr/share/fonts/truetype/liberation/{nome}",
    ]
    for caminho in caminhos:
        try:
            return ImageFont.truetype(caminho, tamanho)
        except OSError:
            continue
    return ImageFont.load_default()


SERIF = lambda t: fonte("DejaVuSerif-Bold.ttf", t)  # noqa: E731
SANS = lambda t: fonte("DejaVuSans.ttf", t)  # noqa: E731
SANS_B = lambda t: fonte("DejaVuSans-Bold.ttf", t)  # noqa: E731
MONO_B = lambda t: fonte("DejaVuSansMono-Bold.ttf", t)  # noqa: E731


def frase_da_demo():
    saida = subprocess.run(
        [str(RAIZ / "bin" / "ara488"), "demo"],
        capture_output=True, text=True, check=True, cwd=RAIZ,
    ).stdout
    m = re.search(r"6 palavras \+ número: (\S+)\s+\[([\d,]+ bits)", saida)
    if not m:
        raise SystemExit("não achei a frase de 6 palavras na saída da demo")
    return m.group(1), m.group(2)


def desenhar_roleta(d, cx, cy, raio, angulo):
    for i in range(12):
        inicio = angulo + i * 30
        d.pieslice([cx - raio, cy - raio, cx + raio, cy + raio],
                   inicio, inicio + 30, fill=CORES[i % len(CORES)])
    d.ellipse([cx - raio, cy - raio, cx + raio, cy + raio], outline=(123, 74, 33), width=10)
    for i in range(12):  # pregos da borda
        a = math.radians(angulo + i * 30)
        x, y = cx + (raio - 14) * math.cos(a), cy + (raio - 14) * math.sin(a)
        d.ellipse([x - 5, y - 5, x + 5, y + 5], fill=CREME, outline=(123, 74, 33), width=2)
    r2 = 52
    d.ellipse([cx - r2, cy - r2, cx + r2, cy + r2], fill=CREME, outline=(123, 74, 33), width=5)
    d.text((cx, cy - 16), "ARA", font=SERIF(22), fill=VERMELHO_ESCURO, anchor="mm")
    d.text((cx, cy + 16), "488", font=SERIF(24), fill=(183, 149, 11), anchor="mm")
    # ponteiro
    d.polygon([(cx - 15, cy - raio - 16), (cx + 15, cy - raio - 16), (cx, cy - raio + 14)],
              fill=VERMELHO_ESCURO)


def cena(frase, bits, angulo, fichas_visiveis):
    img = Image.new("RGB", (L, A), FUNDO)
    d = ImageDraw.Draw(img)
    # toldo listrado
    for x in range(0, L, 46):
        d.rectangle([x, 0, x + 23, 40], fill=VERMELHO)
        d.rectangle([x + 23, 0, x + 46, 40], fill=CREME)
    d.rectangle([0, 40, L, 46], fill=VERMELHO_ESCURO)
    for x in range(0, L, 46):
        d.pieslice([x, 30, x + 46, 66], 0, 180, fill=VERMELHO if (x // 46) % 2 == 0 else CREME)
    # bandeirinhas
    for i in range(24):
        x = 14 + i * 34
        y = 74 + abs((i % 7) - 3) * 3
        d.polygon([(x, y), (x + 24, y), (x + 24, y + 20), (x + 12, y + 30), (x, y + 20)],
                  fill=CORES[i % len(CORES)])
    d.text((36, 122), "ARA 488 Roleta", font=SERIF(38), fill=VERMELHO_ESCURO)
    d.text((38, 166), "Gire a roleta da quermesse, saia com uma", font=SANS(17), fill=MARROM)
    d.text((38, 190), "senha que só você conhece.", font=SANS(17), fill=MARROM)
    d.rounded_rectangle([38, 220, 330, 250], 15, fill=(30, 132, 73))
    d.text((184, 235), "100% local · nada fica registrado", font=SANS_B(13), fill=CREME, anchor="mm")

    desenhar_roleta(d, 648, 232, 128, angulo)

    # fichas de papelão com as palavras da demo
    partes = frase.split("-")
    x, y = 38, 278
    for i, parte in enumerate(partes[:fichas_visiveis]):
        largura = 26 + len(parte) * 13
        if x + largura > 500:
            x, y = 38, y + 62
        numero = parte.isdigit()
        fundo = (249, 231, 159) if numero else (232, 201, 143)
        borda = (183, 149, 11) if numero else (166, 124, 61)
        d.rounded_rectangle([x, y, x + largura, y + 46], 8, fill=fundo, outline=borda, width=2)
        for px in range(x + 6, x + largura - 4, 10):  # picote
            d.point((px, y + 4), fill=borda)
            d.point((px, y + 42), fill=borda)
        d.text((x + largura / 2, y + 23), parte, font=MONO_B(19), fill=(93, 58, 18), anchor="mm")
        x += largura + 12

    if fichas_visiveis >= len(partes):
        d.rounded_rectangle([38, 404, 500, 442], 8, fill=CREME, outline=(217, 184, 120), width=2)
        d.text((52, 423), frase, font=MONO_B(16), fill=MARROM, anchor="lm")
        # medidor de entropia
        d.rounded_rectangle([560, 404, 782, 424], 10, fill=(234, 223, 198), outline=(201, 168, 106), width=2)
        d.rounded_rectangle([562, 406, 562 + 218 * 0.55, 422], 8, fill=(30, 132, 73))
        d.text((671, 438), f"entropia: {bits} — forte", font=SANS_B(12),
               fill=MARROM, anchor="mm")
    return img


def main():
    frase, bits = frase_da_demo()
    partes = frase.split("-")
    print(f"frase da demo: {frase} [{bits}]")

    print_img = cena(frase, bits, angulo=18, fichas_visiveis=len(partes))
    print_img.save(RAIZ / "assets" / "print.png")

    quadros = []
    total_giro = 16
    for i in range(total_giro):  # roleta girando e desacelerando
        t = i / (total_giro - 1)
        angulo = 720 * (1 - (1 - t) ** 3) + 18
        quadros.append(cena(frase, bits, angulo, fichas_visiveis=0))
    for n in range(1, len(partes) + 1):  # fichas caindo uma a uma
        quadros.append(cena(frase, bits, 738, fichas_visiveis=n))
    for _ in range(8):  # segura o resultado
        quadros.append(cena(frase, bits, 738, fichas_visiveis=len(partes)))
    quadros[0].save(
        RAIZ / "assets" / "demo.gif",
        save_all=True, append_images=quadros[1:],
        duration=110, loop=0, optimize=True,
    )
    print(f"print.png e demo.gif gerados ({len(quadros)} quadros, {L}x{A})")


if __name__ == "__main__":
    main()
