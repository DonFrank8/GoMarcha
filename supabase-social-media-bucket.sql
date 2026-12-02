-- ============================================================================
-- #35  Speicher-Bucket für Reel-Videos (2.12.2026, Freigabe Frank)
-- ============================================================================
-- Zweck: Der Bucket event-images nimmt nur Bilder bis 10 MB an. Die Reel-Videos aus
-- scripts/social-media (GitHub Action) brauchen einen eigenen öffentlichen Bucket.
--   * öffentlich lesbar (Postiz lädt das Video von dort, Admin zeigt es an)
--   * nur MP4-Videos und JPG-Bilder, max. 50 MB je Datei
--   * Hochladen nur über signierte Upload-Adressen der Edge Function social-week-planner
--     (Service Role) – keine neuen Rechte für angemeldete oder anonyme Nutzer (keine Policies).
-- Ändert nichts an event-images. Idempotent.
-- Abhängig von #34.
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('social-media', 'social-media', true, 52428800, array['video/mp4', 'image/jpeg'])
on conflict (id) do nothing;

-- Prüfung (nur lesen): erwartet 1 Zeile, public = true
select id, public, file_size_limit, allowed_mime_types from storage.buckets where id = 'social-media';
