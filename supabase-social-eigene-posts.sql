-- ============================================================================
-- #41  Eigene Posts mit Bild/Video im Admin (14.12.2026, Freigabe Frank: „Video wichtig für Reichweite“)
-- ============================================================================
-- Zweck: Im Admin („Social → Diese Woche“ → „➕ Eigener Post“) kann ein Admin selbst ein Bild,
-- mehrere Bilder oder ein Video hochladen und als Post, Reel oder Story einplanen.
--   * Bucket social-media: max. 80 MB je Datei (so viel lädt der Versender zu Postiz),
--     zusätzlich PNG erlaubt (bisher nur MP4 + JPG).
--   * Hochladen/Ersetzen/Löschen NUR für Admins (marcha_auth_is_admin(), d. h. app_metadata.role = 'admin')
--     und NUR im Ordner social-media/manual/. Anonyme und normale angemeldete Nutzer bekommen keine Rechte.
--   * Lesen bleibt wie bisher öffentlich (Bucket ist public – Postiz lädt die Datei von dort).
-- Ändert keine Zeilen in social_queue und nichts an event-images. Idempotent (mehrfach ausführbar).
-- Abhängig von #35 (Bucket social-media) und #14 (marcha_auth_is_admin).
-- ============================================================================

update storage.buckets
set
  file_size_limit = 83886080, -- 80 MB
  allowed_mime_types = array['video/mp4', 'image/jpeg', 'image/png']
where id = 'social-media';

drop policy if exists "Admins upload manual social media" on storage.objects;
create policy "Admins upload manual social media"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'social-media'
  and (storage.foldername(name))[1] = 'manual'
  and lower(coalesce(storage.extension(name), '')) in ('mp4', 'jpg', 'jpeg', 'png')
  and public.marcha_auth_is_admin()
);

drop policy if exists "Admins update manual social media" on storage.objects;
create policy "Admins update manual social media"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'social-media'
  and (storage.foldername(name))[1] = 'manual'
  and public.marcha_auth_is_admin()
)
with check (
  bucket_id = 'social-media'
  and (storage.foldername(name))[1] = 'manual'
  and public.marcha_auth_is_admin()
);

drop policy if exists "Admins delete manual social media" on storage.objects;
create policy "Admins delete manual social media"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'social-media'
  and (storage.foldername(name))[1] = 'manual'
  and public.marcha_auth_is_admin()
);

-- Prüfung (nur lesen): erwartet 1 Zeile mit 83886080 und 3 Dateiarten, danach 3 Policies
select id, public, file_size_limit, allowed_mime_types from storage.buckets where id = 'social-media';
select policyname, cmd, roles from pg_policies
where schemaname = 'storage' and tablename = 'objects' and policyname like '%manual social media%';
