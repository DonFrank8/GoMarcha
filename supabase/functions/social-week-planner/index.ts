import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { type Ev, mondayOf, addDays, planWeek, todayIn, type SlotPlan, type Occ } from "./plan.ts";
import { reconcile, type QueueRow } from "./reconcile.ts";

/**
 * social-week-planner — Wochenplan für Social Posts auf dem Server (16.11.2026, Rat + Freigabe Frank)
 *
 * Plant diese und nächste Woche (Mo „La semana en la Costa“, Mi Highlight, Do „Planes de finde“,
 * Sa Highlight) und hält offene Entwürfe aktuell, bis sie freigegeben/übergeben sind.
 * Löst den Planer im Admin-Browser ab (läuft dann auch ohne geöffneten Admin, z. B. per pg_cron).
 *
 * Sicherheit:
 *   - Zugriff nur mit Header x-marcha-social-secret (= MARCHA_SOCIAL_RUNNER_SECRET) oder als Admin
 *     (app_metadata.role = 'admin', nie user_metadata).
 *   - Testmodus (dry_run): rechnet nur und schreibt NICHTS. Aktiv, solange in social_planner_settings
 *     dry_run = true ist ODER der Aufruf dry_run: true schickt ODER die SQL #29 noch fehlt.
 *   - Not-Aus: social_planner_settings.paused = true → tut nichts.
 *   - Eingefrorene Einträge (freigegeben, an Postiz übergeben, von Hand bearbeitet) werden nie verändert.
 *   - Pro Platz höchstens ein Eintrag (slot_key, eindeutiger Index aus SQL #29).
 *
 * Body (optional): { dry_run?: boolean, weeks?: 1|2 }
 * Antwort: Plan pro Platz (Aktion, Hauptevent, Anzahl Events), fehlende Events in eingefrorenen Posts,
 *          Events nur für Story/Website.
 * Secrets: MARCHA_SOCIAL_RUNNER_SECRET. Standard: SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY.
 * Optional: MARCHA_EVENT_TIMEZONE (Standard Europe/Madrid), MARCHA_DEFAULT_SOCIAL_IMAGE_URL.
 */

const DEFAULT_IMAGE = "https://gomarcha.com/assets/social-preview-es.jpg";
const EVENT_COLS = [
  "id", "name", "title_es", "artist_name", "genre", "event_date", "event_time", "location_name", "city",
  "image_url", "price_text", "featured", "is_featured", "promoted", "status", "is_recurring", "original_event_id",
  "recurrence_type", "recurrence_weekday", "recurrence_day_of_month", "recurrence_start_date", "recurrence_end_date",
  "recurring_social_opt_out",
].join(",");
const QUEUE_COLS_FULL =
  "id,slot_key,status,event_id,collection_event_ids,occurrence_date,caption,caption_template_id,admin_confirmed_at,scheduled_at,post_stage,image_url,postiz_response";
const QUEUE_COLS_LEGACY =
  "id,status,event_id,caption,caption_template_id,admin_confirmed_at,scheduled_at,post_stage,image_url,postiz_response";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-marcha-social-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body, null, 2), { status, headers: { "Content-Type": "application/json", ...CORS } });
}
function slog(event: string, data: Record<string, unknown> = {}) {
  console.log(JSON.stringify({ fn: "social-week-planner", event, ...data }));
}

async function isAdminRequest(req: Request, base: string): Promise<boolean> {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
  const anon = Deno.env.get("SUPABASE_ANON_KEY") || "";
  if (!token || token.split(".").length !== 3 || !base || !anon) return false;
  const res = await fetch(`${base}/auth/v1/user`, { headers: { apikey: anon, Authorization: `Bearer ${token}` } });
  if (!res.ok) return false;
  const user = await res.json().catch(() => null);
  return user?.app_metadata?.role === "admin";
}

function rowFromPlan(plan: SlotPlan): Record<string, unknown> {
  const members = plan.members.map((m) => m.ref);
  const isCollection = plan.type !== "single"; // Sammelpost oder Reel
  const stage = plan.type === "reel" ? "reel" : isCollection ? "collection" : "early_reminder";
  return {
    event_id: plan.main.id,
    platform: "instagram",
    platforms: ["instagram", "facebook"],
    status: "pending",
    scheduled_at: plan.scheduled_at,
    slot_key: plan.slot_key,
    title: plan.title,
    caption: plan.caption,
    hashtags: plan.hashtags,
    cta_text: null,
    image_url: plan.image_url,
    resolved_image_url: plan.image_url,
    event_date: plan.main.ymd,
    occurrence_date: plan.main.ymd,
    location_name: String(plan.main.ev?.location_name || "").trim() || null,
    city: String(plan.main.ev?.city || "").trim() || null,
    retry_count: 0,
    post_stage: stage,
    collection_event_ids: isCollection ? members : null,
    postiz_response: {
      _marcha_admin: { hashtags: plan.hashtags, cta_text: "", style_mode: "natural" },
      post_stage: stage,
      ...(plan.media ? { _marcha_media: plan.media } : {}),
      _marcha_planner: { slot_key: plan.slot_key, source: "social-week-planner" },
      ...(isCollection ? { _marcha_collection_event_ids: members, _marcha_fb_caption: plan.caption_fb } : {}),
    },
  };
}

// ── Bilderstrecke / Reel (2.12.2026): Aufträge für scripts/social-media (GitHub Action) ─────────────
// Medien werden außerhalb erzeugt (ffmpeg). Ablauf: media_jobs → je Datei media_upload_url (signierte
// Upload-Adresse im Bucket event-images/social-media/) → media_done. Nur mit Secret oder als Admin.
const MEDIA_VERSION = "v1";
const MEDIA_EVENT_COLS = "id,name,artist_name,genre,event_date,event_time,location_name,city,image_url";

/** Kennung der Event-Auswahl eines Eintrags – ändert der Planer die Auswahl, passen die Medien nicht mehr. */
// deno-lint-ignore no-explicit-any
export function mediaKey(row: Record<string, any>): string {
  const members = Array.isArray(row?.collection_event_ids) ? row.collection_event_ids.map(String).sort() : [];
  return `${MEDIA_VERSION}|${row?.event_id ?? ""}@${row?.occurrence_date ?? ""}|${members.join(",")}`;
}

/** Story-Platz zur Bilderstrecke: slot_key "<Tag>:story:9" (1–3 nutzt der Story-Agent). Ersetzt nur offene Entwürfe. */
const COLLECTION_STORY_INDEX = 9;
const COLLECTION_STORY_DELAY_MS = 30 * 60_000;
async function upsertCollectionStory(
  rest: (path: string, init?: RequestInit) => Promise<Response>,
  // deno-lint-ignore no-explicit-any
  post: Record<string, any>,
  imageUrl: string,
): Promise<Record<string, unknown>> {
  const at = new Date(Date.parse(String(post.scheduled_at)) + COLLECTION_STORY_DELAY_MS);
  if (!Number.isFinite(at.getTime()) || at.getTime() < Date.now() + 5 * 60_000) return { ok: false, reason: "zu spät" };
  const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).format(at);
  const slotKey = `${ymd}:story:${COLLECTION_STORY_INDEX}`;
  const title = `Story: ${String(post.title || "Planes de finde")}`.slice(0, 200);
  const fields = {
    event_id: null,
    platform: "instagram",
    platforms: ["instagram"],
    scheduled_at: at.toISOString(),
    slot_key: slotKey,
    title,
    caption: "",
    image_url: imageUrl,
    resolved_image_url: imageUrl,
    post_stage: "story",
    occurrence_date: ymd,
    event_date: ymd,
    postiz_response: { _marcha_story: { source_image: imageUrl, collection_queue_id: String(post.id) } },
    updated_at: new Date().toISOString(),
  };
  const exRes = await rest(`social_queue?select=id,status,admin_confirmed_at&slot_key=eq.${encodeURIComponent(slotKey)}&status=neq.skipped`);
  const existing = exRes.ok ? (await exRes.json())?.[0] : null;
  if (existing) {
    if (!["pending", "draft"].includes(String(existing.status)) || existing.admin_confirmed_at) {
      return { ok: false, reason: "schon freigegeben", queue_id: existing.id };
    }
    const r = await rest(`social_queue?id=eq.${existing.id}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify(fields) });
    slog("collection_story", { action: "replace", queue_id: existing.id, slot_key: slotKey, ok: r.ok });
    return { ok: r.ok, action: "replaced", queue_id: existing.id };
  }
  const r = await rest("social_queue", {
    method: "POST", headers: { Prefer: "return=representation" },
    body: JSON.stringify({ ...fields, status: "pending", retry_count: 0 }),
  });
  const created = r.ok ? (await r.json())?.[0] : null;
  slog("collection_story", { action: "insert", queue_id: created?.id, slot_key: slotKey, ok: r.ok });
  return { ok: r.ok, action: "created", queue_id: created?.id ?? null };
}

// ── Musik für Reels (17.12.2026, Freigabe Frank, SQL #42) ──────────────────────────────────────────
// Aktive Tracks aus social_music (Bucket social-music). Rotierend: nächster Track nach dem zuletzt
// benutzten (social_queue.music_track), nie zweimal hintereinander derselbe (bei ≥ 2 Tracks).
// Fehlt die Tabelle oder gibt es keinen aktiven Track → keine Musik (Reel stumm wie bisher).
type MusicTrack = { title: string; url: string };

async function loadMusicPicker(
  rest: (path: string, init?: RequestInit) => Promise<Response>,
  base: string,
): Promise<{ enabled: boolean; pick: (current?: string | null) => MusicTrack | null }> {
  const none = { enabled: false, pick: () => null };
  try {
    const tRes = await rest("social_music?select=title,file_path&active=is.true&order=sort_order.asc,id.asc");
    if (!tRes.ok) return none;
    const tracks = ((await tRes.json()) as { title: string; file_path: string }[])
      .filter((t) => String(t.title || "").trim() && String(t.file_path || "").trim())
      .map((t) => ({
        title: String(t.title).trim().slice(0, 200),
        url: `${base}/storage/v1/object/public/social-music/${String(t.file_path).trim().replace(/^\/+/, "").split("/").map(encodeURIComponent).join("/")}`,
      }));
    if (!tracks.length) return none;
    const lRes = await rest("social_queue?select=music_track&music_track=not.is.null&order=media_rendered_at.desc.nullslast&limit=1");
    let last = lRes.ok ? String((await lRes.json())?.[0]?.music_track || "") : "";
    const pick = (current?: string | null) => {
      // Neu-Rendern desselben Reels (z. B. Event-Auswahl geändert): gleichen Track behalten, falls noch aktiv
      const keep = current ? tracks.find((t) => t.title === current) : undefined;
      if (keep) return keep;
      const i = tracks.findIndex((t) => t.title === last);
      const next = tracks[(i + 1) % tracks.length];
      last = next.title;
      return next;
    };
    return { enabled: true, pick };
  } catch (err) {
    slog("music_pick_failed", { error: String((err as Error)?.message || err) });
    return none;
  }
}

// deno-lint-ignore no-explicit-any
async function handleMediaAction(body: any, base: string, service: string): Promise<Response> {
  const headers = { apikey: service, Authorization: `Bearer ${service}`, "Content-Type": "application/json" };
  const rest = (path: string, init: RequestInit = {}) =>
    fetch(`${base}/rest/v1/${path}`, { ...init, headers: { ...headers, ...(init.headers || {}) } });
  const publicPrefixes = ["event-images", "social-media"].map((b) => `${base}/storage/v1/object/public/${b}/social-media/`);
  const queueId = String(body?.queue_id || "").replace(/[^0-9a-f-]/gi, "");

  if (body.action === "media_jobs") {
    const nowIso = new Date().toISOString();
    const res = await rest(
      "social_queue?select=id,slot_key,status,event_id,occurrence_date,collection_event_ids,scheduled_at,media_refs,media_urls,postiz_response" +
        `&status=in.(pending,draft,ready_for_postiz)&post_stage=in.(collection,reel)&scheduled_at=gt.${nowIso}` +
        "&postiz_response->_marcha_media=not.is.null&order=scheduled_at.asc&limit=10",
    );
    if (!res.ok) return json({ error: `social_queue ${res.status}`, detail: (await res.text()).slice(0, 300) }, 500);
    // deno-lint-ignore no-explicit-any
    const rows = ((await res.json()) as any[]).filter((r) => body?.force === true || mediaKey(r) !== String(r.media_refs || ""));
    const ids = new Set<string>();
    for (const r of rows) {
      if (r.event_id) ids.add(String(r.event_id));
      for (const m of r.collection_event_ids || []) ids.add(String(m).split("::")[0]);
    }
    // deno-lint-ignore no-explicit-any
    const evById = new Map<string, any>();
    if (ids.size) {
      const evRes = await rest(`events?select=${MEDIA_EVENT_COLS}&id=in.(${[...ids].filter((x) => /^\d+$/.test(x)).join(",")})`);
      if (evRes.ok) for (const e of await evRes.json()) evById.set(String(e.id), e);
    }
    const item = (ref: string, fallbackYmd: string) => {
      const [id, occ] = ref.split("::");
      const e = evById.get(id);
      if (!e) return null;
      return {
        ref, name: String(e.artist_name || e.name || "").trim(), ymd: occ || fallbackYmd || String(e.event_date || "").slice(0, 10),
        time: String(e.event_time || "").slice(0, 5), venue: String(e.location_name || "").trim(), city: String(e.city || "").trim(),
        genre: String(e.genre || "").trim(), img: String(e.image_url || "").trim(),
      };
    };
    const jobs = rows.map((r) => {
      const media = r.postiz_response?._marcha_media || {};
      const items = [item(String(r.event_id), String(r.occurrence_date || "")), ...(r.collection_event_ids || []).map((m: string) => item(String(m), ""))]
        .filter(Boolean)
        // deno-lint-ignore no-explicit-any
        .sort((a: any, b: any) => `${a.ymd} ${a.time || "99"}`.localeCompare(`${b.ymd} ${b.time || "99"}`));
      return {
        queue_id: r.id, slot_key: r.slot_key, kind: media.kind, scope: media.scope, title: media.title, range: media.range,
        total: media.total, media_refs: mediaKey(r), items,
        // Eigenes Reel aus Bildern (17.12.2026): Diashow aus den hochgeladenen Bildern statt Event-Plakaten
        ...(String(r.slot_key || "").startsWith("manual:") && media.mode === "slideshow"
          ? { mode: "slideshow", images: (Array.isArray(r.media_urls) ? r.media_urls : []).map(String).filter((u: string) => /^https:\/\//i.test(u) && !/\.mp4(\?|$)/i.test(u)).slice(0, 10) }
          : {}),
      };
    });
    // Musik fürs Reel und (seit 19.12.2026) fürs Story-Video zur Bilderstrecke; die Bilder selbst bleiben ohne Ton
    const reelJobs = jobs.filter((j) => j.kind === "reel" || j.kind === "carousel");
    if (reelJobs.length) {
      const music = await loadMusicPicker(rest, base);
      if (music.enabled) {
        const curRes = await rest(`social_queue?select=id,music_track&id=in.(${reelJobs.map((j) => j.queue_id).join(",")})`);
        const cur = new Map<string, string>(
          curRes.ok ? ((await curRes.json()) as { id: string; music_track: string | null }[]).map((x) => [String(x.id), String(x.music_track || "")]) : [],
        );
        // deno-lint-ignore no-explicit-any
        for (const j of reelJobs as any[]) j.music = music.pick(cur.get(String(j.queue_id)) || null);
      }
    }
    return json({ jobs });
  }

  if (!queueId) return json({ error: "queue_id fehlt" }, 400);

  if (body.action === "media_upload_url") {
    const name = String(body?.name || "").replace(/[^a-z0-9._-]/gi, "").slice(0, 60);
    if (!/\.(jpg|mp4)$/i.test(name)) return json({ error: "name muss .jpg oder .mp4 sein" }, 400);
    // Bilder in event-images (nur Bilder ≤ 10 MB erlaubt), Videos im eigenen Bucket social-media (SQL #35)
    const bucket = /\.mp4$/i.test(name) ? "social-media" : "event-images";
    const path = `social-media/${queueId}/${Date.now()}-${name}`;
    const res = await fetch(`${base}/storage/v1/object/upload/sign/${bucket}/${path}`, { method: "POST", headers, body: "{}" });
    const out = await res.json().catch(() => ({}));
    if (!res.ok || !out?.url) return json({ error: `storage ${res.status}`, detail: out }, 502);
    return json({ upload_url: `${base}/storage/v1${out.url}`, public_url: `${base}/storage/v1/object/public/${bucket}/${path}` });
  }

  if (body.action === "media_done") {
    const urls = Array.isArray(body?.media_urls) ? body.media_urls.map(String) : null;
    const video = body?.video_url ? String(body.video_url) : null;
    if ([...(urls || []), ...(video ? [video] : [])].some((u) => !publicPrefixes.some((p) => u.startsWith(p)))) {
      return json({ error: "Nur Dateien aus event-images/ bzw. social-media/ (Ordner social-media/) erlaubt" }, 400);
    }
    const patch: Record<string, unknown> = {
      media_refs: String(body?.media_refs || ""),
      media_rendered_at: new Date().toISOString(),
      media_error: body?.error ? String(body.error).slice(0, 500) : null,
      updated_at: new Date().toISOString(),
    };
    if (urls) patch.media_urls = urls;
    if (video) patch.video_url = video;
    // Musik (SQL #42): nur mitschicken, wenn ein Track lief – sonst bleibt die Spalte unberührt
    if ((video || body?.story_url) && body?.music_track) patch.music_track = String(body.music_track).slice(0, 200);
    const res = await rest(`social_queue?id=eq.${queueId}&status=in.(pending,draft,ready_for_postiz)`, {
      method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify(patch),
    });
    const rows = res.ok ? await res.json() : [];
    slog("media_done", { queue_id: queueId, ok: res.ok, updated: rows.length, images: urls?.length ?? 0, video: Boolean(video) });
    // Story zur Bilderstrecke bzw. zum Reel (10.12.2026, Freigabe Frank): Entwurf 30 Min. nach dem Post, Freigabe im Admin.
    let story: Record<string, unknown> | null = null;
    // Reel (Fr): das fertige Video wird zusätzlich als Story-Entwurf angelegt (10.12.2026, Freigabe Frank)
    const storyUrl = body?.story_url ? String(body.story_url) : (video && String(rows?.[0]?.post_stage || "") === "reel" ? video : "");
    // Eigenes Reel (manual:…): kein automatischer Story-Entwurf
    const isManual = String(rows?.[0]?.slot_key || "").startsWith("manual:");
    if (res.ok && rows.length === 1 && !isManual && storyUrl && publicPrefixes.some((p) => storyUrl.startsWith(p))) {
      story = await upsertCollectionStory(rest, rows[0], storyUrl);
    }
    return json({ ok: res.ok && rows.length === 1, updated: rows.length, story }, res.ok ? 200 : 502);
  }
  return json({ error: "unbekannte Aktion" }, 400);
}

const describe = (o: Occ) => ({ ref: o.ref, name: String(o.ev?.name || ""), date: o.ymd, time: o.time || null });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const base = Deno.env.get("SUPABASE_URL") || "";
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  if (!base || !service) return json({ error: "Missing configuration" }, 500);

  const secret = Deno.env.get("MARCHA_SOCIAL_RUNNER_SECRET") || "";
  const hasSecret = Boolean(secret) && (req.headers.get("x-marcha-social-secret") || "") === secret;
  if (!hasSecret && !(await isAdminRequest(req, base))) return json({ error: "Unauthorized" }, 401);

  // deno-lint-ignore no-explicit-any
  const body: any = await req.json().catch(() => ({}));
  if (typeof body?.action === "string" && body.action.startsWith("media_")) {
    return await handleMediaAction(body, base, service);
  }
  const tz = Deno.env.get("MARCHA_EVENT_TIMEZONE") || "Europe/Madrid";
  const fallbackImage = Deno.env.get("MARCHA_DEFAULT_SOCIAL_IMAGE_URL") || DEFAULT_IMAGE;
  const headers = { apikey: service, Authorization: `Bearer ${service}`, "Content-Type": "application/json" };
  const rest = (path: string, init: RequestInit = {}) =>
    fetch(`${base}/rest/v1/${path}`, { ...init, headers: { ...headers, ...(init.headers || {}) } });

  // ── Einstellungen (Not-Aus / Testmodus) ──────────────────────────────────────
  let settings = { paused: false, require_approval: true, dry_run: true, schema_ready: false };
  const sRes = await rest("social_planner_settings?select=paused,require_approval,dry_run&id=eq.1");
  if (sRes.ok) {
    const s = (await sRes.json())?.[0];
    if (s) settings = { paused: s.paused === true, require_approval: s.require_approval !== false, dry_run: s.dry_run !== false, schema_ready: true };
  }
  if (settings.paused) {
    slog("paused");
    return json({ paused: true, message: "Not-Aus ist an – der Planer tut nichts." });
  }
  const dryRun = !settings.schema_ready || settings.dry_run || body?.dry_run === true;

  // ── Zeitraum ────────────────────────────────────────────────────────────────
  const nowMs = Date.now();
  const weeks = Number(body?.weeks) === 1 ? 1 : 2;
  const monday0 = mondayOf(todayIn(tz, nowMs));
  const mondays = Array.from({ length: weeks }, (_, i) => addDays(monday0, 7 * i));
  const rangeEnd = addDays(monday0, 7 * weeks);

  // ── Events ──────────────────────────────────────────────────────────────────
  const evRes = await rest(
    `events?select=${EVENT_COLS}&status=eq.approved&archived_at=is.null` +
      `&or=(is_recurring.eq.true,and(event_date.gte.${monday0},event_date.lt.${rangeEnd}))`,
  );
  if (!evRes.ok) return json({ error: `events ${evRes.status}`, detail: (await evRes.text()).slice(0, 300) }, 500);
  const events = (await evRes.json()) as Ev[];

  // ── Vorhandene Einträge im Zeitraum (± 1 Tag Puffer) ────────────────────────
  const fromIso = new Date(Date.parse(`${monday0}T00:00:00Z`) - 86400000).toISOString();
  const toIso = new Date(Date.parse(`${rangeEnd}T00:00:00Z`) + 86400000).toISOString();
  const qFilter = `&status=neq.skipped&scheduled_at=gte.${fromIso}&scheduled_at=lt.${toIso}&order=scheduled_at.asc`;
  let qRes = await rest(`social_queue?select=${QUEUE_COLS_FULL}${qFilter}`);
  if (!qRes.ok) qRes = await rest(`social_queue?select=${QUEUE_COLS_LEGACY}${qFilter}`); // SQL #29 fehlt noch
  if (!qRes.ok) return json({ error: `social_queue ${qRes.status}` }, 500);
  const rows = (await qRes.json()) as QueueRow[];

  const lastImgRes = await rest(
    `social_queue?select=image_url&post_stage=eq.collection&status=neq.skipped&scheduled_at=lt.${new Date(nowMs).toISOString()}&order=scheduled_at.desc&limit=1`,
  );
  let lastCollectionImage = lastImgRes.ok ? String((await lastImgRes.json())?.[0]?.image_url || "") : "";

  // ── Planen ──────────────────────────────────────────────────────────────────
  const preferMain: Record<string, string> = {};
  for (const r of rows) if (r.slot_key && r.post_stage !== "collection" && r.post_stage !== "reel" && r.event_id) preferMain[r.slot_key] = String(r.event_id);

  const plans: SlotPlan[] = [];
  const slotTimes: Record<string, string> = {};
  const occs: Occ[] = [];
  for (const monday of mondays) {
    const w = planWeek(events, monday, { tz, nowMs, lastCollectionImage, fallbackImage, preferMain });
    plans.push(...w.slots);
    Object.assign(slotTimes, w.slotTimes);
    occs.push(...w.occurrences);
    const lastCol = w.slots.filter((s) => s.type !== "single").pop();
    if (lastCol) lastCollectionImage = lastCol.image_url;
  }
  const result = reconcile(plans, slotTimes, rows, occs);

  // ── Schreiben (nur ohne Testmodus) ──────────────────────────────────────────
  const written: Array<Record<string, unknown>> = [];
  const aiQueueIds: string[] = [];
  if (!dryRun) {
    for (const a of result.actions) {
      try {
        if (a.kind === "insert") {
          const res = await rest("social_queue", {
            method: "POST",
            headers: { Prefer: "return=representation" },
            body: JSON.stringify(rowFromPlan(a.plan)),
          });
          const ok = res.ok;
          const created = ok ? (await res.json())?.[0] : null;
          if (created?.id && a.plan.type === "single") aiQueueIds.push(String(created.id));
          written.push({ slot_key: a.plan.slot_key, action: "insert", ok, status: res.status, detail: ok ? undefined : (await res.text()).slice(0, 200) });
        } else if (a.kind === "update") {
          const patch: Record<string, unknown> = { ...rowFromPlan(a.plan), updated_at: new Date().toISOString() };
          delete patch.status;
          delete patch.retry_count;
          // Art gewechselt (z. B. Bilderstrecke → Reel, 19.12.2026): alte Medien verwerfen, damit neu gerendert wird
          if (String(a.row?.post_stage || "") !== String(patch.post_stage || "")) {
            patch.media_refs = null;
            patch.media_urls = null;
            patch.video_url = null;
          }
          if (a.plan.type === "single" && !a.mainChanged) {
            // gleiches Highlight: KI-Text behalten, nur Bild/Daten auffrischen
            delete patch.caption;
            delete patch.hashtags;
          } else if (a.plan.type === "single") {
            patch.caption_template_id = null; // neues Event → KI schreibt den Text neu
          }
          // nur ändern, solange der Eintrag noch offen ist (Schutz gegen gleichzeitige Freigabe)
          const res = await rest(
            `social_queue?id=eq.${a.row.id}&status=in.(pending,draft)&admin_confirmed_at=is.null`,
            { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify(patch) },
          );
          if (res.ok && a.plan.type === "single" && a.mainChanged) aiQueueIds.push(String(a.row.id));
          written.push({ slot_key: a.plan.slot_key, action: "update", ok: res.ok, status: res.status });
        } else if (a.kind === "empty") {
          const res = await rest(
            `social_queue?id=eq.${a.row.id}&status=in.(pending,draft)&admin_confirmed_at=is.null`,
            {
              method: "PATCH",
              headers: { Prefer: "return=minimal" },
              body: JSON.stringify({ status: "skipped", last_error: "planner:no_events", updated_at: new Date().toISOString() }),
            },
          );
          written.push({ slot_key: a.slot_key, action: "skip_empty", ok: res.ok, status: res.status });
        }
      } catch (err) {
        written.push({ action: a.kind, ok: false, error: String((err as Error)?.message || err) });
      }
    }
    // KI-Text für neue/geänderte Highlights (wie im Admin: social-caption-ai, mode "queue")
    if (aiQueueIds.length && secret) {
      try {
        const aiRes = await fetch(`${base}/functions/v1/social-caption-ai`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-marcha-social-secret": secret, Authorization: `Bearer ${service}` },
          body: JSON.stringify({ mode: "queue", queue_ids: aiQueueIds }),
        });
        slog("ai_caption_queue", { ok: aiRes.ok, status: aiRes.status, ids: aiQueueIds });
      } catch (err) {
        slog("ai_caption_queue_error", { error: String((err as Error)?.message || err) });
      }
    }
  }

  // ── Bericht ─────────────────────────────────────────────────────────────────
  const report = result.actions.map((a) => {
    if (a.kind === "frozen") {
      return { slot_key: a.slot_key, action: "frozen", status: a.row.status, queue_id: a.row.id, missing_events: a.missing };
    }
    if (a.kind === "empty") return { slot_key: a.slot_key, action: "empty", queue_id: a.row.id };
    const p = a.plan;
    return {
      slot_key: p.slot_key,
      action: a.kind,
      scheduled_at: p.scheduled_at,
      type: p.type,
      main: describe(p.main),
      events: 1 + p.members.length,
      members: p.members.map(describe),
      image_url: p.image_url,
      ...(body?.with_captions ? { caption: p.caption, hashtags: p.hashtags } : {}),
    };
  });
  slog("run", {
    dry_run: dryRun, weeks, events: occs.length, slots: report.length,
    uncovered: result.uncovered.length, written: written.length,
  });
  return json({
    dry_run: dryRun,
    schema_ready: settings.schema_ready,
    require_approval: settings.require_approval,
    timezone: tz,
    weeks: mondays,
    occurrences: occs.length,
    slots: report,
    story_only: result.uncovered.map(describe),
    written,
  });
});
