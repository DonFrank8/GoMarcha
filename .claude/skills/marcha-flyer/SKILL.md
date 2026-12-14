---
name: marcha-flyer
description: Event-Flyer für Marcha-Kunden (Lola's Bar, El Rincón de Cuba) bauen – Post 1080×1350 und Story 1080×1920 als HTML, mit Playwright als JPG gerendert – und nach Franks Freigabe auf gomarcha.com ablegen und ins Kundenportal (kit.html, Tabelle marcha_client_kits) eintragen. Nutzen, wenn Frank einen Flyer, ein Plakat, eine Story oder ein Paket für einen Kunden oder ein Event haben möchte („Flyer für Lola's am 18.12.“, „Rincón-Story für Yoel Barz“).
---

# marcha-flyer – Kundenflyer bauen und ins Kundenportal bringen

Frank ist kein Programmierer: Rückfragen und Zusammenfassungen auf Deutsch, einfach, ohne Fachjargon.
Es gelten die Regeln aus `CLAUDE.md`: **Kein Push auf `main` und keine Änderung an der Live-Datenbank ohne Franks ausdrückliche Freigabe.** Jeder Schritt unten, der „nach Freigabe“ heißt, wartet auf ein Ja von Frank.

## 1. Eingaben klären

Vor dem Bauen müssen feststehen:

| Angabe | Woher |
|---|---|
| Kunde | Lola's Bar oder El Rincón de Cuba (andere: bei Frank nachfragen) |
| Künstler / Band (genaue Schreibweise) | Frank, Kundennachricht oder Marcha-Event |
| Datum und Uhrzeit | Frank bzw. Kunde – **genau so übernehmen**, nicht runden |
| Stil / Genre | z. B. „Flamenquito · Rumba · Pop“ |
| Fotos | Frank schickt sie in den Chat oder nennt die Datei |
| Besonderheiten | z. B. Weihnachten, Nochevieja, mehrere Künstler, Eintritt, Menü |
| Marcha-Event | Gibt es das Event schon? (`events`, per SELECT suchen; Nummer merken) |

Fehlt etwas Wichtiges (vor allem **Uhrzeit oder Bandname**), **nachfragen statt raten**. Widersprechen sich Kundenplakat und Marcha-Event, Frank fragen.

## 2. Formate – immer beide

| Format | Größe | Hinweis |
|---|---|---|
| Feed/Post | **1080 × 1350** (4:5) | Hauptbild, auch Event-Bild auf gomarcha.com |
| Story | **1080 × 1920** (9:16) | **Oben und unten je ca. 250 px frei** (Instagram-Leisten). Logo und Text nie in diese Zonen; nur Hintergrund/Foto darf dort sein |

## 3. Design

- Den Skill **`frontend-design`** nutzen (liegt im Repo unter `.claude/skills/frontend-design/`): erst kurzer Plan mit Farben (4–6 Hex-Werte), Schriften, Aufbau (ASCII-Skizze), dann gegen die Vorgaben unten prüfen, dann bauen.
- **Eigener Entwurf**, nie eine Vorlage oder ein Plakat des Kunden kopieren. Stil darf zum Kunden passen, Aufbau und Motiv sind eigenständig. Auch eigene frühere Flyer nicht 1:1 wiederholen – Frank will Abwechslung.
- Text auf **Spanisch**, korrekt geschrieben (Akzente: Música, Miércoles, Sábado …). Namen und Uhrzeiten **genau wie vom Kunden**.
- **Bandfotos mit mehreren Personen:** Namen in derselben Reihenfolge wie die Personen im Foto (links → rechts). Die Zuordnung **vorher von Frank bzw. dem Kunden bestätigen lassen**.
- Unten klein „Agenda en gomarcha.com“ (Marcha-Hinweis, bei allen bisherigen Kundenflyern dabei).

### Kundendaten

| | Lola's Bar (client_id 1) | El Rincón de Cuba (client_id 2) |
|---|---|---|
| Stil | dunkel / gold, edel, warm (Details: `LOLAS_BAR_DESIGN.md`) | kubanisch, lebendig: Rot/Blau/Weiß, Gelb-Akzent, Palmen/Flagge, Foto groß |
| Logo | oben mittig: `logos/lolas-logo-leopard.png` (Hauptlogo) oder `logos/lolas-logo-gold.png` (Linien-Logo „LOLA'S BAR FUENGIROLA“) | oben: `logos/rincon-logo-hell.png` (dunkle Flächen) bzw. `logos/rincon-logo-original.png` (helle Flächen) |
| Adresse (unten) | **Av. Condes de San Isidro, 22 · Fuengirola** | **Av. Polaris de Riviera · Conjunto Jaramar · Riviera del Sol** |
| Instagram | @lolasbarfuengirola (Künstler-Handle davor, wenn bekannt) | @elrincondecubariviera |
| Sonstiges | Flyer ca. 5 Tage vor dem Event fertig (Wunsch der Bar) | Reservas 600 08 54 83 · „Comida cubana · Cócteles · Baile“ passt fast immer |

Die Logos sind aus früheren Flyern bzw. dem Weihnachts-Reel herausgelöst (Lola's nur ca. 120–220 px breit, Rincón ca. 500 px). **Nicht größer als ca. 260 px (Lola's) bzw. 500 px (Rincón) einsetzen**, sonst unscharf. Liefert ein Kunde ein Original, Datei unter gleichem Namen ersetzen.
Marcha-Logo für eigene Marcha-Flyer: `logos/marcha-logo.png`.

## 4. Bauen und Rendern

1. Einmal pro Sitzung die Schriften laden: `cd .claude/skills/marcha-flyer && npm install` (lädt `@fontsource/…` nach `node_modules`, nicht im Repo). Vorhanden: Montserrat, Playfair Display, Anton, Oswald, Outfit, DM Sans, Yellowtail, Kaushan Script. Weitere bei Bedarf mit `npm install @fontsource/<name>` (dann in `package.json` aufnehmen).
2. Je Format eine HTML-Datei im Scratchpad bauen, **feste Pixelmaße** (`html, body { width: 1080px; height: 1350px; margin: 0; overflow: hidden }`), alles absolut bzw. mit festen Abständen positioniert.
   - Schriften **lokal** einbinden: `<link rel="stylesheet" href="file:///<repo>/.claude/skills/marcha-flyer/node_modules/@fontsource/montserrat/800.css">` – **nie** über fonts.googleapis.com (sonst stimmen die Schriften im Bild nicht).
   - Bilder und Logos mit `file:///…`-Pfaden einbinden.
   - Bei **allen einzeiligen Texten** (Namen, Datum, Uhrzeit, Adresse, Instagram) `white-space: nowrap` setzen; zu lange Namen über eine kleinere Schriftgröße lösen, nicht über Umbruch.
3. Rendern (Qualität 92):
   ```bash
   node .claude/skills/marcha-flyer/render.mjs <post.html> <post.jpg> 1080 1350
   node .claude/skills/marcha-flyer/render.mjs <story.html> <story.jpg> 1080 1920
   ```
   Das Skript wartet auf Schriften und Bilder und meldet **überlaufende Texte**, nicht geladene Schriften und Ladefehler. Jede Warnung beheben.
4. **Ergebnis ansehen** (JPG mit dem Read-Werkzeug öffnen): überlappende oder abgeschnittene Texte? Text in den Story-Randzonen? Logo unscharf? Gesichter verdeckt? Rechtschreibung? Erst wenn alles stimmt, weiter.
5. **Frank beide Bilder zur Freigabe zeigen** (SendUserFile, Anzeige „render“) – mit Datum, Uhrzeit und Namen im Text zum Gegenlesen.

## 5. Veröffentlichen (erst nach Franks Freigabe)

- Dateinamen: `assets/flyers/YYYY-MM-DD-<kunde>-<event-slug>-post.jpg` und `…-story.jpg`
  (Datum = **Eventdatum**, `<kunde>` = `lolas` bzw. `rincon`, Slug klein ohne Akzente, z. B. `2026-12-18-lolas-meraki-flamenkito-post.jpg`; Videos `.mp4` mit `-poster.jpg` daneben).
- **Ein Commit nur mit den Bildern:** `feat: Flyer <Kunde> – <Event> <Datum>`. Auf `main` erst nach Freigabe; danach sind sie unter `https://www.gomarcha.com/assets/flyers/<datei>` erreichbar (1–2 Minuten warten, mit `curl -I` prüfen).
- **Wird ein bestehendes Bild ersetzt** (gleicher Dateiname): in allen Links `?v=<n>` hochzählen (Kundenportal `post_url`/`story_url`, Event-`image_url`), sonst zeigen Browser und Instagram das alte Bild.

## 6. Kundenportal (erst nach Franks Freigabe – Änderung an der Live-Datenbank)

1. Kunde prüfen (nur lesen):
   `select id, name, paid_until, paused, post_plan from public.marcha_clients order by id;`
   (Stand 14.12.2026: Lola's Bar = 1, El Rincón de Cuba = 2.)
2. Prüfen, ob es schon ein Paket gibt: `select id, title from public.marcha_client_kits where client_id = <id> and (event_id = <event> or (event_date = '<datum>' and title ilike '%<name>%'));`
   Es darf **pro Kunde und Event nur ein Paket** geben (`unique (client_id, event_id)`) – vorhandenes Paket **aktualisieren** statt neu anlegen.
3. Eintrag in `public.marcha_client_kits`:
   `client_id`, `event_id` (falls das Event in Marcha existiert, sonst `null`), `title`, `event_date`, `event_time` (Text, z. B. `'21:30'`), `post_url`, `story_url` (`https://www.gomarcha.com/assets/flyers/…`), `caption_es`, `caption_en`, `status = 'approved'`.
4. Captions im Stil der vorhandenen Einträge (Beispiel: Paket 24), je Sprache:
   ```
   🕯️🇨🇺 TITEL IN GROSSBUCHSTABEN
   🎹 Genre · Genre
   📅 Miércoles 23 de diciembre · 22:30
   📍 Lola's Bar · Av. Condes de San Isidro, 22, Fuengirola

   (optional: Besetzung, je Zeile 🎤 Name · Instrument)

   Kurzer Einladungssatz ✨

   📲 Toda la música en directo de la Costa del Sol: @go.marcha · gomarcha.com

   #Fuengirola #MusicaEnDirecto #<Genre> #LolasBar #CostaDelSol #PlanesCostaDelSol #GoMarcha
   ```
   Englisch entsprechend („📲 All the live music on the Costa del Sol: @go.marcha · gomarcha.com“).
   **Instagram von Marcha ist `@go.marcha`** (mit Punkt) – nicht `@gomarcha`. Künstler-Handle mit @ nennen, wenn bekannt. Max. 2.200 Zeichen.
5. Prüfen, dass das Portal den Eintrag liefert – so, wie das Portal selbst fragt (öffentlicher Schlüssel, Funktion `marcha_client_kit`). Den `kit_token` nur in einer Shell-Variable halten und **nie ausgeben** (er ist der Zugang des Kunden zum Portal):
   ```bash
   TOK=$(curl -s -X POST https://api.supabase.com/v1/projects/dwyhpirtbjfmohcnhdak/database/query/read-only \
     -H 'Content-Type: application/json' -d '{"query":"select kit_token from public.marcha_clients where id = <id>"}' \
     | python3 -c "import json,sys;print(json.load(sys.stdin)[0]['kit_token'])")
   AN=sb_publishable__H_WNdy1NIfoQbQfyNILKQ_Qb8wQfgn   # öffentlicher Schlüssel (steht auch in app.js)
   curl -s -X POST https://dwyhpirtbjfmohcnhdak.supabase.co/rest/v1/rpc/marcha_client_kit \
     -H "apikey: $AN" -H "Authorization: Bearer $AN" -H 'Content-Type: application/json' -d "{\"p_token\":\"$TOK\"}" \
     | python3 -c "import json,sys;d=json.load(sys.stdin);print([i['title'] for i in d['items']])"
   ```
   Der neue Titel muss in der Liste stehen. (Direkt per SQL geht es nicht: die Funktion darf nur über die API aufgerufen werden.)
6. Wenn passend (nach Freigabe): das Marcha-Event in `events` anlegen oder aktualisieren – `image_url` = Post-Bild, Beschreibung ES/DE/EN (`description_es`, `description_de`, `description_en`; nie die alten `descrption_*`), Uhrzeit, Genre, `artist_instagram`/`venue_instagram` (ohne @). Bei Serien-Events nur den Master-Datensatz ändern.

## 7. Zusammenfassung an Frank (Deutsch)

- Was erstellt wurde (Dateien, Paket-Nr., Event-Nr.).
- **Wo er es im Portal sieht und ab wann:** Das Portal rechnet mit dem Posting-Plan des Kunden: Datum = Eventdatum minus „Tage vorher“.
  Lola's (Stand 14.12.): **Post 3 Tage vorher, 12:00** · **Story am Eventtag, 13:00**.
  Rincón: zusätzlich **Story am Vortag, 19:00**. Pakete ohne Datum stehen unter „cuando quieras“.
  Den aktuellen Plan aus `marcha_clients.post_plan` lesen, nicht aus dieser Liste.
- Was er prüfen soll (Bild auf dem Handy ansehen, Paket im Portal öffnen, Event auf gomarcha.com).
- `OFFENE_PUNKTE.md` ergänzen (Merkliste; darf ohne Rückfrage auf `main`, siehe `CLAUDE.md`).
