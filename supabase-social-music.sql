-- ============================================================================
-- #42  Musik für Reels (17.12.2026, Freigabe Frank)
-- ============================================================================
-- Zweck: Lizenzfreie Musik unter die automatisch erzeugten Reels legen (GitHub Action
-- scripts/social-media → render.py). Der Wochenplaner (social-week-planner) wählt je Reel den
-- nächsten aktiven Track (rotierend) und speichert ihn in social_queue.music_track.
--   * Bucket social-music: öffentlich lesbar (die GitHub Action lädt die Datei von dort),
--     nur MP3/M4A, max. 20 MB. Keine Policies: Hochladen nur über das Supabase-Dashboard
--     (Storage → social-music → Upload) – normale Nutzer und anon dürfen nichts hochladen.
--   * Tabelle social_music: Titel, Datei (Pfad im Bucket), Quelle/Lizenz, aktiv, Reihenfolge.
--     RLS an, keine Policies → nur Service-Role (Edge Functions) und Dashboard lesen/schreiben.
--   * social_queue.music_track: welcher Track im Reel lief (Text, z. B. „Sunset Groove“).
-- Ändert keine bestehenden Zeilen. Idempotent (mehrfach ausführbar).
-- Abhängig von #34 (social_queue Reel-Spalten).
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('social-music', 'social-music', true, 20971520, array['audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/x-m4a', 'audio/aac'])
on conflict (id) do update
set public = true,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create table if not exists public.social_music (
  id bigint generated always as identity primary key,
  title text not null,
  file_path text not null,             -- Pfad im Bucket social-music, z. B. „sunset-groove.mp3“
  source text,                         -- Quelle, z. B. „Pixabay – Künstlername“
  license text,                        -- Lizenz, z. B. „Pixabay Content License“
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.social_music enable row level security;

alter table public.social_queue add column if not exists music_track text;

-- Prüfung (nur lesen): erwartet Bucket public=true, Tabelle mit RLS an, Spalte music_track vorhanden
select id, public, file_size_limit, allowed_mime_types from storage.buckets where id = 'social-music';
select relname, relrowsecurity from pg_class where relname = 'social_music';
select column_name from information_schema.columns where table_name = 'social_queue' and column_name = 'music_track';
