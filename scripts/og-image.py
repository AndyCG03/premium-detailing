"""
Genera las tarjetas para compartir (WhatsApp, Facebook, iMessage, X): public/og-en.jpg y public/og-es.jpg
1200x630, < 300 KB. Se dibuja a 2x y se reduce para bordes nítidos.
Uso (desde web/):  python -I scripts/og-image.py
Si cambian precios o teléfono, editar DATA y volver a ejecutar.
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
EMBLEM = ROOT / "public/assets/logos/emblem.png"
S = 2  # escala de dibujo
W, H = 1200 * S, 630 * S

NAVY_950 = (5, 11, 22); NAVY_900 = (10, 22, 40); NAVY_800 = (16, 33, 58); NAVY_700 = (26, 49, 80)
SKY_400 = (56, 189, 248); SKY_300 = (125, 211, 252); ELECTRIC = (30, 123, 255)
CHROME_100 = (241, 244, 248); CHROME_300 = (192, 199, 208); CHROME_500 = (138, 148, 163)

PHONE = "(346) 846-2792"
DOMAIN = "premiumdetailwork.com"
DATA = {
    "en": {
        "eyebrow": "MOBILE DETAILING  ·  HOUSTON, TX",
        "h1": ["Your vehicle,", "showroom fresh."],
        "sub": "We come to your home or office — fully equipped.",
        "plans": [("⌂", "AT YOUR DOOR", "Home or office"), ("✦", "PRO FINISH", "Dealership shine"), ("✓", "48-H GUARANTEE", "We make it right")],
        "chips": ["Cars", "SUVs", "Trucks", "Vans", "Fleets"],
        "cta": "Book online",
    },
    "es": {
        "eyebrow": "DETAILING MÓVIL  ·  HOUSTON, TX",
        "h1": ["Tu carro como", "salido de agencia."],
        "sub": "Vamos a tu casa u oficina con todo el equipo.",
        "plans": [("⌂", "A DOMICILIO", "Casa u oficina"), ("✦", "ACABADO PRO", "Brillo de agencia"), ("✓", "GARANTÍA 48 H", "Lo dejamos perfecto")],
        "chips": ["Autos", "SUVs", "Trocas", "Vans", "Flotas"],
        "cta": "Reserva en línea",
    },
}


def font(name: str, size: int, variation: str | None = None):
    f = ImageFont.truetype(f"C:/Windows/Fonts/{name}", size * S)
    if variation:
        f.set_variation_by_name(variation)
    return f


def display(size, var="Bold Condensed"):
    return font("bahnschrift.ttf", size, var)


def ui(size, bold=False):
    return font("segoeuib.ttf" if bold else "segoeui.ttf", size)


def background():
    img = Image.new("RGB", (W, H), NAVY_950)
    # degradado diagonal
    grad = Image.linear_gradient("L").rotate(-35, expand=True).resize((W, H))
    img = Image.composite(Image.new("RGB", (W, H), NAVY_800), img, grad.point(lambda v: int(v * 0.55)))
    # halo azul detrás del emblema
    glow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(glow).ellipse([W - 820 * S // 1, -60 * S, W + 120 * S, 760 * S], fill=170)
    glow = glow.filter(ImageFilter.GaussianBlur(140 * S))
    img = Image.composite(Image.new("RGB", (W, H), ELECTRIC), img, glow.point(lambda v: int(v * 0.42)))
    # retícula hexagonal muy tenue
    d = ImageDraw.Draw(img, "RGBA")
    r = 34 * S
    for row in range(-1, 12):
        for col in range(-1, 20):
            cx = col * r * 1.732 + (row % 2) * r * 0.866
            cy = row * r * 1.5
            pts = [(cx + r * c, cy + r * s_) for c, s_ in [(0, -1), (0.866, -0.5), (0.866, 0.5), (0, 1), (-0.866, 0.5), (-0.866, -0.5)]]
            d.polygon(pts, outline=(192, 199, 208, 9))
    # línea de luz superior
    d.rectangle([0, 0, W, 5 * S], fill=SKY_400 + (255,))
    return img


def cut_rect(d, box, cut, fill, outline=None, width=1):
    x0, y0, x1, y1 = box
    pts = [(x0 + cut, y0), (x1, y0), (x1, y1 - cut), (x1 - cut, y1), (x0, y1), (x0, y0 + cut)]
    d.polygon(pts, fill=fill, outline=outline, width=width)


def make(lang: str):
    t = DATA[lang]
    img = background()
    d = ImageDraw.Draw(img, "RGBA")
    X = 64 * S

    # emblema
    em = Image.open(EMBLEM).convert("RGBA")
    em.thumbnail((470 * S, 470 * S), Image.LANCZOS)
    shadow = Image.new("RGBA", em.size, (0, 0, 0, 0))
    shadow.putalpha(em.getchannel("A").point(lambda a: int(a * 0.55)))
    shadow = shadow.filter(ImageFilter.GaussianBlur(18 * S))
    ex, ey = W - em.width - 40 * S, (H - em.height) // 2 - 10 * S
    img.paste(shadow, (ex, ey + 22 * S), shadow)
    img.paste(em, (ex, ey), em)

    # eyebrow
    y = 62 * S
    d.text((X, y), t["eyebrow"], font=display(24, "SemiBold Condensed"), fill=SKY_300)
    # titular
    y += 46 * S
    d.text((X, y), t["h1"][0], font=display(76), fill=CHROME_100)
    y += 78 * S
    d.text((X, y), t["h1"][1], font=display(76), fill=SKY_400)
    y += 98 * S
    d.text((X, y), t["sub"], font=ui(24), fill=CHROME_300)

    # pilares (sin precios)
    y += 52 * S
    cw, ch, gap = 196 * S, 112 * S, 16 * S
    for i, (icon, name, sub) in enumerate(t["plans"]):
        x0 = X + i * (cw + gap)
        featured = i == 1
        cut_rect(d, (x0, y, x0 + cw, y + ch), 14 * S,
                 fill=(56, 189, 248, 40) if featured else (16, 33, 58, 235),
                 outline=SKY_400 + (255,) if featured else (192, 199, 208, 50), width=2 * S)
        # ícono en círculo
        d.ellipse([x0 + 16 * S, y + 16 * S, x0 + 52 * S, y + 52 * S], fill=SKY_400 if featured else (56, 189, 248, 50))
        f_icon = font("seguisym.ttf", 20)
        iw = d.textlength(icon, font=f_icon)
        d.text((x0 + 34 * S - iw / 2, y + 19 * S), icon, font=f_icon, fill=NAVY_950 if featured else SKY_300)
        d.text((x0 + 16 * S, y + 62 * S), name, font=display(22, "Bold Condensed"), fill=CHROME_100)
        d.text((x0 + 16 * S, y + 86 * S), sub, font=ui(15), fill=CHROME_300)

    # chips de vehículos
    y += ch + 22 * S
    cx = X
    for c in t["chips"]:
        f = ui(18, bold=True)
        tw = d.textlength(c, font=f)
        d.rounded_rectangle([cx, y, cx + tw + 28 * S, y + 36 * S], radius=18 * S, fill=(255, 255, 255, 14), outline=(192, 199, 208, 60), width=1 * S)
        d.text((cx + 14 * S, y + 6 * S), c, font=f, fill=CHROME_100)
        cx += tw + 38 * S

    # barra inferior: teléfono + dominio + CTA
    by = H - 74 * S
    d.rectangle([0, by - 1 * S, W, H], fill=(5, 11, 22, 215))
    d.line([0, by, W, by], fill=(56, 189, 248, 90), width=2 * S)
    # ícono teléfono (círculo)
    d.ellipse([X, by + 18 * S, X + 38 * S, by + 56 * S], fill=SKY_400)
    d.text((X + 9 * S, by + 21 * S), "☎", font=font("seguisym.ttf", 22), fill=NAVY_950)
    d.text((X + 52 * S, by + 16 * S), PHONE, font=display(34), fill=CHROME_100)
    pw = d.textlength(PHONE, font=display(34))
    d.text((X + 52 * S + pw + 26 * S, by + 25 * S), DOMAIN, font=ui(20), fill=CHROME_300)
    # CTA a la derecha
    f = display(24, "SemiBold Condensed")
    tw = d.textlength(t["cta"], font=f)
    bx1 = W - 48 * S
    bx0 = bx1 - tw - 52 * S
    cut_rect(d, (bx0, by + 15 * S, bx1, by + 59 * S), 10 * S, fill=SKY_400)
    d.text((bx0 + 26 * S, by + 22 * S), t["cta"], font=f, fill=NAVY_950)

    out = img.resize((1200, 630), Image.LANCZOS)
    path = ROOT / f"public/og-{lang}.jpg"
    for q in (88, 84, 80, 76, 72):
        out.save(path, "JPEG", quality=q, optimize=True, progressive=True, subsampling="4:2:0")
        if path.stat().st_size < 300_000:
            break
    print(path.name, f"{path.stat().st_size // 1024} KB", f"q={q}")


if __name__ == "__main__":
    for lang in (sys.argv[1:] or ["es"]):  # el sitio comparte siempre la tarjeta en español
        make(lang)
