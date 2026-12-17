/*
 * Marcha Admin – „Social → Diese Woche“ (16.11.2026, Rat + Freigabe Frank)
 *
 * Eigene Datei, damit admin.js nicht weiter wächst. Zeigt oben im Bereich „Social“ alle Posts
 * und Stories des Wochenplans (diese + nächste Woche) mit Freigabe an EINEM Ort:
 *   ✅ Freigeben     → Eintrag „ready_for_postiz“ + Versender plant ihn in Postiz fest ein
 *                      (kein zweiter Klick in Postiz)
 *   ✏️ Text ändern   → Text speichern (caption_template_id „manual“, KI überschreibt nicht mehr)
 *   🔄 Neu berechnen → Wochenplaner neu rechnen lassen (bzw. Postiz-Entwurf erneuern)
 *   ↩︎ Zurückziehen  → aus Postiz löschen, Eintrag „skipped“
 *   🛑 Not-Aus       → social_planner_settings.paused (Planer + Versender stoppen)
 *   ➕ Eigener Post  → eigenes Bild/Bilder/Video hochladen (Bucket social-media/manual/, nur Admins, SQL #41)
 *                      und als Post, Reel oder Story einplanen (slot_key „manual:…“, 14.12.2026)
 * ⚠️ Hinweis an freigegebenen Posts, wenn seitdem neue Events dazugekommen sind (Button „Neu anlegen“).
 * Darunter: Events, die diese/nächste Woche in keinem Post stehen (nur Story/Website).
 * Rechte: nur angemeldete Admins (RLS + Admin-Prüfung in den Edge Functions). Kein Secret im Browser.
 */
(function () {
  "use strict";

  const SUPABASE_URL = "https://dwyhpirtbjfmohcnhdak.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable__H_WNdy1NIfoQbQfyNILKQ_Qb8wQfgn";
  const TZ = "Europe/Madrid";
  const SLOT_LABEL = {
    mon_collection: "Sammelpost „La semana en la Costa“",
    tue_highlight: "Highlight (Dienstag)",
    wed_highlight: "Highlight (Mittwoch)",
    thu_collection: "Bilderstrecke „Planes de finde“",
    fri_reel: "🎬 Reel „Este finde en la Costa“",
    sat_highlight: "Highlight (Samstag)",
    sun_collection: "Sammelpost „Domingo en la Costa“",
    story: "Story „Hoy en la Costa“"
  };

  let client = null;
  let busy = false;
  let loadedOnce = false;

  function getClient() {
    if (!client) client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    return client;
  }
  const $ = (id) => document.getElementById(id);

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (v === null || v === undefined || v === false) return;
      if (k === "text") node.textContent = v;
      else if (k === "class") node.className = v;
      else node.setAttribute(k, v);
    });
    (children || []).forEach((c) => c && node.append(c));
    return node;
  }

  function injectStyles() {
    if ($("adminSocialWeekStyles")) return;
    const style = el("style", { id: "adminSocialWeekStyles" });
    style.textContent = `
      .sw-head { display:flex; flex-wrap:wrap; gap:10px; align-items:center; justify-content:space-between; }
      .sw-kill { display:flex; gap:8px; align-items:center; font-weight:700; }
      .sw-kill.is-on { color:#ff8a8a; }
      .sw-day { margin:14px 0 6px; font-weight:800; opacity:.85; }
      .sw-card { display:grid; grid-template-columns:96px 1fr; gap:12px; padding:12px; border-radius:14px;
        border:1px solid rgba(148,163,184,.25); background:rgba(15,23,42,.45); margin-bottom:10px; }
      .sw-card img, .sw-card > video { width:96px; height:120px; object-fit:cover; border-radius:10px; background:#111; }
      .sw-card__title { font-weight:800; margin:0 0 2px; }
      .sw-card__meta { font-size:.85rem; opacity:.8; margin:0 0 6px; }
      .sw-card__events { font-size:.85rem; margin:0 0 6px; }
      .sw-status { display:inline-block; font-size:.78rem; font-weight:800; padding:2px 8px; border-radius:999px; margin-bottom:6px;
        border:1px solid rgba(148,163,184,.35); }
      .sw-status--wait { border-color:rgba(255,191,103,.6); color:#ffe6b8; }
      .sw-status--ok { border-color:rgba(67,216,163,.55); color:#d8fff0; }
      .sw-status--err { border-color:rgba(255,122,143,.66); color:#ffdce2; }
      .sw-actions { display:flex; flex-wrap:wrap; gap:6px; margin-top:6px; }
      .sw-actions button, .sw-actions a { font-size:.85rem; }
      .sw-card details { font-size:.85rem; }
      .sw-card textarea { width:100%; min-height:140px; box-sizing:border-box; font:inherit; font-size:14px; border-radius:10px; padding:8px; }
      .sw-missing { margin:6px 0; padding:8px 10px; border-radius:10px; border:1px solid rgba(255,191,103,.6); background:rgba(255,191,103,.12); font-size:.88rem; }
      .sw-missing p { margin:0 0 6px; }
      .sw-uncovered { margin-top:12px; font-size:.9rem; }
      .sw-new { margin:10px 0; padding:12px; border-radius:14px; border:1px solid rgba(148,163,184,.35); background:rgba(15,23,42,.55); display:grid; gap:8px; }
      .sw-new label { display:grid; gap:4px; font-size:.88rem; font-weight:700; }
      .sw-new input, .sw-new select, .sw-new textarea { font:inherit; font-size:15px; border-radius:10px; padding:8px; box-sizing:border-box; width:100%; }
      .sw-new textarea { min-height:140px; }
      .sw-new__row { display:flex; flex-wrap:wrap; gap:10px; }
      .sw-new__row > label { flex:1 1 140px; }
      .sw-new__checks { display:flex; gap:14px; font-weight:700; font-size:.9rem; }
      .sw-new__checks label { display:flex; gap:6px; align-items:center; }
      .sw-new__checks input { width:auto; }
      .sw-new__hint { font-size:.82rem; opacity:.8; margin:0; }
      .sw-media { display:flex; gap:4px; overflow-x:auto; margin:4px 0 6px; }
      .sw-media img { width:48px; height:60px; object-fit:cover; border-radius:6px; flex:0 0 auto; }
      .sw-media-note { font-size:.85rem; margin:0 0 6px; opacity:.9; }
      @media (max-width:560px){ .sw-card { grid-template-columns:72px 1fr; } .sw-card img, .sw-card > video { width:72px; height:90px; } }
    `;
    document.head.append(style);
  }

  function ensureContainer() {
    const view = $("adminViewSocial");
    if (!view) return null;
    let box = $("adminSocialWeek");
    if (box) return box;
    injectStyles();
    box = el("div", { id: "adminSocialWeek", class: "card card--glass" });
    box.innerHTML = `
      <div class="sw-head">
        <div>
          <h2 class="admin-view__h">📅 Diese Woche</h2>
          <p class="card__intro">Alle Posts und Stories dieser und nächster Woche. Nur was du hier freigibst, geht raus – Postiz musst du nicht mehr öffnen.</p>
        </div>
        <div class="sw-actions">
          <button type="button" class="btn-pill btn-pill--hero" id="adminSocialWeekNew">➕ Eigener Post</button>
          <label class="sw-kill" id="adminSocialWeekKillLabel"><input type="checkbox" id="adminSocialWeekKill"> 🛑 Not-Aus</label>
          <label class="sw-kill" id="adminSocialWeekRemindLabel" title="WhatsApp-Erinnerung, wenn du etwas selbst posten oder freigeben musst"><input type="checkbox" id="adminSocialWeekRemind"> 🔔 Erinnerungen</label>
        </div>
      </div>
      <div id="adminSocialWeekNewBox"></div>
      <p id="adminSocialWeekFeedback" class="feedback" role="status" hidden></p>
      <div id="adminSocialWeekList"><p class="card__intro">Lade …</p></div>
      <div id="adminSocialWeekUncovered" class="sw-uncovered"></div>`;
    view.prepend(box);
    $("adminSocialWeekKill").addEventListener("change", (e) => setKill(e.target.checked));
    $("adminSocialWeekRemind").addEventListener("change", (e) => setReminders(e.target.checked));
    $("adminSocialWeekNew").addEventListener("click", () => toggleNewForm());
    return box;
  }

  function feedback(text, kind) {
    const f = $("adminSocialWeekFeedback");
    if (!f) return;
    f.hidden = !text;
    f.textContent = text || "";
    f.className = `feedback${kind ? ` is-${kind}` : ""}`;
  }

  async function token() {
    const { data } = await getClient().auth.getSession();
    return data?.session?.access_token || "";
  }

  async function callFn(name, body) {
    const t = await token();
    if (!t) throw new Error("Nicht angemeldet.");
    const res = await fetch(`${SUPABASE_URL}/functions/v1/${name}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${t}`, apikey: SUPABASE_ANON_KEY, "Content-Type": "application/json" },
      body: JSON.stringify(body || {})
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json?.error || json?.message || `HTTP ${res.status}`);
    return json;
  }

  // ── Datum ───────────────────────────────────────────────────────────────────
  function madridYmd(date) {
    return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
  }
  function mondayYmd() {
    const today = madridYmd(new Date());
    const d = new Date(`${today}T12:00:00Z`);
    const wd = d.getUTCDay();
    d.setUTCDate(d.getUTCDate() + (wd === 0 ? -6 : 1 - wd));
    return d.toISOString().slice(0, 10);
  }
  function dayLabel(iso) {
    return new Intl.DateTimeFormat("de-DE", { timeZone: TZ, weekday: "long", day: "numeric", month: "long" }).format(new Date(iso));
  }
  function timeLabel(iso) {
    return new Intl.DateTimeFormat("de-DE", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
  }

  // ── Status ──────────────────────────────────────────────────────────────────
  function statusOf(row) {
    const s = String(row.status || "");
    const mode = row.postiz_response?._marcha_postiz_mode;
    // Nur manuell (17.12.2026): Frank postet selbst – geht nie an Postiz
    if (s === "manual") {
      const due = Date.parse(row.scheduled_at) <= Date.now();
      return { text: due ? "📲 Jetzt fällig – bitte selbst in Instagram posten" : "📲 Selbst posten (geht NICHT automatisch raus)", cls: "wait", canEdit: true, manual: true };
    }
    if ((s === "pending" || s === "draft") && row.post_stage === "reel" && (isManual(row) ? !row.video_url : !(row.video_url && mediaOk(row)))) {
      return { text: "🎬 Video wird erstellt (stündlich) – danach freigeben", cls: "wait", canEdit: true };
    }
    if (s === "pending" || s === "draft") return { text: "⏳ wartet auf deine Freigabe", cls: "wait", canApprove: true, canEdit: true };
    if (s === "ready_for_postiz" || s === "processing") return { text: "🚀 freigegeben – wird eingeplant", cls: "ok" };
    if (s === "sent_to_postiz" && mode === "schedule") return { text: "✅ freigegeben – in Postiz eingeplant", cls: "ok" };
    if (s === "sent_to_postiz") return { text: "📝 noch Entwurf in Postiz – hier freigeben", cls: "wait", canApprove: Boolean(row.slot_key) && !String(row.slot_key).includes(":story") && !isManual(row) };
    if (s === "posted") return { text: "✔️ veröffentlicht", cls: "ok" };
    if (s === "failed") return { text: `⚠️ Fehler: ${String(row.last_error || "").slice(0, 80)}`, cls: "err", canApprove: Boolean(row.admin_confirmed_at) };
    return { text: s, cls: "" };
  }

  // Bilderstrecke / Reel (2.12.2026): Medien gelten nur, wenn sie zur aktuellen Event-Auswahl passen
  // (gleiche Formel wie social-week-planner mediaKey / social-queue-runner mediaKeyForRow).
  function mediaKey(row) {
    const members = Array.isArray(row.collection_event_ids) ? row.collection_event_ids.map(String).sort() : [];
    return `v1|${row.event_id ?? ""}@${row.occurrence_date ?? ""}|${members.join(",")}`;
  }
  function mediaOk(row) {
    return Boolean(row.media_refs) && row.media_refs === mediaKey(row);
  }
  function wantsMedia(row) {
    return Boolean(row.postiz_response?._marcha_media);
  }

  // Eigener Post (14.12.2026): im Admin von Hand angelegt, slot_key „manual:<Datum>:<Zufall>“
  function isManual(row) {
    return String(row.slot_key || "").startsWith("manual:");
  }
  const MANUAL_LABEL = { post: "✍️ Eigener Post", reel: "🎬 Eigenes Reel", story: "✍️ Eigene Story" };
  function manualKind(row) {
    return row.post_stage === "story" ? "story" : row.post_stage === "reel" ? "reel" : "post";
  }

  function slotKind(row) {
    const key = String(row.slot_key || "");
    if (row.post_stage === "story" || key.includes(":story")) return "story";
    return key.split(":")[1] || "";
  }

  // Story zur Bilderstrecke „Planes de finde“ (Wochenplaner, slot_key "<Tag>:story:9", 10.12.2026)
  function isCollectionStory(row) {
    return /:story:9$/.test(String(row.slot_key || "")) || Boolean(row.postiz_response?._marcha_story?.collection_queue_id);
  }

  function memberIds(row) {
    const ids = Array.isArray(row.collection_event_ids) ? row.collection_event_ids : [];
    return ids.map((x) => String(x).split("::")[0]);
  }

  // ── Laden ───────────────────────────────────────────────────────────────────
  async function load() {
    if (busy) return;
    const box = ensureContainer();
    if (!box) return;
    busy = true;
    try {
      const { data: s } = await getClient().auth.getSession();
      if (s?.session?.user?.app_metadata?.role !== "admin") {
        $("adminSocialWeekList").innerHTML = `<p class="card__intro">Nur für Admins.</p>`;
        return;
      }
      const monday = mondayYmd();
      const from = new Date(`${monday}T00:00:00Z`);
      from.setUTCDate(from.getUTCDate() - 1);
      const to = new Date(`${monday}T00:00:00Z`);
      to.setUTCDate(to.getUTCDate() + 15);

      const [settingsRes, rowsRes] = await Promise.all([
        getClient().from("social_planner_settings").select("*").eq("id", 1).maybeSingle(),
        getClient()
          .from("social_queue")
          .select("id,slot_key,status,post_stage,event_id,occurrence_date,collection_event_ids,scheduled_at,title,caption,hashtags,image_url,resolved_image_url,caption_template_id,admin_confirmed_at,last_error,postiz_response,media_urls,video_url,media_refs,media_error,music_track")
          .not("slot_key", "is", null)
          .neq("status", "skipped")
          .gte("scheduled_at", from.toISOString())
          .lt("scheduled_at", to.toISOString())
          .order("scheduled_at", { ascending: true })
      ]);
      if (rowsRes.error) throw rowsRes.error;
      const paused = settingsRes.data?.paused === true;
      $("adminSocialWeekKill").checked = paused;
      $("adminSocialWeekKillLabel").classList.toggle("is-on", paused);
      const remind = $("adminSocialWeekRemind");
      if (remind) {
        const hasCol = settingsRes.data && "reminders_enabled" in settingsRes.data;
        remind.checked = hasCol && settingsRes.data.reminders_enabled !== false;
        remind.disabled = !hasCol;
      }

      const rows = (rowsRes.data || []).filter((r) => r.status === "manual" || Date.parse(r.scheduled_at) > Date.now() - 6 * 3600 * 1000);
      const ids = new Set();
      rows.forEach((r) => { if (r.event_id) ids.add(String(r.event_id)); memberIds(r).forEach((m) => ids.add(m)); });
      let names = {};
      if (ids.size) {
        const { data: evs } = await getClient().from("events").select("id,name,event_time").in("id", [...ids].filter((x) => /^\d+$/.test(x)).map(Number));
        (evs || []).forEach((e) => { names[String(e.id)] = e.name; });
      }
      render(rows, names, paused);
      loadedOnce = true;
      focusFromHash();
      void loadUncovered();
    } catch (err) {
      feedback(`Konnte „Diese Woche“ nicht laden: ${err?.message || err}`, "error");
    } finally {
      busy = false;
    }
  }

  async function loadUncovered() {
    const target = $("adminSocialWeekUncovered");
    if (!target) return;
    try {
      const plan = await callFn("social-week-planner", { dry_run: true });
      void markMissing(Array.isArray(plan.slots) ? plan.slots : []);
      const list = Array.isArray(plan.story_only) ? plan.story_only : [];
      target.innerHTML = "";
      if (!list.length) {
        target.append(el("p", { class: "card__intro", text: "✅ Alle Events dieser und nächster Woche stehen in einem Post." }));
        return;
      }
      target.append(el("p", { class: "card__intro", text: "Nur Story / Website (in keinem Feed-Post):" }));
      const ul = el("ul");
      list.forEach((o) => {
        const d = new Intl.DateTimeFormat("de-DE", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" }).format(new Date(`${o.date}T12:00:00Z`));
        ul.append(el("li", { text: `${d}${o.time ? `, ${o.time}` : ""} – ${o.name}` }));
      });
      target.append(ul);
    } catch (err) {
      target.textContent = "";
    }
  }

  // Freigegebene (eingefrorene) Posts, in denen inzwischen neue Events fehlen (24.11.2026):
  // Der Planer meldet sie als „frozen“ mit missing_events. Hinweis + „Neu anlegen“ an der Karte.
  async function markMissing(slots) {
    const hits = slots.filter((s) => s && s.action === "frozen" && s.queue_id && Array.isArray(s.missing_events) && s.missing_events.length);
    if (!hits.length) return;
    const ids = [...new Set(hits.flatMap((s) => s.missing_events.map((r) => String(r).split("::")[0])).filter((x) => /^\d+$/.test(x)))];
    const names = {};
    if (ids.length) {
      const { data } = await getClient().from("events").select("id,name").in("id", ids.map(Number));
      (data || []).forEach((e) => { names[String(e.id)] = e.name; });
    }
    hits.forEach((s) => {
      const card = document.querySelector(`.sw-card[data-queue-id="${CSS.escape(String(s.queue_id))}"]`);
      const body = card?.children?.[1];
      // Nur noch nicht erschienene Posts (mind. 15 Min. Vorlauf) – „Neu anlegen“ löscht den Postiz-Eintrag.
      if (!(Date.parse(card?.dataset?.scheduledAt || "") > Date.now() + 15 * 60 * 1000)) return;
      if (!body || body.querySelector(".sw-missing")) return;
      const label = s.missing_events.map((r) => names[String(r).split("::")[0]] || `Event ${r}`).join(" · ");
      const n = s.missing_events.length;
      const box = el("div", { class: "sw-missing" }, [
        el("p", { text: `⚠️ ${n === 1 ? "1 neues Event fehlt" : `${n} neue Events fehlen`} in diesem Post (seit deiner Freigabe dazugekommen): ${label}` })
      ]);
      const b = el("button", { type: "button", class: "btn-pill btn-pill--hero", text: "🔄 Mit neuen Events neu anlegen" });
      b.addEventListener("click", () => run(b, async () => {
        if (!window.confirm("Post mit allen aktuellen Events neu anlegen?\nDer bisherige Postiz-Eintrag wird gelöscht, danach musst du den Post noch einmal freigeben.")) return "";
        await callFn("social-postiz-admin", { action: "refresh", queue_id: s.queue_id });
        return "Neu angelegt mit allen Events. Bitte jetzt noch einmal „Freigeben“ klicken.";
      }));
      box.append(b);
      body.insertBefore(box, body.querySelector(".sw-actions"));
    });
  }

  // ── Anzeige ─────────────────────────────────────────────────────────────────
  function render(rows, names, paused) {
    const list = $("adminSocialWeekList");
    list.innerHTML = "";
    if (paused) {
      list.append(el("p", { class: "feedback is-error", text: "🛑 Not-Aus ist an: Es wird nichts geplant und nichts verschickt." }));
    }
    if (!rows.length) {
      list.append(el("p", { class: "card__intro", text: "Für diese und nächste Woche sind noch keine Posts geplant." }));
      return;
    }
    let lastDay = "";
    rows.forEach((row) => {
      const day = dayLabel(row.scheduled_at);
      if (day !== lastDay) {
        list.append(el("div", { class: "sw-day", text: day }));
        lastDay = day;
      }
      list.append(renderCard(row, names));
    });
  }

  function renderCard(row, names) {
    const kind = slotKind(row);
    const st = statusOf(row);
    const img = String(row.image_url || row.resolved_image_url || "").trim();
    const eventNames = [row.event_id ? names[String(row.event_id)] : null, ...memberIds(row).map((id) => names[id])]
      .filter(Boolean);
    const body = el("div", {}, [
      el("p", { class: "sw-card__title", text: `${timeLabel(row.scheduled_at)} · ${row.status === "manual" && row.title ? `📲 ${row.title}` : isManual(row) ? MANUAL_LABEL[manualKind(row)] : isCollectionStory(row) ? `Story „${String(row.title || "Planes de finde").replace(/^Story:\s*/, "")}“ (zum Post)` : SLOT_LABEL[kind] || row.title || "Post"}` }),
      el("span", { class: `sw-status sw-status--${st.cls}`, text: st.text }),
      eventNames.length
        ? el("p", { class: "sw-card__events", text: `${eventNames.length === 1 ? "Event" : `${eventNames.length} Events`}: ${eventNames.join(" · ")}` })
        : el("p", { class: "sw-card__events", text: isManual(row) ? manualMediaLabel(row) : isCollectionStory(row) ? "Event-Plakate + gomarcha.com (Story zum Post)" : kind === "story" ? "Story über Marcha (kein Event)" : "" })
    ]);
    if (wantsMedia(row) && row.status !== "posted") body.append(renderMedia(row));
    if (kind !== "story" && row.caption) {
      const det = el("details", {}, [el("summary", { text: "Text ansehen" })]);
      det.append(el("pre", { style: "white-space:pre-wrap;font:inherit;margin:6px 0", text: `${row.caption}${row.hashtags ? `\n\n${row.hashtags}` : ""}` }));
      body.append(det);
    }
    const actions = el("div", { class: "sw-actions" });
    const btn = (label, cls, fn) => {
      const b = el("button", { type: "button", class: `btn-pill ${cls}`, text: label });
      b.addEventListener("click", () => run(b, fn));
      actions.append(b);
    };
    if (st.canApprove) btn("✅ Freigeben", "btn-pill--hero", () => approve(row));
    if (st.manual) {
      btn("📋 Caption kopieren", "btn-pill--hero", () => copyCaption(row));
      const media = String(row.video_url || row.image_url || "").trim();
      if (/^https:\/\//i.test(media)) {
        const ext = /\.mp4(\?|$)/i.test(media) ? "mp4" : /\.png(\?|$)/i.test(media) ? "png" : "jpg";
        actions.append(el("a", { class: "btn-pill btn-pill--soft", href: `${media.split("?")[0]}?download=marcha-${String(row.scheduled_at || "").slice(0, 10)}.${ext}`, text: "⬇️ Herunterladen" }));
      }
      btn("✔️ Als gepostet markieren", "btn-pill--soft", () => markPosted(row));
    }
    // Eigener Post, noch nicht freigegeben: kann auf „selbst posten“ umgestellt werden
    if (isManual(row) && ["pending", "draft"].includes(row.status)) btn("📲 Selbst posten statt Postiz", "btn-pill--soft", () => setManual(row));
    if (st.canEdit && kind !== "story") btn("✏️ Text ändern", "btn-pill--soft", () => editText(row, body));
    if (st.canEdit && !st.manual && kind !== "story" && (isManual(row) || row.post_stage === "reel")) btn("🔍 Probelauf", "btn-pill--soft", () => dryRun(row));
    const canva = row.postiz_response?._marcha_story?.canva_url;
    if (canva) actions.append(el("a", { class: "btn-pill btn-pill--soft", href: canva, target: "_blank", rel: "noopener", text: "🎨 In Canva ansehen" }));
    // Story herunterladen (10.12.2026): zum Ansehen in groß oder zum Posten von Hand (Link-Sticker, Markierungen)
    if (kind === "story" && /^https:\/\//i.test(img)) {
      actions.append(el("a", { class: "btn-pill btn-pill--soft", href: img, target: "_blank", rel: "noopener", text: "🔍 Groß ansehen" }));
      const ext = /\.mp4(\?|$)/i.test(img) ? "mp4" : "jpg";
      actions.append(el("a", { class: "btn-pill btn-pill--soft", href: `${img.split("?")[0]}?download=marcha-story-${String(row.occurrence_date || "").slice(0, 10) || "marcha"}.${ext}`, text: "⬇️ Story herunterladen" }));
    }
    if (kind !== "story" && !isManual(row) && ["pending", "draft", "sent_to_postiz"].includes(row.status)) {
      btn("🔄 Neu berechnen", "btn-pill--soft", () => recompute(row));
    }
    if (row.status !== "posted") btn("↩︎ Zurückziehen", "btn-pill--soft btn-pill--danger", () => withdraw(row));
    body.append(actions);
    // Story als Video (10.12.2026): Vorschau als stummes Video statt Bild
    const thumb = !img ? el("div")
      : /\.mp4(\?|$)/i.test(img) ? el("video", { src: img, muted: "", playsinline: "", preload: "metadata", controls: "" })
      : el("img", { src: img, alt: "", loading: "lazy" });
    return el("div", { class: "sw-card", "data-queue-id": row.id, "data-scheduled-at": row.scheduled_at || "" }, [thumb, body]);
  }

  function manualMediaLabel(row) {
    const urls = Array.isArray(row.media_urls) ? row.media_urls : [];
    if (row.post_stage === "reel" && urls.length && !urls.some((u) => /\.mp4(\?|$)/i.test(String(u)))) {
      return `🖼️ ${urls.length} eigene Bilder → Reel mit Musik${row.video_url ? "" : " (Video wird erstellt)"}`;
    }
    if (row.video_url || urls.some((u) => /\.mp4(\?|$)/i.test(String(u)))) return "🎬 Eigenes Video";
    return urls.length > 1 ? `🖼️ ${urls.length} eigene Bilder (Bilderstrecke)` : "🖼️ Eigenes Bild";
  }

  function renderMedia(row) {
    const box = el("div");
    const ok = mediaOk(row);
    if (row.post_stage === "reel") {
      if (row.video_url && (ok || isManual(row))) {
        box.append(el("p", { class: "sw-media-note", text: row.music_track ? `🎬 Video ist fertig – Musik: 🎵 ${row.music_track}` : "🎬 Video ist fertig (ohne Musik – Musik kannst du beim Posten in der Instagram-App wählen)." }));
        const links = el("div", { class: "sw-actions" });
        links.append(el("a", { class: "btn-pill btn-pill--soft", href: row.video_url, target: "_blank", rel: "noopener", text: "▶️ Video ansehen" }));
        links.append(el("a", { class: "btn-pill btn-pill--soft", href: `${row.video_url}?download=marcha-reel.mp4`, text: "⬇️ Video herunterladen" }));
        box.append(links);
      } else {
        box.append(el("p", { class: "sw-media-note", text: row.media_error ? `⚠️ Video-Fehler: ${String(row.media_error).slice(0, 120)}` : "⏳ Das Video wird automatisch erstellt (spätestens in einer Stunde)." }));
      }
      return box;
    }
    const urls = Array.isArray(row.media_urls) ? row.media_urls : [];
    if (ok && urls.length) {
      box.append(el("p", { class: "sw-media-note", text: `🖼️ Bilderstrecke mit ${urls.length} Bildern:` }));
      const strip = el("div", { class: "sw-media" });
      urls.forEach((u) => {
        const a = el("a", { href: u, target: "_blank", rel: "noopener" }, [el("img", { src: u, alt: "", loading: "lazy" })]);
        strip.append(a);
      });
      box.append(strip);
    } else {
      box.append(el("p", { class: "sw-media-note", text: row.media_error ? `⚠️ Bilderstrecke-Fehler: ${String(row.media_error).slice(0, 120)} – es geht dann ein Einzelbild raus.` : "⏳ Bilderstrecke wird erstellt (stündlich). Gibst du vorher frei, geht ein Einzelbild raus." }));
    }
    return box;
  }

  // ── Eigener Post (14.12.2026) ─────────────────────────────────────────────────
  const MAX_VIDEO_MB = 80;
  const MAX_IMAGE_MB = 10;

  // Datum + Uhrzeit in Madrid → Zeitpunkt (UTC), auch über Sommer-/Winterzeit hinweg
  function madridToIso(ymd, hm) {
    const [y, mo, d] = ymd.split("-").map(Number);
    const [h, mi] = hm.split(":").map(Number);
    const guess = Date.UTC(y, mo - 1, d, h, mi);
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-US", { timeZone: TZ, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
        .formatToParts(new Date(guess)).map((p) => [p.type, p.value])
    );
    const asMadrid = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute);
    return new Date(guess - (asMadrid - guess)).toISOString();
  }

  function toggleNewForm() {
    const box = $("adminSocialWeekNewBox");
    if (!box) return;
    if (box.firstChild) { box.innerHTML = ""; return; }
    const form = el("div", { class: "sw-new" });
    form.innerHTML = `
      <p class="card__intro" style="margin:0">Eigenes Bild oder Video hochladen und einplanen. Es geht erst raus, wenn du danach unten auf „✅ Freigeben“ klickst.</p>
      <div class="sw-new__row">
        <label>Art
          <select id="swNewKind">
            <option value="reel">🎬 Reel (Video oder 2–10 Bilder mit Musik, beste Reichweite)</option>
            <option value="post">🖼️ Post (Bild, Bilderstrecke oder Video)</option>
            <option value="story">📱 Story (Instagram, 1 Bild oder Video)</option>
          </select>
        </label>
        <label>Tag<input type="date" id="swNewDate"></label>
        <label>Uhrzeit (Spanien)<input type="time" id="swNewTime" value="19:00"></label>
      </div>
      <div class="sw-new__checks" id="swNewPlatforms">
        <label><input type="checkbox" id="swNewIg" checked> Instagram</label>
        <label><input type="checkbox" id="swNewFb" checked> Facebook</label>
      </div>
      <label>Datei(en)
        <input type="file" id="swNewFiles" accept="video/mp4,image/jpeg,image/png" multiple>
      </label>
      <p class="sw-new__hint" id="swNewHint"></p>
      <label id="swNewTextLabel">Text (Spanisch, mit Hashtags)
        <textarea id="swNewText" placeholder="Texto del post …"></textarea>
      </label>
      <div class="sw-actions">
        <button type="button" class="btn-pill btn-pill--hero" id="swNewSave">💾 Einplanen (wartet auf Freigabe)</button>
        <button type="button" class="btn-pill btn-pill--soft" id="swNewCancel">Abbrechen</button>
      </div>`;
    box.append(form);
    const tomorrow = new Date(Date.now() + 86400000);
    $("swNewDate").value = madridYmd(tomorrow);
    const syncKind = () => {
      const kind = $("swNewKind").value;
      const story = kind === "story";
      $("swNewTextLabel").hidden = story;
      $("swNewFb").disabled = story;
      if (story) $("swNewFb").checked = false;
      $("swNewFiles").multiple = kind === "post" || kind === "reel";
      $("swNewFiles").accept = "video/mp4,image/jpeg,image/png";
      $("swNewHint").textContent = kind === "reel"
        ? `Ein Video als MP4 (Hochformat 9:16, bis ${MAX_VIDEO_MB} MB; iPhone .mov bitte als MP4 exportieren) – oder 2–10 Bilder (JPG/PNG): daraus wird automatisch ein Reel mit Musik (dauert bis zu 1 Std., daher mindestens 2 Std. im Voraus einplanen).`
        : kind === "story"
          ? `Ein Bild (JPG/PNG, bis ${MAX_IMAGE_MB} MB) oder ein Video (MP4, bis ${MAX_VIDEO_MB} MB), Hochformat 9:16. Stories gehen nur auf Instagram.`
          : `Ein Video (MP4) oder 1–10 Bilder (JPG/PNG, je bis ${MAX_IMAGE_MB} MB) – mehrere Bilder werden eine Bilderstrecke.`;
    };
    $("swNewKind").addEventListener("change", syncKind);
    syncKind();
    $("swNewCancel").addEventListener("click", () => { box.innerHTML = ""; });
    const save = $("swNewSave");
    save.addEventListener("click", () => run(save, async () => {
      const msg = await saveNewPost();
      box.innerHTML = "";
      return msg;
    }));
  }

  async function saveNewPost() {
    const kind = $("swNewKind").value;
    const ymd = $("swNewDate").value;
    const hm = $("swNewTime").value;
    const files = [...($("swNewFiles").files || [])];
    const caption = kind === "story" ? "" : $("swNewText").value.trim();
    const platforms = kind === "story" ? ["instagram"] : [$("swNewIg").checked && "instagram", $("swNewFb").checked && "facebook"].filter(Boolean);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd) || !/^\d{2}:\d{2}$/.test(hm)) throw new Error("Bitte Tag und Uhrzeit angeben.");
    const scheduledAt = madridToIso(ymd, hm);
    if (Date.parse(scheduledAt) < Date.now() + 15 * 60 * 1000) throw new Error("Der Zeitpunkt muss mindestens 15 Minuten in der Zukunft liegen.");
    if (!platforms.length) throw new Error("Bitte mindestens Instagram oder Facebook wählen.");
    if (!files.length) throw new Error("Bitte eine Datei auswählen.");
    const isVideo = (f) => f.type === "video/mp4" || /\.mp4$/i.test(f.name);
    const isImage = (f) => /^image\/(jpeg|png)$/.test(f.type) || /\.(jpe?g|png)$/i.test(f.name);
    for (const f of files) {
      if (/\.mov$/i.test(f.name) || f.type === "video/quicktime") throw new Error(`„${f.name}“ ist ein .mov-Video. Bitte als MP4 speichern (iPhone: Einstellungen → Kamera → Formate → „Maximale Kompatibilität“).`);
      if (!isVideo(f) && !isImage(f)) throw new Error(`„${f.name}“: nur MP4-Videos und JPG/PNG-Bilder.`);
      const maxMb = isVideo(f) ? MAX_VIDEO_MB : MAX_IMAGE_MB;
      if (f.size > maxMb * 1024 * 1024) throw new Error(`„${f.name}“ ist zu groß (${(f.size / 1048576).toFixed(1)} MB, höchstens ${maxMb} MB).`);
    }
    const videos = files.filter(isVideo);
    // Reel aus Bildern (17.12.2026): 2–10 Bilder → Video mit Musik entsteht in der stündlichen GitHub Action
    const imageReel = kind === "reel" && !videos.length;
    if (kind === "reel" && videos.length && files.length !== 1) throw new Error("Ein Reel braucht genau ein MP4-Video – oder 2–10 Bilder ohne Video.");
    if (imageReel && files.length < 2) throw new Error("Für ein Reel aus Bildern bitte 2–10 Bilder wählen (oder ein MP4-Video).");
    if (imageReel && Date.parse(scheduledAt) < Date.now() + 2 * 60 * 60 * 1000) throw new Error("Ein Reel aus Bildern braucht mindestens 2 Stunden Vorlauf (das Video wird stündlich erstellt).");
    if (kind === "story" && files.length !== 1) throw new Error("Eine Story braucht genau eine Datei.");
    if (videos.length && files.length > 1) throw new Error("Ein Video bitte allein hochladen (nicht zusammen mit Bildern).");
    if (files.length > 10) throw new Error("Höchstens 10 Bilder.");
    if (kind !== "story" && caption.length < 10) throw new Error("Bitte einen Text schreiben (mindestens 10 Zeichen).");

    const sb = getClient();
    const rand = () => Math.random().toString(36).slice(2, 10);
    const urls = [];
    for (const [i, f] of files.entries()) {
      feedback(`Lade hoch … ${i + 1}/${files.length} (${(f.size / 1048576).toFixed(1)} MB)`, "");
      const ext = isVideo(f) ? "mp4" : /png$/i.test(f.type) || /\.png$/i.test(f.name) ? "png" : "jpg";
      const path = `manual/${ymd}-${rand()}-${i + 1}.${ext}`;
      const contentType = ext === "mp4" ? "video/mp4" : ext === "png" ? "image/png" : "image/jpeg";
      const { error } = await sb.storage.from("social-media").upload(path, f, { contentType, upsert: false });
      if (error) throw new Error(`Hochladen fehlgeschlagen: ${error.message}`);
      urls.push(sb.storage.from("social-media").getPublicUrl(path).data.publicUrl);
    }
    const video = urls.find((u) => /\.mp4$/i.test(u)) || null;
    const { data: s } = await sb.auth.getSession();
    const row = {
      slot_key: `manual:${ymd}:${rand()}`,
      status: "pending",
      post_stage: kind === "post" ? null : kind,
      platform: platforms[0],
      platforms,
      scheduled_at: scheduledAt,
      title: `${MANUAL_LABEL[kind].replace(/^\S+\s/, "")}${caption ? `: ${caption.split("\n")[0].slice(0, 60)}` : ""}`,
      caption: caption || null,
      caption_template_id: "manual",
      image_url: urls[0],
      media_urls: urls,
      video_url: video,
      postiz_response: {
        _marcha_manual: { kind, created_at: new Date().toISOString(), created_by: s?.session?.user?.email || "admin" },
        ...(imageReel ? { _marcha_media: { kind: "reel", mode: "slideshow" } } : {})
      }
    };
    const { error } = await sb.from("social_queue").insert(row);
    if (error) throw new Error(`Speichern fehlgeschlagen: ${error.message}`);
    if (imageReel) return `Eingeplant für ${dayLabel(scheduledAt)}, ${hm} Uhr. Das Reel-Video mit Musik wird jetzt erstellt (bis zu 1 Std.) – danach beim Eintrag auf „✅ Freigeben“ klicken.`;
    return `Eingeplant für ${dayLabel(scheduledAt)}, ${hm} Uhr. Jetzt unten beim Eintrag auf „✅ Freigeben“ klicken, dann geht er an Postiz.`;
  }

  // ── Aktionen ────────────────────────────────────────────────────────────────
  async function run(button, fn) {
    if (button.disabled) return;
    button.disabled = true;
    feedback("");
    try {
      const msg = await fn();
      if (msg) feedback(msg, "success");
      await load();
    } catch (err) {
      feedback(String(err?.message || err), "error");
    } finally {
      button.disabled = false;
    }
  }

  async function approve(row) {
    const label = slotKind(row) === "story" ? "Story" : "Post";
    if (!window.confirm(`${label} für ${dayLabel(row.scheduled_at)}, ${timeLabel(row.scheduled_at)} freigeben?\nEr wird dann in Postiz fest eingeplant und erscheint automatisch.`)) return "";
    if (row.status === "sent_to_postiz") {
      // Alter Weg: Postiz-Entwurf löschen, Eintrag mit aktuellen Events neu berechnen, dann fest einplanen.
      await callFn("social-postiz-admin", { action: "refresh", queue_id: row.id });
    }
    const { error } = await getClient()
      .from("social_queue")
      .update({ status: "ready_for_postiz", admin_confirmed_at: new Date().toISOString(), last_error: null })
      .eq("id", row.id)
      .in("status", ["pending", "draft", "failed"]);
    if (error) throw error;
    const res = await callFn("social-queue-runner", { queue_id: row.id, admin_handoff: true, limit: 1 });
    const r = Array.isArray(res.results) ? res.results[0] : null;
    if (res.paused) return "Freigegeben – aber der Not-Aus ist an, deshalb wird erst nach dem Ausschalten eingeplant.";
    if (r?.ok) return `✅ Freigegeben und in Postiz für ${timeLabel(row.scheduled_at)} Uhr eingeplant.`;
    if (r?.skipped || r?.error || r?.reason) throw new Error(`Freigegeben, aber Postiz-Übergabe hat nicht geklappt: ${r.reason || r.error || "unbekannt"}`);
    return "Freigegeben – wird beim nächsten Lauf eingeplant.";
  }

  // Probelauf (17.12.2026): zeigt, was an Postiz ginge (Mitautoren, Medien, Musik) – schickt nichts.
  async function dryRun(row) {
    const r = await callFn("social-queue-runner", { queue_id: row.id, admin_handoff: true, dry_run: true });
    if (!r?.ok) throw new Error(`Probelauf fehlgeschlagen: ${r?.error || "unbekannt"}`);
    const collab = r.ig_collaborators_switch === "off" ? "aus (Schalter)" : r.ig_collaborators?.length ? r.ig_collaborators.map((h) => `@${h}`).join(" ") : "keine";
    const media = r.reel_video_waiting ? "Video wird noch erstellt" : `${(r.media || []).length} Datei(en)${(r.media || []).some((u) => /\.mp4(\?|$)/i.test(u)) ? " (Video)" : ""}`;
    return `🔍 Probelauf (nichts gesendet) – Ziele: ${(r.platforms || []).join(" + ") || "keine"} · Instagram-Mitautoren: ${collab} · Medien: ${media} · Musik: ${r.music_track || "keine"}`;
  }

  function editText(row, body) {
    if (body.querySelector("textarea")) return "";
    const ta = el("textarea");
    ta.value = String(row.caption || "");
    const save = el("button", { type: "button", class: "btn-pill btn-pill--hero", text: "💾 Text speichern" });
    save.addEventListener("click", () =>
      run(save, async () => {
        const caption = ta.value.trim();
        if (caption.length < 8) throw new Error("Text ist zu kurz.");
        const { error } = await getClient()
          .from("social_queue")
          .update({ caption, caption_template_id: "manual" })
          .eq("id", row.id)
          .in("status", ["pending", "draft", "manual"]);
        if (error) throw error;
        return "Text gespeichert. Der Planer ändert diesen Post jetzt nicht mehr automatisch.";
      })
    );
    body.append(ta, save);
    return "";
  }

  async function recompute(row) {
    if (row.status === "sent_to_postiz") {
      if (!window.confirm("Postiz-Entwurf löschen und mit den aktuellen Events neu anlegen?")) return "";
      await callFn("social-postiz-admin", { action: "refresh", queue_id: row.id });
      return "Neu berechnet. Der Post wartet jetzt auf deine Freigabe.";
    }
    const res = await callFn("social-week-planner", {});
    if (res.dry_run) return "Planer ist im Testmodus – nichts geändert.";
    const n = (res.written || []).filter((w) => w.ok).length;
    return n ? `Neu berechnet (${n} Änderung${n === 1 ? "" : "en"}).` : "Neu berechnet – keine Änderung nötig.";
  }

  async function withdraw(row) {
    if (!window.confirm("Diesen Post zurückziehen? Er wird in Postiz gelöscht und nicht veröffentlicht.")) return "";
    await callFn("social-postiz-admin", { action: "withdraw", queue_id: row.id, reason: "Admin: Diese Woche" });
    return "Zurückgezogen.";
  }

  // ── Nur manuell (17.12.2026) ───────────────────────────────────────────────
  async function copyCaption(row) {
    const text = `${String(row.caption || "").trim()}${row.hashtags ? `\n\n${row.hashtags}` : ""}`;
    if (!text.trim()) throw new Error("Dieser Eintrag hat keinen Text.");
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      window.prompt("Kopieren nicht erlaubt – bitte hier markieren und kopieren:", text);
      return "";
    }
    feedback("📋 Caption kopiert – jetzt in Instagram einfügen.", "success");
    return "";
  }

  async function markPosted(row) {
    if (!window.confirm("Hast du diesen Eintrag in Instagram gepostet?\nEr wird als veröffentlicht markiert, die Erinnerungen hören auf.")) return "";
    const now = new Date().toISOString();
    const { error } = await getClient()
      .from("social_queue")
      .update({ status: "posted", posted_at: now, updated_at: now, last_error: null })
      .eq("id", row.id)
      .eq("status", "manual");
    if (error) throw error;
    return "✔️ Als gepostet markiert.";
  }

  async function setManual(row) {
    if (!window.confirm("Diesen Eintrag selbst posten?\nEr geht dann NICHT an Postiz. Du bekommst zur Uhrzeit eine Erinnerung und postest ihn in Instagram.")) return "";
    const { error } = await getClient()
      .from("social_queue")
      .update({ status: "manual", reminded_at: null, prereminded_at: null, updated_at: new Date().toISOString() })
      .eq("id", row.id)
      .in("status", ["pending", "draft"]);
    if (error) throw error;
    return "📲 Umgestellt auf „selbst posten“.";
  }

  async function setReminders(on) {
    const box = $("adminSocialWeekRemind");
    try {
      const { data: s } = await getClient().auth.getSession();
      const { error } = await getClient()
        .from("social_planner_settings")
        .update({ reminders_enabled: on, updated_at: new Date().toISOString(), updated_by: s?.session?.user?.email || "admin" })
        .eq("id", 1);
      if (error) throw error;
      feedback(on ? "🔔 Erinnerungen sind AN." : "🔕 Erinnerungen sind aus.", "success");
    } catch (err) {
      box.checked = !on;
      feedback(`Erinnerungen konnten nicht umgestellt werden: ${err?.message || err}`, "error");
    }
  }

  // Direktlink aus der Erinnerung: admin.html#social-<queue_id> → Social öffnen, Karte zeigen
  const HASH_RE = /^#social-([0-9a-f-]{36})$/i;
  function focusFromHash() {
    const m = HASH_RE.exec(window.location.hash || "");
    if (!m) return;
    const card = document.querySelector(`.sw-card[data-queue-id="${CSS.escape(m[1].toLowerCase())}"]`);
    if (!card) return;
    card.scrollIntoView({ behavior: "smooth", block: "center" });
    card.style.outline = "3px solid #f5b301";
    card.style.outlineOffset = "4px";
  }
  function openSocialFromHash() {
    if (!HASH_RE.test(window.location.hash || "")) return;
    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      const view = $("adminViewSocial");
      if (view && !view.hidden) { clearInterval(timer); if (loadedOnce) focusFromHash(); return; }
      // Erst klicken, wenn der Admin angemeldet ist (Navigation sichtbar)
      const nav = [...document.querySelectorAll('[data-admin-nav="social"]')].find((b) => b.offsetParent !== null);
      if (nav) nav.click();
      if (tries > 60) clearInterval(timer);
    }, 1000);
  }
  window.addEventListener("hashchange", openSocialFromHash);
  openSocialFromHash();

  async function setKill(on) {
    const box = $("adminSocialWeekKill");
    if (on && !window.confirm("Not-Aus einschalten? Dann wird nichts mehr geplant und nichts an Postiz geschickt.")) {
      box.checked = false;
      return;
    }
    try {
      const { data: s } = await getClient().auth.getSession();
      const { error } = await getClient()
        .from("social_planner_settings")
        .update({ paused: on, updated_at: new Date().toISOString(), updated_by: s?.session?.user?.email || "admin" })
        .eq("id", 1);
      if (error) throw error;
      feedback(on ? "🛑 Not-Aus ist AN." : "Not-Aus ist aus – Planer und Versender laufen wieder.", on ? "error" : "success");
      await load();
    } catch (err) {
      box.checked = !on;
      feedback(`Not-Aus konnte nicht gesetzt werden: ${err?.message || err}`, "error");
    }
  }

  window.addEventListener("marcha-admin-nav", (ev) => {
    if (ev.detail?.section === "social") void load();
  });
  // Falls der Bereich „Social“ beim Laden schon offen ist
  setTimeout(() => {
    const view = $("adminViewSocial");
    if (view && !view.hidden && !loadedOnce) void load();
  }, 1500);
})();
