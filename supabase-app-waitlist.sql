-- ============================================================================
-- #40  Warteliste für die App (14.12.2026, Auftrag Frank „Reichweite“)
-- ============================================================================
-- Zweck: Besucher hinterlassen auf gomarcha.com/app ihre E-Mail („Avísame cuando salga la app“).
--   Tabelle public.app_waitlist (email, language, source, created_at, consent_at).
--   * Jeder (auch ohne Login) darf EINTRAGEN – nur mit gültiger E-Mail und Datenschutz-Häkchen.
--   * LESEN, ändern, löschen nur Admins (marcha_auth_is_admin(), app_metadata.role = 'admin').
--   * Doppelte E-Mails (Groß/Klein egal) werden von der Datenbank abgelehnt (Fehler 23505);
--     die Seite zeigt dann „Ya estás en la lista“.
-- Ändert keine bestehenden Tabellen. Idempotent (kann mehrfach ausgeführt werden).
-- Abhängig von: public.marcha_auth_is_admin() (#14 supabase-admin-role-hardening.sql).
-- ============================================================================

create table if not exists public.app_waitlist (
  id          bigint generated always as identity primary key,
  email       text        not null,
  language    text        not null default 'es',
  source      text,
  consent_at  timestamptz not null default now(),
  created_at  timestamptz not null default now(),
  constraint app_waitlist_email_format check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(email) <= 254),
  constraint app_waitlist_language check (language in ('es', 'en', 'de')),
  constraint app_waitlist_source_len check (source is null or length(source) <= 64)
);

create unique index if not exists app_waitlist_email_unique on public.app_waitlist (lower(email));

alter table public.app_waitlist enable row level security;

-- Eintragen: jeder (anon + angemeldet). Kein Lesen → niemand kann fremde Adressen sehen.
drop policy if exists "Waitlist insert anyone" on public.app_waitlist;
create policy "Waitlist insert anyone" on public.app_waitlist
  for insert to anon, authenticated
  with check (true);

-- Lesen / Löschen: nur Admin.
drop policy if exists "Waitlist admin read" on public.app_waitlist;
create policy "Waitlist admin read" on public.app_waitlist
  for select to authenticated
  using (public.marcha_auth_is_admin());

drop policy if exists "Waitlist admin delete" on public.app_waitlist;
create policy "Waitlist admin delete" on public.app_waitlist
  for delete to authenticated
  using (public.marcha_auth_is_admin());

-- Rechte auf Spaltenebene: anon darf nur diese Spalten schreiben (id/created_at/consent_at setzt die DB).
revoke all on public.app_waitlist from anon, authenticated;
grant insert (email, language, source) on public.app_waitlist to anon, authenticated;
grant select, delete on public.app_waitlist to authenticated;

comment on table public.app_waitlist is 'Warteliste „Avísame cuando salga la app“ (gomarcha.com/app). Lesen nur Admin.';

-- Prüfung (nur lesen): erwartet rls = true und 3 Policies
select relrowsecurity as rls,
       (select count(*) from pg_policies where schemaname = 'public' and tablename = 'app_waitlist') as policies
from pg_class where oid = 'public.app_waitlist'::regclass;
