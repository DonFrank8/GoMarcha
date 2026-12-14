#!/usr/bin/env python3
"""
Marcha Flyer-Vorlagen (14.12.2026, Auftrag Frank).

Baut aus einem Marcha-Event (oder aus Angaben von Hand) einen Instagram-Post (1080x1350)
und eine Story (1080x1920) im Stil von
  * marcha  – Marcha-eigener Stil (dunkel, Orange, Marcha-Logo)
  * rincon  – El Rincón de Cuba (Foto vollflächig, Logo, Anton-Schrift, rote Uhrzeit-Pille, Kuba-Streifen)
  * lolas   – Lola's Bar (dunkel/gold, Leopard-Logo, Goldrahmen, Ornament) – siehe LOLAS_BAR_DESIGN.md

Beispiele:
  python3 scripts/flyers/flyer.py --brand lolas  --event 377
  python3 scripts/flyers/flyer.py --brand rincon --event 136 --date 2026-12-18 --photo yoel.jpg
  python3 scripts/flyers/flyer.py --brand marcha --event 214 --photo https://…/band.jpg
  python3 scripts/flyers/flyer.py --brand lolas  --title "Meraki" --date 2026-12-18 --time 19:00 \
        --styles "Flamenkito" --photo meraki.jpg --artist-ig merakiflamenco

Ausgabe: scripts/flyers/out/<datum>-<marke>-<name>-post.jpg / -story.jpg (nicht im Repo).
Erst nach Franks Freigabe nach assets/flyers/ kopieren (dann sind sie auf gomarcha.com).

Liest Events nur über den öffentlichen Schlüssel (nur freigegebene Events, keine Kontaktdaten).
Braucht: Python 3, Pillow, numpy.
"""
from __future__ import annotations

import argparse
import datetime as dt
import io
import json
import os
import re
import sys
import unicodedata
import urllib.request

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, "fonts")
BRANDS = os.path.join(HERE, "brands")
SUPABASE_URL = "https://dwyhpirtbjfmohcnhdak.supabase.co"
SUPABASE_ANON_KEY = "sb_publishable__H_WNdy1NIfoQbQfyNILKQ_Qb8wQfgn"  # öffentlicher Schlüssel (steht auch in app.js)

POST = (1080, 1350)
STORY = (1080, 1920)

DIAS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"]
MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]
MESES_LARGO = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
               "septiembre", "octubre", "noviembre", "diciembre"]
DIAS_PLURAL = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábados", "domingos"]


# ── Schriften ───────────────────────────────────────────────────────────────
_font_cache: dict = {}


def font(name: str, size: int, weight: str | None = None) -> ImageFont.FreeTypeFont:
    files = {
        "montserrat": "Montserrat[wght].ttf",
        "playfair-italic": "PlayfairDisplay-Italic[wght].ttf",
        "anton": "Anton-Regular.ttf",
        "yellowtail": "Yellowtail-Regular.ttf",
        "kaushan": "KaushanScript-Regular.ttf",
        "outfit": "Outfit[wght].ttf",
        "dmsans": "DMSans[opsz,wght].ttf",
        "oswald": "Oswald[wght].ttf",
    }
    key = (name, size, weight)
    if key in _font_cache:
        return _font_cache[key]
    f = ImageFont.truetype(os.path.join(FONTS, files[name]), size)
    if weight:
        try:
            f.set_variation_by_name(weight)
        except Exception:
            pass
    _font_cache[key] = f
    return f


def text_w(draw: ImageDraw.ImageDraw, text: str, f, spacing: float = 0) -> float:
    if not text:
        return 0
    w = draw.textlength(text, font=f)
    return w + spacing * (len(text) - 1)


def draw_text(img: Image.Image, xy, text: str, f, fill, anchor="mt", spacing: float = 0,
              shadow: tuple | None = None, shadow_blur: int = 8, shadow_off=(0, 4)):
    """Text mit optionalem weichem Schatten und Buchstabenabstand. anchor: 'mt' (Mitte oben) oder 'lt'."""
    d = ImageDraw.Draw(img)
    x, y = xy
    w = text_w(d, text, f, spacing)
    if anchor == "mt":
        x = x - w / 2
    if shadow:
        layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        _draw_spaced(ld, (x + shadow_off[0], y + shadow_off[1]), text, f, shadow, spacing)
        layer = layer.filter(ImageFilter.GaussianBlur(shadow_blur))
        img.alpha_composite(layer)
        d = ImageDraw.Draw(img)
    _draw_spaced(d, (x, y), text, f, fill, spacing)
    return w


def _draw_spaced(d, xy, text, f, fill, spacing):
    x, y = xy
    if not spacing:
        d.text((x, y), text, font=f, fill=fill, anchor="la")
        return
    for ch in text:
        d.text((x, y), ch, font=f, fill=fill, anchor="la")
        x += d.textlength(ch, font=f) + spacing


def fit_font(name, weight, text, max_w, start, minimum=40, spacing=0):
    d = ImageDraw.Draw(Image.new("RGB", (10, 10)))
    size = start
    while size > minimum:
        f = font(name, size, weight)
        if text_w(d, text, f, spacing * size / start) <= max_w:
            return f, size
        size -= 2
    return font(name, minimum, weight), minimum


def wrap_lines(text, name, weight, max_w, start, minimum, max_lines=2):
    """Großer Titel: erst einzeilig verkleinern, sonst auf 2 Zeilen umbrechen."""
    f, size = fit_font(name, weight, text, max_w, start, minimum=int(start * 0.62))
    d = ImageDraw.Draw(Image.new("RGB", (10, 10)))
    if text_w(d, text, f) <= max_w:
        return [text], f, size
    words = text.split()
    best = None
    for i in range(1, len(words)):
        a, b = " ".join(words[:i]), " ".join(words[i:])
        longer = max(a, b, key=lambda s: len(s))
        f2, s2 = fit_font(name, weight, longer, max_w, start, minimum)
        cand = (s2, [a, b], f2)
        if best is None or cand[0] > best[0]:
            best = cand
    if best:
        return best[1], best[2], best[0]
    return [text], font(name, minimum, weight), minimum


# ── Bilder ──────────────────────────────────────────────────────────────────
def load_image(src: str | None) -> Image.Image | None:
    if not src:
        return None
    try:
        if re.match(r"^https?://", src):
            req = urllib.request.Request(src, headers={"User-Agent": "marcha-flyer/1.0"})
            with urllib.request.urlopen(req, timeout=30) as r:
                data = r.read()
            return Image.open(io.BytesIO(data)).convert("RGB")
        return Image.open(src).convert("RGB")
    except Exception as e:  # noqa: BLE001
        print(f"⚠️  Foto konnte nicht geladen werden ({e}) – Flyer ohne Foto.", file=sys.stderr)
        return None


def cover(img: Image.Image, size, focus_y: float = 0.35) -> Image.Image:
    """Bild füllend zuschneiden (wie CSS object-fit: cover), Schwerpunkt leicht oben (Gesichter)."""
    tw, th = size
    s = max(tw / img.width, th / img.height)
    im = img.resize((max(tw, round(img.width * s)), max(th, round(img.height * s))), Image.LANCZOS)
    x = (im.width - tw) // 2
    y = int((im.height - th) * focus_y)
    return im.crop((x, y, x + tw, y + th))


def vertical_fade(size, start: float, end: float, color, max_alpha=255) -> Image.Image:
    """Farbverlauf von transparent (bei start) zu deckend (bei end), Werte 0..1 der Höhe."""
    w, h = size
    ys = np.linspace(0, 1, h)
    a = np.clip((ys - start) / max(1e-6, end - start), 0, 1) * max_alpha
    arr = np.zeros((h, w, 4), dtype=np.uint8)
    arr[..., :3] = color
    arr[..., 3] = a[:, None].astype(np.uint8)
    return Image.fromarray(arr, "RGBA")


def radial_glow(size, center, radius, color, strength=0.55) -> Image.Image:
    w, h = size
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.sqrt((xx - center[0]) ** 2 + (yy - center[1]) ** 2) / radius
    a = np.clip(1 - d, 0, 1) ** 2 * 255 * strength
    arr = np.zeros((h, w, 4), dtype=np.uint8)
    arr[..., :3] = color
    arr[..., 3] = a.astype(np.uint8)
    return Image.fromarray(arr, "RGBA")


def vignette(size, strength=0.55) -> Image.Image:
    w, h = size
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2) / 1.42
    a = np.clip(d - 0.35, 0, 1) / 0.65 * 255 * strength
    arr = np.zeros((h, w, 4), dtype=np.uint8)
    arr[..., 3] = a.astype(np.uint8)
    return Image.fromarray(arr, "RGBA")


def logo(path: str, width: int) -> Image.Image:
    im = Image.open(os.path.join(BRANDS, path)).convert("RGBA")
    h = round(im.height * width / im.width)
    return im.resize((width, h), Image.LANCZOS)


def paste_with_shadow(base: Image.Image, im: Image.Image, xy, blur=14, opacity=170):
    sh = Image.new("RGBA", base.size, (0, 0, 0, 0))
    a = im.split()[3].point(lambda v: v * opacity // 255)
    blk = Image.new("RGBA", im.size, (0, 0, 0, 255))
    blk.putalpha(a)
    sh.alpha_composite(blk, (xy[0], xy[1] + 6))
    base.alpha_composite(sh.filter(ImageFilter.GaussianBlur(blur)))
    base.alpha_composite(im, xy)


def pill(img, center_x, y, text, f, fill, text_fill, pad_x=26, pad_y=12, radius=None):
    d = ImageDraw.Draw(img)
    w = d.textlength(text, font=f)
    asc, desc = f.getmetrics()
    h = asc + desc + pad_y * 2 - 8
    x0 = center_x - w / 2 - pad_x
    box = (x0, y, x0 + w + 2 * pad_x, y + h)
    d.rounded_rectangle(box, radius=radius or h // 2, fill=fill)
    d.text((center_x, y + h / 2), text, font=f, fill=text_fill, anchor="mm")
    return box


# ── Daten ───────────────────────────────────────────────────────────────────
def fetch_event(event_id: int) -> dict:
    cols = ("id,name,artist_name,genre,event_date,event_time,end_time,location_name,city,price_text,image_url,"
            "artist_instagram,venue_instagram,is_recurring,recurrence_type,recurrence_weekday,status")
    url = f"{SUPABASE_URL}/rest/v1/events?id=eq.{int(event_id)}&select={cols}"
    req = urllib.request.Request(url, headers={"apikey": SUPABASE_ANON_KEY, "Authorization": f"Bearer {SUPABASE_ANON_KEY}"})
    with urllib.request.urlopen(req, timeout=30) as r:
        rows = json.load(r)
    if not rows:
        sys.exit(f"Event {event_id} nicht gefunden (oder nicht freigegeben).")
    return rows[0]


def is_free(price: str | None) -> bool:
    return bool(re.search(r"gratis|libre|free|frei|^\s*0\s*(€|eur)?\s*$", str(price or ""), re.I))


def slug(s: str) -> str:
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:40] or "flyer"


def clean_handle(h: str | None) -> str:
    return re.sub(r"^@+", "", str(h or "").strip())


class Info:
    """Alle Angaben für einen Flyer (aus Event + Kommandozeile)."""

    def __init__(self, ev: dict, args):
        self.title = (args.title or ev.get("artist_name") or ev.get("name") or "").strip()
        date_s = args.date or ev.get("event_date")
        if not date_s:
            sys.exit("Kein Datum: bei Serien-Events bitte --date JJJJ-MM-TT angeben.")
        self.date = dt.date.fromisoformat(str(date_s)[:10])
        self.time = (args.time or str(ev.get("event_time") or "")[:5]).strip()
        self.genre = (args.styles or ev.get("genre") or "").strip()
        self.price = args.price if args.price is not None else (ev.get("price_text") or "")
        self.free = is_free(self.price)
        self.artist_ig = clean_handle(args.artist_ig if args.artist_ig is not None else ev.get("artist_instagram"))
        self.recurring = bool(ev.get("is_recurring")) and str(ev.get("recurrence_type") or "weekly") == "weekly"
        self.kicker = args.kicker
        self.photo_src = args.photo or ev.get("image_url")
        self.photo = load_image(self.photo_src) if not args.no_photo else None
        self.focus = args.focus

    @property
    def dia(self):
        return DIAS[self.date.weekday()]

    def date_short(self):  # VIERNES 18 DIC
        return f"{self.dia} {self.date.day} {MESES[self.date.month - 1]}"

    def date_long(self):  # viernes 18 de diciembre
        return f"{self.dia} {self.date.day} de {MESES_LARGO[self.date.month - 1]}"

    def styles_upper(self):
        parts = [p.strip() for p in re.split(r"[,/·|]+", self.genre) if p.strip()]
        return " · ".join(parts).upper()


# ── Marken ──────────────────────────────────────────────────────────────────
def gomarcha_tag(img, size, color=(255, 255, 255, 150), bottom=36, right=40):
    f = font("montserrat", 22, "Medium")
    d = ImageDraw.Draw(img)
    t = "Agenda en gomarcha.com"
    d.text((size[0] - right, size[1] - bottom), t, font=f, fill=color, anchor="rb")


def render_lolas(info: Info, size) -> Image.Image:
    """Lola's Bar – nach LOLAS_BAR_DESIGN.md."""
    W, H = size
    story = H > 1500
    BG, GOLD, GOLD2, CREAM = (14, 13, 11), (225, 194, 109), (210, 191, 125), (245, 236, 215)
    img = Image.new("RGBA", size, BG + (255,))
    top = 170 if story else 0
    ph_h = int(H * (0.60 if story else 0.64))
    if info.photo:
        ph = cover(info.photo, (W, ph_h), info.focus).convert("RGBA")
        # warm tönen
        warm = Image.new("RGBA", ph.size, (60, 35, 10, 40))
        ph.alpha_composite(warm)
        img.alpha_composite(ph, (0, top))
        img.alpha_composite(vertical_fade((W, ph_h), 0.55, 0.98, BG), (0, top))
        img.alpha_composite(vertical_fade((W, 260), 0.0, 1.0, BG, 200).transpose(Image.FLIP_TOP_BOTTOM), (0, top))
    img.alpha_composite(radial_glow(size, (W / 2, H * 0.30), W * 0.75, (120, 70, 20), 0.35))
    img.alpha_composite(vignette(size, 0.6))
    d = ImageDraw.Draw(img)
    d.rectangle((28, 28, W - 29, H - 29), outline=(150, 120, 74), width=2)

    lg = logo("lolas/logo-leopard.png", 320 if story else 230)
    paste_with_shadow(img, lg, ((W - lg.width) // 2, (230 if story else 54)))

    y = int(H * (0.615 if story else 0.565))
    lines, f, s = wrap_lines(info.title.upper(), "montserrat", "ExtraBold", W - 160, 120, 64)
    if len(lines) == 2:
        y -= int(s * 0.9)
    for line in lines:
        draw_text(img, (W / 2, y), line, f, (255, 255, 255), shadow=(0, 0, 0, 200))
        y += int(s * 1.02)
    if info.kicker:
        fk = font("playfair-italic", 58, "Italic")
        draw_text(img, (W / 2, y + 2), info.kicker, fk, GOLD)
        y += 74
    else:
        y += 14
    sub = "MÚSICA EN DIRECTO" + (f" · {info.styles_upper()}" if info.genre else "")
    fs, _ = fit_font("montserrat", "Regular", sub, W - 180, 30, 20, spacing=7)
    draw_text(img, (W / 2, y), sub, fs, CREAM, spacing=7 * fs.size / 30)
    y += 58
    ornament(img, W / 2, y, 360, GOLD)
    y += 40
    dl = f"{info.date_short()} · {info.time}".upper() if info.time else info.date_short().upper()
    fd, _ = fit_font("montserrat", "Bold", dl, W - 160, 68, 40)
    draw_text(img, (W / 2, y), dl, fd, GOLD, shadow=(0, 0, 0, 160))
    y += int(fd.size * 1.25)
    fa = font("montserrat", 30, "Bold")
    draw_text(img, (W / 2, y), "AV. CONDES DE SAN ISIDRO 22 · FUENGIROLA", fa, (255, 255, 255))
    y += 50
    igs = "  ·  ".join([f"@{h}" for h in [info.artist_ig, "lolasbarfuengirola"] if h])
    draw_text(img, (W / 2, y), igs, font("montserrat", 29, "Medium"), GOLD2)
    if not info.free and info.price:
        y += 48
        draw_text(img, (W / 2, y), f"ENTRADA {info.price}".upper(), font("montserrat", 26, "SemiBold"), CREAM, spacing=3)
    gomarcha_tag(img, size, (255, 255, 255, 140), bottom=(270 if story else 44), right=58)
    return img


def ornament(img, cx, y, width, color):
    d = ImageDraw.Draw(img)
    half = width / 2
    d.line((cx - half, y, cx - 22, y), fill=color, width=2)
    d.line((cx + 22, y, cx + half, y), fill=color, width=2)
    d.polygon([(cx, y - 9), (cx + 9, y), (cx, y + 9), (cx - 9, y)], fill=color)
    for s in (-1, 1):
        d.ellipse((cx + s * half - 4, y - 4, cx + s * half + 4, y + 4), fill=color)
        d.ellipse((cx + s * 34 - 3, y - 3, cx + s * 34 + 3, y + 3), fill=color)


def render_rincon(info: Info, size) -> Image.Image:
    """El Rincón de Cuba – Foto vollflächig, Logo oben, Anton-Titel, rote Pille, Kuba-Streifen."""
    W, H = size
    story = H > 1500
    NAVY, YELLOW, RED, BLUE = (9, 14, 38), (255, 214, 64), (204, 22, 38), (0, 42, 143)
    img = Image.new("RGBA", size, NAVY + (255,))
    if info.photo:
        img.alpha_composite(cover(info.photo, size, info.focus).convert("RGBA"))
    img.alpha_composite(vertical_fade(size, 0.42, 0.80, NAVY, 250))
    img.alpha_composite(vertical_fade((W, 420), 0.0, 1.0, (0, 0, 0), 150).transpose(Image.FLIP_TOP_BOTTOM))
    lg = logo("rincon/logo-hell.png", 470 if story else 410)
    paste_with_shadow(img, lg, ((W - lg.width) // 2, 230 if story else 34), blur=16, opacity=220)

    y = int(H * (0.575 if story else 0.52))
    kicker = info.kicker or (f"Todos los {DIAS_PLURAL[info.date.weekday()]}" if info.recurring else f"Este {info.dia}")
    draw_text(img, (W / 2, y), kicker, font("yellowtail", 82), YELLOW, shadow=(0, 0, 0, 220), shadow_blur=6)
    y += 92
    lines, f, s = wrap_lines(info.title.upper(), "anton", None, W - 120, 150, 84)
    for line in lines:
        draw_text(img, (W / 2, y), line, f, (255, 255, 255), shadow=(0, 0, 0, 230), shadow_blur=10)
        y += int(s * 1.18)
    y += 14
    sub = "MÚSICA CUBANA EN DIRECTO" if not info.genre or re.search(r"cuba|salsa|son|latin|bachata|timba", info.genre, re.I) \
        else f"{info.styles_upper()} EN DIRECTO"
    fs, _ = fit_font("montserrat", "SemiBold", sub, W - 160, 30, 20, spacing=6)
    draw_text(img, (W / 2, y), sub, fs, (255, 255, 255), spacing=6)
    y += 58
    fp = font("montserrat", 46, "ExtraBold")
    tline = f"{info.time} H" if info.time else info.date_short().upper()
    d = ImageDraw.Draw(img)
    right_txt = "ENTRADA LIBRE" if info.free else (f"ENTRADA {info.price}".upper() if info.price else "")
    fr = font("montserrat", 30, "ExtraBold")
    pw = d.textlength(tline, font=fp) + 52
    rw = d.textlength(right_txt, font=fr) if right_txt else 0
    gap = 26 if right_txt else 0
    x0 = W / 2 - (pw + gap + rw) / 2
    box = pill(img, x0 + pw / 2, y, tline, fp, RED, (255, 255, 255))
    if right_txt:
        ImageDraw.Draw(img).text((box[2] + gap, (box[1] + box[3]) / 2), right_txt, font=fr, fill=YELLOW, anchor="lm")
    y = int(box[3]) + 20
    if not info.recurring:
        draw_text(img, (W / 2, y), info.date_long().capitalize(), font("montserrat", 34, "Bold"), (255, 255, 255))
        y += 50
    draw_text(img, (W / 2, y), "Comida cubana · Cócteles · Baile", font("montserrat", 32, "Medium"), (255, 255, 255))
    y += 50
    draw_text(img, (W / 2, y), "AV. POLARIS DE RIVIERA · CONJUNTO JARAMAR · RIVIERA DEL SOL",
              fit_font("montserrat", "Bold", "AV. POLARIS DE RIVIERA · CONJUNTO JARAMAR · RIVIERA DEL SOL", W - 120, 26, 18)[0],
              (255, 255, 255))
    y += 42
    tail = "Reservas 600 08 54 83  ·  @elrincondecubariviera"
    if info.artist_ig:
        tail = f"@{info.artist_ig}  ·  " + tail
    draw_text(img, (W / 2, y), tail, fit_font("montserrat", "Bold", tail, W - 120, 28, 18)[0], YELLOW)
    cuba_stripe(img, size, bottom=(230 if story else 0))
    gomarcha_tag(img, size, (255, 255, 255, 150), bottom=(196 if story else 24), right=40)
    return img


def cuba_stripe(img, size, bottom=0):
    W, H = size
    d = ImageDraw.Draw(img)
    y1 = H - bottom
    y0 = y1 - 14
    for i, c in enumerate([(0, 42, 143), (255, 255, 255), (0, 42, 143)]):
        d.rectangle((0, y0 + i * 5, W, y0 + i * 5 + 4), fill=c)
    d.polygon([(0, y0 - 2), (34, (y0 + y1) / 2), (0, y1 + 2)], fill=(204, 22, 38))


def render_marcha(info: Info, size) -> Image.Image:
    """Marcha-eigener Stil: dunkel, Orange-Akzent, Marcha-Logo, Verlaufsbalken wie im Logo."""
    W, H = size
    story = H > 1500
    BG, ORANGE, TEXT, MUTED = (13, 10, 10), (255, 122, 61), (247, 243, 238), (190, 182, 175)
    img = Image.new("RGBA", size, BG + (255,))
    ph_h = int(H * (0.62 if story else 0.60))
    top = 0
    if info.photo:
        img.alpha_composite(cover(info.photo, (W, ph_h), info.focus).convert("RGBA"), (0, top))
        img.alpha_composite(vertical_fade((W, ph_h), 0.45, 0.99, BG), (0, top))
        img.alpha_composite(vertical_fade((W, 300), 0.0, 1.0, (0, 0, 0), 170).transpose(Image.FLIP_TOP_BOTTOM), (0, top))
    img.alpha_composite(radial_glow(size, (W * 0.85, H * 0.75), W * 0.7, (255, 90, 40), 0.18))
    lg = logo("marcha/logo.png", 420 if story else 360)
    paste_with_shadow(img, lg, ((W - lg.width) // 2, 230 if story else 50), blur=10, opacity=160)

    y = int(H * (0.60 if story else 0.555))
    kick = (info.kicker or ("Cada " + info.dia if info.recurring else "Música en directo")).upper()
    if info.genre:
        kick += f" · {info.styles_upper()}"
    fk, _ = fit_font("outfit", "Bold", kick, W - 160, 32, 20, spacing=5)
    draw_text(img, (W / 2, y), kick, fk, ORANGE, spacing=5)
    y += 56
    lines, f, s = wrap_lines(info.title, "outfit", "Bold", W - 140, 124, 70)
    for line in lines:
        draw_text(img, (W / 2, y), line, f, TEXT, shadow=(0, 0, 0, 200))
        y += int(s * 1.05)
    y += 18
    dl = f"{info.date_short().capitalize()}"
    fd = font("outfit", 52, "SemiBold")
    d = ImageDraw.Draw(img)
    tw = d.textlength(dl, font=fd)
    ft = font("outfit", 46, "Bold")
    pw = (d.textlength(info.time, font=ft) + 48) if info.time else 0
    x0 = W / 2 - (tw + (24 + pw if pw else 0)) / 2
    d.text((x0, y + 4), dl, font=fd, fill=TEXT, anchor="lt")
    if pw:
        pill(img, x0 + tw + 24 + pw / 2, y - 2, info.time, ft, ORANGE, (30, 11, 2), pad_x=24, pad_y=10)
    y += 92
    place = info_place(info)
    fpl, _ = fit_font("dmsans", "Medium", place, W - 160, 38, 24)
    draw_text(img, (W / 2, y), place, fpl, MUTED)
    y += 56
    extra = "Entrada libre" if info.free else (f"Entrada {info.price}" if info.price else "")
    if extra:
        draw_text(img, (W / 2, y), extra, font("dmsans", 34, "Bold"), TEXT)
        y += 52
    # Fußleiste mit Verlauf wie im Logo
    by = H - (300 if story else 118)
    bar = Image.new("RGBA", (W - 200, 6))
    grad = np.zeros((6, W - 200, 4), np.uint8)
    xs = np.linspace(0, 1, W - 200)
    stops = [(0, (255, 193, 69)), (0.5, (255, 46, 136)), (1, (139, 61, 255))]
    for ch in range(3):
        grad[..., ch] = np.interp(xs, [s[0] for s in stops], [s[1][ch] for s in stops])
    grad[..., 3] = 255
    img.alpha_composite(Image.fromarray(grad, "RGBA"), (100, by))
    tags = "Todos los planes en gomarcha.com  ·  @go.marcha"
    if info.artist_ig:
        tags = f"@{info.artist_ig}  ·  " + tags
    draw_text(img, (W / 2, by + 26), tags, fit_font("dmsans", "Bold", tags, W - 140, 30, 20)[0], TEXT)
    return img


def info_place(info: Info) -> str:
    ev = getattr(info, "_ev", {})
    loc = (ev.get("location_name") or "").strip()
    city = (ev.get("city") or "").strip()
    if loc and city and city.lower() not in loc.lower():
        return f"{loc} · {city}"
    return loc or city


RENDER = {"lolas": render_lolas, "rincon": render_rincon, "marcha": render_marcha}


def main():
    ap = argparse.ArgumentParser(description="Marcha Flyer-Vorlagen: Post 1080x1350 + Story 1080x1920")
    ap.add_argument("--brand", required=True, choices=sorted(RENDER))
    ap.add_argument("--event", type=int, help="Marcha-Event-Nummer (liest Daten aus der Datenbank)")
    ap.add_argument("--date", help="Datum JJJJ-MM-TT (Pflicht bei Serien-Events)")
    ap.add_argument("--time", help="Uhrzeit HH:MM (sonst aus dem Event)")
    ap.add_argument("--title", help="Name auf dem Flyer (sonst Künstler bzw. Eventname)")
    ap.add_argument("--styles", help="Musikrichtungen, z. B. 'Flamenquito, Rumba, Pop'")
    ap.add_argument("--kicker", help="Zusatzzeile (z. B. 'en directo', 'Todos los viernes')")
    ap.add_argument("--price", help="Eintritt, z. B. '10 €' oder 'gratis'")
    ap.add_argument("--artist-ig", dest="artist_ig", help="Instagram des Künstlers (ohne @)")
    ap.add_argument("--photo", help="Foto (Datei oder https-Link); sonst das Event-Bild")
    ap.add_argument("--no-photo", action="store_true", help="ohne Foto bauen")
    ap.add_argument("--focus", type=float, default=0.3, help="Bildausschnitt senkrecht 0 (oben) … 1 (unten)")
    ap.add_argument("--out", default=os.path.join(HERE, "out"), help="Ausgabeordner")
    ap.add_argument("--only", choices=["post", "story"], help="nur ein Format")
    args = ap.parse_args()

    ev = fetch_event(args.event) if args.event else {}
    info = Info(ev, args)
    info._ev = ev
    if not info.title:
        sys.exit("Kein Name: --title angeben oder --event mit Künstler/Name.")
    if ev and ev.get("image_url") and not args.photo:
        print("ℹ️  Foto = Event-Bild. Ist das schon ein Plakat mit Text, besser --photo mit einem echten Bandfoto angeben.")
    os.makedirs(args.out, exist_ok=True)
    base = f"{info.date.isoformat()}-{args.brand}-{slug(info.title)}"
    for kind, size in (("post", POST), ("story", STORY)):
        if args.only and args.only != kind:
            continue
        img = RENDER[args.brand](info, size).convert("RGB")
        path = os.path.join(args.out, f"{base}-{kind}.jpg")
        img.save(path, quality=93, optimize=True)
        print(f"✅ {path}")


if __name__ == "__main__":
    main()
