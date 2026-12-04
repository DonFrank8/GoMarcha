-- #38 Bezahlkunden: Event-Nummer im Kundenportal (4.12.2026, Freigabe Frank: Reichweite für Marcha)
-- Abhängigkeit: #37 supabase-kunden-postplan.sql
--
-- Zweck: marcha_client_kit(token) liefert pro Paket zusätzlich `event_id`. Damit kann das Portal
-- (kit.html) für Stories den Link zur Event-Seite auf gomarcha.com kopieren (Link-Sticker).
-- Pakete ohne Event (event_id null) bekommen im Portal den Link zur Startseite.
--
-- Sonst unverändert gegenüber #37: gleiche Berechtigungen, gleiche Filter, keine Kontaktdaten,
-- keine Zahlungen. Die Event-Nummer ist ohnehin öffentlich (gomarcha.com/e/<id>).
-- Idempotent: kann gefahrlos mehrfach ausgeführt werden.

create or replace function public.marcha_client_kit(p_token uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with t as (select (now() at time zone 'Europe/Madrid')::date as today),
  c as (
    select id, name, venue_name, venue_instagram, post_plan,
           (not paused and paid_until is not null and paid_until >= (select today from t)) as active
      from public.marcha_clients
     where kit_token = p_token
  )
  select case
    when not exists (select 1 from c) then null
    else jsonb_build_object(
      'today', (select today from t),
      'client', (select jsonb_build_object('name', name, 'venue_name', venue_name,
                                           'venue_instagram', venue_instagram, 'active', active) from c),
      'plan', case when (select active from c) then (select post_plan from c) else '[]'::jsonb end,
      'items', case when (select active from c) then coalesce((
        select jsonb_agg(jsonb_build_object(
                 'id', k.id, 'event_id', k.event_id, 'title', k.title, 'event_date', k.event_date, 'event_time', k.event_time,
                 'post_url', k.post_url, 'story_url', k.story_url,
                 'caption_es', k.caption_es, 'caption_en', k.caption_en,
                 'posted', coalesce((select jsonb_object_agg(p.slot, p.posted_at)
                                       from public.marcha_client_kit_posts p where p.kit_id = k.id), '{}'::jsonb))
               order by k.event_date nulls last, k.id)
          from public.marcha_client_kits k
         where k.client_id = (select id from c)
           and k.status = 'approved'
           and (k.event_date is null or k.event_date >= (select today from t) - 30)
      ), '[]'::jsonb) else '[]'::jsonb end
    )
  end;
$$;
revoke all on function public.marcha_client_kit(uuid) from public;
grant execute on function public.marcha_client_kit(uuid) to anon, authenticated;

-- Prüfen:
-- select public.marcha_client_kit('00000000-0000-0000-0000-000000000000');   -- NULL
