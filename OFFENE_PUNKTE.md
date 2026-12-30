# Offene Punkte — Marcha

Merkliste für die nächsten Sessions. Stand: 29.12.2026.
Erledigtes hier streichen bzw. nach „Erledigt“ verschieben.

## 🇨🇺 29.12.2026: Alain am So 3.1. bei Lola's statt im Rincón (Auftrag Frank)
- **Event 118** (Alain, Rincón, So 20:00): fällt am 3.1. aus. Weil es keine Ausnahmetage gibt, steht `recurrence_start_date` jetzt auf **2027-01-10** (vorher 2026-11-22); ab 10.1. läuft die Serie normal weiter.
- ✅ „The Cuban Song“ (Alain y El Papi) So 3.1. 18:00: Frank hat die **Flaggen-Version** gewählt → Event **494**, Paket im Lola's-Portal, Bilder `2027-01-03-lolas-the-cuban-song-*.jpg` (9f52ec4).
- [ ] Sammelpost „Domingo en la Costa“ 3.1. (Queue ad19b829) nennt noch Alain im Rincón um 20:00 → vor der Freigabe ändern.

## 🎆 29.12.2026: Lola's – Money Makers, Nochevieja, Discoholics im Portal – LIVE (Auftrag Frank)
- Bilder und Videos unter `assets/flyers/` (099f77a). Pakete:
  **#38** Money Makers Mi 30.12. 22:30 · **#39** Nochevieja Do 31.12. (Tapi 17:00, DJ Chaves8 00:00) · **#40** Discoholics Fr 01.01. 21:30.
- **#41–#44**: 4 Videos Nochevieja zur Auswahl (ohne Datum → „cuando quieras“).
- [ ] Alejandro wählt ein Video → die anderen drei Pakete entfernen.
- [ ] Alejandro bestätigt die Zeiten vom 31.12. (vom 24.12. übernommen).
- ✅ 30.12.: **Enddatum von Serien wirkt jetzt** (`normalizeDateWithFallbackYear` in `app.js`, Zeitstempel → Tag). DJ Cháves8 218/219 enden damit am 31.12.
- ✅ 30.12. Doppel-Prüfung (Freigabe Frank): Duo Choconilla/Lömbok **124** beendet (doppelt mit 119); Jueves Argentinos **222** und The Farm Donnerstag **258** enden am 30.12., weil am 31.12. dort Cerati Stereo (466) bzw. Silvester-Flamenco (259) ist. Laufen sie weiter: Start 7.1.2027 setzen.
- [ ] Frank sagt, welche der 23 beendeten Serien im Januar weiterlaufen → `recurrence_end_date` verlängern.
- [ ] Gleiche Datumsprüfung in `admin.js` (`parseAdminYmd`) versteht Zeitstempel auch nicht (nur Admin-Anzeige/Auto-Archiv) → gesondert prüfen.
- ✅ 30.12.: **Meraki** (Flamenkito) bei Lola's Sa 2.1. → Event **500**, Paket #48 und Sa 9.1. → Event **501**, Paket #49; zwei eigene Flyer `2027-01-0X-lolas-meraki-*.jpg`.
- [ ] Uhrzeiten bestätigen lassen: Meraki 19:00 (vom 18.12. übernommen), Son del Terral 5.1. 20:00 (vom 26.12. übernommen).
- [ ] Seite zeigt „Gratis“, wenn kein Preis eingetragen ist (z. B. Silvester Lola's) → klären.
- ✅ 30.12.: **Cuban Groove (212)** ausgeblendet (`status=rejected`, weil `is_published=false` und `archived_at` die öffentliche Seite nicht beeinflussen; Ende 29.12.), heute nur Money Makers (499). Metricool-Post 14:00 vom Cuban-Groove-Reel auf Money-Makers-Flyer umgestellt (Bild-Post, Mitautor Lola's). Admin-Einträge d42db532 + 721047ba ebenfalls umgestellt, weiter **ohne Freigabe**; d42db532 nicht freigeben (doppelt mit Metricool).
- ✅ 29.12. abends: Events angelegt und mit Paketen verknüpft: Money Makers **499**, Nochevieja/Tapi 17:00 **495**, DJ Chaves8 00:00 **497** (Datum 1.1., Nacht vom 31.), Discoholics **496**.
- ✅ **Son del Terral** Di 5.1. 20:00 (am 29.12. abends vom 2.1. verschoben; Uhrzeit noch bestätigen lassen): neuer Flyer (Sonnenuntergang, bewusst anders als am 26.12.) → Event **498**, Paket im Portal.

## ❤️ 26.12.2026: Lola's – Dankes-Video + Hinweis heute/morgen im Portal – LIVE (Auftrag Frank)
- Reel 40 s, 9:16, **stumm** (Musik wählt Alejandro): 14 Fotos aus Lola's eigenen Instagram-Reels vom 26.12., dann „¡HOY!“ Son del Terral 20:00 und „¡MAÑANA!“ Domingo de Salsa 17:00–23:00. `assets/flyers/2026-12-26-lolas-gracias-navidad-reel.mp4` + Poster (5430c53).
- **Paket #37** im Lola's-Portal (Datum 26.12., Post + Story = dasselbe Video, Text ES/EN).
- 14:23 per WhatsApp an Alejandro geschickt (Link, Frage ob es gefällt, heute posten, @go.marcha als Collab einladen). Antwort abwarten.
- [ ] Frank: Collab-Einladung in der Instagram-App von @go.marcha annehmen, sobald Alejandro gepostet hat.
- DJ Cháves8 (Sa 23:00) nicht im Video, weil noch offen ist, ob er nach Son del Terral auflegt.

## 🎄 26.12.2026: Rincón – Dankes-Video Nochebuena im Portal – LIVE (Auftrag Frank)
- Reel 40 s, 9:16, **stumm** (Musik beim Posten in der App wählen), aus echten Fotos/Videos vom 24.12.; am Ende Foto + „Riulka y Orlando“ + Rincón-Logo: `assets/flyers/2026-12-24-rincon-gracias-nochebuena-reel.mp4` + Poster (580d647).
- **Paket #36** im Rincón-Portal (ohne Datum → „cuando quieras“, Post + Story = dasselbe Video, Text ES/EN).
- Merke: Namen immer **„Riulka y Orlando“** (Dame zuerst, nicht „Landi“).
- [ ] Riulka/Orlando schauen lassen, ob die erkennbaren Gäste im Video in Ordnung sind.

## 🕯 23.12.2026: Marcha-Weihnachtsvideo + Weihnachtsgruß Rincón
- **Marcha-Video „Gracias“ fertig, von Frank abgenommen („So lassen“):** 21 s, 1080×1920, ohne Ton, Dank an alle, die an Weihnachten arbeiten (Gastro, Bühne, Krankenhaus, Feuerwehr, Polizei). Lokal `marcha-video/marcha-gracias-navidad-2026/`: `…-kerze.mp4`, `…-kerze-titelbild.jpg`, `…-text.txt`. Die Fassung ohne „kerze“ im Namen ist die alte gezeichnete – nicht posten.
- [ ] **Video ist im Admin (Frank hochgeladen 23.12.), geplant Do 24.12. 17:00, Status noch „wartet auf Freigabe“:** Frank klickt „📲 Selbst posten statt Postiz“ (dann ruhige Musik + KI-Kennzeichnung in Instagram) – oder „✅ Freigeben“ (geht ohne Musik automatisch raus). Ohne Klick passiert nichts.
- [ ] Älterer Post „Feliz Navidad (aus Metricool)“ Do 24.12. 11:00 wartet noch auf Freigabe – Vorschlag: nicht freigeben (doppelter Weihnachtsgruß).
- ✅ **Weihnachtsgruß Rincón im Portal (23.12.):** Riulka hat Variante 1 (Lichterpalme, schwarz-gold) gewählt → Paket **35**. Variante 2 (Palme am Strand) bleibt ungenutzt in `flyer/rincon-feliz-navidad/`.
- ✅ **Lola's im Portal (23.12., Alejandro einverstanden):** Weihnachtsgruß → Paket **33**, Domingo de Salsa So 27.12. → Paket **34** (Event 464). Bilder unter `assets/flyers/`, Links mit `?v=2` (bei `?v=1` hängt ein 404 im Cloudflare-Cache).
- Hinweis: Portal zeigt die Weihnachtsgrüße als „atrasado“ (Post-Plan = 3 Tage vorher), deshalb steht „publicar el 24 dic“ im Titel.
- Hinweis: Canva-Guthaben für KI-Bilder ist aufgebraucht (Stand 23.12.).

## 🎬 22.12.2026: Rincón – Weihnachts-Reel ohne Musik (Frank postet selbst)
- **Fassung mit Türchen, Programm nach Riulka** (Frank 22.12.; 26 s, 1080×1920, ohne Tonspur, Look 22.12. abends komplett auf Weihnachten umgebaut: Rot/Grün, Schnee, Tannenbäume, Kränze): Menüs 24./25. (59 €), **Do 24. Yoel Barz · Fr 25. Alain y El Papi** (beide ohne Uhrzeit) **· Sa 26. Yailo & El Chepe 21:30** (Frank 22.12.: „glaube ich“, statt „Chepe y Rey“). So 27. weggelassen. Drive „Rincon de Cuba/Bilder und Flyer/rincon-navidad-24-26-dic.mp4“ + lokal `marcha-video/rincon-navidad-2026/` (Quelle, `posting-text.txt`); ältere Fassungen in `alt/` – nicht posten.
- [ ] **Bei Riulka klären:** Uhrzeiten 24. und 25.12.; Sa 26.12. wirklich Yailo & El Chepe (sie schrieb „Chepe y Rey“)?; So 27.12. Alain wie jeden Sonntag 20:00?
- [ ] **Marcha + Portal sind noch auf dem ALTEN Programm** (Änderung nach Freigabe Frank): Serie 136 (Fr Yoel Barz) zeigt am 25.12. den falschen Künstler, Paket #9 (25.–27.12., Bild + Text) ebenso; für Do 24.12. gibt es noch kein Event. Nur Einzeltermine ändern, nicht die ganze Serie. Sa 26.12. (Serie 117) passt.

## 🎬 22.12.2026: Lola's – Weihnachts-Reel ohne Musik (Frank postet selbst)
- Fertig, **nur noch eine gültige Fassung: 23.–27.12.** (32 s, 1080×1920, ohne Tonspur, seit 22.12. abends mit Weihnachtsdeko): `lolas-navidad-23-27-dic.mp4` im Drive „Lolas Bar/Flyer/23.-26.12.26 Woche/“ + lokal `marcha-video/lolas-navidad-2026/` (mit Quelle und `posting-text.txt`). Alte Fassungen in `alt/` – nicht mehr posten.
- ✅ Weihnachtsgruß Lola's „Feliz Navidad“: Alejandro einverstanden, im Portal (Paket 33, siehe 23.12.).
- ✅ Textbild „Domingo de Salsa“ (So 27.12.): im Portal (Paket 34, siehe 23.12.).
- ✅ 22.12. 17:21 Lola's-Video (HD, ohne Text) per WhatsApp an Alejandro geschickt, gelesen. Antwort abwarten.
- ✅ **So 27.12. geklärt:** Frank hat Event 464 „El Solar Rumbero“ (17:00–23:00, Eintritt frei) angelegt; ist im Video und im Posting-Text. Alain y El Papi ist raus.
- [ ] **Cuban Groove 23.12.:** Lola's eigenes Instagram-Reel (20.12.) sagt **22:30**, Marcha/Flyer/Video sagen 23:00 → Alejandro fragen.
- [ ] Beim Posten @lolasbarfuengirola als Mitautor einladen; Alejandro muss annehmen.

## 🍏 21.12.2026: iOS-App Marcha 1.0 von Apple FREIGEGEBEN – EU noch nicht sichtbar
- Mails App Store Connect 21.12. 10:56 (an GMX-Adresse): „Welcome to the App Store“ + „Review … complete“ (Build 4, eingereicht 16.12.).
- App Store Connect geprüft (Claude, Frank angemeldet mit GMX-Apple-ID): **iOS 1.0 „Bereit für Vertrieb“**. App-ID `6846711159`. Vertrag kostenlose Apps **aktiv** bis 11.06.2027 (Entwickler-Mitgliedschaft rechtzeitig verlängern).
- Sichtbar im **US-Store** (apps.apple.com/us/app/marcha/id6846711159). **Spanien + Deutschland: „Seite nicht gefunden“.** Vermutete Ursache: Geschäftliches → Compliance → **„Gesetz über digitale Dienste“ (27 Länder) = „In Prüfung“** (EU-Händlerprüfung, eingereicht 13.12.). Kann auch nur Verzögerung sein (Apple: bis 24 h).
- [ ] 22.12. prüfen: `apps.apple.com/es/app/id6846711159` erreichbar? Wenn nicht → EU-Prüfung (DSA) abwarten; Mails von Apple an GMX-Adresse beachten (evtl. Unterlagen nachreichen).
- [ ] Wenn in Spanien sichtbar: App-Store-Link auf gomarcha.com / Instagram bekannt machen (eigener Auftrag).
- Hinweis Anmeldung: Apple-Entwicklerkonto = GMX-Adresse (nicht Gmail). Im Claude-Browserfenster kein Passwortmanager → Passwort von Hand kopieren.

## 🎄 21.12.2026: Lola's – Flyer Woche 23.–26.12. (bei Alejandro zur Freigabe)
- Programm laut Alejandro (WhatsApp 20./21.12.): **Mi 23.12. Cuban Groove 23:00** (bisher 22:30 in Serie 212 + Paket 24!) · **Do 24.12. Lumbre 17:00** (vorhandener Flyer/Paket 28; Uhrzeit bei Alejandro nachgefragt) · **Fr 25.12. La Banda del Tapi 20:00** · **Sa 26.12. Son del Terral 20:00** (Gruppe neu, Instagram unbekannt).
- Neu gebaut (noch nicht im Repo; Kopie aller 8 Bilder + Generator `gen.mjs` im Drive „Lolas Bar/Flyer/23.-26.12.26 Woche“): Mi = Serien-Look mit **neuem Foto** (Lola's-Logo im Foto überdeckt; Namen v. l.: Yailo Beltrán, Mariano Pollet, Leyanis Valdés, Jessie Valdés), Fr = Weihnachts-Bogenfenster Weinrot/Gold (Farbfoto Tapi aus Drive, nur oberer Teil ohne alten Plakattext), Sa = Sonnenuntergang-Foto vollflächig. 21.12. 14:18 alle 8 Bilder (Mi–Sa, Post + Story) per WhatsApp an Alejandro geschickt; 14:23 korrigierte Tapi-Version nachgeschickt (Logo frei über dem Bogen, Text unter dem Bild) – nur diese gilt.
- ✅ **LIVE 21.12. (Freigabe Frank):** Bilder auf main (07b485e): `2026-12-23-lolas-cuban-groove-fusion-*` (ersetzt → Links `?v=2`), `2026-12-25-lolas-banda-del-tapi-navidad-*`, `2026-12-26-lolas-son-del-terral-*`. Portal: Paket 24 auf 23:00 + neues Bild (Texte ES/EN 23:00), **neue Pakete 30 (Tapi, Event 461) und 31 (Son del Terral, Event 462)**. Events **461** (Fr 25.12. 20:00) und **462** (Sa 26.12. 20:00) auf gomarcha.com angelegt.
- ✅ 21.12. (Freigabe Frank): **Serie 212 Cuban Groove jetzt jeden Mittwoch 23:00** (event_time + Beschreibungen ES/DE/EN geändert). Keine wartenden Social-Posts mit 22:30.
- [ ] Klären: DJ Chaves Fr 25./Sa 26.12. 23:00 (Paket 6) nach Tapi/Son del Terral noch? Donnerstag Lumbre weiter 17:00 (bei Alejandro gefragt)?
- ✅ **21.12. LIVE (Freigabe Frank): Nochebuena-Nacht jetzt 00:00 statt 23:45** (Alejandro: „a las 12:00 de la noche“). Neuer Flyer **„Xmas Party – DJ Chaves8“, Do 24.12. „A MEDIANOCHE (00:00)“** (Foto weißes Shirt freigestellt vor Weihnachtshütte, rote Neon-Schrift; Generator `gen3.mjs` im Scratchpad). Nochebuena-Flyer: „23:45“ im Bild durch „00:00“ ersetzt. Commit 5f5aa79: `2026-12-24-lolas-xmas-party-chaves8-*` (neu), `2026-12-24-lolas-nochebuena-*` (ersetzt → `?v=6`). Paket 22 + Event 379 Texte auf „a medianoche (00:00)“; **neues Event 463** (25.12. 00:00, Nacht 24./25.) + **neues Paket 32** (Portal unter 24.12.). 17:49 alle 4 Bilder an Alejandro (WhatsApp).
- ✅ 21.12.: **Postiz-Post „🎅 Nochebuena en Lola's“ (23.12. 16:00, Instagram + Facebook) von Claude im Postiz-Browser geändert:** Text „medianoche (00:00)“ / „back at midnight“, neues Bild (Postiz-Mediathek), Facebook-Beitragstyp „post“ gesetzt, mit „Update“ gespeichert (Termin unverändert). Marcha-`social_queue` passend auf `?v=6`.

## 🇨🇺 20.12.2026: Rincón – neue Flyer Sonntag Alain + Wochenende – LIVE (Freigabe Frank)
- **Sonntag Alain Guerra:** neues Foto (grauer Anzug, Drive „Lolas Bar/Flyer/Alain y El Papi/Alain solo 01“), nur Alain (ohne El Papi), freigestellt vor weichgezeichnetem Havanna-Wandbild, Vintage-Farben. `assets/flyers/2026-12-20-rincon-domingo-alain-guerra-anzug-post.jpg` / `-story.jpg` → Hauptbild **Event 118**.
- **Wochenende „¡Fin de semana cubano!“ neu:** Neon-Nachtparty (Violett/Pink/Türkis, Neon-Palmen, Lichterkette, Konfetti) statt orangem Sonnenuntergang. Fr Yoel Barz 21:30 · **Sa Yailo & El Chepe 21:30** (Frank 20.12.: 21:30 stimmt, alter Flyer hatte 21:00) · So Alain 20:00 (auch 27.12.). `assets/flyers/2026-12-25-rincon-fin-de-semana-fiesta-post.jpg` / `-story.jpg` → **Pakete #8 (18.–20.) und #9 (25.–27.)** umgestellt, Texte ES/EN Samstag auf 21:30 korrigiert. Paket #7 (11.–13., vorbei) unverändert.
- Freistellen geht jetzt mit macOS Vision (Swift-Skript, nur Scratchpad). `render.mjs` fand Playwright nicht → im Scratchpad installiert und mit `NODE_PATH` gestartet.
- [ ] Frank: im Rincón-Portal Paket 25.–27.12. öffnen und Bild prüfen; Kundin ggf. Bescheid geben (📤 Senden).
- Hinweis: `flyer/duo-infernal/` (El Dúo Infernal 27.12.) war laut Frank nur ein Scherz – nicht veröffentlichen.

## 🎵 17.12.2026: Musik in Reels + Mitautoren bei eigenen Posts (Auftrag Frank) – IM AUGE BEHALTEN
- **Änderung 1 (Mitautoren):** Eigene Posts laden die @-Namen aus der Zeile mit 📍/🎤 als Instagram-Mitautoren ein (max. 3, ohne go.marcha, Schalter `MARCHA_IG_COLLABORATORS`); lehnt Postiz sofort ab → einmal ohne Mitautoren, Hinweis auf der Admin-Karte. Branch `feat/eigener-post-mitautoren` (7151d82, c6dfe37).
- **Änderung 2 (Musik):** Reels bekommen automatisch Musik (rotierend, gekürzt, ein-/ausgeblendet, −14 LUFS); eigenes Reel aus 2–10 Bildern (Diashow mit Musik, mind. 2 Std. Vorlauf); Knopf „🔍 Probelauf“ im Admin (schickt nichts). Branch `feat/reel-musik` (baut auf Änderung 1 auf; 9efd3b5 … 7943ca0).
- ✅ 17.12. (Freigabe Frank): SQL #42 `supabase-social-music.sql` ausgeführt und geprüft (Bucket `social-music`, Tabelle `social_music` mit RLS ohne Policies, Spalte `social_queue.music_track`). 8 Tracks in `social_music` eingetragen (Reihenfolge: One More Dance, Old School Salsa 04, Sports Rock, Funky Groovy, Karma, Salsa Estilo New York 03, Cat Walk, Hip-Hop Break Dance; Quellen Mixkit + Pixabay, nur Tracks ohne Content-ID).
- ✅ 17.12. LIVE (Freigabe Frank): 8 MP3s im Bucket `social-music` (öffentlich abrufbar geprüft), `social-queue-runner` **v41** + `social-week-planner` **v11** deployt (vorher mit main verglichen; starten, 401 ohne Secret), `feat/reel-musik` auf `main` (a884ea3), Admin lädt `admin-social-week.js?v=2026.12.17-reel-musik-1`. Erstes Reel mit Musik entsteht beim nächsten stündlichen Lauf der GitHub Action (xx:41), wenn ein Reel ansteht.
- [ ] Frank testen: eigener Post mit `📍 @lolasbarfuengirola` anlegen, NICHT freigeben → „🔍 Probelauf“ zeigt Mitautor. Eigenes Reel aus 2–3 Bildern (≥ 2 Std. Vorlauf) anlegen, NICHT freigeben → nach ≤ 1 Std. „Video ist fertig – Musik: 🎵 …“, Video anhören. Nächstes Freitags-Reel: Musik hörbar?
- ✅ 19.12.: Freitags-Reels waren vor dem 17.12. gerendert → ohne Musik (neu gerendert wird nur bei geänderter Event-Auswahl). Render-Action von Hand mit `force=1` gestartet (Freigabe Frank): Reel **Fr 25.12. 17:00** (`2026-W52:fri_reel`) jetzt mit Musik „One More Dance“ (20 s, −14 LUFS geprüft), Bilderstrecke Do 24.12. neu. Reel Fr 18.12. war nie freigegeben → nicht erschienen.
- Hinweis: Musik kommt automatisch nur in **neu** erzeugte Reels. Alte fertige Reels ohne Musik → GitHub → Actions → „Social media render“ → Run workflow mit force = 1.
- [ ] **Beobachten (2–3 Wochen):** Reichweite Reels mit Musik vs. vorher ohne (Metricool); schaltet Instagram ein Reel wegen der Musik stumm oder kommt ein Copyright-Hinweis → Track in `social_music` auf `active = false`.
- [ ] Aktuelle Hits gehen nicht automatisch (Lizenz; Instagram-Musikbibliothek nur in der App). Idee: wichtige Reels (Freitag) ab und zu von Hand in der Instagram-App mit Trend-Song posten. Falls mehr/„aktueller“ Sound gewünscht: Abo wie Epidemic Sound (ca. 10–17 €/Monat) prüfen.
- [ ] **Shiaoko** (befreundete Band, Iván Sáez/Okosax + Linet Varela/Shia, La Cala de Mijas, IG @shiaoko, Spotify-Artist 4ROdF5h3gEuMC6yIMsdjMd – BOMBEA, SEÑORITA, BUENA VIBRA, CUÉNTALE …): Frank fragt Iván per WhatsApp nach MP3s (nicht von Spotify/YouTube mitschneiden) und ob @go.marcha bei ihrem Vertrieb auf die Whitelist kommt (sonst kann Instagram stummschalten). Dateien in Downloads → Claude lädt sie hoch, Quelle „Shiaoko (mit Erlaubnis der Band)“, in Reels @shiaoko nennen. Bis dahin: Shiaoko-Songs von Hand über die Instagram-Musikauswahl nutzen.
- Neue Tracks: MP3 in Storage → `social-music` hochladen + Zeile in `social_music` (title, file_path, source, license, sort_order). Bei Pixabay nur Tracks ohne „Content ID“ nehmen.

## 🛠 19.12.2026: Teil-Pakete im Admin repariert – LIVE (Freigabe Frank)
- Fehler „Teil-Pakete konnten nicht geladen werden: permission denied for table events“ seit 14.12. (4501599 fragte `contact_email` direkt ab; Spalte ist für authenticated gesperrt, Härtung Teil 7). Fix 00c6a63: E-Mail über `marcha_admin_event_private`, Admin `admin-share-kit.js?v=2026.12.19-teilpakete-fix-1`. Datenbank unverändert.
- Merke: neue Admin-Abfragen auf `events` nie mit `contact_email`/`submitted_by`/`verification_notes` – immer über die Admin-Funktion.
- [ ] Frank: Admin neu laden → Social → „📤 Bands & Lokale – Teil-Pakete“ lädt ohne rote Meldung.
- Apple 19.12.: weiter „Warten auf Prüfung“ (Build 4, eingereicht 16.12.).

## 🎬 19.12.2026: Mehr Reels statt Bilderstrecken (Variante B, Freigabe Frank) – LIVE
- Mo 13:30 „La semana en la Costa“ und Do 20:00 „Planes de finde“ sind jetzt **Reels mit Musik** (vorher Sammelpost bzw. Bilderstrecke); Fr-Reel bleibt → 3 Reels/Woche, keine automatische Bilderstrecke mehr. Slot-IDs unverändert (`mon_collection`, `thu_collection`). Wechselt die Art eines offenen Eintrags, verwirft der Planer alte Medien → neu gerendert.
- Story-Video zur Bilderstrecke bekommt ebenfalls Musik (greift nur noch, falls es wieder Bilderstrecken gibt).
- Bilderstrecken mit Musik nur von Hand in der Instagram-App (Entscheidung Frank: bleibt so).
- ✅ LIVE: `social-week-planner` v12 deployt, `feat/story-musik` auf main (cade4ff), Admin `admin-social-week.js?v=2026.12.19-mehr-reels-1`. Planerlauf 11:07 hat Mo 21.12. + Do 24.12. auf Reel umgestellt, Videos gerendert und geprüft: Mo „Old School Salsa 04“ (10 s), Do „Sports Rock“ (20 s), Fr 25.12. „One More Dance“.
- [ ] Frank: im Admin die Reels Mo 21.12. 13:30, Do 24.12. 20:00, Fr 25.12. 17:00 ansehen/anhören und freigeben.
- [ ] Beobachten (2–3 Wochen, Metricool): Reichweite der neuen Mo/Do-Reels vs. frühere Sammelposts/Bilderstrecken.

## 📲 17.12.2026: „Nur manuell posten“ + Push-Erinnerungen (Auftrag Frank A+B) – LIVE
- ✅ SQL #43 ausgeführt (Status `manual`, Spalten `reminded_at`/`prereminded_at`, Schalter `reminders_enabled`). Admin live (`admin-social-week.js?v=2026.12.17-manuell-1`): Karte „📲 Selbst posten“ mit Video, ⬇️, „📋 Caption kopieren“, „✔️ Als gepostet markieren“; Knopf „📲 Selbst posten statt Postiz“ bei eigenen Posts; Direktlink `admin.html#social-<id>`; Schalter „🔔 Erinnerungen“.
- ✅ Weihnachts-Reel 20.12.–1.1. als Eintrag `57e0ef14…` (manual, heute 16:00, nur Instagram) angelegt, Video in `social-media/social-media/57e0ef14…/…navidad-reel.mp4` (Bucket `event-images` nimmt keine Videos). Geht NICHT an Postiz – Frank postet selbst mit Musik.
- ✅ Edge Function `social-reminder` deployt. ntfy verworfen: ntfy.sh lehnt ab („daily message quota reached“, geteilte Supabase-IP). **Kanal jetzt Telegram-Bot @marcha_erinnerung_bot** (Secrets `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `REMINDER_CHANNEL=telegram`). Testnachricht 17.12. ok (telegram_200).
- ✅ SQL #44 ausgeführt: Cron `marcha-social-reminder` alle 5 Min. aktiv. Ausschalten: Admin → Social → „🔔 Erinnerungen“ (oder `select cron.unschedule('marcha-social-reminder');`).
- [ ] Nach dem 17.12. 16:00 prüfen: Vorab-Erinnerung 15:45 + „jetzt posten“ 16:00 angekommen? (`reminded_at`/`prereminded_at` am Eintrag 57e0ef14…)
- Optional: Secret `NTFY_TOPIC` in Supabase löschen (wird nicht mehr benutzt).
- [ ] Frank: nach dem Posten im Admin „✔️ Als gepostet markieren“.

## 🔗 10.12.2026: Veranstalter-Seite auf spanische Adresse (Yuri B1, Teil 1) – LIVE
- **Live seit 10.12. (Freigabe Frank):** `veranstalter.html` → **`organizadores.html`**; alte Adresse leitet weiter (inkl. `?source=…` und Login-Link) – auf gomarcha.com geprüft. Geändert: WhatsApp-Texte im Admin, Fußzeile, Formular-Hinweis, Login-Mail-Rücksprung, Sitemap. Supabase-Login braucht keine Änderung (alle gomarcha.com-Adressen erlaubt).
- ✅ `notify-new-event` Version 13 deployt (Mails an Veranstalter verlinken `organizadores.html`).
- [ ] Cloudflare-Worker `event-share` noch **nicht** neu deployt (kein Cloudflare-Zugang in der Session): Fußzeilen-Link der Teilen-Vorschau zeigt noch `veranstalter.html` – funktioniert per Weiterleitung. Beim nächsten Worker-Deploy (`wrangler deploy` in `workers/event-share/`) automatisch mit erledigt.
- [ ] Frank: am Handy `gomarcha.com/veranstalter.html` öffnen → Adresszeile zeigt `organizadores.html`.
- Rest von B1 (z. B. `privacy.html`, `data-deletion.html`, App-Link) bleibt zurückgestellt (bei Meta/Google Play eingetragen).

## 🍏 13.12.2026: Apple App Review – iOS-App braucht Infos (Regel 2.1)
- Mail App Store Connect 13.12.: keine Ablehnung wegen Fehler, Apple will (1) Bildschirmvideo vom iPhone ab App-Start, (2) Antworten auf 7 Fragen (Zweck, Bedienung, externe Dienste, Regionen, Regulierung, In-App-Käufe). Englischer Antwortentwurf steht im Chat vom 13.12.
- Apple-Pflicht: wer ein Konto anlegen kann, muss es in der App löschen können → **„Konto löschen“ für Veranstalter** gebaut (Entscheidung Frank: Events bleiben online, ohne organizer_id/contact_email/submitted_by). Branch `claude/sweet-johnson-d2o34q`, Commit `ac71549`: Edge Function `delete-account` (Admin-Konten abgelehnt), Knopf auf `organizadores.html`, Hinweis in `data-deletion.html`.
- ✅ 13.12. (Freigabe Frank): `delete-account` Version 1 deployt, getestet (Test-Konto derhilgersfrank+marchatest@gmail.com angelegt, Profil angelegt, gelöscht → Login + Profil weg, 2 echte Konten unberührt), live auf `organizadores.html`. Nicht mit echtem Event getestet (Events-Teil lief mit 0 Events).
- ✅ 13.12. LIVE: **Anmeldung per Code** (bleibt in der iOS-App statt Link → Browser). Mail-Vorlagen Magic Link + Confirm signup mit `{{ .Token }}` (Frank hat sie in Supabase eingetragen; Claude darf Auth-Einstellungen nicht ändern – Supabase-Zugang nur lesend), Code-Feld auf `organizadores.html`, „Eliminar cuenta“ auch unter dem Profil-Formular. Live getestet: Code-Anmeldung → Profil-Ansicht → Konto löschen ok. Codelänge in Supabase noch 8 (optional auf 6: Authentication → Sign In / Providers → Email).
- ✅ 13.12. abends: Frank hat das neue Video (Code-Anmeldung + Konto löschen, alles in der App, von Claude geprüft) und den englischen Antworttext an Apple geschickt; Text auch unter App-Review-Informationen → „Anmerkungen“ gespeichert. **NICHT** „Prüfung aktualisieren“ geklickt (nur Info-Anfrage).
- 16.12. Apple-Ablehnung 2.1(a): Absturz auf iPad Air 11" (M3) bei „Take photo“. Ursache: `NSCameraUsageDescription` fehlte in Build 3. Build 1.0 (4) hat Kamera- + Foto-Texte (es/en/de) – im hochgeladenen Archiv geprüft, im iPad-Simulator Kamera + Mediathek ohne Absturz, Frank hat auf dem iPhone per TestFlight getestet.
- ✅ 16.12. 21:26 (Freigabe Frank): Build 4 bei Version 1.0 eingetragen, englische Antwort an Apple geschickt, **erneut eingereicht** → Status „Warten auf Prüfung“. Apples Crash-Log (`crashlog-9252557F….ips`) wurde nicht geöffnet.
- [ ] Optional späterer Build: `NSMicrophoneUsageDescription` ergänzen (Admin-Upload in `admin-social-week.js` nimmt auch Videos an → „Video aufnehmen“ bräuchte Mikrofon-Text; nur mit Admin-Login erreichbar).
- ✅ 21.12.: Apple hat freigegeben (siehe Abschnitt 21.12. oben).
- [x] Auf Apples Antwort warten (meist 1–2 Tage) und mit Claude durchgehen. China-Hinweise (Sicherheitsbewertung/AIGC) ignoriert – falls Apple fragt: China unter „Preise und Verfügbarkeit“ abwählen.
- Video 13.12. von Frank geprüft: Ablauf gut, aber neu aufnehmen – Konto anlegen/löschen fehlt, SMS-Code + Kontakte/Gruppennamen im Teilen-Menü sichtbar („Nicht stören“ an, nur Marchas eigenes Teilen-Menü), Original statt WhatsApp-Version hochladen.
- [x] Frank: App per TestFlight aufs iPhone (Einladung 13.12.), Video aufnehmen (inkl. Veranstalter-Login + Konto löschen mit Test-Mail-Adresse), Antwort in App Store Connect + in „Notizen“ der App-Review-Infos.

## 🎬 14.12.2026: Eigene Posts/Videos im Admin + Umzug Metricool → Postiz (Auftrag Frank)
- Entscheidung Frank: **Posten nur noch über Postiz, Metricool nur zum Auswerten.**
- Branch `feat/eigener-post-video` (Commit 7ebefa4): Admin „➕ Eigener Post“ (Reel/Post/Story, eigenes Bild/Bilder/MP4-Video bis 80 MB → Bucket `social-media/manual/`), Versender `processManualRow` (eigene Posts ohne Event an Postiz), SQL #41 `supabase-social-eigene-posts.sql` (Upload nur Admins).
- ✅ 14.12. LIVE (Freigabe Frank): SQL #41 von Claude ausgeführt und geprüft (anon + normaler Nutzer: Upload abgelehnt), `social-queue-runner` Version 40 deployt (mit Repo verglichen, startet), Branch auf `main`, Admin lädt `admin-social-week.js?v=2026.12.14-eigener-post-1`.
- ✅ 14.12. 8 Metricool-Posts als „Eigener Post“ im Admin angelegt (Titel „aus Metricool“, warten auf Freigabe). Bilder: echte Flyer wo vorhanden; Gospel = Chorfoto (laganzua.net), Nochevieja = Bilderstrecke Rincón-Menü + Queen. Metricool-Entwürfe erst löschen, wenn alle freigegeben sind (Rincón-Bild liegt noch bei Metricool).
- [ ] Cuban Groove: **jeden Mittwoch** (Alejandro via Frank bestätigt 14.12.) – Serie Event 212 (2.–30.12.) stimmt. Flyer 16.12. online: `assets/flyers/2026-12-16-lolas-cuban-groove-fusion-post.jpg` / `-story.jpg`. Queue-Post 16.12. 16:00 (id 8f68e36f…) hat jetzt den Flyer als Bild (15.12.) – **Frank muss ihn im Admin freigeben**. Kundenportal-Paket 26 (16.12., event_id null wegen unique mit Paket 24) angelegt 15.12. Logo auch im 23.12.-Flyer entfernen?
- [ ] Lola's Malakatre: **Sábado 19.12., 19:00**. Flyer online in der **ersten Version (dunkel/gold)** – Lola's wollte die, Flamenco-Variante verworfen. Links immer mit **`?v=3`** oder höher (`?v=2` hängt im Cloudflare-Cache auf der alten Variante). Event 420 + Kit-Paket 25 angelegt (15.12.). Offen: ggf. Social-Post. Instagram der Band unbekannt. Alejandro mochte die Flamenco-Variante, wollte aber „el otro formato“ (dunkel/gold).
- [ ] DB-Hinweis: Sequenz `marcha_client_kits_id_seq` hing hinter max(id) – am 15.12. per setval auf 24 gesetzt. Falls Pakete mit fester id angelegt werden, danach wieder setval.
- [x] Lola's ALOKADOS **Jueves 17.12., 23:30** (Frank 15.12.): Flyer online (`assets/flyers/2026-12-17-lolas-alokados-*.jpg`, Foto aufgehellt), Event 421, Kit-Paket 27 angelegt. Offen: ggf. Social-Post; Instagram der Band unbekannt.
- [x] Lola's Meraki 18.12. 19:00: Event 422 angelegt (15.12.) und mit Kit-Paket 23 verknüpft (hatte vorher kein Event). `@go.marcha` in Paket 23 und 24 korrigiert (15.12.).
- [x] `@gomarcha` → `@go.marcha` auch in Kit-Paketen 14–18 und 22 korrigiert (15.12.). Nur noch in vergangenen Paketen 19–21 (egal).
- [ ] Gospel Marbella: optional offizielles Plakat (25 DIC 19h) im 4:5-Format statt Chorfoto.
- [ ] Erster echter Test: Frank lädt das Weihnachtsvideo im Admin als Reel hoch und gibt frei → prüfen, dass es in Postiz eingeplant ist.
- [ ] Danach 8 Metricool-Entwürfe als eigene Posts anlegen (16.12. Lola's Cuban Groove, 18.12. Zambomba Fuengirola, 19.12. Rincón Salsa, 23.12. Nochebuena Lola's, 24.12. Feliz Navidad, 25.12. Gospel Marbella, 26.12. Queen of Magic, 27.12. Nochevieja) + Marcha-Video „Semana navideña“ als Reel (Vorschlag 15.12. 19:00). 6 doppelte Metricool-Entwürfe weglassen. Frank löscht danach alle 14 Entwürfe in Metricool.
- Info: automatische Freitags-Reels haben noch **keine Musik** (`scripts/social-media/music/` leer). → wird mit „Musik in Reels“ (17.12.) gelöst, siehe oben.

## 📣 14.12.2026: Reichweite Instagram (Auftrag Frank, A–D) – LIVE (Freigabe Frank 14.12.)
Branch `claude/sweet-johnson-d2o34q` (Commits 9391fcf, 4501599, 4a77580). Schon vorher vorhanden: @-Zeile für Band+Lokal in jedem Feed-Post/Reel (auch Sammelposts), Collab-Einladung über Postiz (max. 3, an/aus per Secret `MARCHA_IG_COLLABORATORS`), Teil-Paket mit Story-Bild.
- A: Admin → Social → „📸 Instagram-Namen fehlen“ (Bands/Lokale kommender Events, speichert für alle Events des Namens; Vorschlag aus früheren Events) + Event-Editor schlägt bekannten Namen vor / warnt. Versender: Feed-Post/Reel ohne Text → `failed` mit „caption_empty“, geht nicht an Postiz. Stand 14.12.: nur 17 von 95 kommenden Events mit Band-Instagram, Lokal 81/95.
- B: 10.12. – Marcha hat nur 1 Post an Postiz übergeben (Sammelpost 734 Zeichen, 20:00); Story nie gesendet. Leere Posts 16:34/22:10 kamen nicht direkt von Marcha (vermutlich Postiz-Neuversuch/Duplikat nach IG-„Unknown Error“). ✅ Geklärt 14.12. (Metricool): beide leeren Bilderstrecken (16:34 DgxmF_vCM6e, 22:10 DgyMevciLrk) hat Frank von Hand in der IG-App ohne Text hochgeladen – kein Systemfehler. Postiz-Post 20:00 hatte vollständigen Text (IG „Unknown Error“). Optional: einen löschen, beim anderen Text nachtragen.
- C: Teil-Paket: Instagram-DM-Vorlagen aus Drive (Band/Lokal, ES/EN umschaltbar, `?source=ig_band/ig_venue`), „✉️ Per E-Mail“ bei Kontakt-E-Mail (öffnet Mailprogramm), Story-Bild mit Eintritt + „Encuéntranos en Marcha“.
- D: Seite `gomarcha.com/app` (Warteliste ES/EN/DE), SQL #40 `supabase-app-waitlist.sql` (noch NICHT ausgeführt), Admin-Karte „📱 App-Warteliste“, Absatz in privacy.html.
- ✅ 14.12. live: Admin/Teil-Paket/App-Seite auf `main`; `social-queue-runner` Version 39 (Schutz vor leeren Posts) deployt; SQL #40 von Claude ausgeführt und geprüft (anon: eintragen ja, lesen nein, Duplikat 23505, ungültige Mail 400); Warteliste live getestet, Test-Einträge gelöscht.
- [ ] Nächste Sitzung: Logs des Versenders (stündlich xx:07) nach dem Deploy kurz prüfen.
- [ ] Frank: Instagram-Namen der Bands nachtragen (Admin → Social → „📸 Instagram-Namen fehlen“); App-Link ggf. in Instagram-Bio.

## 🎨 14.12.2026: Skill „marcha-flyer“ – auf main (Freigabe Frank 14.12.)
- `.claude/skills/marcha-flyer/` (SKILL.md, render.mjs = HTML→JPG mit Playwright, package.json mit @fontsource-Schriften, Logos Lola's/Rincón/Marcha) + Anthropic-Skill `frontend-design` ins Repo kopiert (`.claude/skills/frontend-design/`, Apache-2.0), damit er in jeder Sitzung da ist (globale Installation geht beim Neustart der Cloud-Umgebung verloren).
- Captions künftig mit **@go.marcha** (bisherige Pakete schreiben „@gomarcha“ = falsches Konto) – [ ] bestehende Pakete korrigieren (SQL, Freigabe Frank).
- Python-Flyer-Werkzeug `scripts/flyers/flyer.py` (Branch `claude/sweet-johnson-d2o34q`, Commit f145b84) bewusst NICHT auf main (Entscheidung Frank: nur noch HTML + Playwright).
- [ ] Frank: Original-Logos bei Lola's und Rincón anfragen.

## ▶ NÄCHSTE SESSION (Stand 5.12.2026)

1. **Queen of Magic per Instagram anschreiben** (@queenofmagictributo, keine WhatsApp-Nummer): Admin → Social → Teil-Pakete → Queen of Magic → Story-Bild speichern + Text „Band (Spanisch) – Tribute-Show“ kopieren und als Instagram-Nachricht senden. Hinweis: sie bekommen Mitautor-Einladungen für die Posts – bitte annehmen.
2. ✅ **Gemeinschaftspost-Test (geprüft 5.12.):** Mitautoren funktionieren. Miss-Gin-Post (Do 3.12. 18:00) zeigt „lolasbarfuengirola und gomarcha“ → Lola's hat angenommen; Postiz ohne Fehler. (Ein Einzel-Post Rincón/Yoel Barz, Event 136, wurde nie erzeugt – nächster Rincón-Post: Sammelpost Do 17.12. mit Alain Guerra.) Weitere Posts mit Mitautoren: Bojan Turkic/Golden Gusto (Mi 2.12.), Guillermo Olvera/Lombok (Sa 5.12.).
3. **Bild Event 136** (Facebook-Screenshot) durch Original-Plakat ersetzen.
4. Weitere Bands/Lokale anschreiben (Teil-Pakete + „✉️ Einladung an neue Veranstalter“), Instagram-Namen im Event-Editor nachtragen.
5. Danach: Wochenend-Sammelpost als Bilderstrecke (Karussell).
6. **Event 117 Yailo & Chepe (Sa, Rincón de Cuba):** neues Original-Plakat ist seit 3.12. Hauptbild (alte Bilder bleiben als Zusatzbilder). ✅ Geprüft 10.12.: Event steht bereits auf 21:00 (wie Plakat), nichts mehr zu tun.
7. ✅ Bilderstrecke Do 3.12. + Reel Fr 4.12.: laut Frank (5.12.) in Instagram sichtbar, hat geklappt.
8. Frank: Collab-Einladungen **an** @gomarcha (von Kunden-Posts) sind bis 5.12. noch keine gekommen – kommen erst, wenn Lola's/Rincón in ihren eigenen Posts @gomarcha einladen.

## 📅 11.12.2026: Reel + Story von Hand posten (Entscheidung Frank 10.12.)
- Frank gibt Reel (17:00) und Story (17:30) im Admin **nicht** frei, lädt sie herunter und postet sie von Hand mit Musik. Erinnerung steht in seinem Kalender (16:45 + 17:00).
- Damit gibt es am 11.12. noch keinen Test einer automatischen Video-Story. Die nächsten Video-Story-Entwürfe sind am 17.12. (20:30) und 18.12. (17:30).

## ✅ 10.12.2026: Postiz-Fehler (erledigt – Frank hat von Hand gepostet) – Bilderstrecke Do 10.12. auf Instagram fehlgeschlagen
- Sammel-Bilderstrecke „Planes de finde · 11–13 dic“ (10 Bilder, 20:00): **Facebook erschienen**, **Instagram = ERROR („Unknown Error“)**.
- Bilder geprüft: alle 10 korrekt 1080×1350, normale Größe – genau wie die Strecke vom 3.12., die geklappt hat. Ursache sehr wahrscheinlich vorübergehende Instagram-Störung.
- Lösung für Frank: in Postiz den Instagram-Post öffnen → erneut senden/duplizieren, oder Bilder im Admin laden und von Hand in der IG-App posten (dann auch mit Musik).
- Wenn es nächsten Donnerstag wieder passiert: Ursache genauer suchen (Text/Hashtags, Anzahl Bilder).

## 🎬 10.12.2026: Stories immer mit in den Admin (Regel Frank)
**Regel (Frank, 10.12.):** Gibt es eine Bilderstrecke oder ein Video, wird **immer auch eine Story** dazu im Admin angelegt (Social → „Diese Woche“), damit Frank direkt aus dem Admin posten kann (✅ Freigeben → Postiz) oder sie herunterlädt (⬇️).
- LIVE: Do-Bilderstrecke → automatisch **Story-Video** (Titel, je Event ein Bild, Abschluss, ca. 30 s, ohne Musik), Entwurf 30 Min. nach dem Post (`<Tag>:story:9`). Fr-Reel → dasselbe Video zusätzlich als Story-Entwurf 30 Min. später.
- Code: `scripts/social-media/render.py` (story_grid, story-video.mp4), `fetch-and-render.py` (story_url), `social-week-planner` media_done → `upsertCollectionStory` (ersetzt nur offene Entwürfe), Admin zeigt Video-Vorschau + Download `.mp4`.
- 10.12. von Hand: Story-Video „Planes de finde 11–13 dic“ als Entwurf für 20:30 angelegt (queue `11c4c52f…`) – wurde **nicht freigegeben**, Zeit ist vorbei → wird übersprungen. Video-Story also noch nie an Postiz gegangen.
  - Geprüft 10.12. abends (nur gelesen): Technik passt – der Versender lädt `.mp4` zu Postiz hoch (derselbe Weg hat beim Reel 4.12. funktioniert) und schickt es als Instagram-Story. Offen ist nur, ob Instagram/Postiz das Video als Story annimmt.
  - [ ] **Erster echter Test: Fr 11.12.** – Frank gibt im Admin (Social → „Diese Woche“) das Reel (17:00) **und** die Story „Este finde en la Costa“ (17:30) **vor 17:00** frei. Danach Karte prüfen: „✅ in Postiz eingeplant“ oder Fehlertext → Claude Bescheid geben.
  - Weitere Video-Story-Entwürfe liegen bereit: Do 17.12. 20:30, Fr 18.12. 17:30.
- ✅ Geklärt 10.12.: täglicher Story-Agent („Hoy en la Costa“) legt seit 20.11. nichts an, weil er **absichtlich abgeschaltet** ist (geplante Aufgabe „Marcha Tages-Story“ am 24.11. deaktiviert: Canva-Guthaben leer + Rat „niedrigste Priorität“). Kein Fehler. Wieder einschalten nur auf Franks Wunsch – dann besser ohne Canva (Bilder wie die Story-Videos über GitHub erzeugen).
- Fußzeile von Yuri live (10.12., Cache v28). ✅ Yuris 3. Änderung (Übergang Kopfbereich/Hintergrund, nur `style.css`) **live seit 10.12. abends** (Freigabe Frank, Cache v29). Rückgängig: Commit `4818806` zurücknehmen. Nicht live: `yuri/hero-varianten` (Test-Werkzeug ?hero=1..4, laut Yuri nicht für live).
  - [ ] Frank: gomarcha.com am Handy prüfen – keine Kante mehr unter den Filtern, leichte warme Lichtflächen im Hintergrund.

## 🎄 10.12.2026: Lola's Flyer
- Nochebuena (Kit 22, Event **379** „Nochebuena en Lola's con DJ Chaves“, 24.12. 13:00, freigegeben): Flyer schwarz-gold mit echtem Sektkübel-Foto (Produktfoto von Lola's – Bildrechte-Risiko trägt der Kunde lt. Frank) + neuem Foto DJ Chaves. Gläser-Foto Unsplash `ilxBTfnmzIg`.
- DJ Chaves8 18.12. 22:00 (18.12.): Flyer „Weihnachtshütte“ (Foto weißes Shirt, freigestellt, ohne Mütze) von Alejandro gewählt → Kit **29** im Portal, Event **423** angelegt (22:00, Flyer als Bild). Kit 5 = Sa 19.12. 23:00 mit neuem Samstags-Flyer (2026-12-19-lolas-dj-chaves8-*). Kein Marcha-Event für Sa angelegt (Serie 219 Sa 23:00 deckt es ab). Freitags-Serie 218: recurrence_start_date auf 2026-12-19 gesetzt, damit sie am 18.12. nicht doppelt neben Event 423 steht (erster Termin jetzt 25.12.; Serie endet 31.12.). Offen: Meraki 19:00 (Event 422/Kit 23) abgesagt?
- [ ] Offen: Petra-Passwort (welches Konto?), Event 217 umbenennen/Bild?, DJ Chaves am 24.12. bestätigt?

## 💶 9.12.2026: Rincón-Zahlung korrigiert + Kunden-Admin überarbeiten
- ERLEDIGT 9.12. (Freigabe Frank): doppelte Rincón-Zahlung (Januar 4.1.–3.2.2027, 249 €) gelöscht; Dezember-Zahlung auf „Überweisung“ gesetzt. Rincón ist jetzt aktiv bis 3.1.2027.
- Hinweis: Löschen geht im Admin schon selbst (Kunden → Karte → aufklappen „💶 Zahlungen“ → ✕), aber Bearbeiten fehlt.
- ✅ **Kunden-Admin überarbeitet – LIVE 9.12.** (Freigabe Frank nach Test der Vorschau): Zahlung ✏️ bearbeiten; Kunden als zugeklappte Liste (Antippen öffnet Details); Suche + Filter Alle/Aktiv/Inaktiv/Pausiert; „⏳ läuft ab in N Tagen“ (≤ 14 Tage) steht oben; „🔔 N fällig“ an der Karte. Nur `admin-clients.js` + Versionsnummer in `admin.html` (`2026.12.09-kunden-5`), keine Datenbank-Änderung.
- [ ] Frank: im echten Admin → Kunden kurz prüfen (aufklappen, ✏️ an einer Zahlung, Suche).

## 📈 9.12.2026: Instagram-Analyse (Metricool) + Verbesserungen
Befund (16.11.–9.12.): 290 Follower, wächst kaum. Normale Posts erreichen 10–25 Personen, Reels 6–11 (ohne Ton, 50–75 % wischen weg). **Ausreißer: Collab-Post Miss Gin mit Lola's (3.12.) = 671 Personen** → Gemeinschaftsposts sind der stärkste Hebel. Nur ~25 % der Follower von der Costa (viele Argentinien/Türkei). Beste Zeit laut Metricool: täglich ~20:00, Sa auch 16:00.
- **LIVE 9.12.** (Freigabe Frank, `social-week-planner` v8, Code in `main`): Uhrzeiten Di 20:00, Do 20:00, Sa 16:00, So 13:00 (Mo/Mi/Fr unverändert); Instagram-Sammelposts nur noch Top 3 + „+ N planes más“, Do mit „Desliza 👉“. Bilderstrecke/Reel/@-Zeile/Facebook weiter bis 10 Events.
- [ ] Frank: ab ca. 9:10 Admin → Social → „Diese Woche“ prüfen: Do-Post 20:00, nur 3 Events im Text. (Bereits an Postiz übergebene Posts bleiben wie sie sind.)
- [ ] Frank: mehr Collab-Posts (Bars/Bands Einladung annehmen lassen), Reels von Hand mit Musik posten, Konten weit weg entfolgen (444 gefolgt vs. 292 Follower).
- [ ] Frank: Profil umstellen (Name-Feld, Kategorie statt „Veranstaltungsort“, Bio, Link `https://www.gomarcha.com/?source=ig_bio` als ersten Link) – Anleitung im Chat 9.12.
- [ ] Frank: 4 Story-Highlights anlegen (Hoy, Finde, ¿Qué es?, Locales). Titelbilder im Branch `claude/vigilant-heisenberg-2wnxic` unter `design/ig-highlights/`.
- [ ] Nächster Schritt mit Claude: Instagram aufräumen (Screenshots „Gefolgt“-Liste + Raster).

## 📸 9.12.2026: Instagram-Skills (ig-*) dauerhaft installiert (Auftrag Frank)
13 Skills aus `Jakeschincariol/instagram-agent-skill` (vorher geprüft: nur Text-Anleitungen + kleine Python-Textwerkzeuge, kein Internet, keine Zugangsdaten): `/ig-reel`, `/ig-caption`, `/ig-carousel`, `/ig-story`, `/ig-plan`, `/ig-profile`, `/ig-audit`, `/ig-viral`, `/ig-repurpose`, `/ig-comment`, `/ig-reply`, `/ig-dm`, `/ig-human`.
- Start-Skript der Cloud-Umgebung „GoMarcha“ ergänzt (Freigabe Frank auf der Karte): installiert die Skills bei jeder neuen Sitzung, fest auf den geprüften Stand `d03c56b` (Updates des Autors kommen nicht ungeprüft rein).
- Stilprofil `.claude/instagram/voice.md` (Spanisch + EN-Zeile, @go.marcha, Regeln aus Leitfaden/Konzept) liegt seit 9.12. auf `main` (Freigabe Frank); das Start-Skript kopiert es bei jeder neuen Sitzung automatisch.
- [ ] Frank: Stilprofil einmal lesen und ergänzen (Abschnitt „Proof I can use“: echte Zahlen; Abschnitt „My positions“).
- [ ] Nächste neue Sitzung: prüfen, ob `/ig-reel` usw. ohne Zutun da sind.

## ✅ 6.12.2026: Yuris Startseiten-Design LIVE (Freigabe Frank 6.12.)
Branch `yuri/design-raster-startseite` (6 Commits von Yuri, 5.12.) in `main` gemergt, Cache v27: einheitliches Raster, ruhigere Oberfläche, Tagesüberschriften + „Mehr Events anzeigen“ (24 pro Portion), Flyer unbeschnitten, SVG-Icons statt Emojis, Kartenansicht und Einreich-Formular aufgeräumt, Kopfbereich mit Flyern als Hintergrund, Suchknopf, „N Events heute“.
- Nicht live: Branch `yuri/hero-varianten` (Commit „vier Hero-Entwürfe ?hero=1..4, nur Testumgebung“) – Vergleichs-Werkzeug mit Umschaltleiste, laut Yuri nicht für live gedacht. Alle anderen Commits darin sind identisch mit dem gemergten Branch.
- [ ] Frank: gomarcha.com am Handy + Desktop prüfen (Liste, Karte, Suche, Event einreichen). Falls etwas nicht passt: Rückgängig ist mit einem Schritt möglich (Stand vorher = Commit `1834caf`).
- Hinweis: Yuri hat Commits als „Entwurf“ markiert – Rückmeldung an Yuri, dass es live ist.

## 💤 Zurückgestellt (Frank 5.12.): Startseite lädt langsam
Messung 5.12. (simuliertes Mittelklasse-Handy): ca. 3,3 s bis Events sichtbar = ~1,0 s Dateien laden + ~1,1 s Datenbank (223 Events, nur 73 KB) + ~1,1 s alle 189 Karten auf einmal aufbauen. Vorschlag (nicht umgesetzt): A) nur erste 20–30 Termine anzeigen + Knopf „Weitere Events anzeigen“ (Daten weiter komplett laden, sonst fehlen Suche/Filter/Karte/Serien), B) Events vom letzten Besuch auf dem Handy merken und sofort zeigen. Nebenbefund: `app.js`/`style.css` werden wegen Zeitstempel (`?v=Date.now()` in `index.html`) bei jedem Besuch neu geladen. Frank: „erstmal so lassen“.

## ✅ 3.12.2026: Kein Preis = Gratis (Entscheidung Frank, LIVE)
Website (`app.js` `formatPrice`/`isFreePrice`, Cache v26): Event ohne Preis zeigt „Gratis“/„Eintritt frei“ statt „Preis auf Anfrage“. Steht ein Preis drin, wird er angezeigt.
- 3.12.: Preise nachgetragen (46 Events): Clarence Jazz Club (laut deren Website), Cochera, Trinchera, París 15, Louie Louie, Plaza de Toros – gefundene Preise bzw. „Precio a consultar“, wo sicher Eintritt, aber Preis nicht gefunden. Clarence Carlos Sarduy (#316) „20–30 €“ teils geschätzt.
- Bewusst gratis gelassen (Bar-Livemusik, vermutlich wirklich frei): La Sala Puerto Banús, Sala Pihama, Premiere Club, Clarence Sa „Hot Nasho“ (#322, unklar). Bei Zweifel Preis im Admin nachtragen.
- Nicht geändert: Social-Media-Texte und Link-Vorschau (zeigen keinen „Preis auf Anfrage“-Text).

## 🔒 Prüfbericht Yuri (Able & Baker) vom 2.12.2026

Bericht mit Freigabeliste A1–E2 (Sicherheit, Ordnung, Design, SEO). Stellungnahme an Yuri als PDF erstellt (2.12.).
- ERLEDIGT 2.12.: **A1** – alter Secret Key `sb_secret_RtZozN…` aus der Git-Historie ist in Supabase gelöscht (geprüft). Ganze Historie durchsucht: sonst nur der öffentliche Anon-Key.
- ERLEDIGT 2.12.: private Konten-Notizen aus dieser Datei entfernt (Datei ist über gomarcha.com öffentlich, Punkt A4). **Bis A4 gelöst ist: nichts Privates in diese Datei.**
- ERLEDIGT 2.12.: **A3 Teil 1** – Cloudflare „Always Use HTTPS“ (http → 301 auf https) + HSTS 6 Monate (ohne Subdomains, ohne Preload) + No-Sniff. Geprüft. SSL-Modus „Full“ unverändert.
- [ ] **A3 Teil 2** – restliche Header (Content-Security-Policy erst im Meldemodus, Referrer-Policy, Schutz gegen Einbetten) per Cloudflare-Regel.
- ERLEDIGT 2.12.: Cloudflare-Regel „Interne Dateien sperren“ (Security rules, Block): `.md`, `.sql`, `/scripts/`, `/supabase/`, `/workers/`, `/.claude/`, `.mcp.json`, `.env.backup.example`, `package.json`, `.gitignore`, `.gitattributes` → 403. Website, `/e/`, `.well-known`, robots, sitemap, manifest geprüft (200). **Neue interne Ordner/Dateitypen künftig dort ergänzen.**
- Entscheidung Frank 2.12.: Repo **bleibt vorerst öffentlich** (kein GitHub Pro). Privat erst mit Umzug auf Cloudflare Pages (A4, mit Yuri). Achtung: privat im Gratis-Tarif = Website offline; privat zählt die stündliche Render-Action gegen das Actions-Kontingent (~1.500 von ~2.000 Min./Monat).
- [ ] Als Nächstes vorgesehen (Freigabe einzeln): A2 (Schutz vor Schadcode in Eventtexten), A5, A9, B6.
- [ ] Entscheidung Frank: **A4** – Umzug auf Cloudflare Pages + privates Repo (davon hängen B5, D, E2 ab).
- Zurückgestellt: B1 (Adressen umbenennen, wegen Meta/Google Play). Fehlt noch: Datei `GoMarcha_CLAUDE-md_Vorschlag.md` von Yuri.

## ✅ 2.12.2026: 7 Posts/Woche + Bilderstrecke + Reel-Video – LIVE (Freigaben Frank 2.12.)

Entscheidung Frank (2.12.): Di 19:00 Highlight (Event Mi/Do), Do 13:30 „Planes de finde“ als **Bilderstrecke**, Fr 17:00 **Reel** „Este finde en la Costa“ (Video aus den Plakaten der 10 ausgewählten Events), So 11:00 Sammelpost „Domingo en la Costa“. Alles bleibt freigabepflichtig. Musik: automatisch nur „unter Vorbehalt“ – vorerst **ohne Musik** (Ordner `scripts/social-media/music/` leer); Frank kann Reels auch per Download von Hand mit Instagram-Musik posten.
Code (inkl. 10er-Begrenzung `0c3da21`) seit 2.12. in `main`:
- `social-week-planner`: neue Plätze `tue_highlight`, `fri_reel` (post_stage `reel`), `sun_collection`; Aktionen `media_jobs`/`media_upload_url`/`media_done`.
- `social-queue-runner`: schickt Bilderstrecke (mehrere Bilder) bzw. Video an Postiz; Reel ohne Video wird nicht verschickt.
- `scripts/social-media/` (render.py: Pillow + ffmpeg; fetch-and-render.py) + GitHub Action `.github/workflows/social-media-render.yml` (stündlich Minute 41). Supabase kann keine Videos schneiden → GitHub erzeugt sie.
- Admin (`admin-social-week.js?v=2026.12.02-reel-1`): neue Plätze, Bilderstrecke-Vorschau, Video ansehen/herunterladen.
- Test für 4.–6.12. an Frank geschickt (Reel + Bilderstrecke, im Chat vom 2.12.).
Live-Gang 2.12.: SQL #34 + #35 (Bucket `social-media` für Videos – `event-images` nimmt nur Bilder ≤ 10 MB) ausgeführt, GitHub-Secret von Frank eingetragen, Code in `main`, `social-week-planner` v7 + `social-queue-runner` v38 deployt. Erste Läufe ok: Bilderstrecken Do 3.12./10.12. (je 10 Bilder), Reels Fr 4.12./11.12. (20 s, ohne Musik).
- [ ] Frank: **erster Test** – Do 3.12. Bilderstrecke freigeben und danach in Postiz/Instagram prüfen, ob alle 10 Bilder angekommen sind; Fr 4.12. Reel (Video im Admin ansehen) freigeben oder herunterladen und von Hand mit Musik posten. Bei Fehlern Claude Bescheid geben (Fehler steht im Admin an der Karte).
- Manuell neu erzeugen: GitHub → Actions → „Social media render“ → Run workflow (force = 1 erzeugt alles neu).
- Offen/Idee: Fr-Story zusätzlich (Titelbild `story.jpg` wird schon erzeugt, aber noch nicht eingeplant) · tardeo.ai-Bilder sind nur 320 px (unscharf in Bilderstrecke) · Musik-Entscheidung.

## ✅ 2.12.2026: Sammelposts auf 10 Events begrenzt – LIVE (Freigabe Frank 2.12.)

Problem: Mo/Do-Sammelposts listeten alle 38–41 Events (über 4.000 Zeichen, Instagram erlaubt 2.200).
Neu in `social-week-planner/plan.ts` (Branch `claude/optimistic-hawking-84j5aq`, Commit `0c3da21`, Tests ok, **deployt 2.12. als `social-week-planner` v5**, Code noch NICHT in `main` gemergt):
max. 10 Events (`MAX_COLLECTION_EVENTS`), Auswahl Featured → Bild → Genre-Vielfalt → Uhrzeit, max. 2 pro Lokal, DJ-Sets/Serien nur als Auffüller (< 3),
Intro nennt Gesamtzahl, Zeile „+ N planes más en gomarcha.com“ (FB auch englisch), Instagram inkl. Hashtags max. 2.000 Zeichen,
Hauptevent immer im Text, Bild nur von genannten Events. Highlights unverändert. Alter Browser-Planer in admin.js (abgeschaltet) bewusst nicht geändert.
Testlauf mit Live-Daten (nur lesend): W50 Mo 10 von 38 (1.274 Zeichen statt 3.608), W50 Do 10 von 41 (1.329 statt 4.092), W51 Mo 3 von 20 (17 davon Serien), W51 Do 10 von 41 (1.386 statt 4.182).
- [x] Deploy freigegeben + ausgeführt (2.12., v5). Anlass: Do-Sammelpost W49 (3.12.) hatte 65 Events / 6.183 Zeichen.
- [ ] Frank: Do-Sammelpost 3.12. im Admin → Social „🔄 Neu berechnen“ (oder Lauf xx:07 abwarten), prüfen (~10 Events + „+ N planes más“), dann freigeben.
- [x] Branch `claude/optimistic-hawking-84j5aq` (Commit `0c3da21`): geprüft 5.12. – ist bereits in `main`, Repo = Live-Stand.
- [ ] Frank: Sollen Serien-Termine auffüllen dürfen, wenn es sonst sehr wenige Events sind (z. B. bis 5 statt 3)? Betrifft Wochen wie W51 Mo.

## 💼 4.12.2026: Bezahlkunden – Kunden, Zahlungen, Paket-Seite (LIVE seit 4.12.)
- **Live (main, SQL #36 ausgeführt):** Admin-Bereich „Kunden“ (`admin-clients.js`): Kunde anlegen, 💶 Zahlung bestätigen → aktiv bis Ende Zeitraum (ohne IVA, Autónomo in Klärung), Pakete (Post + Story + Text ES/EN) aus passenden Events, 📤 per WhatsApp senden. Kunden-Seite `kit.html?k=<geheimer Schlüssel>` (Spanisch, „Hecho por Marcha“).
- **Erledigt:** Lola's Bar als erster Kunde angelegt, Pakete José Molina (4.12.) + Zayas (7.12.) mit Post, Story und Text ES/EN. Lola's bleibt **inaktiv**, bis die erste Zahlung bestätigt ist.
- [ ] Frank: Admin → Kunden → Lola's → ✏️ Kontakt- und Rechnungsdaten ergänzen, 💶 Zahlung bestätigen, dann 📤 Senden.
- [ ] Frank: Angebot für Lola's entscheiden (Preis, Absenderdaten) → dann Angebot als PDF (ES) + WhatsApp-Text.
- ✅ **Buchhaltung Teil 2 LIVE (8.12., Freigabe Frank, SQL #39 ausgeführt und geprüft):** Admin → „📒 Buchhaltung“ (`admin-accounting.js`): Ausgaben mit Beleg (Foto/PDF, privater Speicher `marcha-receipts`), monatlich wiederkehrende Kosten, Monatsübersicht Einnahmen/Ausgaben/Gewinn + IVA, Export je Quartal als CSV auf Spanisch für den Gestor (Belege als Links, 7 Tage gültig).
  - ✅ **Aufgeräumt LIVE 10.12.** (Freigabe Frank): keine Jahresliste der Ausgaben mehr; im Monat „Einnahmen“/„Ausgaben“ je aufklappbar mit Summe.
  - ✅ **Monatsansicht LIVE 10.12.** (Freigabe Frank): Monat antippen → alle Posten; Ausgaben direkt ✏️/➕ im Monat; ✏️ an Einnahme springt zu Kunden → Zahlung. Nur `admin-accounting.js` + Sprung-Hilfe in `admin-clients.js`.
  - Kosten erfassen (10.12.): ✅ eingetragen (Freigabe Frank): Anthropic API 13.11. und OpenAI API 25.04. (je 12,10 $ ≈ 8,60 € + 1,81 € IVA, Kurs ungefähr 0,86 – an Kontoauszug anpassen).
    - [ ] Frank: Belege hochladen (Anthropic-PDFs im Chat 10.12.; OpenAI aus platform.openai.com → Billing).
    - ✅ Postiz eingetragen (10.12., Angabe Frank): Mai, Juni, November je 29 $ ≈ 24,94 € (ohne IVA). Juli nicht bezahlt (Rechnung storniert). Belege = Franks PDFs vom 10.12. (hochladen).
    - Cloudflare ist Gratis-Tarif → Domain liegt vermutlich bei Namecheap.
    - ✅ Domain eingetragen: Namecheap 11.04.2026, 11,48 $ ≈ 9,87 € (Order 242730760), gültig bis 12.04.2027, Auto-Renew an. [ ] Beleg aus Namecheap → Billing History → Details hochladen.
    - ✅ Claude-Abo eingetragen: 27.05., 01.06. (24,20 €), 27.06., 16.10., 16.11. – je 21,78 € inkl. 21 % IVA (laut claude.ai → Abrechnung). Juli–Sept. keine Rechnung (Abo pausiert?). Nächste ca. 16.12. → dann im Admin ergänzen. [ ] Belege dort als PDF laden.
    - ✅ 19.12. Dezember-Mails geprüft (Freigabe Frank), eingetragen: #12 Anthropic Extra-Guthaben 14.12. (25,00 € + 5,25 € IVA = 30,25 €) und #13 Claude-Abo 16.12. (18,00 € + 3,78 € IVA = 21,78 €). PDFs (Rechnung + Beleg je Posten) liegen im Drive unter `GoMarcha/Buchhaltung/2026-12/`. ✅ Rechnungs-PDFs im Admin als „📎 Beleg“ angehängt (19.12., über Franks Chrome). Sonst im Dezember keine Marcha-Kosten per Mail (Postiz: keine Rechnung → Kontoauszug prüfen).
    - 19.12. Beleg-Check: nur #1 (Anthropic API 13.11.) hat einen Beleg im Admin. In Gmail gibt es **keine** Belege für Claude-Abo Mai–Nov. (#7–#11), Postiz (#3–#5, nur eine Mail „Zahlung fehlgeschlagen“ 17.05.), Namecheap (#6), OpenAI (#2: nur Mail „account funded 12,10 $“, keine Rechnung). Holen bei: claude.ai → Einstellungen → Abrechnung → Rechnungen; Postiz → Settings → Billing (oder Franks PDFs vom 10.12.); Namecheap → Billing History; platform.openai.com → Billing → Invoices. Ablage im Drive `GoMarcha/Buchhaltung/<Jahr-Monat>/` (2026-11 und 2026-12 angelegt).
    - Stand 10.12.: 11 Ausgaben, 193,89 € netto + 22,94 € IVA = 216,83 €.
    Privat (nicht eintragen): DIGI (Internet zuhause), Threema, Google One, Grok (Test).
  - [x] Musik: Videos automatisch mit eingebauter lizenzfreier Musik – erledigt 17.12. (siehe „Musik in Reels“).
  - [ ] Frank: Admin → Buchhaltung testen: Ausgabe mit Beleg anlegen, „📎 Beleg“ öffnen, Q4 2026 herunterladen und in Excel öffnen.
  - [ ] Frank: laufende Kosten eintragen (Postiz, Domain, Claude, OpenAI, Handy-SIM …) mit Belegen.
- **Stufe A live (4.12., SQL #37 ausgeführt):** Kundenportal mit „Por publicar“ (was laut Posting-Plan ansteht), „📲 Publicar ahora“, „✓ Hecho“, „Publicados“ (zum Wiederholen), „Mi plan“ (Kunde stellt Zeiten selbst ein; Standard Post 3 Tage vorher 12:00, Story Eventtag 13:00). Admin: „🔔 Heute fällig“ mit WhatsApp-Erinnerung, Status je Paket, „➕ Paket ohne Event“ (Restaurants ohne Marcha-Events).
- [ ] Frank: eigene Marcha-WhatsApp-Nummer (WhatsApp Business App) besorgen.
  - 5.12. Recherche: Samsung A07 hat **keine eSIM**, aber 2 SIM-Plätze (2. Platz teilt sich mit Speicherkarte) → jetzt normale Prepaid-SIM, beim iPhone-Wechsel kostenlos auf eSIM umstellen (Simyo, Digi, Lowi: gratis). Vorschlag: Digi Prepago (5 GB, 3 €/Monat, Laden vor Ort) oder Simyo (15 GB + Flat 5 €/Monat, auch ohne Grundgebühr möglich, online). Keine Reise-eSIMs (Holafly, Airalo …) – die haben keine Telefonnummer. Danach: WhatsApp Business App einrichten, Claude baut Nummer in Admin/Kundenportal ein.
- **Sprachen (4.12., live):** Kundenportal ES/EN/DE (Startsprache aus Handy-Einstellung, Umschalter oben) und Admin-Bereich „Kunden“ DE/EN/ES (Umschalter oben rechts). Post-Texte bleiben ES/EN, WhatsApp an Kunden Spanisch.
- [ ] Teil 3: restlichen Admin (Events, Moderation, Social, Analytics …) dreisprachig machen, Umschalter in die Admin-Kopfzeile – nach Freigabe, Bereich für Bereich.
- **Später (nach rundem Lauf):** Stufe B automatische WhatsApp-Erinnerungen (offizielle Schnittstelle), Stufe C Marcha postet über Postiz auf dem Kunden-Konto, weitere Pakete zum Anbieten.
- **Feste Regel (Frank 4.12.):** Für Bezahlkunden darf Claude nach Flyer-Freigabe Bilder ablegen, Event + Paket anlegen ohne Rückfrage. „Senden“ macht immer Frank.
- **4.12. Lola's:** Flyer DJ Cháves8 (Fr/Sa 23:00, Events 218/219) und La Banda del Tapi (So 6.12., 19:00, Event 216; Post = Gruppenfoto, Story = Sänger) online + als Event-Bilder. Pakete: Tapi 6.12. + DJ je Wochenende 11./12., 18./19., 25./26.12. Lola's ist aktiv (Zahlung von Frank eingetragen).
- **4.12. El Rincón de Cuba = Kunde 2** (Zahlung bestätigt, aktiv bis 3.1.2027). Eigener Stil: offizielles Logo (Drive „Rincon de Cuba.jpg“), Kuba-Flagge, Gelb/Rot. Einzel-Flyer Fr Yoel Barz 21:30 (136), Sa Yailo & El Chepe **21:00** (117, Zeit korrigiert), So Alain Guerra 20:00 (118) als Event-Bilder (alte Bilder bleiben in der Galerie). Wochenend-Flyer „¡Fin de semana cubano!“ (Latino-Stil, Frank: Stil gefällt) als 3 Wochen-Pakete 11.–13., 18.–20., 25.–27.12. Skripte nur im Scratchpad.
- [ ] Frank: Rincón → Kontakt/WhatsApp, Zahlungsart (steht auf „Sonstiges“) eintragen, dann 📤 Senden.
- **4.12. LIVE: Reichweite für Marcha** (SQL #38 ausgeführt): Portal zeigt bei Posts „⭐ @gomarcha als Mitwirkende einladen“ (Anleitung), Story-„Publicar ahora“ kopiert Event-Link (gomarcha.com/e/<id>?source=kit_story, ohne Event → Startseite) + Hinweis Link-Sticker/@-Erwähnung; Marcha-Zeile vor den Hashtags in allen Paket-Texten; Flyer mit „Agenda en gomarcha.com“ unten rechts. Sirope (Sa 5.12. 19:00, Event 215 umbenannt, = Fran Terrén/@siropemusic) als Paket bei Lola's.
- [ ] Frank: Collab-Einladungen in der @gomarcha-Instagram-App annehmen. Willkommensnachricht (mit Collab/Story-Teil) an Alejandro + Rincón schicken.
- **5.12. Rincón: Puente-Flyer „Puente de la Constitución · ¡Feliz San Nicolás!“** (Retro-Kuba-Stil, Bühnenfoto im Bogen, Nikolausmütze, Flaggen ES+CU). Zwei Varianten Rot + Türkis, je Post + Story, unter `assets/flyers/2026-12-05-rincon-puente-constitucion*.jpg` (live). Pakete **#11 (rojo)** und **#12 (turquesa)** ohne Datum (Kundin postet, wann sie will), Text ES/EN. Weitere Entwürfe (Sonnenuntergang, Havanna-Nacht, Retro Blau/Türkis/Rot) nur im Branch `claude/great-ramanujan-295kvt`.
- [ ] Frank: Rincón-Pakete #11/#12 📤 senden.
- [ ] **Mi 9.12.: Pakete #11 und #12 archivieren** (status → `draft`, Wunsch Frank). Erinnerung für Claude ist eingeplant (9.12., 10:00).
- [ ] Frank: neue Fotos der Rincón-Musiker anfordern (v. a. Alain, Yoel: dunkel/Studio) → Claude baut Flyer neu und tauscht Bilder/Pakete aus. Klären: spielt der Rincón am 25.12. (Weihnachten)?
- **6.12. Rincón: Weihnachts-Reel** (26 s, 9:16, stumm) `assets/flyers/2026-12-06-rincon-navidad-reel.mp4` – **live** (Freigabe Frank 6.12.). Als **Paket #13** im Rincón-Portal (ohne Datum, Post + Story = dasselbe Video, Text ES/EN). Portal (`kit.js`) kann jetzt Videos (.mp4) zeigen/teilen/speichern; Vorschaubild = `<name>-poster.jpg` daneben ablegen. Inhalt: Logo + „¡Feliz Navidad! con sabor cubano“, Musiker (Yoel/Yailo & Chepe/Alain), Comida cubana, Cócteles, „Abiertos TODOS LOS DÍAS – también en Navidad y festivos · 08:30–02:00“ (Zeiten aus Rincón-Instagram-Bio), Reservas 600 08 54 83. Essen/Cocktails sind **gezeichnete Grafiken** (keine echten Fotos vorhanden). Skript `render.py` nur im Scratchpad.
- [ ] Frank: Rincón-Paket #13 (Video) 📤 senden. Auf dem Handy testen, ob „Publicar ahora“ das Video an Instagram übergibt.
- [ ] Frank: echte Fotos Essen/Cocktails vom Rincón besorgen → Claude tauscht sie im Reel aus. Öffnungszeiten an 24./25./31.12. + 1.1. bestätigen lassen. Musik beim Hochladen in der Insta/FB-App hinzufügen.
- **8.12. Rincón: Fiestas-Menüs** – live (Freigabe Frank 8.12.). Aus Franks PDF-Vorlagen neu im Rincón-/Latino-Stil: Menú Navidad Latina 25.12. (59 €), British Christmas 24./25.12. ES+EN (59 €), Menú Gala Nochevieja Latina 31.12. (120 €, Vorlage ist vom Rincón laut Frank) – je Post 4:5 + Story 9:16 unter `assets/flyers/2026-12-08-rincon-menu-*`; dazu Story-Video „¿Todavía sin plan para las fiestas?“ (27 s, stumm) `2026-12-08-rincon-fiestas-story.mp4` + Poster. **Pakete #14–#17** im Rincón-Portal (ohne Datum, Text ES/EN). Werbezeilen („Sabor cubano, alma navideña…“, „con sabor latino“) und Titel „… Latina“ von Claude ergänzt. Skripte nur im Scratchpad.
- **8.12. Lola's: Dankes-Post „¡Gracias de corazón!“ zum Puente** (Post + Story, Weinrot/Gold, Leopard-Logo, Polaroids DJ Cháves8 / La Banda del Tapi / Zayas aus den Puente-Flyern – keine Telegram-/Facebook-Fotos verfügbar). Als **Paket #18** im Lola's-Portal („Cuando quieras“, Text ES/EN mit Künstler-Dank). Bilder liegen im Branch `claude/nice-gauss-pkm8t1` (Commit b7504e7) unter `assets/flyers/2026-12-08-lolas-gracias-puente-*.jpg`; Seit 8.12. auf `main`, Paket zeigt auf gomarcha.com.
- [ ] Frank: WhatsApp an Alejandro (Text im Chat 8.12.) senden.
- **8.12. Lola's: Flyer Fran Alba** (Sa 12.12., 20:30, Flamenquito · Rumba · Pop, @franalbamusic) mit seinem eigenen Logo (kein Foto: bodas.net-Fotos wegen Bildrechten nicht genutzt). Marcha-**Event #377** „Fran Alba en directo“ (gratis angenommen) + **Paket #19** im Lola's-Portal (Post Mi 9.12. 12:00, Story Sa 13:00 laut Plan). Bilder seit 8.12. auf `main`, Event und Paket zeigen auf gomarcha.com.
- [ ] Frank: Fran um 1–2 Fotos bitten → Flyer mit Foto neu bauen. Eintritt prüfen (0 € angenommen).
- **8.12. Marcha-Story „¡Gracias Costa del Sol!“** (Ende Puente: 66 Konzerte · 25 Lokale · 11 Orte, Flyer-Wand, „36 planes este finde“ → gomarcha.com) an Frank geschickt, Frank postet selbst in der App. Bild nur im Branch (`assets/flyers/2026-12-08-marcha-gracias-puente-story.jpg`).
- **8.12. @go.marcha auf Creator-Konto umgestellt** (Frank), damit die volle Instagram-Musik verfügbar ist – funktioniert laut Frank. Reels über Postiz bleiben ohne Ton; Musik von Hand in der App.
- [ ] Prüfen: Läuft Postiz mit dem Creator-Konto? Erster Test = Highlight Mi 9.12. 20:30 (Blue Stompers). Bei Fehler Instagram in Postiz neu verbinden (notfalls zurück auf Unternehmenskonto).
- Freitags-Reel W50 geprüft (8.12.): Auswahl aktuell (10 Events, alle gültig), Neu-Rendern unnötig. Fran Alba nicht drin – nur auf Wunsch von Hand tauschen.
- 8.12. (Freigabe Frank): Bilder + Video #14–#17 mit gut sichtbarem Marcha-Feld (aktuelles M-Logo, „Agenda en gomarcha.com · @gomarcha“; Post unten, Story/Video oben wegen Insta-Antwortfeld), Texte mit fester Marcha-Zeile + #GoMarcha.
- [ ] Frank: Rincón-Pakete #14–#17 📤 senden. Musik (Salsa/Bachata) beim Hochladen des Videos in der Insta/FB-App hinzufügen.

## 💶 2.12.2026: Lola's Bar (Fuengirola) – erster zahlender Kunde? (Frank trifft Alejandro, Besitzer)
- **Erledigt:** Flyer Miss Gin (Do 3.12., 23:30) im Lola's-Stil mit neuem Leopard-Logo + Miss-Gin-Logo (vektorisiert). Event #213 aktualisiert (Flyer v3 als Bild, @missgincoverband, Genre „Rock & Pop Covers“). Alejandro gefällt der Stil.
- **3.12.: Flyer José Molina (Fr 4.12., 21:30)** als Post + Story im Lola's-Stil (Bar-Hintergrund aus ihrem Plakat, Leopard-Logo, Foto mit Hut freigestellt). Frank hat Design/Foto/Uhrzeit ok gegeben. Event #214 auf 21:30 + Name „José Molina en directo“ geändert (3.12.). Leopard-Logo als PNG an Frank (aus Miss-Gin-Flyer herausgelöst – Original bei Lola's anfragen). Designvorgabe: `LOLAS_BAR_DESIGN.md` (seit 3.12. in `main`), Design-Paket als ZIP bei Frank (Drive). Flyer ist seit 3.12. Bild von #214 (liegt unter `assets/flyers/` auf gomarcha.com – Entscheidung Frank: Lola's-Flyer künftig dort ablegen, da der Upload in Supabase für Claude blockiert ist und der Admin bei freigegebenen Events nur URLs annimmt). **Offen:** WhatsApp an Alejandro (Text im Chat), Instagram von José Molina fehlt.
- **3.12.: Puente-Flyer (4.–8.12.)** – Programm: Fr José Molina 21:30, Sa Fran Terren 19:30 + DJ Cháves8 23:00, So La Banda del Tapi 19:00, Mo 7.12. **Zayas** (Pop/Rock, 19:30), Di 8.12. keine Livemusik (Änderung Frank 4.12.). Erster Entwurf (Bar mit Lampen, „Se vive en Lola's“) + auf Franks Wunsch drei weitere Varianten mit **bewusst unterschiedlichem Aufbau**, damit nicht immer derselbe Flyer rausgeht: A Klavier (linksbündig), B leuchtendes Logo (Kalender-Kacheln), C Cocktail im Bogenfenster („Brindamos en Lola's“). Je Post + Story, bei Frank. 4.12.: alle Puente-Flyer angepasst + eigener Flyer **Zayas Mo 7.12.** (Post + Story, Bandfoto freigestellt). Zayas-Flyer mit rockigem Hintergrund (Ziegelwand + Bühnenlicht), 19:30 überall eingetragen. **Offen:** Freigabe durch Alejandro; Zayas-Flyer mit Bühnennebel + Wandschatten (Originalfoto war schlecht freigestellt; besseres Foto ohne Freistellung wäre ideal). **Erledigt 4.12.:** Marcha-Event **#332 „Zayas en directo“** (Mo 7.12., 19:30, Pop / Rock, gratis, Lola's) mit Flyer `assets/flyers/2026-12-07-lolas-zayas-post.jpg` angelegt (Freigabe Frank). #236 (Zayas Fr 4.12., Sala Pihama) ist ein anderer Auftritt.
- **Richtige Adresse Lola's:** Av. Condes de San Isidro 22, 29640 Fuengirola (NICHT Calle de la Cruz 15).
- **Für das Treffen gebaut (nur im Scratchpad, nicht im Repo):** Beispiel-Flyer DJ Cháves8 (Fr/Sa 23:00) + Lumbres – Zambomba Navideña (Do 11.12., 20:30), spanische Präsentation „Marcha × Lola's Bar“ (7 Folien, Preise offen: „Precio: lo hablamos“).
- **Preise – Rat (3 Berater) empfiehlt (zzgl. IVA):** Flyer suelto 30 €, Mensual 169 €/Monat (bis 15 neue Designs, wiederkehrende Reihen = 1 Vorlage, weitere 15 €), erster Monat 99 €, „Plus/Featured“ noch NICHT anbieten. Listing in Marcha bleibt für alle gratis; max. 6–8 Collab-Posts/Monat.
- **Franks Idee:** Early-Bird „todo incluido“ ca. 249 € (alle Flyer). Erst fragen, was er bisher zahlt (Flyer-Preis, Anzahl, wer macht Instagram, braucht er factura?).
- **Hervorheben (Frank OK 2.12.):** max. 1 hervorgehobenes Lola's-Event pro Woche (Social-Highlight), zweites Highlight für andere Bars; Listing bleibt neutral/gratis. Extra-Collab-Post Miss Gin angelegt: `2026-W49:thu_extra`, Do 3.12. 18:00, wartet auf Franks Freigabe in „Diese Woche“. Nächste Woche: Lumbres (Do 11.12.) als Highlight – erst wenn Alejandro den Flyer ok gibt, dann Flyer als Bild + `featured`.
- **Website „Destacado“ (noch NICHT gebaut):** „Destacados de hoy“ (`pickFeaturedEvents` in app.js) beachtet `featured` bisher nicht. Nach Zusage von Lola's: Plan vorlegen (featured zuerst + kleines Abzeichen „Destacado“), dann Freigabe.
- **Offen:** Ergebnis Gespräch → Preise in Folie 6 eintragen + einseitiges Angebot (ES). **Vorher klären:** Autónomo/Rechnung/IVA (Gestor). Wunsch Bar: Monatsbericht Reichweite, Flyer 5 Tage vorher, evtl. EN-Version.

## 🗂️ Privat (nicht Marcha): persönliches LLM-Wiki einrichten – wartet auf Franks Mac

Idee nach Andrej Karpathy („LLM Wiki“): Claude pflegt ein Wiki aus Franks Quellen. Bereiche: privat, business, recht, finanzen. Vorlage ist fertig (CLAUDE.md mit Regeln + Abläufen Ingest/Query/Lint, index.md, log.md, raw/, wiki/ mit quellen/personen/organisationen/themen/projekte/antworten, Übersicht, Obsidian-Links `[[…]]`) – als **mein-wiki.zip im Chat vom 1.12.2026**. Nicht ins Marcha-Repo legen.
- [ ] Frank: Mac wieder da → Claude-Desktop-App → Einstellungen → Claude Code → Remote Control → Ordner `~/Desktop/mein-wiki` freigeben **oder** ZIP entpacken und Inhalt in `~/Desktop/mein-wiki` ziehen.
- [ ] Claude: Dateien anlegen (nur in `~/Desktop/mein-wiki`), `git init` + erster Commit.
- [ ] Claude: Frank in wenigen Sätzen erklären: Start von Claude Code im Ordner · neue Quelle in `raw/` + „Lies die neue Quelle ein“ · Fragen stellen · „Prüfe das Wiki“.
- [ ] Optional: Obsidian installieren und den Ordner als „Vault“ öffnen.

## ✅ 1.12.2026: ZZ PUB Málaga – Agenda Dezember angelegt (Auftrag Frank)

26 Events (Nr. 160–185), Lokal **ZZ PUB**, C/ Tejón y Rodríguez 6, Málaga, IG `zzpub`. Serien: Mo Diva del Soul + Motown Band (160), Di The Children of Queen + Jam (161), Do El Trío del Saco (162, bis 17.12.; Nochebuena 25.12. 01:00 = 179). Silvester The Crooks 1.1. 02:00 (185). Preise 10 € / Fr+Sa 15 € inkl. 1 Copa oder 2 Bier. Uhrzeiten: Mo–Do/So 23:30, Fr 22:00 (Annahme), Sa Band 23:30, DJ-Tardeo Sa 18–22.
- Bilder: echte Bandfotos bei Killer Rockets, Dime A Dozen, Tyler Faraday, Hard Candy, Mystery Machine (nur 150 px), Maika Lavera. Rest: ZZ-PUB-Stimmungsfotos (von zzpub.es) – zeigen **andere** Musiker, austauschen, sobald Bands Fotos schicken. Outsiders-Archivfoto (holländische 60er-Band) bewusst NICHT verwendet.
- Instagram eingetragen: thekillerrockets, theoutsidersrnr, dimeadozenband, tylerfaraday, hardcandy.band, thehankmoodyband, mystery_machine_band, maika_lavera_music, putovizio, funkonautsband, thecrooksmusic. **Offen:** 15 Acts ohne IG (Serien!) → @zzpub fragen.
- ✅ Live (1.12.): Teil-Pakete bitten Bands um ein Live-Foto für ihre Event-Seite (Admin-Build `admin-share-kit.js?v=2026.12.01-foto-1`).

## 🎨 Logo-Neugestaltung (Stand 1.12.2026, Frank + Claude) – IN ARBEIT

Frank: aktuelles Logo (C3 Disco-Sonne) „nichtssagend“; Musik/Party/Tanz soll rüberkommen, einfach, Klasse, rhythmisch, auf dem Handy gut findbar.
- Viele Runden verworfen (Equalizer-M, Sonne, ¡, tanzendes m, Neon, Mikro-m, Klangwelle …). Entwürfe nur im Scratchpad (nicht im Repo).
- **Entscheidung:** zurück zum **ersten Logo-Konzept**: Standort-Nadel + Sonnenuntergang + Silhouette, **Motiv: Sänger** (Mikro am Mund, Arm hoch), **Farben: aktuelle Marcha-Farben** (Sonne Gelb #ffc145 → Orange #ff6b35 → Pink #ff2e88, Nadel-Rand bis Violett #8b3dff, Grund Nacht #0b0712, Schrift Creme #fff4ec), Schriftzug „MARCHA“ gesperrt + „MÚSICA · BAILE · FIESTA“.
- **Plan B Logo (falls Silhouette nicht klappt):** klassisches Bühnenmikro (ovales Gittermikro am Ständer) vor der Sonne in der Nadel – Frank: „richtige Richtung“. Entwürfe auf Branch `claude/lucid-ptolemy-2bjc8x` im Ordner `design/logo-entwuerfe-2026-12/` (nicht live). **v2 verfeinert (1.12.):** Gitterkorb mit Chrom-Glanz, Gabel, Ständer in die Nadelspitze, Kleinversion 16/32 px, einfarbig. Frank: „Logo lassen wir erstmal so“ – fertig für das Paket, falls Plan A (Foto) nicht klappt.
- **Nächster Schritt Logo (Frank):** Beim nächsten Auftritt (z. B. Alain im Rincón) **Gegenlicht-Foto** machen: Bühnenlicht hinter dem Sänger, aufs Helle tippen (Belichtung runter), Serienbild, wenn er den Arm hochreißt, Mikro am Mund/Ständer, Kopf bis Hüfte. OK des Sängers einholen. Vorbild-Look: Konzert-Silhouette im Gegenlicht (Arm hoch). Stockfotos (Alamy/Shutterstock) nur als Vorlage, nicht verwendbar. Gauntlet-Loop mit gezeichneter Figur abgebrochen (wirkt wie Cartoon) – Fortschrittsseite: https://claude.ai/artifact/6iAjxNfUb1QE7tii57rnkC
- **1.12. abends: Eigenbau der Silhouette (Alain-Foto + ergänzter Arm) verworfen – Frank: „amateurhaft, Proportionen passen nicht“. Entscheidung: Silhouette kommt von einem Illustrator.** Idee/Farben/Schriftzug stehen (siehe oben), Pose wie Franks Vorlage „Sänger, Mikro am Mund, Zeigefinger/Arm hoch, Oberkörper“. Wenn Frank so weit ist: Claude schreibt Briefing (Fiverr/Grafiker, ca. 30–100 €, volle Rechte), danach baut Claude das Paket.
- Fotos 1.12.: Alain (El Rey Club, Rincón, mit Papi = Percussion) in Event 118, Rincón-Foto als Hauptbild; Yoel (Palmenhemd) als Hauptbild von 136 (Screenshot nach hinten); Chepe (weißes Hemd) in 117.
- **1.12.: Weg 1 getestet (Machbarkeitsprobe mit Chepe-Foto → automatische Silhouette in der Nadel, wirkt hochwertig).** Nächster Schritt **Frank**: 5–10 Fotos eines Sängers (Mikro am Mund, ein Arm hoch, leicht schräg, heller Hintergrund/Gegenlicht, Kopf bis Hüfte) + schriftliches OK des Musikers (z. B. Alain, Yoel, Chepe) → Claude macht Silhouette, Logo, Handy-Test, Paket.
- **Offen:** echte Silhouette. Stock/Pixabay verbieten Logo-Nutzung. Weg 1: Foto eines Sängers (Gegenlicht, Mikro am Mund, Arm hoch; schriftliches OK der Person) → Claude macht Vektor-Silhouette. Weg 2: Illustrator (ca. 30–100 €, volle Rechte), Briefing von Claude.
- Danach: komplettes Paket (Website-Icons, App-Icon Google Play, Social-Profilbild). Live nur nach Freigabe.
- Skills dafür installiert (Startskript Default): `brand-identity`, `svg-logo-designer`, `app-icon`.

## ✅ 1.12.2026: Teil-Pakete „gesendet“ abhaken (live, Freigabe Frank)
SQL #33 ausgeführt (Tabelle `share_kit_sent`, nur Admins, anon gesperrt – geprüft). Admin: pro Termin Band/Lokal abhaken, WhatsApp-Knopf hakt automatisch ab, Liste zeigt Status + „👆 Klicks aus WhatsApp“ (60 Tage). Admin-Build `admin-share-kit.js?v=2026.11.30-gesendet-1`.

## ✅ 1.12.2026: Rincón + Joolz gratis, Yailo & Chepe Bild
- Instagram Alain Guerra `alainguerra72` eingetragen (Event 118). Extra-Post „Miércoles en la Costa“ (Joolz + Blues Jam) für Mi 2.12. 11:30 angelegt (Slot `2026-W49:wed_extra`) – von Frank freigegeben (1.12. 18:12), in Postiz fest eingeplant. Hinweis: Versender-Cron ist aus, Übergabe an Postiz nur per Freigabe-Knopf.
- Rincón-Serien 117/118/136 und Joolz 137–142 auf `0 EUR` (gratis). Event 117 (Yailo & Chepe): neues Kombi-Bild + Einzelfotos in der Galerie. Instagram-Name Yailo & Chepe fehlt noch.
- Lola's Bar: Mario (über Alain) angeschrieben (Frank, 1.12.).

## ✅ 30.11.2026 spät: Queen of Magic (Tributo a Queen) – Dezember-Termine angelegt (Auftrag Frank)

8 Events aus dem Flyer (freigegeben, Bild = linke Flyer-Hälfte, `pending/2026-11-30-queen-of-magic-7368.webp`, Genre „Rock Tribute“): 149 Fr 11.12. The Monaghan's Pub Alhaurín de la Torre 23:00 · 150 Mi 16.12. Da Bruno Sul Mare Marbella 21:00 · 151 Fr 18.12. Restaurant Kukko Fuengirola 20:00 · 152 Sa 19.12. Premiere Club Marbella 19:30 · 153 Sa 26.12. Tardeo 80/90 Plaza de la Alameda Coín 19:00 · 154 Sa 26.12. El Bar de las Motos Arroyo de la Miel 22:00 (IG `bardelasmotos`) · 155 So 27.12. Tardeo Fiesta Prenochevieja Plaza del Calvario Benamocarra 18:00 · 156 Do 31.12. Nochevieja Rose & Thistle La Duquesa 22:00.
- Auf Franks Wunsch auch außerhalb der Provinz Málaga angelegt: 157 Sa 5.12. Déjà Vu Music Bar Linares (Jaén) 19:30 (IG `dejavumusicbar_linares`) · 158 So 6.12. Festival Mundial de Foodtrucks Roquetas de Mar (Almería) 14:15 (genauer Ort unklar: Plaza de Toros oder Parque de Los Bajos → ohne Adresse/Kartenpunkt) · 159 Sa 12.12. Saoko Lucena (Córdoba) 19:00 (IG `saoko.lucena`).
- Offen: Preise unbekannt · Instagram der Band `queenofmagictributo` (von Frank bestätigt, bei allen 11 eingetragen) · Karte ohne Punkt bei 149 (Monaghan's) und 153 (Coín).

## ✅ 30.11.2026 abends: Instagram-Reichweite – Gemeinschaftsposts + Weiterschicken (live, Freigabe Frank)

Analyse mit Skill `instagram-growth`: Problem ist die **Reichweite** (94 % Follower, 6 % neue Leute; nur Einzelbilder). Instagram verteilt über Reels und „Senden“ (DM-Teilen, zählt 3–5× mehr als Likes).
- **Live:** (1) Jeder Instagram-Post lädt bis zu 3 Bands/Lokale (Felder „Instagram Artist/Lokal“) als **Mitautor** ein → erscheint nach Annahme auch auf deren Profil. Aus-Schalter: Supabase-Secret `MARCHA_IG_COLLABORATORS=off`. (2) KI-Texte (Prompt 2026-11-30.1) und Sammelposts bitten ums Weiterschicken („Mándaselo 📲“) + Stil „en directo“ für die Instagram-Suche. Deployt: `social-queue-runner` v37, `social-caption-ai` v6, `social-week-planner` v4; Admin-Build `2026.11.30-weiterschicken-1`.
- **Frank prüfen:** nächster Instagram-Post mit Band/Lokal-Namen → in Postiz „veröffentlicht“ ohne Fehler? Bands/Lokale bitten, die Mitautor-Einladung anzunehmen (in die WhatsApp-Teil-Pakete aufnehmen).
- **Messen nach 3–4 Wochen:** Instagram-Statistik: Anteil Nicht-Follower, „Geteilt“/Sends je Post (nicht Follower-Zahl).
- **Als Nächstes (Plan):** (3) Wochenend-Sammelpost als Bilderstrecke (Karussell, Postiz kann mehrere Bilder) · (4) automatische Kurz-Reels aus Event-Bildern als „Test-Reel“ (Video-Baukasten nötig).
- **Teil-Pakete (live):** WhatsApp-Texte bitten Band/Lokal, die Mitautor-Einladung anzunehmen (nur wenn Insta-Name eingetragen). Neuer Knopf „✉️ Einladung an neue Veranstalter“ (ES Lokal, ES Band, EN; `?source=wa_invite`). Enthält das Angebot „Plakat schicken, ich trage es ein“ – Frank: drin lassen? · Frank testet zuerst mit El Rincón de Cuba.
- **Tribute-Shows (live):** Teil-Pakete grüßen bei „Tribute/Homenaje/ft./feat./Rat Pack/Legends“ ohne Vorbild-Namen („¡Hola! … Vuestro show «…»“).
- **Bild Event 136 (Yoel Barz, Rincón):** ist ein Facebook-Screenshot → Original-Plakat oder Foto vom Rincón holen und austauschen (Frank).
- **Idee:** Instagram-Name aus dem Veranstalterkonto automatisch in deren Events übernehmen (heute nur im Profil gespeichert, nicht am Event).
- Skills `find-skills`, `social`, `instagram-growth` werden per Startskript der Umgebung „Default“ installiert. Umgebung „GoMarcha“ hat das Startskript noch nicht.

## ✅ 30.11.2026: Joolz-Termine Dezember angelegt (Claude, Freigabe Frank)

Aus dem Flyer 6 Events angelegt (freigegeben, Bild von den alten Joolz-Events): IDs 138 (Mi 2.12. Biddy Mulligan's 17:00), 139 (Do 10.12. La Placita 16:30), 142 (Fr 11.12. Cabo Pizza 21:00), 141 (Do 17.12. Mario's Bistro Bar, Camping Cabopino 20:00, neues Lokal), 140 (So 20.12. Cabo Pizza Xmas Party, **ohne Uhrzeit**, steht nicht auf dem Flyer), 137 (Mi 30.12. Biddy Mulligan's 17:00). Private Partys 14.12./27.12. bewusst weggelassen. Cabo Pizza heißt jetzt Ort „Cabopino“ (wie Flyer).
- Offen: Uhrzeit Xmas Party nachtragen, sobald bekannt · Instagram-Namen Joolz/Lokale fehlen noch.

## ✅ 30.11.2026: Blues-Events angelegt (Claude, Auftrag Frank)

- 143 „The Blues Club at Bonnet – Blues Jam“: **jeden Mittwoch** 21:30 ab 2.12., Bonnet Bar Café, Puerto Deportivo Fuengirola, Eintritt frei (Flyer ES + EN als Bilder). IG Lokal `bonnetfuengirola`.
- 144 Blue Stompers Jump Review, Fr 4.12. 17:30, Caipirinha Club Torrox Costa (IG `caipirinha.club`).
- 145 Blue Stompers Jump Review Acoustic Trio, Fr 4.12. 21:30, Bon Bon Jazz & Bistro Málaga (IG `bonbonjazzbarmalaga`).
- Bilder liegen im Speicher unter `pending/2026-11-30-*` (hochgeladen über den öffentlichen Zugang, wie eine Einreichung).
- Offen: Instagram-Name der Blue Stompers fehlt.
- 146 „Zambomba Navideña – Enrique Heredia & Miguel Rojas“, Fr 18.12. 20:00, Plaza de Toros Fuengirola, 12 € inkl. Getränk, Genre Flamenco.
- 147 „Souled Survivor – Soul & Reggae Live at Bella Luna“: **jeden Freitag** 20:30 ab 4.12., Ristorante Bella Luna, Elviria (IG `bellalunamarbella`). Laut Instagram gibt es dort auch mittwochs Flamenco-Abende → evtl. eigenes Event (Frank fragen).
- 148 „New Year's Eve at La Scala – Mr Maph Live“, Do 31.12. 20:00, La Scala Marbella (Urb. Real de Zaragoza). Preis 200 € p. P. laut Instagram-Post von La Scala (nicht auf dem Flyer) – Frank prüfen. Flyer war Instagram-Screenshot, Pfeil + Galerie-Punkte entfernt.
- Angus Marbella / Peet Rothwell (Bublé-Tribut): Flyer-Datum 28.11. schon vorbei → nicht angelegt. Peet spielt laut Web am Di 8.12. in La Sala Banús (eigener Termin, Frank fragen).

## 📊 Wochenrückblick KW 48 (23.–29.11.2026, Sonntag 29.11., Claude, nur gelesen)

- **Offene Events (pending):** keine. Alles freigegeben.
- **Mo-Sammelpost 30.11. (13:30):** schon am 27.11. an Postiz übergeben, enthält 1 Event: Rat Pack / Frank Sinatra, La Sala Banús, Di 1.12. Mo–Do gibt es kein weiteres freigegebenes Event → **vollständig**, nichts nachzutragen.
- **„Nicht im Wochenplan“:** für die nächsten 2 Wochen keins. Nur „Música Latina, Salsa y Bachata“ (Lömbok, ab 27.12.) hat noch keinen Post, kommt in Woche 52 automatisch dran.
- **Doppelter Eintrag ERLEDIGT 29.11.:** Yoel Barz stand freitags doppelt (Event 116 von Frank + Event 136 „Live Music en Vivo – El Rincón de Cuba“, vom Lokal/Rilka am 25.11.). Auf Franks Wunsch 116 auf „abgelehnt“ gesetzt (nicht nur archiviert, sonst holt der Admin Serien zurück). 136 bleibt. Instagram-Namen in 136 nachgetragen (`yoelbarz`, `elrincondecubariviera`). Veranstalter „Rincón de Cuba“ steht doppelt in der Liste.
- **Zahlen KW 48:** 5 neue Events (alle freigegeben: Banda En 3 minutos, Moonshiners, KOJAKS, Café Teatro Show, Rincón de Cuba), 15 freigegebene aktive Events gesamt, 1 neuer Veranstalter (Rincón de Cuba, 2 Einträge).
- **Klicks:** 15 Event-Aufrufe (Vorwoche 38), **0 mit `?source=`**, also kein messbarer Klick aus Instagram, Facebook-Gruppen oder WhatsApp-Teil-Paketen.
- **Instagram (letzte 7 Tage, Screenshot Frank):** 288 Follower (Vorwoche 291, −3) · 69 Aufrufe · 20 erreichte Konten · 94 % Follower, nur 6 % Nicht-Follower · Top: Joolz-Post 21 + 16 Aufrufe, Spencer 13. Follower am aktivsten 6–12 Uhr, auffällig viele nachts 0–3 Uhr (Hinweis: viele Follower sind evtl. nicht vor Ort).
- **Gut:** Lokal (Rincón de Cuba) trägt selbst Events ein. Café Teatro Fuengirola neu mit 2 Events. Sammelposts laufen pünktlich.
- **Schlecht:** Aufrufe halbiert. Social bringt weiter keine Besucher. Mo–Do fast leer (1 Event).
- **Akquise Di/Do (Vorschlag):** (1) Lokale mit Livemusik **unter der Woche** (größte Lücke). (2) Café Teatro by Ocean Drive (Fuengirola) + La Sala Banús: Instagram-Namen erfragen, zum Teilen einladen. (3) Bands ohne Instagram-Eintrag: KOJAKS, Moonshiners, Banda En 3 minutos, Alain Guerra, Yailo & Chepe, Guillermo Olvera. (4) Teil-Pakete per WhatsApp an alle Bands von Do–So, dann messen, ob `wa_band` Klicks bringt.

## ▶ MORGEN ZUERST (Stand 25.11.2026 abends)

1. **Sicherheit (Frank):** Konten-Sicherheit (Mail- und Meta-Konten) – Details nur privat notiert, nicht in dieser Datei (sie ist öffentlich abrufbar, siehe Prüfbericht 02.12.2026, Punkt A4).
   - **Danach Claude:** prüfen, ob Postiz noch mit Instagram + Facebook verbunden ist (ggf. in Postiz „Reconnect“).
2. **Teil-Pakete nutzen (Frank):** Admin → Social → „📤 Bands & Lokale – Teil-Pakete“ → pro Event Bild + Text per WhatsApp an Band/Lokal. Facebook-Gruppen-Text (Englisch) Do/Fr in 2–4 Expat-Gruppen. Erste Nachrichten an Bands (Entwürfe im Admin).
3. **Claude, Stufe 2 (Rat):** Bilderstrecke (Karussell) „Planes de finde“ als Collab-Post statt Text-Liste · Montagsbericht mit Klicks je `?source=` (wa_band, wa_venue, fbgroup, ig_bio) · später Reels mit Clips der Bands.

**Rat 24.11.2026 (4 Prüfer: Social-Media-Manager, Zielgruppe Costa del Sol, Content-Creator, Realist):** Problem ist Verteilung, nicht Design – @go.marcha hat 291 Follower, Posts 0–1 Likes; Stories/Posts sehen nur Follower. Hebel: Bands/Lokale teilen lassen (Teil-Pakete, Collab-Posts), Facebook-Expat-Gruppen auf Englisch, Karussell statt Text-Listen, alles mit `?source=` messen; tägliche Info-Story niedrigste Priorität. Tests nach 2–4 Wochen auswerten, Unwirksames streichen.
**Umgesetzt 24.11. (live, Freigabe Frank):** PR #148/#149 Teil-Pakete im Admin (`admin-share-kit.js`: Story-Bild im Browser aus echtem Foto, Texte Band ES/EN + Lokal ES, Facebook-Gruppen-Text). **Täglicher Story-Agent pausiert** (geplante Aufgabe „Marcha Tages-Story“ deaktiviert; Kalender-Termin 9:15 kann weg). Instagram-Konto heißt **@go.marcha**. Server-Bildbaukasten-Prototyp (satori/resvg, ~1 s/Bild) liegt nur im Scratchpad – nicht weiterverfolgt, da Teil-Pakete im Browser zeichnen.

## ⭐ Reichweite (Auftrag Frank 23.11.2026): Reichweite auf Social Media verbessern + automatisieren

Problem (Frank): „Unsere Posts werden nicht gesehen.“ Außerdem baut Canva seit 21.11. keine Stories mehr (Fehler `quota_exceeded` = Canva-Guthaben leer) → 21.–23.11. keine Tages-Story.
Plan für die Session:
1. **Ist-Zustand messen:** Reichweite/Aufrufe der letzten Posts und Stories (Instagram/Facebook-Statistik bzw. Postiz-Analytics), Klicks aus `event_analytics` (`?source=`). Was funktioniert, was nicht?
2. **Ursachen prüfen:** Posting-Zeiten, Format (Reels/Karussell vs. Einzelbild), Hashtags/Ort-Tags, Künstler und Lokale markieren (@-Erwähnung → die teilen es), Facebook-Ortsgruppen, Instagram-Profil (Bio-Link, angeheftete Posts), Häufigkeit.
3. **Maßnahmen + Automatik vorschlagen** (Plan zur Freigabe), z. B.: Bands/Lokale automatisch markieren und per Link zum Teilen einladen, Reels/kurze Videos, Karussell für Sammelposts, feste Zeiten nach Statistik.
4. **Bilder ohne Canva:** eigener Story-/Post-Bildbaukasten auf dem Server (Foto + Text + Marcha-Farben, kostenlos, keine KI-Bilder) – oder Canva-Tarif. Entscheidung Frank.
**Analyse 24.11.2026 (Claude):**
- Website-Besuche aus Social Media ≈ 0: in 6 Wochen ~70 Event-Aufrufe insgesamt, kein einziger mit `?source=` aus Instagram/Facebook (nur Tests). Zählung funktioniert (letzter Eintrag 21.11.).
- Posts erscheinen technisch korrekt auf Facebook + Instagram (Postiz: PUBLISHED). Ein IG-Post 14.11. mit Fehler.
- Nur ~2–3 Feed-Posts/Woche, alle Einzelbild, kein Reel, kein Karussell, keine @-Markierung von Bands/Lokalen, kein Ort-Tag, kein Link (IG: „link en bio“), Hashtags allgemein.
- Seit 21.11. keine Stories (Canva-Guthaben leer).
- Mo-Sammelpost 23.11. enthielt nur 1 Event (Joolz), Zoe (23.11.) und Debra Stacey (26.11.) fehlten: Post wurde am 18.11. freigegeben, die Events kamen am 19.11. dazu → Freigabe friert den Inhalt ein. Lösung: erst am Tag freigeben bzw. Hinweis „neue Events seit Freigabe“ im Admin.
**Umgesetzt 24.11.2026 (Freigabe Frank):** (a) Admin „Diese Woche“ warnt, wenn nach der Freigabe neue Events im Post fehlen (Button „Mit neuen Events neu anlegen“). (b) @-Markierung: SQL #32 ausgeführt, Versender `social-queue-runner` deployt (fügt „🎤 @band · 📍 @lokal“ vor den Hashtags ein, übernimmt Namen von Events mit gleichem Künstler/Lokal), Felder „Instagram Artist/Lokal“ im Event-Editor. Eingetragen: Lokale El Rincón de Cuba, La Sala Banús, Lömbok, Central Park, Bandido Burgers, El Gusto de La Cala; Bands Yoel Barz, Debra Stacey, Magasax, Choconilla, Jochen Janz, Amy Amy Amy, Bojan Turkic.
- **Frank:** unsicher/fehlend – La Placita (@laplacitacalahonda?), Mojo Train (@themojotrain?), Shiaoko (@shiaoko?), Alain Guerra, Guillermo Olvera, Joolz, Spencer, Johnny G., MAYDAY, Yailo & Chepe, Blue Stompers, Zoe → im Event-Editor eintragen.
- **Als Nächstes:** eigener Bild-Baukasten ohne Canva (Stories + Bilderstrecken).

Noch offen dazu: Regel „keine Stockfotos mit erkennbarer Person neben Künstlernamen“? Sind „que-es-marcha-A/B“ brauchbare Fotos?


## ▶ Liste vom 19.11.2026 (Frank) – in dieser Reihenfolge

0. **NEU, Vorrang in den nächsten Tagen: Veranstalter-Ansprache (Strategie + Material)** – Ziel: Tempo, die ersten Veranstalter tragen selbst Events ein und teilen sie.
   - Ablauf erarbeiten: Frank spricht Veranstalter persönlich an → zeigt Marcha kurz am Handy (Demo, 1–2 Min.) → schickt danach per WhatsApp eine kurze Erklärung und/oder kleine Präsentation (Spanisch, ggf. EN/DE) → Nachfassen.
   - Material bauen: Gesprächsleitfaden (Kernsätze, Einwände), WhatsApp-Nachricht (kurz) + Link auf `veranstalter.html`, Mini-Präsentation (wenige Folien/PDF, am Handy lesbar), ggf. E-Mail-Variante.
   - Test: WhatsApp vs. E-Mail vergleichen (wer meldet sich an, wer trägt ein Event ein, wer teilt). Kleine Liste führen; Messung über `?source=` (z. B. `wa_pitch`, `mail_pitch`).
   - Was Veranstalter davon haben klar machen: kostenlos, eigene Events selbst eintragen, Event-Seite mit Vorschau zum Teilen, Posts bei Marcha auf Instagram/Facebook.
   - Rahmen: Frank schickt alles selbst und persönlich (kein automatischer Versand).
1. **Übersetzung `smart-action` absichern** (bisher ohne Login aufrufbar → fremde OpenAI-Kosten). Nur angemeldete Veranstalter/Admins + Längengrenze. Erst Plan vorlegen, dann bauen.
2. **Edge Function `event-share` für Google sperren** (noindex, S6) – doppelte Vorschau neben dem Worker; schließt die SEO-Etappe technisch ab.
3. **3 Instagram-Beiträge zum Anheften** bauen (Canva): Was ist Marcha · aktueller Wochenpost · schönes Event-Foto.
4. **Logo + App-Icon überarbeiten** – Frank gefällt das jetzige nicht. Zuerst fragen, was genau stört. Danach erst App-Icon in Google Play.

Hinweis: KI-Schnelleintrag (`admin-quick-entry.js`, 13.11.) und Social → „Diese Woche“ mit Not-Aus (`admin-social-week.js`, 16.11.) sind **schon gebaut und live** – ältere Einträge unten, die sie noch als offen nennen, sind überholt.

## Erledigt am 19.11.2026 (Frank mit Claude)

- Google Search Console: Domain `gomarcha.com` bestätigt (über Cloudflare), beide Sitemaps eingereicht → „Erfolgreich“ (22 Event-Seiten + 4 feste Seiten).
- Cloudflare: Besucherzahlen unter gomarcha.com → Analytics → Visitors (serverseitig, zählt auch Bots; USA-Anteil = v. a. Crawler). Separates „Web Analytics“ (JS-Snippet) nicht nötig.
- Instagram: Bio-Link `https://www.gomarcha.com/?source=ig_bio` („Todos los eventos“). Alten Link „gomarcha“ entfernen (Frank). Angeheftete Posts: später, Claude baut passende Beiträge.
- Event 120 (Chilled Live Music): KI-Satz „hamburguesas“ ist in allen Sprachen weg.
- Postiz Do 19.11.: erledigt.
- **App-Icon Google Play: zurückgestellt** – Frank will das Logo/Icon erst nochmal überarbeiten.
- Behoben: Cloudflare zeigte ~100 Serverfehler (5xx) pro Tag. Ursache: Die App teilte Serien-Events als `/e/120::2026-11-21`, der Share-Worker lieferte dafür 500 (auch keine WhatsApp-/Facebook-Vorschau). Worker zeigt jetzt das Master-Event, ungültige IDs → 404 (von Frank deployt, live geprüft 19.11.); App teilt `/e/<master_id>` (Cache v25, live 19.11.). In 1–2 Tagen Cloudflare → Analytics → 5xx-Rate kontrollieren.

## SEO-Etappe (17.11.2026) – LIVE, Search Console erledigt 19.11.

Freigabe Frank 17.11.: echte Event-Seiten statt Weiterleitung, Sitemaps, Search Console. Details: `ROADMAP_KI_AUTOMATIK.md` S1–S7.
- Gebaut (Branch `claude/upbeat-noether-1a10lk`): Worker `workers/event-share/worker.js` – `/e/<id>` zeigt jetzt eine echte Event-Seite (Bild, Titel, Datum/Serie + nächster Termin, Lokal/Adresse, Preis, Beschreibung, Knöpfe „Ver en Marcha“ + „Cómo llegar“), keine automatische Weiterleitung mehr, JSON-LD `Event` (ohne Flyer-Bild), canonical ohne `?v`/`?source`; vergangene/archivierte Events → 410 + noindex; nicht gefunden → 404-Seite; `/e/sitemap.xml` mit allen kommenden Events. OG-Vorschau für WhatsApp/Facebook bleibt.
- Dazu: `sitemap.xml` (feste Seiten), beide Sitemaps in `robots.txt`, canonical von legal/privacy/data-deletion auf www.
- Getestet lokal mit echten Daten (Handy + Computer) und 26 Einzelprüfungen (Serien, Zeitzone, Preis, 410, Schutz vor Schadcode).
- **Reihenfolge Live-Gang:** 1. Frank spielt den Worker im Cloudflare-Dashboard ein → 2. Claude prüft live (Googlebot + Facebook-Vorschau mit `?v=`) → 3. Branch auf `main` (robots.txt/sitemap.xml) → 4. Frank: Google Search Console (S7).
- Offen: S6 (Edge Function `event-share` noindex). Hinweis: Beschreibung von Event 120 enthält KI-Text „en el cartel aparecen hamburguesas…“ → im Admin glätten.

## Social-Wochenplaner auf dem Server (16.11.2026) – LIVE (stündlich, SQL #30)

Rat (4 Prüfer) + Freigabe Frank: Jedes Event erscheint auf der Website + im Sammelpost (Mo/Do, alle Events, ab 1 Event) oder in der Story am Veranstaltungstag; Highlights Mi/Sa bleiben Auswahl (später „Destacado“). Nicht freigegeben = geht nicht raus.
- ERLEDIGT: SQL #29 ausgeführt (slot_key, collection_event_ids, social_planner_settings: dry_run=an, require_approval=an). Edge Function `social-week-planner` v2 deployt, Testlauf ok. Admin-Badge „Nicht im Wochenplan“ live (PR #143).
- Gefunden: alter Browser-Planer hat für Do 19.11. einen ZWEITEN, falschen „Planes de finde“ (Events 27.–29.11.) an Postiz gegeben (queue 8ffc1076…) → **Frank: in Postiz löschen.** Diese Woche fehlt „Chilled Live Music“ (Sa 21.11.) im Do-Post → nur Story/Website.
- ERLEDIGT 16.11.: Testmodus aus, pg_cron stündlich, Browser-Planer im Admin abgeschaltet (ruft nur noch den Server an, Build `2026.11.16-server-planner`).
- ERLEDIGT 16.11.: Edge Function `social-postiz-admin` (list / withdraw / refresh) deployt. Falscher Doppelpost war in Postiz schon gelöscht (DB-Eintrag 8ffc… → skipped). Do-19.11.-Sammelpost erneuert: jetzt 6 Events inkl. Chilled Live Music + Magasax, neuer Postiz-Entwurf wartet auf Freigabe.
- Auffällig in Postiz: Mi 18.11. zwei Feed-Posts (14:00 Joolz „última llamada“ + 20:30 Highlight) → Regel „max. 1 Feed-Post/Tag“ verletzt; alte last_call-Einzelposts bis 18.12. prüfen.
- ERLEDIGT 16.11.: 6 alte last_call-Einzelposts (20.11.–18.12.) aus Postiz zurückgezogen (Freigabe Frank); Mi 18.11. bleibt (Frank hat 14:00 + 20:30 freigegeben).
- Story-Test 16.11.: Canva-Story „Hoy en la Costa“ Mi 18.11. (Joolz, Design DAHbGc8C3yI) per `social-postiz-admin` action `story_draft` als Instagram-Story-ENTWURF für 18.11. 12:00 an Postiz (postId cmwjiqobk…). **Frank: in Postiz prüfen, ob es als Story erscheint, dann freigeben.** Ablauf künftig: täglich kurz mit Claude die Story bauen (Canva → story_draft → Frank gibt frei).
  - 16.11.: erste Canva-Story (KI-Bild) passte nicht → aus Postiz gelöscht (action `delete_post`). Entscheidung Frank: **nur echte Fotos** (Event-Foto → Franks Fotos → Canva-Stockfoto), keine KI-Bilder; ohne Event eine Story über Marcha. Canva-Ordner „Marcha Story-Fotos“ (FAHbGct6aLs) für Franks Fotos angelegt. Kein Canva-Brand-Kit vorhanden.
  - Kalender: täglich 9:15 „Tages-Story mit Claude bauen + freigeben“.
  - **Story-Stil freigegeben (Frank 16.11.):** Canva-Design DAHbGZYsVow (Joolz, 18.11.) = Vorlage: echtes Foto vollflächig, oben „HOY EN LA COSTA · <Wochentag> <Tag> <Monat>“, unten dunkler Balken mit Name groß, Genre „en directo“, „Uhrzeit · Lokal“, Ort, „gomarcha.com“; Akzent #FF7A3D auf Dunkelblau. Als Story-Entwurf für Mi 18.11. 12:00 in Postiz (postId cmwjjhhee…) – Frank gibt frei.
- **LIVE 16.11.2026 abends (Freigabe Frank, PR #145):** Admin → Social → „📅 Diese Woche“ (Freigeben / Text ändern / Neu berechnen / Zurückziehen / Not-Aus / Nur-Story-Liste). Versender verschickt nur noch im Admin Freigegebenes, plant es in Postiz fest ein (kein Klick in Postiz), nicht Freigegebenes verfällt, freigegebener Text wird nicht mehr von der KI umgeschrieben. SQL #31 ausgeführt (event_id optional). Story-Agent legt Stories in den Admin (`story_queue`). Test: Cron-Lauf verschickt 0, Posts W48 warten auf Freigabe.
- **Frank:** Posts für Mo 23.11., Mi 25.11., Do 26.11., Sa 28.11. im Admin freigeben. Diese Woche liegende Postiz-Entwürfe (Mi 18.11., Do 19.11., Sa 21.11., Joolz-Story) entweder im Admin „Freigeben“ (ersetzt den Postiz-Entwurf) oder wie bisher in Postiz.
- Nächste Schritte: Veranstalter-Hinweis „Dein Event erscheint am …“ + Teil-Paket; Werbepost für Bands/Bars/Restaurants. Erledigt aus der alten Liste: (2) Versender: nur freigegebene Posts an Postiz, Prüfung vor Versand; (3) Admin „Social → Diese Woche“ mit Not-Aus; (4) Story „Hoy en la Costa“ als Entwurf (prüfen, ob Postiz Stories per Schnittstelle kann); (5) Veranstalter-Hinweis + Teil-Paket.
- Auffällig: viele alte „last_call“-Einzelposts (bis 18.12.) liegen schon bei Postiz – mit Konzept v2 prüfen (max. 1 Feed-Post/Tag).

## KI-Hilfe im Formular „Event hinzufügen“ (16.11.2026) – LIVE

Limit-Meldung kommt jetzt in der Sprache der Seite (vorher immer deutscher Server-Text). Ohne Anmeldung zeigt das Formular oben den Hinweis „¿Eres organizador? Crea tu cuenta gratis …“ mit Link auf `veranstalter.html`. Live über PR #142 (Freigabe Frank).
Hinweis: Veranstalter-Konten (Etappen A, B, B2, C) sind seit 13.11.2026 live – Anmeldung über `veranstalter.html` bzw. Footer-Link „Para organizadores“.
- ERLEDIGT 17.11.: Frank hat geprüft – Hinweis war da, aber schlecht sichtbar. Neu (Webdesigner-Vorschlag, live 17.11., Freigabe Frank): ruhiger grauer Kasten, Frage fett, orangefarbener Link, ganzer Kasten antippbar. Text spricht direkt an: „¿Tienes un bar o local? ¿Eres músico o DJ?“ (DE/EN entsprechend; „músico“ statt „banda“, damit auch Solokünstler gemeint sind).

## Social-Media-Konzept v2 (15.11.2026) – Etappe 1 LIVE

**Ausführlich:** `SOCIAL_MEDIA_KONZEPT.md` (Rat aus 5 Prüfern, Beschlüsse Abschnitt 11).

**Live seit 15.11.2026 (Freigabe Frank):** ein Wochenplaner (Mo 13:30 „La semana en la Costa“, Mi 20:30 Highlight, Do 13:30 „Planes de finde“, Sa 12:00 Highlight 2) statt Posts pro Termin; neue Vorlagentexte (Infoblock, kein „Entradas“ ohne Preis, 3–5 Hashtags, EN-Zeile/-Absatz); KI-Text schon im Entwurf (`social-caption-ai` mode „queue“, Runner übernimmt `ai:`/`manual`); Klickmessung (`?source=` nur pro Sitzung, `landing`/`outbound_map` in `event_analytics`, Migration #28 ausgeführt); Worker gibt `source` weiter (von Frank deployt, geprüft). 16 alte Serien-Entwürfe gelöscht.

**Offen:**
- **Frank:** Admin → Social öffnen, die neuen Entwürfe Mi 18.11./Do 19.11. prüfen, Screenshot an Claude (KI-Text im Entwurf ist noch ungetestet).
- **Frank:** Cloudflare Web Analytics einschalten · Instagram-Profil (Bio-Link `?source=ig_bio`, 3 angeheftete Posts) · Blindtest (1 Person aus Málaga + 1 Brite) · 3–4 Facebook-Ortsgruppen auswählen.
- **Claude, nächste Session:** Admin „Social → Diese Woche“ mit Not-Aus; Karten-Vorlage 4:5; danach SEO-Etappe (Event-Seiten ohne Weiterleitung, Sitemap, Search Console).
- 4-Wochen-Test „Planes de finde“ (Klicks pro Post, teilen Bars?) → erst dann Bildgenerator/Stories/Automatik (Stufe 2).
- `CLAUDE.md` ist veraltet (sagt „Captions ohne KI“) – bei Gelegenheit korrigieren.

## KI-Automatik (neues Großprojekt, Council 13.11.2026)

**Ausführlich:** `ROADMAP_KI_AUTOMATIK.md` (Aufgaben-IDs, Abhängigkeiten, Tests, Kosten). Hier nur die Übersicht.

**Grundsatz:** keine Agenten-Plattform, sondern gemeinsame Automatik-Grundlage in Supabase (pg_cron + Edge Functions + Zwischentabellen + Admin-Bereich „Automatik“) und feste Abläufe. Autonomie in Stufen pro Aktion (0 Vorschlag · 1 Freigabe · 2 automatisch mit Rückgängig · 3 voll automatisch), hochstufen nur nach Zahlen. Kein n8n, kein Scraping von Instagram/Facebook, kein automatischer Mailversand.

**Franks Entscheidungen (13.11.2026):** Stufenmodell ja · Quellen = Zustimmung oder offener Feed mit erlaubenden Bedingungen · Supabase Pro ja · Anwalt vorerst nicht (Auslöser: vor Vertrieb, vor bezahltem Angebot, bei erster Beschwerde) · SEO früh · geteilte Links öffnen echte Event-Seite mit Knopf „In der App öffnen“ · Social-Posts bleiben auf Freigabe.

**Reihenfolge:**
- **Etappe 0 (parallel):**
  - F Fundament: smart-action absichern, Places 403, Supabase Pro, Backup-Skript (Bilder sind nicht in Supabase-Backups!), Deploy-Token, Kategorienliste, Anthropic-Key mit Limit
  - M Messung: Besucher-Tracking, `qr_tracking`, Handzeit pro Event
  - R Recht: NIF, Aviso Legal, Datenschutz auf Spanisch mit KI-Dienstleistern, Kennzeichnung
  - S SEO: canonical auf www, robots.txt, echte Event-Seite ohne Weiterleitung + JSON-LD, Sitemap, vergangene Events 410, Search Console
  - Q Quellen-Inventur und persönliche Anfragen bei den Quellen
- **Etappe 1:** G Automatik-Grundlage (`agent_settings`, `agent_runs`, Not-Aus, Budget, Alarm, Admin-Bereich) = Keimzelle des AI Managers
- **Etappe 2:** Phase 1 Event Scout (Durchstich mit 3–10 erlaubten Feeds, Zwischentabelle `event_candidates`, Quellenangabe/Entfernen/Opt-out) → **8-Wochen-Prüfung** (≥ 3 Events an jedem Wochentag, ≥ 60 % ohne Korrektur, < 2 h/Woche Prüfzeit). Nicht bestanden → Schwerpunkt Akquise statt mehr Automatik.
- **Etappe 3:** Phase 2 Marketing light (KI-Captions DE/ES/EN, Posts ohne Event, Digest) und Phase 4 Business Analyst (SQL-Kennzahlen, Datenprobleme, Wochenbericht)
- **Etappe 4:** Phase 3 Sales Agent – **blockiert** bis Rechtsprüfung + Nachfrage-Test; nur Listen und Entwürfe, nie Versand
- **Etappe 5:** Phase 5 AI Manager (Koordination, Autonomie-Hochstufung), wenn Phasen 1–4 einzeln stabil laufen
- Veranstalter-Konten B–D (Abschnitt 1) laufen parallel und haben Vorrang vor Etappe 3.

**Neue Befunde aus dem Council (im Code geprüft):**
- `marcha_events_guard` lässt die Service Role durch → Agenten dürfen nie direkt in `events` schreiben.
- `index.html` canonical zeigt auf `https://gomarcha.com/` (ohne www), die Seite läuft aber auf www.
- Share-Seite `/e/<id>` leitet sofort weiter → für Google kaum indexierbar.
- Backup-Skript ohne `organizers`; enthält `qr_tracking`, das es nicht gibt.
- `MARCHA_POSTIZ_POST_MODE` gilt global, nicht pro Post.

**Quellen-Inventur erledigt (13.11.2026, `QUELLEN_INVENTUR.md`):**
- Nur Málaga Open Data (Agenda-CSV, offene Lizenz) ist sofort nutzbar.
- Fuengirola hat einen Feed, verlangt aber eine schriftliche Erlaubnis.
- Bars und Locations haben keine Feeds.
- → Ohne persönliche Zustimmung und Veranstalter-Konten bleibt der Scout klein. Anfrage-Vorlage auf Spanisch liegt bei.

**Entscheidung Frank (13.11.2026, nach der Inventur):** Der Event Scout (Phase 1) wird **zurückgestellt**. Frank sucht Events selbst, trägt sie ein und schreibt Bars und Bands persönlich an. Weiter geht es mit den offenen Punkten: Veranstalter-Konten B–D, Fundament, SEO. Neu vorgeschlagen ist ein **KI-Schnelleintrag im Admin**: Text oder Flyer einfügen, die Felder werden vorausgefüllt, Frank prüft (Stufe 1). Das spart Zeit bei der Handarbeit.

**Nächster Schritt:**
- **Frank:** Supabase Pro aktivieren, Google Places prüfen, NIF liefern, Anthropic-Key mit Limit anlegen.
- **Claude:** Quellen-Inventur (nur Recherche) und SEO-Schnellkorrekturen (canonical, robots.txt) als Branch zur Prüfung.

## Redesign (11.11.2026): neues Logo + Design in Etappen

**Logo entschieden: C3 „Disco-Sonne“** (M mit untergehender Sonne als halbe Discokugel, Schriftzug „marcha“ in Outfit Bold).
Paket (SVG/PNG, App-Icon, Favicon, Android adaptive, einfarbig) in Drive: „Logo Marcha final / Marcha Logo 2026 – C3 Disco-Sonne“.
Council (4 Prüfer) + Grafikdesigner-Review: Frank unterschreibt die Designer-Punkte vollständig.

**Etappe 1 – LIVE seit 11.11.2026** (Freigabe Frank, Branch `redesign-etappe-1` nach `main`):
eine Farbpalette (Orange = einzige Aktionsfarbe), Überschrift „Livemusik & Partys an der Costa del Sol“ (bewusst nicht „Nacht“ – es gibt auch Nachmittags-Partys),
kompakter Kopfbereich, Install-Hinweis erst ab 2. Besuch/erstem Favorit, wiederkehrende Events nur einmal in der Liste,
Übersetzungslücken (Footer u. a.), neues Logo + Icons v5 + neues Vorschaubild (`social-preview-es.jpg`, `social-preview.png`).
Frank-Feedback nach Live-Gang: Hinweis „Jeden Freitag“ geht auf der Karte unter → wird in Etappe 2 mit dem neuen Kartendesign sichtbarer.

**TO-DO Google Play (Frank, 11.11.2026):** neues App-Icon in die Android-App bringen.
- Das Android-Projekt (Play-Store-Build, `Marcha.aab`) liegt NICHT in diesem Repo.
- Dateien im Logo-Paket (Drive „Logo Marcha final / Marcha Logo 2026 – C3 Disco-Sonne“): `android-adaptive-vordergrund.svg` + `android-adaptive-hintergrund.svg` (Adaptive Icon), `marcha-icon-1024.png` / `marcha-icon-512.png`.
- Play Console: Store-Eintrag → App-Symbol (512 × 512 PNG) und Feature-Grafik tauschen; Screenshots (Canva „Marcha App Store Screens“) zeigen noch das alte Logo.
- Neuen Build im Closed Test hochladen (zusammen mit dem nächsten ohnehin fälligen Build).

**Etappe 2 – LIVE (auf `main`, Stand 12.11.2026 geprüft):**
neue Schriften (Outfit/DM Sans), neue Event-Karte (Handy: Flyer frei, nur Herz + gelbes „Jeden Freitag“, Datum/Preis orange darunter; Computer: Kalender-Block),
Computer: Liste volle Breite + Karte per Schalter, Detailseite (Info-Kacheln, feste Leiste Route/Merken/Teilen, Teilen-Menü), Flyer-Großansicht,
Kopfbereich mit Abendverlauf statt Stockfoto, Karte: eine Markierung pro Serie (vorher 45, Tipp zeigte Termin im Jan. 2027), Cache v16.
Noch offen aus Etappe 2: `style.css` komplett auf EIN Token-System umbauen (bisher nur die neu gebauten Teile bereinigt); rechtliche Seiten und Admin nutzen noch Poppins/Inter.
Ursprünglicher Plan Etappe 2: neues Kartendesign (einheitlicher Rahmen statt Flyer-Pinnwand, Datum als Block),
Desktop: Liste volle Breite, Karte nur per Schalter; Event-Detailseite mit Info-Leiste (Wann/Wo/Preis) und fester Aktionsleiste (Route/Merken/Teilen);
neues Schriftpaar (z. B. Outfit/Unbounded + DM Sans statt Poppins/Inter); echtes Küsten-Foto statt Stock-Konzertfoto;
`style.css` mit EINEM Token-System neu aufsetzen (heute 3 Designs übereinander: Basis, „Marbella Beach Vibe Refresh“ ab ~Z. 3989, „Redesign 2026“ ab ~Z. 4642, darüber jetzt die Palette am Dateiende).
**Etappe 3:** richtiger Footer (Über uns, Kontakt, Instagram, „Für Veranstalter“), hervorgehobene Platzierungen für zahlende Kunden.

**Noch nicht entschieden – Schnellfilter nach Stimmung** (Live-Musik, DJ & Club, Latin, Beach & Sunset, Rooftop, Gratis):
Frank findet die Idee gut, will aber **keine Events verlieren** (wer „Salsa“ einträgt, muss bei „Latin“ gefunden werden).
Lösungsidee: Stimmungen als Obergruppen mit fester Zuordnung (Latin = Salsa, Bachata, Son, Merengue, Bolero, Cha Cha Cha, Reggaeton …);
„Beach & Sunset“/„Rooftop“ brauchen eine Angabe pro Location → mit den Veranstalter-Konten.

**Übersetzungen müssen besser werden (Frank):** Automatische Übersetzungen klingen nicht natürlich/nativ.
Betrifft die Edge Function `smart-action` (OpenAI, Code seit 12.11.2026 im Repo) → Prompt auf natürliche, lokale Sprache
(Spanien-Spanisch, „en directo“, lockerer Ton) umstellen, feste Begriffe als Glossar vorgeben, Beispiele vorher/nachher prüfen.

**Beobachtung beim Test (11.11.2026):** Live sind nur 5 Events (alle wöchentlich). Mittwochs zeigt „Heute“ deshalb 0 Treffer.
Ortsangaben enthalten teils „Spanien“ (aus den Daten, z. B. „Alhaurín de la Torre, Spanien“) – auch auf EN/ES.

## 0. Sicherheits-Fixes – Stand 11.11.2026

**In der Live-Datenbank ERLEDIGT (Frank hat SQL #15, #16, #17 ausgeführt, von Claude als Besucher getestet):**
- Bilder löschen nur noch Admins; Upload nur `pending/` (+ `admin-replacements/` für Admins), nur Bilder, max. 10 MB; Dateiliste gesperrt.
- Insert-Trigger setzt für Nicht-Admins status/featured/promoted/is_featured/archived_at/original_event_id zurück; Längengrenzen (NOT VALID).
- **Gefunden + entfernt:** drei nicht im Repo angelegte Allow-All-Regeln auf `events` („Anyone can update events“ – jeder konnte Events ändern; „Public can read events“ – jeder konnte auch pending/rejected inkl. E-Mail lesen; „Anyone can insert events“).
- Test als Besucher danach: pending lesen 0, Event ändern blockiert, Upload pending/ ok, Dateiliste leer, Bild-Links ok, 33 freigegebene Events lesbar.

**Code LIVE (auf `main`, Cache v17):** automatische Bildverkleinerung vor Upload, Preis-Pflicht mit Häkchen „Eintritt frei“, leerer Preis = „Preis auf Anfrage“, supabase-js fest 2.118.0, Cache v17.
Test-Event mit Handy-Foto + „Eintritt frei“ eintragen und in der Moderation löschen: **von Frank am 12.11.2026 erledigt, alles funktioniert.**

**Noch offen:**
- **E-Mail/Name der Einreicher bei FREIGEGEBENEN Events** – **ERLEDIGT 12.11.2026:** Branch `security-einreicher-daten` auf `main` (Website + Share-Worker mit fester Spaltenliste, Cache v18), Worker `gomarcha-event-share` von Frank im Cloudflare-Dashboard aktualisiert (Zeile `select` ersetzt, kein wrangler-Token vorhanden), SQL #18 ausgeführt. Test als Besucher: contact_email/submitted_by/verification_notes → „permission denied“, 33 freigegebene Events lesbar, Website zeigt 5 Events, Share-Links (63, 91, 56) mit Titel + Bild.
  Hinweis: Worker-Code im Dashboard und `workers/event-share/worker.js` sind inhaltlich gleich, aber nicht byte-gleich (Dashboard-Version ohne eigene Konstante). Beim nächsten `wrangler deploy` wird die Repo-Version übernommen – dafür braucht es einen Cloudflare-API-Token (Vorlage „Edit Cloudflare Workers“, Zone gomarcha.com).
  Rest-Lücke: angemeldete Nutzer (`authenticated`) sehen noch alle Spalten. Heute gibt es nur Franks Admin-Konto (geprüft 12.11.) → mit den Veranstalter-Konten schließen (Admin liest Einreicher-Daten dann über eine Admin-Funktion).
- Security Advisor: `rls_auto_enable()` direkter Aufruf gesperrt – **SQL #19 ausgeführt 12.11.2026, getestet** („permission denied for function“). `marcha_auth_is_admin()` bleibt aufrufbar (nötig für RLS, harmlos). `pg_net` in public: lassen. „Leaked Password Protection“: gibt es nur im Pro-Tarif (Supabase → Authentication → Attack Protection); Projekt läuft im Gratis-Tarif → bleibt aus (Frank, 12.11.2026).
- Zwei Testbilder `pending/2026/11/11/sicherheitstest*.jpg` – von Frank gelöscht (12.11.2026).

### Ursprüngliche Council-Liste (10.11.2026)

Erst **Plan vorlegen**, dann umsetzen. Ergebnis eines Councils (4 Prüfer) vom 10.11.2026, Punkt 1 selbst im Code bestätigt:

1. **HOCH – Jeder kann alle Bilder löschen**: `supabase-rls.sql` Policy „Anyone can delete own event images path“ prüft nur `bucket_id`. → Löschen nur für Admins (`marcha_auth_is_admin()`); `app.js` ruft `remove` bei fehlgeschlagenem Upload auf (`deleteUploadedEventImage`) → dort Fehler still ignorieren.
2. **MITTEL-HOCH – Beliebige Dateien hochladen**: Policy „Anyone can upload event images“ ohne Typ/Größe/Ordner. → Im Dashboard beim Bucket `event-images` Größenlimit (z. B. 8 MB) und erlaubte Typen (jpeg/png/webp) setzen; Ordner-Bedingung in der Policy.
3. **MITTEL – Einreicher können `featured`, `promoted`, `is_featured`, `archived_at`, `original_event_id`, `recurring_social_enabled` mitsenden** (Insert-Policy prüft nur `status`). → `BEFORE INSERT`-Trigger setzt diese Felder für Nicht-Admins zurück.
4. **Vertrauen – fehlender Preis wird als „Gratis“/„Eintritt frei“ angezeigt** (`normalizeEvent`: `price_text || t("details_free")`, und `isFreePrice` zählt leer als gratis). → „Preis auf Anfrage“ o. ä. anzeigen.
5. **supabase-js ohne feste Version** (`@supabase/supabase-js@2` in `index.html` und `admin.html`) → auf exakte Version festlegen.
6. `social-queue-runner` neu deployen (siehe Punkt 4 unten), `smart-action`-Code ins Repo holen, Ordner `process-social-queue` löschen (**erledigt 12.11.2026**).
7. Spam/Statistik: Längengrenzen (CHECK) für Event-Texte, `qr_tracking`/`event_analytics` begrenzen; Captcha (Cloudflare Turnstile) später. `NOTIFY_WEBHOOK_SECRET` ist gesetzt (gesehen am 10.11.2026).
8. Frank: Supabase → **Advisors → Security** öffnen und Ergebnis zeigen (Tabelle `events` wird im Repo nirgends angelegt, weitere Tabellen sind nicht prüfbar).

## Council-Empfehlungen zu Strategie und Monetarisierung (10.11.2026) – noch nicht entschieden

- **Monetarisierung:** Idee A (Eintragen gratis, Social-Media-Promotion verkaufen) = ja, aber später. Idee B (zahlen ab X Events/Monat) = nein (bestraft die fleißigsten Locations, leicht zu umgehen).
  Vorschlag: Gratis / **Boost** 15–29 € pro Event (oben + „Gesponsert“, eigener Post + Story, kleiner Bericht) / **Location Pro** 39–49 €/Monat. Start erst bei ca. 30–50 aktiven Veranstaltern und mehreren tausend lokalen Followern. Vorher Autónomo, 21 % IVA, Rechnungen (Verifactu) mit Gestoría klären; bezahlte Posts als „Publicidad“ kennzeichnen.
  Vergleich: My Guide Marbella Premium 49,99 €/Monat; Bandsintown Boost 50 $/Event; Eventbrite nur Ticketgebühr.
- **Entscheidung Frank (10.11.2026):** Veranstalter-Konten werden **fertig gebaut** (nach den Sicherheits-Fixes), und Frank startet **gleichzeitig** den Nachfrage-Test: Locations persönlich ansprechen, 2–3 Promotions von Hand verkaufen (z. B. 10–20 €), notieren wer mitmacht/zahlt und wie viel Zeit es kostet. Ergebnisse des Tests hier eintragen.
- **Jetzt schon messen:** Besucher/Monat (z. B. Plausible/Umami), Klicks pro Event auf Route/Teilen/Merken/Ticket, Reichweite pro Post (Postiz/Meta), Follower-Zuwachs.
- **Für die Veranstalter-Konten vormerken:** eigene Location-Seite, Pflichtfelder Preis + Straße, Knopf „Absagen“, Feld Ticket-/Reservierungs-Link, „Gesponsert“-Kennzeichnung, ein Status `hidden` für gesperrte Veranstalter, Felder `featured_until`/`promoted_until`; nur ein Feld statt `featured` + `is_featured`. Technische Fallstricke (Trigger auch für UPDATE, `organizer_id` erzwingen, Bilder-Ordner `org/<uid>/`, wiederkehrende Events) stehen im Council-Bericht „Technik“.
- Betriebsaufwand mit Konten geschätzt 4–9 h/Woche für Frank allein. „Admins verwalten“ erst, wenn es eine zweite Person gibt.
- Produkt-Kleinigkeiten: Überschrift „Für dich entdeckt“ → ehrlicher z. B. „Heute & demnächst“; Schnellfilter „Strand/Beach“, „Gratis“, „Heute Abend“ prüfen.

## 1. Veranstalter-Konten (nächstes großes Thema)

**Reihenfolge:** nach Punkt 0 (Sicherheits-Fixes). Plan vorlegen, dann bauen. Mit Frank abgestimmt:

- Locations, Bars, Bands registrieren sich selbst (Login per E-Mail-Link) und geben einmal ihre Daten an:
  Name, Art (Location/Bar/Band/DJ), Ansprechpartner, Telefon, Adresse. **Website und Instagram freiwillig.**
- Frank prüft neue Veranstalter **täglich von Hand**. Bis zur Freigabe landen ihre Events wie bisher in der Moderation (`pending`).
- **Geprüfte Veranstalter veröffentlichen direkt** (Status setzt die Datenbank per Trigger/RLS, nicht der Browser).
- Veranstalter **bearbeiten ihre eigenen Events** (nur eigene, per RLS über `organizer_id = auth.uid()`).
- **Bilder statt Flyer**: 1–3 Fotos; Hinweis „Foto von Band/Location wirkt besser als ein Flyer mit viel Text“.
- Veranstalter haben **keinen Zugriff auf den Admin-Bereich** (keine `app_metadata.role`).
- Für Frank **einfach von unterwegs**: Mail bei neuer Anmeldung mit Ein-Tipp-„Freigeben“; schlanke Handy-Seite „Moderation“ mit großen Knöpfen (Freigeben, Offline nehmen, Sperren).
- Später automatisieren (nach ein paar Wochen Handbetrieb): E-Mail-Domain passt zur Website, Google-Maps-Eintrag, SMS-Bestätigung. Reine E-Mail-Bestätigung reicht nicht gegen Fakes.
- WhatsApp-Einreichung: **vorerst nicht** (Frank, 10.11.2026).
- Plan vor dem Coden vorlegen (SQL: Tabelle `organizers`, Spalte `events.organizer_id`, Trigger, RLS; Frontend; Admin).
- **Etappe A ERLEDIGT 12.11.2026:** `supabase-veranstalter-konten.sql` (#20) von Frank ausgeführt, alle 5 Prüfungen ok.
  Von Claude getestet: Besucher sehen `organizers` nicht und können nichts ändern, 33 freigegebene Events lesbar, Website zeigt 5 Events, Share-Links ok.
  Test-Event ohne Konto (id 102): Status pending, kein Veranstalter, featured/promoted aus, recurring_social_enabled bleibt an → alter Weg funktioniert unverändert.
  **Vor Etappe B (Pflicht):** Lücke „angemeldete Nutzer sehen contact_email/submitted_by/verification_notes“ schließen.
  **ERLEDIGT 12.11.2026:** Code live (Cache v19, Admin-Build `2026.11.12-einreicher-daten`; admin.js/app.js lesen feste Spaltenliste, Einreicher-Daten über `marcha_admin_event_private`), SQL #21 + #22 ausgeführt. Frank hat den Admin-Bereich auf der Testseite geprüft (Liste, Notiz speichern/löschen, Social Queue). Claude-Test: normales Konto liest 33 freigegebene Events, aber keine Einreicher-Spalten; Admin liest 35 Events + Einreicher-Daten über die Funktion, Speichern klappt.
  Hinweis für künftigen Code: Spalten `contact_email`, `submitted_by`, `verification_notes` nie mehr per `select("*")` oder `SET x = x` lesen – nur über die Admin-Funktion.
- **Plan vorgelegt 12.11.2026** (Etappen A Datenbank, B Seite `veranstalter.html`, C Moderation fürs Handy + Mail bei neuer Anmeldung, D `smart-action` absichern). Frank: eigene Seite `veranstalter.html` = ja; Etappe A starten, **nachdem die übrigen offenen Punkte erledigt sind**. Freigabe neuer Veranstalter: Link in der Mail öffnet die Moderationsseite (Login nötig), keine Ein-Tipp-Freigabe direkt aus der Mail (Frank: B).

## 2. Supervisor: „Admins verwalten“

- Frank (`app_metadata.supervisor = true`) soll im Admin-Bereich weitere Admins anlegen/entfernen können.
- Rollen dürfen nur serverseitig gesetzt werden → geschützte Edge Function nötig.
- Beim Anlegen weiterer Admins **`MARCHA_ADMIN_ALLOWED_EMAILS`** (Edge-Function-Secret) um deren E-Mail ergänzen (Komma-getrennt), sonst können sie die Social Queue nicht steuern.

## 3. Übersetzung `smart-action` absichern

**ERLEDIGT 13.11.2026 (Version 25, von Claude deployt und getestet):** Übersetzt jetzt mit Claude Sonnet 5.5 nach dem Leitfaden (`SOCIAL_POSTS_LEITFADEN.md`), OpenAI nur noch als Ausweich. Zugriff: angemeldet bis 8.000 Zeichen; ohne Login nur von gomarcha.com/Testumgebung aus und bis 4.000 Zeichen (fremde Herkunft → 403, getestet). Secret `ANTHROPIC_API_KEY` (Frank, mit Monatslimit). Bisheriger Text unten nur noch zur Historie.


- Code liegt seit 12.11.2026 im Repo (`supabase/functions/smart-action/index.ts`, deployte Version 20, unverändert übernommen).
- Ist **ohne Login aufrufbar** → Fremde könnten OpenAI-Kosten verursachen. Ein Monatsbudget bei OpenAI ist gesetzt (Frank, 10.11.2026).
- Mit den Veranstalter-Konten: nur noch angemeldete Veranstalter/Admins, Längengrenze pro Text.

## 4. `social-queue-runner` neu deployen – ERLEDIGT 12.11.2026

- Frank hat die Repo-Version im Supabase-Dashboard eingespielt (Version 28). Von Claude geprüft: Code identisch mit dem Repo, Aufruf ohne Secret → 401.
- Für künftige Deploys ohne Dashboard: Supabase-Zugangs-Token (Account → Access Tokens) bzw. Cloudflare-API-Token als Network Secret in der Claude-Umgebung hinterlegen (Formular in der App hat am 12.11. nicht funktioniert).

## 5. Zoho-E-Mail-Konten für Marcha + Mailserver für Supabase-Auth

**ERLEDIGT 12.11.2026:**
- Cloudflare-DNS: SPF (`v=spf1 include:zohomail.eu ~all`), DMARC (`_dmarc`, `p=none`, Berichte an info@) und DKIM (Selector `zmail`, in Zoho verifiziert) eingetragen.
- Supabase → Authentication → SMTP: Zoho (`smtp.zoho.eu:465`, Absender „Marcha <info@gomarcha.com>“, eigenes Zoho-App-Passwort, nirgends sonst gespeichert – bei Verlust neues anlegen).
- Test „Passwort vergessen?“: Mail kommt an, Gmail meldet SPF/DKIM/DMARC = pass. Anfangs Warnhinweis in Gmail (wohl: englische Standardvorlage + Link auf `*.supabase.co`), nach „sicher“ markieren weg.
- **Mail-Vorlagen ERLEDIGT 12.11.2026:** Reset Password, Magic Link, Confirm signup in Supabase eingetragen (Reihenfolge ES/EN/DE, Logo `assets/icon-192-v5.png`, Dateien in `supabase/email-templates/`). Getestet: Reset Password (mit Logo). Magic Link + Confirm signup mit Etappe B testen. Optional später: eigene Auth-Domain, damit Links auf gomarcha.com zeigen (kostenpflichtig). `noreply@` vorerst nicht nötig.

**Ursprüngliche Notiz:**
- **To-do Frank (eingetragen 10.11.2026, Kalender 11.11.):** Zoho-E-Mail-Konten für Marcha einrichten bzw. ordnen. Vorschlag, mit Frank abzustimmen:
  - `info@gomarcha.com` – öffentliche Kontaktadresse (Impressum, Veranstalter-Anfragen, Promotion-Verkauf)
  - `noreply@gomarcha.com` (oder `hola@…`) – Absender für automatische Mails (Login-Links, Bestätigungen, Benachrichtigungen)
  - Franks Admin-Login bleibt vorerst `derhilgersfrank@gmail.com`; ein Umzug auf eine Marcha-Adresse wäre ein eigener Schritt (dann `MARCHA_ADMIN_ALLOWED_EMAILS` und `app_metadata` anpassen).
  - DNS bei Cloudflare prüfen: SPF, DKIM, DMARC für gomarcha.com, damit Mails nicht im Spam landen.
- Danach: Supabase-Standard-Mails gehen nur begrenzt raus (meist nur an Team-Mitglieder). Für Veranstalter-Mails Zoho-SMTP in Supabase einrichten (Authentication → Emails → SMTP Settings) mit dem Absender-Konto oben. Zoho-Daten liegen schon als Secrets (`SMTP_*`) für `notify-new-event` – prüfen, welches Konto dort hinterlegt ist.

## 6. Kleinere Punkte

- **Admin-Bedienung (Frank, 12.11.2026):** Notizen speichern ist nicht intuitiv (eigener Knopf „💾 Notizen“ auf der Karte, nicht im „Bearbeiten“-Dialog). Außerdem zeigt der Admin-Bereich Einreicher-Name/E-Mail nirgends an (nur in der Suche). → Beim Umbau der Moderation (Veranstalter Etappe C) mitlösen.

- **NEU 12.11.2026 – Google-Adresssuche im Einreichformular funktioniert nicht:** `places.googleapis.com/v1/places:autocomplete` antwortet 403 „The caller does not have permission“ (mit Schlüssel aus `index.html`, Referer gomarcha.com). Folge: neue Events ohne lat/lng → erscheinen nicht auf der Karte (Einreichen selbst klappt). Mit Frank in der Google Cloud Console prüfen: „Places API (New)“ aktiviert? Schlüssel-Einschränkungen (APIs + Websites)? Abrechnung aktiv?

- **Titelbild**: Frank liefert ein eigenes Foto. Austausch in `style.css`, Abschnitt „Titelbild“ (aktuell Unsplash-Foto mit warmen Bühnenlichtern).
- **Schnellfilter**: Frank entscheidet später, ob weitere dazukommen (z. B. Gratis, Strand/Beach, Heute Abend).
- **Logo und Farbschema** können sich noch ändern; Farben stehen zentral in `style.css` → Abschnitt „Redesign 2026“ (`--m-accent` usw.).
- Desktop-Kopfbereich könnte noch kompakter werden.

## Testumgebung

- Cloudflare Pages-Projekt **`gomarcha-test`** baut jeden Branch automatisch:
  `https://<branch-name-mit-bindestrichen>.gomarcha-test.pages.dev` (z. B. `test-redesign-karten.gomarcha-test.pages.dev`).
  Keine eigene Domain daran hängen. Dort keine echten Events einreichen (gleiche Datenbank).

## Erledigt (10.11.2026)

- Sicherheitslücke Admin-Rolle (`user_metadata`) geschlossen, Frank als Supervisor markiert.
- Supabase: Site URL und Redirect URLs korrigiert; Secret `MARCHA_ADMIN_ALLOWED_EMAILS` gesetzt.
- Admin: „Passwort vergessen?“ und „Passwort ändern“.
- Redesign live: Event-Karten (4:5-Bild, Datum/Uhrzeit, Titel, Lokal · Ort, Preis), Schnellfilter Heute/Morgen/Wochenende + Musikrichtungen, Sunset-Orange, Vollbild-Details, große Handy-Karte mit „← Liste“, „Gemerkt“, Veranstalter-Hinweis, Fix: Route/Teilen ersetzen Marcha nicht mehr.
