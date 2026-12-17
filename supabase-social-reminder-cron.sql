-- ============================================================================
-- #44  Social-Erinnerungen: pg_cron alle 5 Minuten (17.12.2026, Freigabe Frank)
-- ============================================================================
-- Zweck: pg_cron-Job `marcha-social-reminder` ruft alle 5 Minuten die Edge Function
--   `social-reminder` auf (WhatsApp über CallMeBot an Frank). Schlüssel zur Laufzeit aus dem Vault
--   (wie Planer/Runner, siehe #25/#30) – kein Secret in dieser Datei.
-- ERST ausführen, wenn `social-reminder` deployt ist (sonst 404 alle 5 Minuten, harmlos).
-- Ausschalten ohne SQL: Admin → Social → „🔔 Erinnerungen“ (social_planner_settings.reminders_enabled).
-- Ganz entfernen: select cron.unschedule('marcha-social-reminder');
-- Idempotent. Abhängig von #25 (Vault-Secret marcha_social_runner_secret) und #43.
-- ============================================================================

do $$
declare
  job_id bigint;
begin
  select jobid into job_id from cron.job where jobname = 'marcha-social-reminder';
  if job_id is not null then
    perform cron.unschedule(job_id);
  end if;
  perform cron.schedule(
    'marcha-social-reminder',
    '*/5 * * * *',
    $cmd$
  select net.http_post(
    url := 'https://dwyhpirtbjfmohcnhdak.supabase.co/functions/v1/social-reminder',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-marcha-social-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'marcha_social_runner_secret')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  );
$cmd$
  );
end $$;

-- Prüfung (nur lesen):
-- select jobname, schedule, active from cron.job where jobname = 'marcha-social-reminder';
-- select status_code, created from net._http_response order by created desc limit 5;
