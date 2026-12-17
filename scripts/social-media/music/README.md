# Musik für Reels

**Normalfall (seit 17.12.2026):** Tracks liegen im Supabase-Storage-Bucket `social-music` und sind in der Tabelle
`social_music` eingetragen (Titel, Datei, Quelle, Lizenz, aktiv, Reihenfolge – SQL #42). Der Wochenplaner wählt je Reel
den nächsten aktiven Track (rotierend), `fetch-and-render.py` lädt ihn und legt ihn unter das Video
(auf Reel-Länge gekürzt, bei Bedarf wiederholt, 0,5 s ein- / 1 s ausgeblendet, Lautstärke −14 LUFS).
Der Titel steht danach in `social_queue.music_track`.

Ersatz: Liegt hier eine `.mp3`- oder `.m4a`-Datei, wird sie genommen, wenn der Auftrag keinen Track mitbringt.
Achtung: Das Repo ist öffentlich – Musik besser nur im Bucket ablegen.
Nur **lizenzfreie** Musik verwenden, die für Social Media erlaubt ist.
Ohne Track hat das Video eine stumme Tonspur (wie vorher).
