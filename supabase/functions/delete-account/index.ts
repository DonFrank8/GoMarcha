import "jsr:@supabase/functions-js/edge-runtime.d.ts";

/**
 * delete-account — Supabase Edge Function (13.12.2026)
 *
 * Ein angemeldeter Veranstalter löscht sein eigenes Konto (Pflicht für den App Store,
 * Apple-Regel 5.1.1(v)). Aufruf aus veranstalter.js mit dem Login-Token des Nutzers.
 *
 * Ablauf (mit Service-Role, damit der Trigger marcha_events_guard nicht blockiert):
 *   1. Token prüfen → Konto-ID. Admin-/Supervisor-Konten werden abgelehnt (Schutz vor Versehen).
 *   2. Events des Veranstalters bleiben online (Entscheidung Frank 13.12.), aber ohne
 *      Verknüpfung und ohne persönliche Daten: organizer_id, contact_email, submitted_by → null.
 *   3. Login löschen (Auth-Admin-API) → Profil in public.organizers wird per ON DELETE CASCADE gelöscht.
 *
 * Secrets: nur die Standardwerte SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY.
 */

const ALLOWED_ORIGINS = new Set([
  "https://www.gomarcha.com",
  "https://gomarcha.com",
]);

function cors(req: Request): Record<string, string> {
  const origin = req.headers.get("origin") || "";
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGINS.has(origin) ? origin : "https://www.gomarcha.com",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

function json(req: Request, status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors(req), "Content-Type": "application/json" },
  });
}

function slog(event: string, data?: Record<string, unknown>): void {
  console.log(JSON.stringify({ fn: "delete-account", event, ...data }));
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, 405, { error: "method_not_allowed" });

  const base = Deno.env.get("SUPABASE_URL") || "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  if (!base || !serviceKey) return json(req, 500, { error: "not_configured" });

  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!token) return json(req, 401, { error: "not_signed_in" });

  // 1. Wer ruft auf?
  const userRes = await fetch(`${base}/auth/v1/user`, {
    headers: { apikey: serviceKey, Authorization: `Bearer ${token}` },
  });
  if (!userRes.ok) return json(req, 401, { error: "not_signed_in" });
  const user = await userRes.json();
  const userId = typeof user?.id === "string" ? user.id : "";
  if (!userId) return json(req, 401, { error: "not_signed_in" });

  const meta = user?.app_metadata || {};
  if (meta.role === "admin" || meta.supervisor === true) {
    slog("refused_admin", { userId });
    return json(req, 403, { error: "admin_account" });
  }

  const service = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    "Content-Type": "application/json",
  };

  // 2. Events bleiben online, persönliche Daten raus.
  const evRes = await fetch(
    `${base}/rest/v1/events?organizer_id=eq.${encodeURIComponent(userId)}`,
    {
      method: "PATCH",
      headers: { ...service, Prefer: "return=minimal" },
      body: JSON.stringify({ organizer_id: null, contact_email: null, submitted_by: null }),
    },
  );
  if (!evRes.ok) {
    slog("events_update_failed", { userId, status: evRes.status, body: await evRes.text() });
    return json(req, 500, { error: "delete_failed" });
  }

  // 3. Login löschen (Profil folgt per Cascade).
  const delRes = await fetch(`${base}/auth/v1/admin/users/${encodeURIComponent(userId)}`, {
    method: "DELETE",
    headers: service,
  });
  if (!delRes.ok) {
    slog("user_delete_failed", { userId, status: delRes.status, body: await delRes.text() });
    return json(req, 500, { error: "delete_failed" });
  }

  slog("account_deleted", { userId });
  return json(req, 200, { ok: true });
});
