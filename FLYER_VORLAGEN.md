# Flyer-Vorlagen (Marcha, El Rincón de Cuba, Lola's Bar)

Stand: 14.12.2026. Werkzeug: `scripts/flyers/flyer.py` (Python 3 + Pillow + numpy).
Baut pro Aufruf **Post 1080×1350** und **Story 1080×1920** (Story: oben/unten je ca. 200 px frei für die Instagram-Leisten).

## So läuft ein Auftrag ab

1. Frank sagt z. B. „Flyer für Event 379“ oder „Lola's-Flyer für Meraki am 18.12., Foto anbei“.
2. Claude baut den Flyer, prüft ihn als Bild und zeigt ihn Frank (Ausgabe in `scripts/flyers/out/`, nicht im Repo).
3. Nach Franks OK: Dateien nach `assets/flyers/` kopieren (Name `JJJJ-MM-TT-<marke>-<name>-post.jpg` / `-story.jpg`),
   auf `main` bringen (dann unter `https://www.gomarcha.com/assets/flyers/…` erreichbar) und bei Bedarf als Event-Bild
   bzw. als Paket im Kundenportal eintragen.

## Aufruf

```bash
python3 scripts/flyers/flyer.py --brand lolas  --event 377
python3 scripts/flyers/flyer.py --brand rincon --event 136 --date 2026-12-18 --photo yoel.jpg
python3 scripts/flyers/flyer.py --brand marcha --event 292
python3 scripts/flyers/flyer.py --brand lolas  --title "Meraki" --date 2026-12-18 --time 19:00 --styles "Flamenkito" --photo meraki.jpg --artist-ig merakiflamenco
```

| Option | Bedeutung |
|---|---|
| `--brand` | `marcha`, `rincon` oder `lolas` |
| `--event` | Marcha-Event-Nummer: Name, Datum, Uhrzeit, Ort, Genre, Preis, Instagram, Foto kommen aus der Datenbank (nur freigegebene Events, öffentlicher Schlüssel) |
| `--date` | Pflicht bei Serien-Events (z. B. „jeden Freitag“) – welcher Termin |
| `--photo` | echtes Band-/Künstlerfoto (Datei oder https-Link). **Wichtig:** Ist das Event-Bild schon ein Plakat mit Text, immer ein echtes Foto angeben |
| `--focus` | Bildausschnitt senkrecht, 0 = oben … 1 = unten (Standard 0,3 – Gesichter oben) |
| `--title`, `--time`, `--styles`, `--price`, `--artist-ig`, `--kicker` | Angaben überschreiben bzw. ohne Event bauen |
| `--no-photo` | ohne Foto |
| `--only post` / `--only story` | nur ein Format |

## Die drei Stile

| Marke | Aufbau | Feste Angaben |
|---|---|---|
| **Lola's** | nach `LOLAS_BAR_DESIGN.md`: fast schwarz, Goldrahmen, Leopard-Logo, Foto oben ins Dunkle auslaufend, Name Montserrat ExtraBold, gesperrte Unterzeile, Gold-Ornament, Datum gold | AV. CONDES DE SAN ISIDRO 22 · FUENGIROLA · @lolasbarfuengirola |
| **Rincón** | Foto vollflächig, Logo oben, „Todos los viernes“ (Schreibschrift gelb, automatisch bei wöchentlichen Serien), Name in Anton, rote Uhrzeit-Pille + „ENTRADA LIBRE“, Kuba-Streifen unten | AV. POLARIS DE RIVIERA · CONJUNTO JARAMAR · RIVIERA DEL SOL · Reservas 600 08 54 83 · @elrincondecubariviera |
| **Marcha** | dunkel, Marcha-Logo, Orange-Akzent, Uhrzeit-Pille, Verlaufsbalken wie im Logo | Todos los planes en gomarcha.com · @go.marcha |

Jeder Kunden-Flyer trägt unten klein „Agenda en gomarcha.com“.

## Dateien

- `scripts/flyers/fonts/` – Google Fonts (OFL/Apache-Lizenz, frei nutzbar): Montserrat, Playfair Display Italic, Anton, Yellowtail, Kaushan Script, Outfit, DM Sans, Oswald.
- `scripts/flyers/brands/rincon/logo-hell.png` (für dunkle Flächen, Schrift weiß) und `logo-original.png` – aus dem Weihnachts-Reel herausgelöst (ca. 500 px breit).
- `scripts/flyers/brands/lolas/logo-leopard.png` (Hauptlogo) und `logo-gold.png` (Linien-Logo „LOLA'S BAR FUENGIROLA“) – aus bisherigen Flyern herausgelöst, **klein (ca. 120–220 px)**. Reicht für Social Media in der jetzigen Größe, nicht für Druck. **Originale bei Alejandro / beim Rincón anfragen**, dann einfach dieselben Dateinamen ersetzen.
- `scripts/flyers/brands/marcha/logo.png` – aus `assets/logo-v5.svg`.

## Grenzen (bewusst einfach gehalten)

- Freistellen von Personen (wie beim José-Molina-Flyer) macht das Werkzeug nicht automatisch – das Foto wird als Fläche eingesetzt und weich ausgeblendet. Für Sonderflyer (Menüs, Feiertage, mehrere Künstler) baut Claude weiterhin eigene Entwürfe.
- Texte sind Spanisch (Zielgruppe). Datum/Monat werden automatisch auf Spanisch geschrieben.
