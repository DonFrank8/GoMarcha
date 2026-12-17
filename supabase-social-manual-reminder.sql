-- ============================================================================
-- #43  Social: Modus „nur manuell“ + Erinnerungen (17.12.2026, Freigabe Frank)
-- ============================================================================
-- Zweck:
--   * Neuer Status `manual` in social_queue: Frank postet den Eintrag SELBST (z. B. Reel mit
--     Instagram-Musik). Der Versender (`social-queue-runner`) nimmt nur pending/failed/ready_for_postiz,
--     der Wochenplaner behandelt alles außer pending/draft als „eingefroren“ und das automatische
--     Verfallen („not_approved“) greift nur bei pending/draft → `manual` geht NIE an Postiz.
--     Im Admin: „✔️ Als gepostet markieren“ setzt status = 'posted'.
--   * Spalten `reminded_at` / `prereminded_at`: Edge Function `social-reminder` schickt pro Eintrag
--     genau eine Erinnerung (bzw. eine Vorab-Erinnerung) – Schutz gegen Doppelversand.
--   * Schalter `social_planner_settings.reminders_enabled` (Standard an) – im Admin umschaltbar.
-- Ändert keine bestehenden Zeilen (außer der Standardwert der neuen Spalte). Idempotent.
-- Rückgängig: Einträge mit status 'manual' vorher auf 'skipped' setzen, dann Check ohne 'manual' neu anlegen.
-- Abhängig von #6 (social_queue), #29 (social_planner_settings).
-- ============================================================================

alter table public.social_queue drop constraint if exists social_queue_status_check;
alter table public.social_queue add constraint social_queue_status_check
  check (status = any (array[
    'pending', 'draft', 'ready_for_postiz', 'processing', 'sent_to_postiz',
    'posted', 'failed', 'skipped', 'manual'
  ]::text[]));

alter table public.social_queue add column if not exists reminded_at timestamptz;
alter table public.social_queue add column if not exists prereminded_at timestamptz;

alter table public.social_planner_settings
  add column if not exists reminders_enabled boolean not null default true;

-- Prüfungen (nur lesen):
-- select pg_get_constraintdef(oid) from pg_constraint where conname = 'social_queue_status_check';
-- select column_name from information_schema.columns where table_name = 'social_queue' and column_name like '%reminded_at';
-- select reminders_enabled from public.social_planner_settings where id = 1;
