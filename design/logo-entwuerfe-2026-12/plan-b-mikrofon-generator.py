# Marcha Plan B: klassisches Bühnenmikro (Gitterkorb im 50er-Stil) in der Nadel
PIN="M50 97 C42 84 14 64 14 40 A36 36 0 1 1 86 40 C86 64 58 84 50 97 Z"
def defs(u):
    return f'''<defs>
<linearGradient id="sun{u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc145"/><stop offset=".5" stop-color="#ff6b35"/><stop offset="1" stop-color="#ff2e88"/></linearGradient>
<linearGradient id="rim{u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6b35"/><stop offset=".55" stop-color="#ff2e88"/><stop offset="1" stop-color="#8b3dff"/></linearGradient>
<linearGradient id="chrome{u}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0b0712"/><stop offset=".22" stop-color="#2a2233"/><stop offset=".34" stop-color="#5a4f66"/><stop offset=".42" stop-color="#2a2233"/><stop offset="1" stop-color="#0b0712"/></linearGradient>
<clipPath id="pin{u}"><path d="{PIN}"/></clipPath>
<clipPath id="head{u}"><path d="M50 17 C56.6 17 59.6 21.8 59.6 29 C59.6 36.2 56.6 41 50 41 C43.4 41 40.4 36.2 40.4 29 C40.4 21.8 43.4 17 50 17 Z"/></clipPath>
</defs>'''
def mic(u, mono=None, small=False, MONOBG=None):
    ink = mono or "#0b0712"
    body = mono or f"url(#chrome{u})"
    head = "M50 17 C56.6 17 59.6 21.8 59.6 29 C59.6 36.2 56.6 41 50 41 C43.4 41 40.4 36.2 40.4 29 C40.4 21.8 43.4 17 50 17 Z"
    out = f'<path d="{head}" fill="{body}"/>'
    if not small:
        slotfill = f"url(#sun{u})" if not mono else MONOBG
        slots = "".join(f'<rect x="38" y="{y:.1f}" width="24" height="1.9" fill="{slotfill}"/>' for y in [21.2+i*3.6 for i in range(5)])
        out += f'<g clip-path="url(#head{u})">{slots}</g>'
        # mittlere Naht (Chrom-Steg) und Randring
        out += f'<rect x="49.1" y="17" width="1.8" height="24" fill="{body}"/>'
        out += f'<path d="{head}" fill="none" stroke="{ink}" stroke-width="1.4"/>'
    else:
        out += f'<g clip-path="url(#head{u})"><rect x="38" y="25" width="24" height="3" fill="url(#sun{u})"/><rect x="38" y="31.5" width="24" height="3" fill="url(#sun{u})"/></g>'
    # Halterung (Gabel) und Gelenk
    out += f'<path d="M37.2 27 L37.2 36 C37.2 43.5 42.5 47.5 50 47.5 C57.5 47.5 62.8 43.5 62.8 36 L62.8 27" fill="none" stroke="{ink}" stroke-width="3" stroke-linecap="round"/>'
    out += f'<rect x="47.2" y="46.5" width="5.6" height="6" rx="1.4" fill="{ink}"/>'
    
    # Ständer: leicht konisch, bis in die Nadelspitze
    out += f'<path d="M48.4 52 L51.6 52 L52.4 97 L47.6 97 Z" fill="{ink}"/>'
    return out
def icon(u, tile=True, small=False, mono=None, ground="#0b0712"):
    t = f'<rect x="-20" y="-16" width="140" height="140" fill="{ground}"/>' if tile else ''
    if mono:
        return (f'<svg viewBox="-20 -16 140 140" xmlns="http://www.w3.org/2000/svg">{defs(u)}{t}'
                f'<g clip-path="url(#pin{u})"><circle cx="50" cy="40" r="28" fill="{mono[1]}"/>{mic(u,mono[0],small,mono[1])}</g>'
                f'<path d="{PIN}" fill="none" stroke="{mono[1]}" stroke-width="4"/></svg>')
    return (f'<svg viewBox="-20 -16 140 140" xmlns="http://www.w3.org/2000/svg">{defs(u)}{t}'
            f'<g clip-path="url(#pin{u})"><circle cx="50" cy="40" r="28" fill="url(#sun{u})"/>{mic(u,None,small)}</g>'
            f'<path d="{PIN}" fill="none" stroke="url(#rim{u})" stroke-width="4"/></svg>')
html=f'''<html><head><link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300&display=block" rel="stylesheet"><style>
body{{margin:0;background:#e9e6e1;font-family:Outfit;padding:22px;width:1100px}}
.r{{display:flex;gap:18px;align-items:flex-end;flex-wrap:wrap}} .b{{border-radius:50px;overflow:hidden;width:260px;height:260px}} svg{{width:100%;height:100%;display:block}}
.k{{text-align:center;font-size:12px;color:#555}} .k div{{margin:0 auto 6px;overflow:hidden}}
.lock{{margin-top:16px;display:flex;gap:16px}} .l{{border-radius:16px;padding:14px 22px;display:flex;align-items:center;gap:16px}} .l .p{{width:90px;height:90px}}
.l b{{font-weight:300;font-size:42px;letter-spacing:11px}} .l small{{display:block;font-size:11px;letter-spacing:4px;background:linear-gradient(90deg,#ffc145,#ff6b35,#ff2e88,#8b3dff);-webkit-background-clip:text;color:transparent}}
</style></head><body>
<div class="r"><div class="b">{icon("a")}</div>
<div class="k"><div style="width:120px;height:120px;border-radius:27px">{icon("b")}</div>120 px</div>
<div class="k"><div style="width:60px;height:60px;border-radius:14px">{icon("c")}</div>60 px</div>
<div class="k"><div style="width:32px;height:32px;border-radius:7px">{icon("d",small=True)}</div>32 px</div>
<div class="k"><div style="width:16px;height:16px;border-radius:3px">{icon("e",small=True)}</div>16 px</div>
<div class="k"><div style="width:120px;height:120px">{icon("f",tile=False,mono=("#000","#fff"))}</div>einfarbig</div>
<div class="k"><div style="width:120px;height:120px;background:#fff">{icon("g",tile=False,mono=("#fff","#0b0712"))}</div>einfarbig invers</div></div>
<div class="lock"><div class="l" style="background:#0b0712"><div class="p">{icon("h",tile=False)}</div><div><b style="color:#fff4ec">MARCHA</b><small>MÚSICA · BAILE · FIESTA</small></div></div>
<div class="l" style="background:#fff"><div class="p">{icon("i",tile=False)}</div><div><b style="color:#0b0712">MARCHA</b><small>MÚSICA · BAILE · FIESTA</small></div></div></div>
</body></html>'''
open('m2.html','w').write(html)
open('marcha-mic-icon.svg','w').write(icon("x"))
