/*
 * Marcha Admin – Instagram-Namen von Bands und Lokalen (14.12.2026, Auftrag Frank „Reichweite“)
 *
 * Warum: Posts, in denen Band UND Lokal markiert sind, erreichen 20–50× mehr Leute.
 * Die Markierung (@-Zeile + Collab-Einladung) macht der Versender automatisch – aber nur,
 * wenn events.artist_instagram / venue_instagram ausgefüllt sind.
 *
 * 1. Im Bereich „Social“: Liste „📸 Instagram-Namen fehlen“ – Bands und Lokale kommender
 *    freigegebener Events ohne Instagram-Namen, sortiert nach nächstem Termin. Eintragen +
 *    Speichern setzt den Namen bei ALLEN Events dieser Band bzw. dieses Lokals, die noch keinen haben.
 *    Gibt es bei früheren Events schon einen Namen, wird er als Vorschlag angezeigt.
 * 2. Event-Editor: Wird Artist bzw. Venue eingetragen und das Instagram-Feld ist leer, übernimmt
 *    der Editor den bekannten Namen aus früheren Events (mit Hinweis „bitte prüfen“) und warnt
 *    deutlich, wenn der Name fehlt.
 *
 * Schreiben nur als angemeldeter Admin (RLS wie im übrigen Admin). Kein Secret im Browser.
 */
(function () {
  "use strict";

  const SUPABASE_URL = "https://dwyhpirtbjfmohcnhdak.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable__H_WNdy1NIfoQbQfyNILKQ_Qb8wQfgn";
  const TZ = "Europe/Madrid";
  const COLS = "id,name,artist_name,location_name,artist_instagram,venue_instagram,event_date,status,archived_at," +
    "is_recurring,recurrence_end_date,recurrence_until";
  const HANDLE_RE = /^[A-Za-z0-9._]{1,30}$/;

  let client = null;
  let loading = false;
  let knownCache = null; // { artist: Map, venue: Map } – Name → häufigster Instagram-Name

  const $ = (id) => document.getElementById(id);
  function getClient() {
    if (!client) client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    return client;
  }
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
  const nameKey = (v) => String(v || "").trim().toLowerCase().replace(/\s+/g, " ");
  const todayYmd = () => new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

  /** Wie adminInstagramHandle in admin.js: Link oder @name → name; null wenn leer; Fehler wenn ungültig. */
  function cleanHandle(raw) {
    let v = String(raw || "").trim();
    if (!v) return null;
    v = v.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/^@+/, "").split(/[/?#]/)[0].trim();
    if (!HANDLE_RE.test(v)) throw new Error(`„${String(raw).trim()}“ ist kein gültiger Instagram-Name (nur Buchstaben, Ziffern, Punkt, Unterstrich).`);
    return v;
  }
  /** Für .ilike(): %, _ und \ wörtlich nehmen. */
  const likeExact = (s) => String(s).trim().replace(/[\\%_]/g, (m) => `\\${m}`);

  async function fetchAllEvents() {
    const c = getClient();
    const rows = [];
    for (let from = 0; from < 10000; from += 1000) {
      const { data, error } = await c.from("events").select(COLS).order("id", { ascending: true }).range(from, from + 999);
      if (error) throw error;
      rows.push(...(data || []));
      if (!data || data.length < 1000) break;
    }
    return rows;
  }

  /** Name → häufigster Instagram-Name aus allen Events. */
  function buildKnown(rows) {
    const count = { artist: new Map(), venue: new Map() };
    const bump = (kind, name, handle) => {
      const k = nameKey(name);
      const h = String(handle || "").trim().replace(/^@+/, "");
      if (!k || !h) return;
      const m = count[kind].get(k) || new Map();
      m.set(h, (m.get(h) || 0) + 1);
      count[kind].set(k, m);
    };
    for (const r of rows) {
      bump("artist", r.artist_name, r.artist_instagram);
      bump("venue", r.location_name, r.venue_instagram);
    }
    const best = (m) => [...m.entries()].sort((a, b) => b[1] - a[1])[0][0];
    return {
      artist: new Map([...count.artist].map(([k, m]) => [k, best(m)])),
      venue: new Map([...count.venue].map(([k, m]) => [k, best(m)]))
    };
  }

  async function getKnown() {
    if (knownCache) return knownCache;
    knownCache = buildKnown(await fetchAllEvents());
    setTimeout(() => { knownCache = null; }, 5 * 60 * 1000);
    return knownCache;
  }

  function isUpcoming(r, today) {
    if (String(r.status || "").toLowerCase() !== "approved" || r.archived_at) return false;
    if (r.is_recurring) {
      const end = String(r.recurrence_end_date || r.recurrence_until || "").slice(0, 10);
      return !end || end >= today;
    }
    return String(r.event_date || "") >= today;
  }

  // ── Liste im Bereich „Social“ ────────────────────────────────────────────────
  function injectStyles() {
    if ($("adminIgGapsStyles")) return;
    const s = el("style", { id: "adminIgGapsStyles" });
    s.textContent = `
      .ig-row { display:flex; flex-wrap:wrap; gap:8px; align-items:center; padding:9px 0; border-bottom:1px solid rgba(148,163,184,.18); }
      .ig-row__info { flex:1 1 220px; min-width:0; }
      .ig-row__title { font-weight:800; margin:0; }
      .ig-row__meta { font-size:.85rem; opacity:.8; margin:2px 0 0; }
      .ig-row input { width:170px; max-width:100%; }
      .ig-tabs { display:flex; gap:6px; margin:6px 0 4px; flex-wrap:wrap; }
      .ig-note { font-size:.82rem; margin-top:4px; }
      .ig-note.is-warn { color:#fbbf24; font-weight:700; }
      .ig-note.is-ok { color:#34d399; }
    `;
    document.head.append(s);
  }

  function ensureContainer() {
    const view = $("adminViewSocial");
    if (!view) return null;
    let box = $("adminIgGaps");
    if (box) return box;
    injectStyles();
    box = el("div", { id: "adminIgGaps", class: "card card--glass" });
    box.innerHTML = `
      <h2 class="admin-view__h">📸 Instagram-Namen fehlen</h2>
      <p class="card__intro">Nur Posts mit markierter Band <b>und</b> Lokal erreichen viele Leute. Hier stehen Bands und Lokale kommender Events ohne Instagram-Namen – der Name wird bei <b>allen</b> Events dieser Band bzw. dieses Lokals gespeichert, die noch keinen haben.</p>
      <div class="ig-tabs">
        <button type="button" class="btn-pill btn-pill--hero" data-ig-kind="artist">🎤 Bands</button>
        <button type="button" class="btn-pill btn-pill--soft" data-ig-kind="venue">📍 Lokale</button>
        <button type="button" class="btn-pill btn-pill--soft" id="adminIgGapsReload">🔄 Neu laden</button>
      </div>
      <p id="adminIgGapsFeedback" class="feedback" role="status" hidden></p>
      <div id="adminIgGapsList"><p class="card__intro">Lade …</p></div>`;
    const kit = $("adminShareKit");
    if (kit && kit.parentNode === view) kit.after(box); else view.append(box);
    box.querySelectorAll("[data-ig-kind]").forEach((b) => b.addEventListener("click", () => {
      kind = b.getAttribute("data-ig-kind");
      box.querySelectorAll("[data-ig-kind]").forEach((x) => { x.className = `btn-pill ${x === b ? "btn-pill--hero" : "btn-pill--soft"}`; });
      void load();
    }));
    $("adminIgGapsReload").addEventListener("click", () => { knownCache = null; void load(); });
    return box;
  }

  let kind = "artist";

  function feedback(text, cls) {
    const f = $("adminIgGapsFeedback");
    if (!f) return;
    f.hidden = !text;
    f.textContent = text || "";
    f.className = `feedback${cls ? ` is-${cls}` : ""}`;
  }

  async function load() {
    const box = ensureContainer();
    if (!box || loading) return;
    loading = true;
    const list = $("adminIgGapsList");
    try {
      const { data: s } = await getClient().auth.getSession();
      if (s?.session?.user?.app_metadata?.role !== "admin") {
        list.innerHTML = `<p class="card__intro">Nur für Admins.</p>`;
        return;
      }
      const rows = await fetchAllEvents();
      knownCache = buildKnown(rows);
      const today = todayYmd();
      const nameField = kind === "artist" ? "artist_name" : "location_name";
      const igField = kind === "artist" ? "artist_instagram" : "venue_instagram";
      const groups = new Map();
      for (const r of rows) {
        if (!isUpcoming(r, today)) continue;
        if (String(r[igField] || "").trim()) continue;
        const k = nameKey(r[nameField]);
        if (!k) continue;
        const next = r.is_recurring ? today : String(r.event_date || today);
        const g = groups.get(k) || { name: String(r[nameField]).trim(), next, count: 0, recurring: false };
        g.count += 1;
        if (next < g.next) g.next = next;
        g.recurring = g.recurring || Boolean(r.is_recurring);
        groups.set(k, g);
      }
      const items = [...groups.entries()].sort((a, b) => a[1].next.localeCompare(b[1].next) || a[1].name.localeCompare(b[1].name));
      list.innerHTML = "";
      const label = kind === "artist" ? "Bands" : "Lokale";
      list.append(el("p", { class: "card__intro", text: items.length
        ? `${items.length} ${label} ohne Instagram-Namen (kommende freigegebene Events).`
        : `Alle ${label} der kommenden Events haben einen Instagram-Namen. 👍` }));
      for (const [k, g] of items) list.append(row(k, g, nameField, igField));
    } catch (err) {
      list.innerHTML = "";
      list.append(el("p", { class: "card__intro", text: `Konnte nicht laden: ${err?.message || err}` }));
    } finally {
      loading = false;
    }
  }

  function row(key, g, nameField, igField) {
    const suggestion = knownCache?.[kind === "artist" ? "artist" : "venue"].get(key) || "";
    const [y, m, d] = g.next.split("-");
    const meta = `Nächster Termin ${g.recurring ? "(Serie) " : ""}${Number(d)}.${Number(m)}.${y} · ${g.count} Event${g.count === 1 ? "" : "s"} ohne Namen`;
    const input = el("input", { type: "text", autocomplete: "off", placeholder: "instagram_name", value: suggestion || null });
    const save = el("button", { type: "button", class: "btn-pill btn-pill--hero", text: "Speichern" });
    const search = el("a", {
      class: "btn-pill btn-pill--soft",
      href: `https://www.google.com/search?q=${encodeURIComponent(`${g.name} instagram`)}`,
      target: "_blank", rel: "noopener", text: "🔎 suchen"
    });
    const note = el("p", { class: "ig-note", text: suggestion ? `Vorschlag aus früheren Events: @${suggestion} – bitte prüfen, dann speichern.` : "" });
    save.addEventListener("click", async () => {
      let handle;
      try { handle = cleanHandle(input.value); } catch (e) { note.textContent = e.message; note.className = "ig-note is-warn"; return; }
      if (!handle) { note.textContent = "Bitte zuerst einen Instagram-Namen eintragen."; note.className = "ig-note is-warn"; return; }
      save.disabled = true;
      try {
        const { data, error } = await getClient().from("events")
          .update({ [igField]: handle })
          .ilike(nameField, likeExact(g.name))
          .is(igField, null)
          .select("id");
        if (error) throw error;
        knownCache = null;
        feedback(`@${handle} bei ${data?.length || 0} Event${data?.length === 1 ? "" : "s"} von „${g.name}“ gespeichert.`, "success");
        void load();
      } catch (err) {
        note.textContent = `Speichern fehlgeschlagen: ${err?.message || err}`;
        note.className = "ig-note is-warn";
        save.disabled = false;
      }
    });
    return el("div", { class: "ig-row" }, [
      el("div", { class: "ig-row__info" }, [
        el("p", { class: "ig-row__title", text: g.name }),
        el("p", { class: "ig-row__meta", text: meta }),
        note
      ]),
      input, save, search
    ]);
  }

  // ── Event-Editor: Vorschlag + Warnung ───────────────────────────────────────
  const PAIRS = [
    { nameField: "artist_name", igField: "artist_instagram", kind: "artist", missing: "⚠️ Instagram der Band fehlt – ohne Namen wird sie im Post nicht markiert." },
    { nameField: "location_name", igField: "venue_instagram", kind: "venue", missing: "⚠️ Instagram des Lokals fehlt – ohne Namen wird es im Post nicht markiert." }
  ];

  function noteFor(input) {
    let n = input.parentNode.querySelector(".ig-note");
    if (!n) {
      injectStyles();
      n = el("small", { class: "ig-note" });
      input.after(n);
    }
    return n;
  }

  function updateWarning(form, pair) {
    const ig = form.querySelector(`[name="${pair.igField}"]`);
    const nm = form.querySelector(`[name="${pair.nameField}"]`);
    if (!ig || !nm) return;
    const n = noteFor(ig);
    if (n.dataset.suggested === "1" && ig.value.trim()) return;
    n.dataset.suggested = "";
    if (!ig.value.trim() && nm.value.trim()) { n.textContent = pair.missing; n.className = "ig-note is-warn"; }
    else { n.textContent = ""; n.className = "ig-note"; }
  }

  async function suggest(form, pair) {
    const ig = form.querySelector(`[name="${pair.igField}"]`);
    const nm = form.querySelector(`[name="${pair.nameField}"]`);
    if (!ig || !nm || ig.value.trim() || !nm.value.trim()) { updateWarning(form, pair); return; }
    try {
      const known = await getKnown();
      const h = known[pair.kind].get(nameKey(nm.value));
      if (h && !ig.value.trim()) {
        ig.value = h;
        const n = noteFor(ig);
        n.dataset.suggested = "1";
        n.textContent = `Aus früheren Events übernommen: @${h} – bitte prüfen.`;
        n.className = "ig-note is-ok";
        return;
      }
    } catch (err) {
      console.warn("[Instagram] Vorschlag nicht möglich", err);
    }
    updateWarning(form, pair);
  }

  function attachEditor(form) {
    if (form.dataset.igAttached) return;
    form.dataset.igAttached = "1";
    for (const pair of PAIRS) {
      const nm = form.querySelector(`[name="${pair.nameField}"]`);
      const ig = form.querySelector(`[name="${pair.igField}"]`);
      if (!nm || !ig) continue;
      nm.addEventListener("change", () => void suggest(form, pair));
      ig.addEventListener("input", () => { noteFor(ig).dataset.suggested = ""; updateWarning(form, pair); });
      void suggest(form, pair);
    }
  }

  function scanEditors() {
    document.querySelectorAll("form.admin-editor-form").forEach(attachEditor);
  }

  new MutationObserver(() => scanEditors()).observe(document.documentElement, { childList: true, subtree: true });

  window.addEventListener("marcha-admin-nav", (ev) => {
    if (ev.detail?.section === "social") setTimeout(() => void load(), 300);
  });
  setTimeout(() => {
    const view = $("adminViewSocial");
    if (view && !view.hidden) void load();
    scanEditors();
  }, 2000);
})();
