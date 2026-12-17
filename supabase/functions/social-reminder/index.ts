import "jsr:@supabase/functions-js/edge-runtime.d.ts";

/**
 * social-reminder — Erinnerung an Frank, wenn etwas zu posten oder freizugeben ist (17.12.2026, Freigabe Frank)
 *
 * Läuft alle 5 Minuten per pg_cron (SQL #44). Pro Eintrag in social_queue genau EINE Nachricht
 * (plus optional eine Vorab-Nachricht), geschützt über die Spalten reminded_at / prereminded_at (SQL #43):
 *   1. Vorab:   status = 'manual', Zeitpunkt in den nächsten 15 Min.            → „⏰ in 15 Min. selbst posten“
 *   2. Fällig:  status = 'manual', Zeitpunkt erreicht (höchstens 24 h alt)      → „📲 jetzt selbst posten“
 *   3. Freigabe: status pending/draft, nicht freigegeben, Wochenplan-Eintrag,
 *               Zeitpunkt in den nächsten 3 Std. (danach verfällt er sonst)     → „✅ wartet auf deine Freigabe“
 * Inhalt: Titel, Uhrzeit (Madrid), Typ (Reel/Post/Story), Direktlink admin.html#social-<id>.
 *
 * Kanal: Push über ntfy (Standard, Entscheidung Frank 17.12.), optional zusätzlich WhatsApp über CallMeBot
 * oder Telegram: REMINDER_CHANNEL = kommagetrennt, z. B. "ntfy" oder "ntfy,callmebot".
 * Eine Erinnerung gilt als verschickt, wenn mindestens ein Kanal geklappt hat.
 * Ein/Aus: social_planner_settings.reminders_enabled (Admin → Social → „🔔 Erinnerungen“).
 *
 * Zugriff nur mit Header x-marcha-social-secret (= MARCHA_SOCIAL_RUNNER_SECRET), wie Planer/Versender.
 * Body (optional): { test?: true }      → schickt nur eine Testnachricht (auch wenn ausgeschaltet)
 *                  { dry_run?: true }   → zeigt, was verschickt würde; schickt und ändert nichts
 *
 * Secrets: MARCHA_SOCIAL_RUNNER_SECRET, NTFY_TOPIC (geheimer Kanalname, den Frank in der ntfy-App abonniert).
 * Optional: NTFY_TOKEN (Zugangsschlüssel eines ntfy-Kontos, tk_…; nötig, weil ntfy.sh ohne Konto pro
 *           Absender-IP zählt und die geteilten Supabase-IPs das Tageslimit oft schon erreicht haben),
 *           NTFY_SERVER (https://ntfy.sh), REMINDER_CHANNEL (ntfy|callmebot|telegram, kommagetrennt),
 *           CALLMEBOT_PHONE, CALLMEBOT_APIKEY, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID,
 *           MARCHA_REMINDER_PRE_MINUTES (15), MARCHA_REMINDER_APPROVAL_HOURS (3),
 *           MARCHA_ADMIN_URL (https://www.gomarcha.com/admin.html), MARCHA_EVENT_TIMEZONE (Europe/Madrid).
 * Standard: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.
 */

type Row = {
  id: string;
  title: string | null;
  status: string;
  post_stage: string | null;
  slot_key: string | null;
  scheduled_at: string;
};

type Kind = "pre" | "due" | "approval";

const MAX_PER_RUN = 6;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

function slog(event: string, data: Record<string, unknown> = {}) {
  console.log(JSON.stringify({ fn: "social-reminder", event, ...data }));
}

function typeLabel(r: Row): string {
  if (r.post_stage === "story" || String(r.slot_key || "").includes(":story")) return "Story";
  if (r.post_stage === "reel") return "Reel";
  return "Post";
}

function whenLabel(iso: string, tz: string): string {
  return new Intl.DateTimeFormat("de-DE", {
    timeZone: tz, weekday: "short", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit",
  }).format(new Date(iso));
}

type Msg = { title: string; body: string; url: string };

function message(kind: Kind, r: Row, tz: string, adminUrl: string): Msg {
  const head = kind === "pre"
    ? "⏰ Marcha: in Kürze selbst posten"
    : kind === "due"
    ? "📲 Marcha: jetzt selbst posten"
    : "✅ Marcha: wartet auf deine Freigabe";
  const title = String(r.title || "").trim() || "(ohne Titel)";
  const tail = kind === "approval" ? "\nOhne Freigabe geht er nicht raus." : "";
  const url = `${adminUrl}#social-${r.id}`;
  return { title: head, body: `${title}\n🕓 ${whenLabel(r.scheduled_at, tz)} · ${typeLabel(r)}${tail}`, url };
}

const asText = (m: Msg) => `${m.title}\n${m.body}\n👉 ${m.url}`;

async function send(m: Msg): Promise<{ ok: boolean; detail: string }> {
  const channels = (Deno.env.get("REMINDER_CHANNEL") || "ntfy").split(",").map((c) => c.trim().toLowerCase()).filter(Boolean);
  const out = await Promise.all(channels.map((c) => sendVia(c, m)));
  return { ok: out.some((o) => o.ok), detail: out.map((o) => o.detail).join(" | ") };
}

async function sendVia(channel: string, m: Msg): Promise<{ ok: boolean; detail: string }> {
  const text = asText(m);
  try {
    if (channel === "ntfy") {
      const topic = Deno.env.get("NTFY_TOPIC") || "";
      if (!topic) return { ok: false, detail: "ntfy_not_configured" };
      const server = (Deno.env.get("NTFY_SERVER") || "https://ntfy.sh").replace(/\/+$/, "");
      const token = Deno.env.get("NTFY_TOKEN") || "";
      const res = await fetch(server, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ topic, title: m.title, message: m.body, click: m.url, priority: 4, tags: ["calendar"] }),
      });
      const body = (await res.text()).slice(0, 160);
      return { ok: res.ok, detail: `ntfy_${res.status}${res.ok ? "" : `:${body}`}` };
    }
    if (channel === "telegram") {
      const token = Deno.env.get("TELEGRAM_BOT_TOKEN") || "";
      const chat = Deno.env.get("TELEGRAM_CHAT_ID") || "";
      if (!token || !chat) return { ok: false, detail: "telegram_not_configured" };
      const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chat, text, disable_web_page_preview: true }),
      });
      const body = (await res.text()).slice(0, 200);
      return { ok: res.ok, detail: `telegram_${res.status}:${res.ok ? "ok" : body}` };
    }
    const phone = Deno.env.get("CALLMEBOT_PHONE") || "";
    const apikey = Deno.env.get("CALLMEBOT_APIKEY") || "";
    if (!phone || !apikey) return { ok: false, detail: "callmebot_not_configured" };
    const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(phone)}` +
      `&text=${encodeURIComponent(text)}&apikey=${encodeURIComponent(apikey)}`;
    const res = await fetch(url);
    const body = (await res.text()).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    // CallMeBot antwortet auch bei Fehlern oft mit 200 – deshalb den Text prüfen.
    const ok = res.ok && /queued|sent/i.test(body) && !/error|invalid/i.test(body);
    return { ok, detail: `callmebot_${res.status}:${body.slice(0, 160)}` };
  } catch (err) {
    return { ok: false, detail: `exception:${String((err as Error)?.message || err).slice(0, 160)}` };
  }
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const base = Deno.env.get("SUPABASE_URL") || "";
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const secret = Deno.env.get("MARCHA_SOCIAL_RUNNER_SECRET") || "";
  if (!base || !service) return json({ error: "Missing configuration" }, 500);
  if (!secret || (req.headers.get("x-marcha-social-secret") || "") !== secret) return json({ error: "Unauthorized" }, 401);

  // deno-lint-ignore no-explicit-any
  const body: any = await req.json().catch(() => ({}));
  const tz = Deno.env.get("MARCHA_EVENT_TIMEZONE") || "Europe/Madrid";
  const adminUrl = Deno.env.get("MARCHA_ADMIN_URL") || "https://www.gomarcha.com/admin.html";
  const preMin = Number.parseFloat(Deno.env.get("MARCHA_REMINDER_PRE_MINUTES") || "15") || 15;
  const approvalH = Number.parseFloat(Deno.env.get("MARCHA_REMINDER_APPROVAL_HOURS") || "3") || 3;

  if (body?.test === true) {
    const r = await send({ title: "🔔 Marcha: Testnachricht", body: "So sehen deine Erinnerungen aus. Antippen öffnet den Admin. Ein-/Ausschalten: Admin → Social → „🔔 Erinnerungen“.", url: adminUrl });
    slog("test", r);
    return json({ test: true, ...r }, r.ok ? 200 : 502);
  }

  const headers = { apikey: service, Authorization: `Bearer ${service}`, "Content-Type": "application/json" };
  const rest = (path: string, init: RequestInit = {}) =>
    fetch(`${base}/rest/v1/${path}`, { ...init, headers: { ...headers, ...(init.headers || {}) } });

  const sRes = await rest("social_planner_settings?select=reminders_enabled&id=eq.1");
  if (!sRes.ok) return json({ error: "settings_unavailable", detail: (await sRes.text()).slice(0, 200) }, 500);
  const enabled = (await sRes.json())?.[0]?.reminders_enabled !== false;
  if (!enabled && !body?.dry_run) return json({ enabled: false, sent: 0 });

  const now = Date.now();
  const iso = (ms: number) => new Date(ms).toISOString();
  const cols = "select=id,title,status,post_stage,slot_key,scheduled_at";
  const queries: [Kind, string][] = [
    ["due", `social_queue?${cols}&status=eq.manual&reminded_at=is.null&scheduled_at=lte.${iso(now)}&scheduled_at=gt.${iso(now - 24 * 3600e3)}&order=scheduled_at`],
    ["pre", `social_queue?${cols}&status=eq.manual&reminded_at=is.null&prereminded_at=is.null&scheduled_at=gt.${iso(now)}&scheduled_at=lte.${iso(now + preMin * 60e3)}&order=scheduled_at`],
    ["approval", `social_queue?${cols}&status=in.(pending,draft)&admin_confirmed_at=is.null&slot_key=not.is.null&reminded_at=is.null&scheduled_at=gt.${iso(now)}&scheduled_at=lte.${iso(now + approvalH * 3600e3)}&order=scheduled_at`],
  ];

  const todo: { kind: Kind; row: Row }[] = [];
  for (const [kind, q] of queries) {
    const res = await rest(q);
    if (!res.ok) return json({ error: `query_${kind}`, detail: (await res.text()).slice(0, 200) }, 500);
    for (const row of (await res.json()) as Row[]) todo.push({ kind, row });
  }

  if (body?.dry_run) {
    return json({ dry_run: true, enabled, would_send: todo.map((t) => ({ kind: t.kind, id: t.row.id, ...message(t.kind, t.row, tz, adminUrl) })) });
  }

  const results: Record<string, unknown>[] = [];
  for (const { kind, row } of todo.slice(0, MAX_PER_RUN)) {
    const col = kind === "pre" ? "prereminded_at" : "reminded_at";
    // Erst markieren (nur wenn noch leer) – so kann ein paralleler Lauf nicht doppelt senden.
    const claim = await rest(`social_queue?id=eq.${row.id}&${col}=is.null`, {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ [col]: new Date().toISOString() }),
    });
    const claimed = claim.ok ? ((await claim.json()) as unknown[]).length > 0 : false;
    if (!claimed) {
      results.push({ id: row.id, kind, skipped: "already_claimed" });
      continue;
    }
    const r = await send(message(kind, row, tz, adminUrl));
    if (!r.ok) {
      // Zurücksetzen → nächster Lauf (in 5 Min.) versucht es erneut.
      await rest(`social_queue?id=eq.${row.id}`, { method: "PATCH", body: JSON.stringify({ [col]: null }) });
    }
    results.push({ id: row.id, kind, ...r });
    slog("reminder", { queue_id: row.id, kind, ok: r.ok, detail: r.detail });
    // CallMeBot mag keine schnellen Serien
    await new Promise((ok) => setTimeout(ok, 1500));
  }
  return json({ enabled, found: todo.length, sent: results.filter((r) => r.ok).length, results });
});
