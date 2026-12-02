-- ============================================================================
-- #34  Bilderstrecke + Reel für Sammelposts (2.12.2026, Freigabe Frank)
-- ============================================================================
-- Zweck: Der Wochenplaner plant zusätzlich ein Freitags-Reel (post_stage 'reel'). Bilderstrecke
-- (Do „Planes de finde“) und Video werden außerhalb von Supabase erzeugt (GitHub Action,
-- scripts/social-media/) und hier eingetragen:
--   * media_urls        Bilder der Bilderstrecke (öffentliche URLs im Bucket event-images/social-media/)
--   * video_url         Reel-Video (MP4)
--   * media_refs        für welche Events die Medien erzeugt wurden (ändert der Planer die Auswahl,
--                       passen sie nicht mehr → neu erzeugen; der Versender nutzt nur passende Medien)
--   * media_rendered_at Zeitpunkt der Erzeugung, media_error letzte Fehlermeldung
-- Ändert keine bestehenden Zeilen (neue Spalten sind leer). Idempotent.
-- Abhängig von #6, #29.
-- ============================================================================

alter table public.social_queue add column if not exists media_urls text[];
alter table public.social_queue add column if not exists video_url text;
alter table public.social_queue add column if not exists media_refs text;
alter table public.social_queue add column if not exists media_rendered_at timestamptz;
alter table public.social_queue add column if not exists media_error text;

-- post_stage zusätzlich 'reel' erlauben (bisherige Werte unverändert, NOT VALID wie in #29)
alter table public.social_queue drop constraint if exists social_queue_post_stage_check;
alter table public.social_queue add constraint social_queue_post_stage_check check (
  post_stage is null or post_stage = any (array[
    'early_reminder','tomorrow','last_call','event_day','collection','story','reel'
  ]::text[])
) not valid;

comment on column public.social_queue.media_urls is 'Bilderstrecke (Karussell) – öffentliche Bild-URLs, erzeugt von scripts/social-media.';
comment on column public.social_queue.video_url is 'Reel-Video (MP4), erzeugt von scripts/social-media.';
comment on column public.social_queue.media_refs is 'Event-Kennungen, für die media_urls/video_url erzeugt wurden.';

-- Prüfung (nur lesen): erwartet 5 Zeilen
select column_name, data_type from information_schema.columns
where table_schema = 'public' and table_name = 'social_queue'
  and column_name in ('media_urls','video_url','media_refs','media_rendered_at','media_error');
