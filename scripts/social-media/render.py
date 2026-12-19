#!/usr/bin/env python3
"""
Marcha – Bilderstrecke (Karussell) und Kurzvideo (Reel) aus Event-Plakaten (2.12.2026, Freigabe Frank).

Eingabe: JSON-Datei (siehe build_input in fetch-and-render.py oder Beispiel unten), Ausgabe in --out:
  carousel-01.jpg … carousel-NN.jpg  (1080×1350, Instagram 4:5; Bild 1 = Titel)
  reel.mp4                            (1080×1920, 9:16, H.264 + AAC; optional mit Musik)
  story.jpg                           (1080×1920, Titelbild als Story, optional)
  story-grid.jpg                      (1080×1920, Story mit bis zu 9 Plakaten, zur Bilderstrecke – 10.12.2026)
  story-video.mp4                     (1080×1920, Story-Video zur Bilderstrecke, ca. 30 s, mit Musik seit 19.12.2026)

Eingabe-JSON:
{
  "kind": "carousel",                      # "carousel" (Bilderstrecke) | "reel" (Video)
  "scope": "weekend",                      # "weekend" | "weekdays" | "sunday" | "reel" (Textzeile oben im Titelbild)
  "title": "Planes de finde",
  "range": "4–6 dic",
  "total": 65,                             # alle Events im Zeitraum
  "items": [ { "name": "...", "ymd": "2026-12-04", "time": "17:30", "venue": "...", "city": "...",
               "genre": "...", "img": "https://..." } ]
}

Benötigt: Python 3 + Pillow, ffmpeg, Schrift Inter (Ubuntu: apt-get install fonts-inter).
Kein Secret, keine Datenbank – rein lokal. Hochladen/Eintragen macht fetch-and-render.py.
"""
from __future__ import annotations

import argparse
import io
import json
import os
import subprocess
import sys
import tempfile
import urllib.request
from datetime import date

from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

# ── Marke ───────────────────────────────────────────────────────────────────────
NIGHT = (11, 7, 18)
CREAM = (255, 244, 236)
YELLOW = (255, 193, 69)
ORANGE = (255, 107, 53)
PINK = (255, 46, 136)
VIOLET = (139, 61, 255)

FONT_DIRS = ["/usr/share/fonts/opentype/inter", "/usr/share/fonts/truetype/inter", os.path.join(os.path.dirname(__file__), "fonts")]
ES_WD = ["LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB", "DOM"]
ES_MON = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]

MIN_IMAGE_SIDE = 200  # kleiner → Event wird übersprungen


def font(weight: str, size: int) -> ImageFont.FreeTypeFont:
    names = {"black": ["InterDisplay-Black.otf", "Inter-Black.otf"], "xbold": ["InterDisplay-ExtraBold.otf", "Inter-ExtraBold.otf"],
             "bold": ["Inter-Bold.otf"], "semi": ["Inter-SemiBold.otf"], "reg": ["Inter-Regular.otf", "Inter-Medium.otf"]}[weight]
    for d in FONT_DIRS:
        for n in names:
            p = os.path.join(d, n)
            if os.path.exists(p):
                return ImageFont.truetype(p, size)
    return ImageFont.truetype("DejaVuSans-Bold.ttf", size)


def load_image(url: str) -> Image.Image | None:
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (Marcha social renderer)"})
        with urllib.request.urlopen(req, timeout=30) as r:
            im = Image.open(io.BytesIO(r.read()))
            im = ImageOps.exif_transpose(im).convert("RGB")
        if min(im.size) < MIN_IMAGE_SIDE:
            return None
        return im
    except Exception as e:  # noqa: BLE001
        print(f"  ! Bild nicht ladbar: {url[:90]} ({e})", file=sys.stderr)
        return None


def date_label(ymd: str, time: str) -> str:
    d = date.fromisoformat(ymd)
    base = f"{ES_WD[d.weekday()]} {d.day} {ES_MON[d.month - 1].upper()}"
    return f"{base} · {time}" if time else base


# ── Zeichen-Helfer ──────────────────────────────────────────────────────────────
def gradient(size: tuple[int, int], stops: list[tuple[int, int, int]], horizontal: bool = True) -> Image.Image:
    w, h = size
    n = w if horizontal else h
    line = Image.new("RGB", (n, 1))
    px = line.load()
    for i in range(n):
        t = i / max(1, n - 1) * (len(stops) - 1)
        k = min(int(t), len(stops) - 2)
        f = t - k
        a, b = stops[k], stops[k + 1]
        px[i, 0] = tuple(int(a[j] + (b[j] - a[j]) * f) for j in range(3))
    img = line.resize((n, 1))
    return img.resize((w, h)) if horizontal else img.rotate(-90, expand=True).resize((w, h))


def cover_fill(im: Image.Image, size: tuple[int, int]) -> Image.Image:
    return ImageOps.fit(im, size, Image.LANCZOS)


def blurred_bg(im: Image.Image, size: tuple[int, int], darken: float = 0.45) -> Image.Image:
    bg = cover_fill(im, (size[0] // 4, size[1] // 4)).filter(ImageFilter.GaussianBlur(10)).resize(size, Image.LANCZOS)
    return Image.blend(Image.new("RGB", size, NIGHT), bg, darken)


def rounded(im: Image.Image, radius: int) -> Image.Image:
    mask = Image.new("L", im.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, im.size[0] - 1, im.size[1] - 1], radius, fill=255)
    out = im.convert("RGBA")
    out.putalpha(mask)
    return out


def paste_with_shadow(canvas: Image.Image, im: Image.Image, xy: tuple[int, int], radius: int = 28):
    x, y = xy
    sh = Image.new("RGBA", (im.size[0] + 80, im.size[1] + 80), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle([40, 50, 40 + im.size[0], 50 + im.size[1]], radius, fill=(0, 0, 0, 170))
    sh = sh.filter(ImageFilter.GaussianBlur(22))
    canvas.paste(sh, (x - 40, y - 40), sh)
    r = rounded(im, radius)
    canvas.paste(r, (x, y), r)


def wrap(draw: ImageDraw.ImageDraw, text: str, fnt: ImageFont.FreeTypeFont, max_w: int, max_lines: int) -> list[str]:
    words, lines, cur = text.split(), [], ""
    for w in words:
        trial = f"{cur} {w}".strip()
        if draw.textlength(trial, font=fnt) <= max_w:
            cur = trial
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    if len(lines) > max_lines:
        lines = lines[:max_lines]
        last = lines[-1]
        while draw.textlength(last + "…", font=fnt) > max_w and " " in last:
            last = last.rsplit(" ", 1)[0]
        lines[-1] = last + "…"
    return lines


def fit_font(draw, text, weight, start, min_size, max_w, max_lines):
    size = start
    while size > min_size:
        f = font(weight, size)
        lines = wrap(draw, text, f, max_w, 99)
        if len(lines) <= max_lines:
            return f, lines
        size -= 4
    f = font(weight, min_size)
    return f, wrap(draw, text, f, max_w, max_lines)


def pill(canvas: Image.Image, xy: tuple[int, int], text: str, fnt, pad=(26, 14)) -> int:
    d = ImageDraw.Draw(canvas)
    tw = int(d.textlength(text, font=fnt))
    asc, desc = fnt.getmetrics()
    w, h = tw + 2 * pad[0], asc + desc + 2 * pad[1]
    g = rounded(gradient((w, h), [YELLOW, ORANGE, PINK]), h // 2)
    canvas.paste(g, xy, g)
    d.text((xy[0] + pad[0], xy[1] + pad[1]), text, font=fnt, fill=NIGHT)
    return h


def pin_icon(draw: ImageDraw.ImageDraw, x: int, y: int, s: int, color):
    draw.ellipse([x, y, x + s, y + s], fill=color)
    draw.polygon([(x + s * 0.12, y + s * 0.62), (x + s * 0.88, y + s * 0.62), (x + s / 2, y + s * 1.35)], fill=color)
    draw.ellipse([x + s * 0.32, y + s * 0.32, x + s * 0.68, y + s * 0.68], fill=NIGHT)


def sun_glow(canvas: Image.Image, center: tuple[int, int], r: int, alpha: int = 150):
    glow = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    for i, col in enumerate([PINK, ORANGE, YELLOW]):
        rr = int(r * (1 - i * 0.28))
        gd.ellipse([center[0] - rr, center[1] - rr, center[0] + rr, center[1] + rr], fill=col + (alpha,))
    glow = glow.filter(ImageFilter.GaussianBlur(r // 3))
    canvas.paste(glow, (0, 0), glow)


# ── Folien ──────────────────────────────────────────────────────────────────────
def event_slide(item: dict, im: Image.Image, size: tuple[int, int], page: str | None) -> Image.Image:
    W, H = size
    canvas = blurred_bg(im, size).convert("RGBA")
    d = ImageDraw.Draw(canvas)
    panel_h = 380 if H <= 1400 else 520
    # Plakat oben, vollständig sichtbar
    max_w, max_h = W - 140, H - panel_h - (110 if H <= 1400 else 260)
    poster = ImageOps.contain(im, (max_w, max_h), Image.LANCZOS)
    top = 70 if H <= 1400 else 200
    px = (W - poster.size[0]) // 2
    py = top + (max_h - poster.size[1]) // 2
    paste_with_shadow(canvas, poster, (px, py))
    # Text-Bereich unten
    fade = Image.new("RGBA", (W, panel_h + 120), (0, 0, 0, 0))
    fd = ImageDraw.Draw(fade)
    for i in range(panel_h + 120):
        a = int(235 * min(1, i / 120))
        fd.line([(0, i), (W, i)], fill=NIGHT + (a,))
    canvas.paste(fade, (0, H - panel_h - 120), fade)
    d = ImageDraw.Draw(canvas)
    x = 70
    y = H - panel_h + 10
    y += pill(canvas, (x, y), date_label(item["ymd"], item.get("time", "")), font("xbold", 34)) + 22
    fnt, lines = fit_font(d, item["name"], "black", 66, 40, W - 140, 2)
    for ln in lines:
        d.text((x, y), ln, font=fnt, fill=CREAM)
        y += int(fnt.size * 1.12)
    y += 10
    venue, city = (item.get("venue") or "").strip(), (item.get("city") or "").strip()
    place = " · ".join([p for p in [venue, city if city and city.lower() not in venue.lower() else ""] if p])
    if place:
        f2 = font("semi", 34)
        pin_icon(d, x, y + 4, 26, ORANGE)
        pl = wrap(d, place, f2, W - 190, 1)[0]
        d.text((x + 44, y), pl, font=f2, fill=CREAM)
    # Fußzeile
    ff = font("bold", 26)
    d.text((x, H - 58), "gomarcha.com", font=ff, fill=(255, 244, 236, 170))
    if page:
        tw = d.textlength(page, font=ff)
        d.text((W - 70 - tw, H - 58), page, font=ff, fill=(255, 244, 236, 170))
    return canvas.convert("RGB")


def title_slide(data: dict, images: list[Image.Image], size: tuple[int, int], shown: int) -> Image.Image:
    W, H = size
    canvas = Image.new("RGB", size, NIGHT)
    # Mosaik aus den Plakaten im Hintergrund
    cols, rows = 3, 4 if H <= 1400 else 5
    cw, ch = W // cols + 1, H // rows + 1
    k = 0
    for r in range(rows):
        for c in range(cols):
            if not images:
                break
            tile = cover_fill(images[k % len(images)], (cw, ch))
            canvas.paste(tile, (c * cw, r * ch))
            k += 1
    canvas = Image.blend(Image.new("RGB", size, NIGHT), canvas, 0.28).convert("RGBA")
    sun_glow(canvas, (W // 2, int(H * 0.40)), int(W * 0.42), 120)
    d = ImageDraw.Draw(canvas)
    kicker = {"weekend": "ESTE FINDE EN LA COSTA", "weekdays": "ESTA SEMANA EN LA COSTA", "sunday": "ESTE DOMINGO",
              "reel": "MÚSICA EN DIRECTO", "today": "HOY EN LA COSTA"}.get(data.get("scope") or data.get("kind"), "MÚSICA EN DIRECTO")
    fk = font("xbold", 34)
    d.text(((W - d.textlength(kicker, font=fk)) / 2, int(H * 0.22)), kicker, font=fk, fill=CREAM)
    title = data.get("title", "Planes de finde").upper()
    ft, lines = fit_font(d, title, "black", 150, 80, W - 120, 2)
    y = int(H * 0.30)
    for ln in lines:
        d.text(((W - d.textlength(ln, font=ft)) / 2, y), ln, font=ft, fill=CREAM, stroke_width=2, stroke_fill=NIGHT)
        y += int(ft.size * 1.05)
    y += 30
    fr = font("xbold", 48)
    rng = data.get("range", "")
    if rng:
        rw = d.textlength(rng, font=fr)
        pill(canvas, (int((W - rw) / 2) - 30, y), rng, fr, pad=(30, 16))
        y += 120
    total = int(data.get("total") or shown)
    fs = font("semi", 38)
    line = f"{total} planes de música en directo" if total > 1 else "Música en directo"
    d.text(((W - d.textlength(line, font=fs)) / 2, y), line, font=fs, fill=CREAM)
    y += 60
    hint = "Desliza →" if H <= 1400 else ""
    if hint:
        d.text(((W - d.textlength(hint, font=fs)) / 2, y), hint, font=fs, fill=YELLOW)
    ff = font("black", 40)
    brand = "gomarcha.com"
    d.text(((W - d.textlength(brand, font=ff)) / 2, H - 120), brand, font=ff, fill=CREAM)
    return canvas.convert("RGB")


def outro_slide(data: dict, size: tuple[int, int], shown: int) -> Image.Image:
    W, H = size
    canvas = Image.new("RGB", size, NIGHT).convert("RGBA")
    sun_glow(canvas, (W // 2, int(H * 0.45)), int(W * 0.45), 140)
    d = ImageDraw.Draw(canvas)
    more = max(0, int(data.get("total") or shown) - shown)
    lines = [f"+ {more} planes más" if more else "Todos los planes", "en"]
    fb = font("black", 96)
    y = int(H * 0.36)
    for ln in lines[:1]:
        d.text(((W - d.textlength(ln, font=fb)) / 2, y), ln, font=fb, fill=CREAM)
        y += 130
    fm = font("black", 110)
    brand = "gomarcha.com"
    d.text(((W - d.textlength(brand, font=fm)) / 2, y), brand, font=fm, fill=YELLOW)
    y += 170
    fs = font("semi", 44)
    cta = "¿Con quién vas? Mándaselo 📲".replace(" 📲", "")
    d.text(((W - d.textlength(cta, font=fs)) / 2, y), cta, font=fs, fill=CREAM)
    return canvas.convert("RGB")


def story_grid(data: dict, loaded: list[tuple[dict, Image.Image]], size: tuple[int, int] = (1080, 1920)) -> Image.Image:
    """Story zur Bilderstrecke (10.12.2026, Freigabe Frank): Titel, bis zu 9 Plakate mit Tag/Uhrzeit/Name/Ort, Hinweis gomarcha.com."""
    W, H = size
    items = loaded[:9]
    canvas = Image.new("RGB", size, NIGHT).convert("RGBA")
    sun_glow(canvas, (W // 2, -60), int(W * 0.55), 90)
    d = ImageDraw.Draw(canvas)
    kicker = {"weekend": "ESTE FINDE EN LA COSTA", "weekdays": "ESTA SEMANA EN LA COSTA", "sunday": "ESTE DOMINGO"}.get(
        data.get("scope") or "", "MÚSICA EN DIRECTO")
    fk = font("xbold", 30)
    d.text(((W - d.textlength(kicker, font=fk)) / 2, 150), kicker, font=fk, fill=YELLOW)
    ft, lines = fit_font(d, str(data.get("title") or "Planes de finde").upper(), "black", 104, 64, W - 160, 2)
    y = 200
    for ln in lines:
        d.text(((W - d.textlength(ln, font=ft)) / 2, y), ln, font=ft, fill=CREAM)
        y += int(ft.size * 1.0)
    rng = data.get("range", "")
    if rng:
        fr = font("xbold", 40)
        rw = d.textlength(rng, font=fr)
        y += 18
        pill(canvas, (int((W - rw) / 2) - 26, y), rng, fr, pad=(26, 10))
    # Raster 3×3 (bei weniger Plakaten 2 oder 1 Spalte breiter)
    n = len(items)
    cols = 3 if n >= 5 else (2 if n >= 2 else 1)
    rows = (n + cols - 1) // cols
    gap, left = 18, 54
    cw = (W - 2 * left - (cols - 1) * gap) // cols
    img_h = min(int(cw * 0.78), 300) if cols == 3 else min(int(cw * 0.9), 420)
    text_h = 108
    top = 500
    avail = H - top - 260
    while rows * (img_h + text_h) + (rows - 1) * gap > avail and img_h > 120:
        img_h -= 10
    f_date, f_name, f_place = font("xbold", 21), font("black", 24), font("semi", 19)
    for k, (it, im) in enumerate(items):
        r, c = divmod(k, cols)
        x = left + c * (cw + gap)
        yy = top + r * (img_h + text_h + gap)
        card = Image.new("RGBA", (cw, img_h + text_h), (255, 255, 255, 16))
        card.paste(ImageOps.fit(im, (cw, img_h), Image.LANCZOS, centering=(0.5, 0.3)), (0, 0))
        card = rounded(card.convert("RGB"), 16)
        canvas.paste(card, (x, yy), card)
        overlay = Image.new("RGBA", (cw, text_h), (255, 255, 255, 18))
        om = Image.new("L", (cw, text_h), 0)
        ImageDraw.Draw(om).rounded_rectangle([0, -20, cw - 1, text_h - 1], 16, fill=255)
        canvas.paste(Image.new("RGBA", (cw, text_h), (24, 20, 36, 255)), (x, yy + img_h), om)
        ty = yy + img_h + 12
        d.text((x + 14, ty), date_label(it["ymd"], it.get("time", "")), font=f_date, fill=ORANGE)
        d.text((x + 14, ty + 30), wrap(d, it.get("name") or "", f_name, cw - 28, 1)[0], font=f_name, fill=CREAM)
        venue, city = (it.get("venue") or "").strip(), (it.get("city") or "").strip()
        place = " · ".join([p for p in [venue, city if city and city.lower() not in venue.lower() else ""] if p])
        if place:
            d.text((x + 14, ty + 64), wrap(d, place, f_place, cw - 28, 1)[0], font=f_place, fill=(205, 200, 220))
    # Unten: Zahl + gomarcha.com
    total = int(data.get("total") or n)
    fb = font("xbold", 36)
    line = f"{total} planes de música en directo" if total > 1 else "Música en directo"
    by = H - 250
    d.text(((W - d.textlength(line, font=fb)) / 2, by), line, font=fb, fill=CREAM)
    fu = font("black", 44)
    brand = "gomarcha.com"
    bw = d.textlength(brand, font=fu)
    bx, bh = int((W - bw) / 2) - 44, 88
    d.rounded_rectangle([bx, by + 62, bx + bw + 88, by + 62 + bh], bh // 2, fill=CREAM)
    d.text((bx + 44, by + 62 + 18), brand, font=fu, fill=NIGHT)
    return canvas.convert("RGB")


# ── Video ───────────────────────────────────────────────────────────────────────
def make_video(frames: list[tuple[Image.Image, float]], out_path: str, music: str | None, fps: int = 30):
    """Standbilder mit leichtem Zoom und Überblendung → MP4 (H.264, AAC)."""
    fade = 0.35
    with tempfile.TemporaryDirectory() as tmp:
        inputs, filters = [], []
        for i, (img, dur) in enumerate(frames):
            p = os.path.join(tmp, f"f{i:02d}.jpg")
            img.save(p, quality=92)
            inputs += ["-i", p]  # ein Bild → zoompan erzeugt daraus n Einzelbilder
            n = int((dur + fade) * fps)
            # sanfter Zoom 100 % → 104 %
            filters.append(
                f"[{i}:v]scale=1188:2112,zoompan=z='1+0.04*on/{n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n}:s=1080x1920:fps={fps},"
                f"setsar=1,format=yuv420p[v{i}]"
            )
        # Überblendungen
        last = "v0"
        offset = 0.0
        for i in range(1, len(frames)):
            offset += frames[i - 1][1]
            filters.append(f"[{last}][v{i}]xfade=transition=fade:duration={fade}:offset={offset:.2f}[x{i}]")
            last = f"x{i}"
        total = sum(d for _, d in frames) + fade
        # Musik (17.12.2026, Freigabe Frank): Track in Schleife (falls kürzer als das Video), auf Reel-Länge
        # gekürzt, Lautstärke angeglichen (−14 LUFS, Instagram-Empfehlung), 0,5 s ein- / 1 s ausblenden.
        audio_in = ["-stream_loop", "-1", "-i", music] if music else ["-f", "lavfi", "-t", f"{total:.2f}", "-i", "anullsrc=r=44100:cl=stereo"]
        a_idx = len(frames)
        afilter = (
            f"[{a_idx}:a]atrim=0:{total:.2f},asetpts=PTS-STARTPTS,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100,aformat=channel_layouts=stereo,"
            f"afade=t=in:st=0:d=0.5,afade=t=out:st={max(0, total - 1.0):.2f}:d=1.0[aout]"
        ) if music else f"[{a_idx}:a]anull[aout]"
        cmd = ["ffmpeg", "-y", "-loglevel", "error", *inputs, *audio_in,
               "-filter_complex", ";".join(filters + [afilter]), "-map", f"[{last}]", "-map", "[aout]",
               "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p", "-r", str(fps), "-b:v", "4M",
               "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", out_path]
        subprocess.run(cmd, check=True)


def photo_slide(im: Image.Image, size: tuple[int, int]) -> Image.Image:
    """Eigenes Reel aus Bildern (17.12.2026): Bild vollständig sichtbar auf unscharfem Hintergrund, ohne Text."""
    W, H = size
    canvas = blurred_bg(im, size).convert("RGBA")
    pic = ImageOps.contain(im, (W - 80, H - 200), Image.LANCZOS)
    paste_with_shadow(canvas, pic, ((W - pic.size[0]) // 2, (H - pic.size[1]) // 2))
    return canvas.convert("RGB")


def render_slideshow(data: dict, out: str, music: str | None = None) -> dict:
    """Eigenes Reel (slot_key manual:…) aus 2–10 hochgeladenen Bildern: je Bild 2,5 s, Abschluss gomarcha.com."""
    os.makedirs(out, exist_ok=True)
    images = [im for im in (load_image(u) for u in (data.get("images") or [])[:10]) if im is not None]
    if not images:
        raise SystemExit("Keine ladbaren Bilder – kein Reel erzeugt.")
    tall = (1080, 1920)
    frames = [(photo_slide(im, tall), 2.5) for im in images] + [(outro_slide({"total": 0}, tall, 0), 2.0)]
    make_video(frames, p := os.path.join(out, "reel.mp4"), music)
    return {"carousel": [], "reel": p, "events_shown": []}


# ── Hauptprogramm ───────────────────────────────────────────────────────────────
def render(data: dict, out: str, music: str | None = None, max_slides: int = 10, video: bool = True, carousel: bool = True) -> dict:
    if data.get("mode") == "slideshow":
        return render_slideshow(data, out, music)
    os.makedirs(out, exist_ok=True)
    loaded: list[tuple[dict, Image.Image]] = []
    for it in data.get("items", []):
        im = load_image(it.get("img") or "") if it.get("img") else None
        if im is not None:
            loaded.append((it, im))
        if len(loaded) >= max_slides - 1:
            break
    if not loaded:
        raise SystemExit("Keine ladbaren Event-Bilder – nichts erzeugt.")
    shown = len(loaded)
    n_pages = shown + 1
    files = []
    sq = (1080, 1350)
    if carousel:
        title_slide(data, [im for _, im in loaded], sq, shown).save(p := os.path.join(out, "carousel-01.jpg"), quality=90)
        files.append(p)
        for i, (it, im) in enumerate(loaded, start=2):
            event_slide(it, im, sq, f"{i}/{n_pages}").save(p := os.path.join(out, f"carousel-{i:02d}.jpg"), quality=90)
            files.append(p)
    result = {"carousel": files, "events_shown": [it.get("ref") or it.get("name") for it, _ in loaded]}
    if carousel:
        story_grid(data, loaded).save(p := os.path.join(out, "story-grid.jpg"), quality=90)
        result["story_grid"] = p
        # Story-Video zur Bilderstrecke (10.12.2026, Freigabe Frank): Titel, je Event ein Bild, Abschluss – ca. 30 s.
        # Musik (19.12.2026, Freigabe Frank): gleicher Track-Mechanismus wie beim Reel; ohne Track stumm wie bisher.
        tall = (1080, 1920)
        sframes = [(title_slide(data, [im for _, im in loaded], tall, shown), 3.0)]
        sframes += [(event_slide(it, im, tall, None), 2.6) for it, im in loaded]
        sframes.append((outro_slide(data, tall, shown), 3.2))
        make_video(sframes, p := os.path.join(out, "story-video.mp4"), music)
        result["story_video"] = p
    if video:
        tall = (1080, 1920)
        cover = title_slide(data, [im for _, im in loaded], tall, shown)
        cover.save(p := os.path.join(out, "story.jpg"), quality=90)
        result["story"] = p
        frames = [(cover, 2.2)] + [(event_slide(it, im, tall, None), 1.7) for it, im in loaded] + [(outro_slide(data, tall, shown), 2.4)]
        make_video(frames, p := os.path.join(out, "reel.mp4"), music)
        result["reel"] = p
    return result


def main():
    ap = argparse.ArgumentParser(description="Marcha: Bilderstrecke + Reel aus Event-Plakaten")
    ap.add_argument("input", help="JSON-Datei mit title/range/total/items")
    ap.add_argument("--out", default="out")
    ap.add_argument("--music", default=None, help="optionale Musikdatei (mp3/m4a), lizenzfrei")
    ap.add_argument("--no-video", action="store_true")
    a = ap.parse_args()
    with open(a.input, encoding="utf-8") as f:
        data = json.load(f)
    res = render(data, a.out, a.music, video=not a.no_video)
    print(json.dumps(res, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
