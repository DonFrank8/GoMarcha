/*
 * Marcha Admin – Bereich „Kunden“ (Bezahlkunden, 4.12.2026, Freigabe Frank)
 *
 * Eigene Datei, damit admin.js nicht weiter wächst (admin.js meldet Seitenwechsel über
 * „marcha-admin-nav“). Daten: Tabellen marcha_clients, marcha_client_payments,
 * marcha_client_kits (SQL #36, nur Admins per RLS). Kein Secret im Browser.
 *
 *  • Kunden anlegen/bearbeiten, pausieren, Paket-Link (kit.html?k=<schlüssel>) kopieren.
 *  • 💶 Zahlung bestätigen → „bezahlt bis“ wird in der Datenbank automatisch berechnet.
 *    Aktiv = bezahlt bis heute oder später und nicht pausiert. (IVA vorerst keine.)
 *  • Pakete: aus passenden Events (Instagram des Lokals oder Name) mit einem Klick anlegen –
 *    Post-Bild, Story-Bild (…-post.jpg → …-story.jpg) und fertige Texte ES/EN aus Vorlagen.
 *  • 📤 Senden öffnet WhatsApp mit Nummer und fertiger Nachricht und hakt „gesendet“ ab.
 */
(function () {
  "use strict";

  const SUPABASE_URL = "https://dwyhpirtbjfmohcnhdak.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable__H_WNdy1NIfoQbQfyNILKQ_Qb8wQfgn";
  const SITE = "https://www.gomarcha.com";
  const TZ = "Europe/Madrid";
  const EVENT_COLS = "id,name,artist_name,genre,event_date,event_time,location_name,address,city,image_url,price_text," +
    "status,is_recurring,venue_instagram,artist_instagram";
  const METHODS = { transferencia: "Überweisung", bizum: "Bizum", efectivo: "Bar", tarjeta: "Karte", otro: "Sonstiges" };

  const ES_DAY = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const EN_DAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const ES_MON = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const EN_MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  let client = null;
  let loading = false;
  let data = { clients: [], payments: [], kits: [], events: [], posts: [] };
  const open = { form: null }; // welches Formular gerade offen ist (z. B. "pay:3")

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
    (children || []).forEach((c) => c && node.append(typeof c === "string" ? document.createTextNode(c) : c));
    return node;
  }

  function feedback(text, kind) {
    const f = $("adminClientsFeedback");
    if (!f) return;
    f.hidden = !text;
    f.textContent = text || "";
    f.className = `feedback${kind ? ` is-${kind}` : ""}`;
  }

  // ── Datum ──────────────────────────────────────────────────────────────────
  function todayYmd() {
    return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  }
  function parseYmd(ymd) {
    const [y, m, d] = String(ymd || "").slice(0, 10).split("-").map(Number);
    return y ? new Date(Date.UTC(y, m - 1, d)) : null;
  }
  function ymdOf(date) { return date.toISOString().slice(0, 10); }
  function addDays(ymd, n) { const d = parseYmd(ymd); d.setUTCDate(d.getUTCDate() + n); return ymdOf(d); }
  function addMonthsMinusDay(ymd, n) {
    const d = parseYmd(ymd); const day = d.getUTCDate();
    d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + n);
    const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
    d.setUTCDate(Math.min(day, last));
    d.setUTCDate(d.getUTCDate() - 1);
    return ymdOf(d);
  }
  function de(ymd) {
    const d = parseYmd(ymd);
    return d ? `${String(d.getUTCDate()).padStart(2, "0")}.${String(d.getUTCMonth() + 1).padStart(2, "0")}.${d.getUTCFullYear()}` : "–";
  }
  function eur(n) {
    return n === null || n === undefined || n === "" ? "–" :
      Number(n).toLocaleString("de-DE", { style: "currency", currency: "EUR" });
  }
  function timeOf(t) { const m = String(t || "").match(/^(\d{1,2}):(\d{2})/); return m ? `${m[1].padStart(2, "0")}:${m[2]}` : ""; }

  // ── Status ─────────────────────────────────────────────────────────────────
  function statusOf(c) {
    if (c.paused) return { key: "paused", label: "Pausiert" };
    if (c.paid_until && c.paid_until >= todayYmd()) return { key: "active", label: `Aktiv bis ${de(c.paid_until)}` };
    return { key: "inactive", label: c.paid_until ? `Inaktiv – bezahlt bis ${de(c.paid_until)}` : "Inaktiv – noch keine Zahlung" };
  }
  function billingLine(c) {
    const place = [c.postal_code, c.city].filter(Boolean).join(" ");
    const parts = [c.legal_name, c.tax_id ? `CIF/NIF ${c.tax_id}` : "", c.address, place, c.province,
      c.country && c.country !== "España" ? c.country : ""].filter(Boolean);
    return parts.length ? parts.join(" · ") : "– (noch keine Rechnungsdaten)";
  }
  const vatOn = (c) => c.vat_mode === "standard";
  const vatRateOf = (c) => (vatOn(c) ? Number(c.vat_rate ?? 21) : 0);
  const vatLabel = (c) => (vatOn(c) ? `mit IVA ${Number(c.vat_rate ?? 21).toLocaleString("de-DE")} %` : "ohne IVA");
  const round2 = (n) => Math.round(Number(n || 0) * 100) / 100;

  const kitLink = (c) => `${SITE}/kit.html?k=${encodeURIComponent(c.kit_token)}`;

  // ── Texte (feste Vorlagen, keine KI) ─────────────────────────────────────────
  function hashtag(s) {
    return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/['’]/g, "").replace(/[^A-Za-z0-9]+/g, " ")
      .trim().split(" ").filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join("");
  }
  function isFree(p) {
    const s = String(p || "").trim().toLowerCase();
    return !s || /^(0+([.,]0+)?\s*(€|eur|euro)?|gratis|free|libre|entrada libre)$/.test(s);
  }
  function buildCaptions(ev, c) {
    const d = parseYmd(ev.event_date);
    const t = timeOf(ev.event_time);
    const artist = String(ev.artist_name || "").trim() || String(ev.name || "").trim();
    const titleEs = /en directo|live/i.test(ev.name || "") ? String(ev.name).trim() : `${artist} en directo`;
    const titleEn = `${artist} live`;
    const venue = String(c.venue_name || ev.location_name || "").trim();
    const addr = [String(ev.address || "").trim(), String(ev.city || "").trim()].filter(Boolean).join(", ");
    const place = [venue, addr].filter(Boolean).join(" · ");
    const genre = String(ev.genre || "").trim();
    const showGenre = genre && !/^m[uú]sica en directo$/i.test(genre);
    const free = isFree(ev.price_text);
    const artistIg = String(ev.artist_instagram || "").replace(/^@/, "").trim();
    const city = hashtag(ev.city);
    const venueTag = hashtag(venue);
    const tagsEs = [city && `#${city}`, "#MusicaEnDirecto", venueTag && `#${venueTag}`, "#CostaDelSol", "#PlanesCostaDelSol"].filter(Boolean).join(" ");
    const tagsEn = [city && `#${city}`, "#LiveMusic", venueTag && `#${venueTag}`, "#CostaDelSol", "#ThingsToDoCostaDelSol"].filter(Boolean).join(" ");
    const block = (lines) => lines.filter(Boolean).join("\n");
    const es = [
      block([
        `🎶 ${titleEs.toUpperCase()}`,
        d ? `📅 ${ES_DAY[d.getUTCDay()][0].toUpperCase()}${ES_DAY[d.getUTCDay()].slice(1)} ${d.getUTCDate()} de ${ES_MON[d.getUTCMonth()]}${t ? ` · ${t}` : ""}` : "",
        place ? `📍 ${place}` : "",
        showGenre ? `🎸 ${genre}` : "",
        free ? "🎟️ Entrada libre" : `🎟️ ${String(ev.price_text).trim()}`
      ]),
      "¡Os esperamos! 🍸",
      artistIg ? `🎤 @${artistIg}` : "",
      tagsEs
    ].filter(Boolean).join("\n\n");
    const en = [
      block([
        `🎶 ${titleEn.toUpperCase()}`,
        d ? `📅 ${EN_DAY[d.getUTCDay()]} ${d.getUTCDate()} ${EN_MON[d.getUTCMonth()]}${t ? ` · ${t}` : ""}` : "",
        place ? `📍 ${place}` : "",
        showGenre ? `🎸 ${genre}` : "",
        free ? "🎟️ Free entry" : `🎟️ ${String(ev.price_text).trim()}`
      ]),
      "See you there! 🍸",
      artistIg ? `🎤 @${artistIg}` : "",
      tagsEn
    ].filter(Boolean).join("\n\n");
    return { es, en, title: titleEs };
  }

  async function guessStoryUrl(postUrl) {
    const u = String(postUrl || "");
    if (!/-post\.(jpe?g|png)(\?|$)/i.test(u)) return null;
    const story = u.replace(/-post\.(jpe?g|png)/i, "-story.$1");
    try {
      const r = await fetch(story, { method: "HEAD", cache: "no-store" });
      return r.ok ? story : null;
    } catch (_e) { return null; }
  }

  function matchesClient(ev, c) {
    const ig = String(c.venue_instagram || "").toLowerCase();
    if (ig && String(ev.venue_instagram || "").toLowerCase() === ig) return true;
    const loc = String(c.location_match || "").trim().toLowerCase();
    return Boolean(loc) && String(ev.location_name || "").toLowerCase().includes(loc);
  }

  // ── Posting-Plan (SQL #37) ─────────────────────────────────────────────────
  const DEFAULT_PLAN = [{ kind: "post", days_before: 3, time: "12:00" }, { kind: "story", days_before: 0, time: "13:00" }];
  const KIND = { post: "Post", story: "Story" };
  const planOf = (c) => (Array.isArray(c.post_plan) && c.post_plan.length ? c.post_plan : DEFAULT_PLAN);
  const dayDe = (n) => (n === 0 ? "am Eventtag" : n === 1 ? "1 Tag vorher" : `${n} Tage vorher`);
  const planText = (c) => planOf(c).map((s) => `${KIND[s.kind]} ${dayDe(Number(s.days_before))} ${s.time}`).join(" · ");
  function shortEs(ymd) {
    const d = parseYmd(ymd);
    return d ? `${ES_DAY[d.getUTCDay()].slice(0, 3)} ${d.getUTCDate()} ${ES_MON[d.getUTCMonth()].slice(0, 3)}` : "";
  }
  // Alle geplanten Veröffentlichungen eines Pakets, mit „erledigt“-Status
  function slotsOf(c, k) {
    const done = new Map(data.posts.filter((p) => p.kit_id === k.id).map((p) => [p.slot, p.posted_at]));
    const url = (kind) => (kind === "post" ? k.post_url : k.story_url);
    if (!k.event_date) {
      return ["post", "story"].filter(url).map((kind) => ({ kind, slot: `${kind}:x`, due: null, time: null, doneAt: done.get(`${kind}:x`) || null }));
    }
    return planOf(c).filter((s) => url(s.kind)).map((s) => {
      const slot = `${s.kind}:${s.days_before}`;
      return { kind: s.kind, slot, due: addDays(k.event_date, -Number(s.days_before)), time: s.time, doneAt: done.get(slot) || null };
    });
  }
  // Heute (oder früher) fällig und noch nicht abgehakt – nur aktive Kunden, nur kommende Events
  function dueOf(c) {
    const today = todayYmd();
    if (statusOf(c).key !== "active") return [];
    return data.kits.filter((k) => k.client_id === c.id && k.status === "approved" && k.event_date && k.event_date >= today)
      .flatMap((k) => slotsOf(c, k).filter((s) => !s.doneAt && s.due <= today).map((s) => Object.assign({ kit: k }, s)))
      .sort((a, b) => a.due.localeCompare(b.due) || String(a.time).localeCompare(String(b.time)));
  }
  const remindKey = (c) => `marcha_admin_reminded_${c.id}_${todayYmd()}`;
  function remind(c, due, button) {
    if (!c.whatsapp) { feedback(`Für „${c.name}“ ist keine WhatsApp-Nummer eingetragen (✏️ Bearbeiten).`, "error"); return; }
    const today = todayYmd();
    const hello = c.contact_name ? `¡Hola ${c.contact_name}! 👋` : "¡Hola! 👋";
    const lines = due.map((d) => `• ${KIND[d.kind]} – ${d.kit.title} (${shortEs(d.kit.event_date)})${d.due < today ? " ⏰ pendiente" : ""}`);
    const text = `${hello} Hoy toca publicar:\n${lines.join("\n")}\n\nLo tienes todo listo aquí (pulsa «Publicar ahora» y después «✓ Hecho»):\n${kitLink(c)}\n\nFrank · Marcha`;
    window.open(`https://wa.me/${c.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    try { localStorage.setItem(remindKey(c), "1"); } catch (_e) { /* egal */ }
    button.textContent = "✓ Erinnert";
  }
  function dueBox() {
    const rows = data.clients.map((c) => ({ c, due: dueOf(c) })).filter((x) => x.due.length);
    const box = el("section", { class: "admin-org-card mc-due" }, [el("h3", { class: "mc-h", text: "🔔 Heute fällig (Kunden posten selbst)" })]);
    if (!rows.length) { box.append(el("p", { class: "mc-muted", text: "Heute steht bei keinem aktiven Kunden etwas an." })); return box; }
    rows.forEach(({ c, due }) => {
      let reminded = false;
      try { reminded = localStorage.getItem(remindKey(c)) === "1"; } catch (_e) { /* egal */ }
      const b = el("button", { type: "button", class: `button ${reminded ? "button--ghost" : "button--primary"}`, text: reminded ? "✓ Erinnert (nochmal)" : "📲 Erinnern" });
      b.addEventListener("click", () => remind(c, due, b));
      box.append(el("div", { class: "mc-row" }, [
        el("span", { class: "mc-row__main" }, [el("strong", { text: c.name }), ` – ${due.map((d) => `${KIND[d.kind]} „${d.kit.title}“${d.due < todayYmd() ? " (überfällig)" : ""}`).join(", ")}`]),
        b
      ]));
    });
    return box;
  }

  // ── Laden ──────────────────────────────────────────────────────────────────
  async function isAdmin() {
    const { data: s } = await getClient().auth.getSession();
    return s?.session?.user?.app_metadata?.role === "admin";
  }

  async function fetchAll() {
    const c = getClient();
    const since = addDays(todayYmd(), -45);
    const [cl, pay, kits, evs] = await Promise.all([
      c.from("marcha_clients").select("*").order("name"),
      c.from("marcha_client_payments").select("*").order("paid_on", { ascending: false }).limit(500),
      c.from("marcha_client_kits").select("*").or(`event_date.is.null,event_date.gte.${since}`).order("event_date", { nullsFirst: false }).limit(500),
      c.from("events").select(EVENT_COLS).eq("status", "approved").gte("event_date", todayYmd())
        .lte("event_date", addDays(todayYmd(), 60)).order("event_date").limit(800)
    ]);
    for (const r of [cl, pay, kits, evs]) if (r.error) throw r.error;
    // Häkchen (SQL #37) – fehlt die Tabelle noch, läuft alles andere trotzdem
    const ids = (kits.data || []).map((k) => k.id);
    const posts = ids.length ? await c.from("marcha_client_kit_posts").select("kit_id,slot,posted_at").in("kit_id", ids) : { data: [] };
    if (posts.error) console.warn("Gepostet-Häkchen nicht geladen (SQL #37 schon ausgeführt?):", posts.error.message);
    data = { clients: cl.data || [], payments: pay.data || [], kits: kits.data || [], events: evs.data || [], posts: posts.data || [] };
  }

  async function load() {
    const list = $("adminClientsList");
    if (!list || loading) return;
    loading = true;
    try {
      if (!(await isAdmin())) return;
      await fetchAll();
      render();
    } catch (error) {
      console.error("Kunden laden fehlgeschlagen:", error);
      const missing = /marcha_client/.test(String(error?.message || "")) && /exist|schema cache/i.test(String(error?.message || ""));
      feedback(missing ? "Die Kunden-Tabellen fehlen noch – bitte zuerst SQL #36 (supabase-kunden-pakete.sql) ausführen."
        : `Laden fehlgeschlagen: ${error?.message || error}`, "error");
    } finally {
      loading = false;
    }
  }

  // ── Anzeige ────────────────────────────────────────────────────────────────
  function render() {
    const list = $("adminClientsList");
    list.textContent = "";
    const top = el("div", { class: "admin-org-card__actions" });
    const add = el("button", { type: "button", class: "button button--primary", text: "➕ Neuer Kunde" });
    add.addEventListener("click", () => { open.form = open.form === "new" ? null : "new"; render(); });
    top.append(add);
    list.append(top);
    if (open.form === "new") list.append(clientForm(null));

    const active = data.clients.filter((c) => statusOf(c).key === "active");
    const monthly = active.reduce((s, c) => s + Number(c.monthly_price || 0), 0);
    list.append(el("p", { class: "card__intro", text:
      `${data.clients.length} Kunden · ${active.length} aktiv · ${eur(monthly)} pro Monat netto (aktive Kunden)` }));

    if (!data.clients.length) {
      list.append(el("p", { class: "card__intro", text: "Noch keine Kunden. Mit „➕ Neuer Kunde“ anlegen." }));
      return;
    }
    list.append(dueBox());
    data.clients.forEach((c) => list.append(clientCard(c)));
  }

  function clientCard(c) {
    const st = statusOf(c);
    const head = el("div", { class: "admin-org-card__head" }, [
      el("div", {}, [
        el("h3", { class: "admin-org-card__name", text: c.name }),
        el("div", { class: "admin-org-card__meta", text: [c.venue_name, c.plan_name, c.monthly_price != null ? `${eur(c.monthly_price)}/Monat` : ""].filter(Boolean).join(" · ") || "–" })
      ]),
      el("span", { class: `admin-org-status mc-status--${st.key}`, text: st.label })
    ]);

    const wa = String(c.whatsapp || "");
    const details = el("dl", { class: "admin-org-card__details" }, [
      el("dt", { text: "Kontakt" }), el("dd", { text: c.contact_name || "–" }),
      el("dt", { text: "WhatsApp" }), el("dd", {}, [wa ? el("a", { href: `https://wa.me/${wa}`, target: "_blank", rel: "noopener", text: `+${wa}` }) : "–"]),
      el("dt", { text: "E-Mail" }), el("dd", { text: c.email || "–" }),
      el("dt", { text: "Rechnung an" }), el("dd", { text: billingLine(c) }),
      el("dt", { text: "IVA" }), el("dd", { text: vatLabel(c) }),
      el("dt", { text: "Events von" }), el("dd", { text: [c.venue_instagram ? `@${c.venue_instagram}` : "", c.location_match ? `„${c.location_match}“` : ""].filter(Boolean).join(" oder ") || "– (nichts eingetragen)" }),
      el("dt", { text: "Posting-Plan" }), el("dd", { text: `${planText(c)} (ändert der Kunde selbst im Portal unter „Mi plan“)` }),
      el("dt", { text: "Paket-Link" }), el("dd", {}, [el("a", { href: kitLink(c), target: "_blank", rel: "noopener", text: "Paket-Seite öffnen" })])
    ]);
    if (c.notes) details.append(el("dt", { text: "Notiz" }), el("dd", { text: c.notes }));

    const actions = el("div", { class: "admin-org-card__actions" });
    const btn = (label, fn, cls = "button--ghost") => {
      const b = el("button", { type: "button", class: `button ${cls}`, text: label });
      b.addEventListener("click", () => fn(b));
      actions.append(b);
      return b;
    };
    btn("💶 Zahlung bestätigen", () => toggle(`pay:${c.id}`), "button--primary");
    btn("🔗 Link kopieren", (b) => copy(kitLink(c), b, "Link kopiert"));
    btn("✏️ Bearbeiten", () => toggle(`edit:${c.id}`));
    btn(c.paused ? "▶ Fortsetzen" : "⏸ Pausieren", (b) => updateClient(c, { paused: !c.paused }, b,
      c.paused ? `„${c.name}“ läuft wieder.` : `„${c.name}“ ist pausiert – die Paket-Seite zeigt keine Pakete.`));
    btn("🔄 Neuer Link", (b) => {
      if (!window.confirm(`Neuen Link für „${c.name}“ erzeugen? Der alte Link funktioniert dann nicht mehr.`)) return;
      void updateClient(c, { kit_token: crypto.randomUUID() }, b, "Neuer Link erzeugt – bitte dem Kunden schicken.");
    });

    const card = el("article", { class: `admin-org-card mc-card mc-card--${st.key}` }, [head, details, actions]);
    if (open.form === `pay:${c.id}`) card.append(paymentForm(c));
    if (open.form === `edit:${c.id}`) card.append(clientForm(c));
    card.append(kitsSection(c), paymentsSection(c));
    return card;
  }

  function toggle(key) { open.form = open.form === key ? null : key; render(); }

  async function copy(text, button, done) {
    try {
      await navigator.clipboard.writeText(text);
      const old = button.textContent; button.textContent = `✓ ${done}`;
      setTimeout(() => { button.textContent = old; }, 1600);
    } catch (_e) { window.prompt("Kopieren:", text); }
  }

  // ── Formulare ──────────────────────────────────────────────────────────────
  function field(label, input) { return el("label", { class: "mc-field" }, [el("span", { text: label }), input]); }
  function input(name, value, attrs) {
    const i = el("input", Object.assign({ name, class: "mc-input" }, attrs || {}));
    if (value !== null && value !== undefined) i.value = value;
    return i;
  }

  function clientForm(c) {
    const f = el("form", { class: "mc-form" });
    const v = c || {};
    f.append(
      field("Name (Kunde) *", input("name", v.name, { required: "required", maxlength: "120", placeholder: "z. B. Lola's Bar" })),
      field("Lokal (so steht es im Paket-Text)", input("venue_name", v.venue_name, { maxlength: "120", placeholder: "Lola's Bar" })),
      field("Instagram des Lokals (ohne @)", input("venue_instagram", v.venue_instagram, { maxlength: "30", placeholder: "lolasbarfuengirola" })),
      field("…oder Teil des Ortsnamens in Marcha", input("location_match", v.location_match, { maxlength: "120", placeholder: "Lola's" })),
      field("Ansprechpartner", input("contact_name", v.contact_name, { maxlength: "120", placeholder: "Alejandro" })),
      field("WhatsApp (mit Ländervorwahl, nur Ziffern)", input("whatsapp", v.whatsapp, { inputmode: "numeric", maxlength: "15", placeholder: "34600123456" })),
      field("E-Mail", input("email", v.email, { type: "email", maxlength: "200" })),
      field("Firmenname / Razón social", input("legal_name", v.legal_name, { maxlength: "200", placeholder: "z. B. Lolas Fuengirola S.L." })),
      field("CIF / NIF / NIE", input("tax_id", v.tax_id, { maxlength: "12", placeholder: "B12345678" })),
      field("Adresse (Straße, Nr.)", input("address", v.address, { maxlength: "200", placeholder: "Av. Condes de San Isidro 22" })),
      field("PLZ", input("postal_code", v.postal_code, { maxlength: "12", placeholder: "29640" })),
      field("Ort", input("city", v.city, { maxlength: "80", placeholder: "Fuengirola" })),
      field("Provinz", input("province", v.province, { maxlength: "80", placeholder: "Málaga" })),
      field("Land", input("country", v.country || "España", { maxlength: "60" })),
      field("IVA", (() => {
        const sel = el("select", { name: "vat_mode", class: "mc-input" }, [
          el("option", { value: "none", text: "ohne IVA" }), el("option", { value: "standard", text: "mit IVA" })]);
        sel.value = v.vat_mode || "none"; return sel;
      })()),
      field("IVA-Satz (%)", input("vat_rate", v.vat_rate ?? 21, { type: "number", min: "0", max: "30", step: "0.01" })),
      field("Paket / Plan", input("plan_name", v.plan_name, { maxlength: "120", placeholder: "Pack mensual – hasta 20 flyers" })),
      field("Preis pro Monat netto (€)", input("monthly_price", v.monthly_price, { type: "number", min: "0", step: "0.01" })),
      field("Interne Notiz", el("textarea", { name: "notes", class: "mc-input", rows: "2", maxlength: "2000" }))
    );
    f.querySelector("[name=notes]").value = v.notes || "";
    const save = el("button", { type: "submit", class: "button button--primary", text: c ? "Speichern" : "Kunde anlegen" });
    const cancel = el("button", { type: "button", class: "button button--ghost", text: "Abbrechen" });
    cancel.addEventListener("click", () => toggle(open.form));
    f.append(el("div", { class: "admin-org-card__actions" }, [save, cancel]));
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(f);
      const s = (k) => { const x = String(fd.get(k) || "").trim(); return x || null; };
      const row = {
        name: s("name"), venue_name: s("venue_name"),
        venue_instagram: s("venue_instagram") ? s("venue_instagram").replace(/^@/, "") : null,
        location_match: s("location_match"), contact_name: s("contact_name"),
        whatsapp: s("whatsapp") ? s("whatsapp").replace(/\D/g, "").replace(/^00/, "") : null,
        email: s("email"), plan_name: s("plan_name"),
        legal_name: s("legal_name"),
        tax_id: s("tax_id") ? s("tax_id").replace(/[\s.-]/g, "").toUpperCase() : null,
        address: s("address"), postal_code: s("postal_code"), city: s("city"), province: s("province"),
        country: s("country") || "España",
        vat_mode: s("vat_mode") === "standard" ? "standard" : "none",
        vat_rate: s("vat_rate") === null ? 21 : Number(s("vat_rate")),
        monthly_price: s("monthly_price") === null ? null : Number(s("monthly_price")),
        notes: s("notes"), updated_at: new Date().toISOString()
      };
      save.disabled = true;
      try {
        const q = c ? getClient().from("marcha_clients").update(row).eq("id", c.id) : getClient().from("marcha_clients").insert(row);
        const { error } = await q;
        if (error) throw error;
        open.form = null;
        await fetchAll(); render();
        feedback(c ? "Gespeichert." : `„${row.name}“ angelegt. Als Nächstes: 💶 Zahlung bestätigen – dann ist der Kunde aktiv.`, "success");
      } catch (error) {
        feedback(`Speichern fehlgeschlagen: ${error?.message || error}`, "error");
        save.disabled = false;
      }
    });
    return f;
  }

  function paymentForm(c) {
    const today = todayYmd();
    const from = c.paid_until && c.paid_until >= addDays(today, -1) ? addDays(c.paid_until, 1) : today;
    const f = el("form", { class: "mc-form" });
    const fromI = input("period_from", from, { type: "date", required: "required" });
    const toI = input("period_to", addMonthsMinusDay(from, 1), { type: "date", required: "required" });
    fromI.addEventListener("change", () => { if (fromI.value) toI.value = addMonthsMinusDay(fromI.value, 1); });
    const amountI = input("amount", c.monthly_price ?? "", { type: "number", min: "0", step: "0.01", required: "required" });
    const rateI = input("vat_rate", vatRateOf(c), { type: "number", min: "0", max: "30", step: "0.01" });
    const totalLine = el("p", { class: "mc-muted" });
    const calc = () => {
      const net = round2(amountI.value); const vat = round2(net * Number(rateI.value || 0) / 100);
      totalLine.textContent = `IVA ${eur(vat)} · Gesamt ${eur(net + vat)}`;
      return { net, vat, rate: Number(rateI.value || 0) };
    };
    amountI.addEventListener("input", calc); rateI.addEventListener("input", calc);
    calc();
    const method = el("select", { name: "method", class: "mc-input" },
      Object.entries(METHODS).map(([k, label]) => el("option", { value: k, text: label })));
    f.append(
      el("p", { class: "card__intro", text: `Zahlung von „${c.name}“ bestätigen (${vatLabel(c)}). Der Kunde ist dann bis zum Ende des Zeitraums aktiv.` }),
      field("Betrag netto (€) *", amountI),
      field("IVA-Satz (%)", rateI),
      totalLine,
      field("Bezahlt am", input("paid_on", today, { type: "date", required: "required" })),
      field("Gilt von", fromI), field("bis", toI),
      field("Zahlungsart", method),
      field("Notiz", input("note", "", { maxlength: "500", placeholder: "z. B. Einführungspreis erster Monat" }))
    );
    const save = el("button", { type: "submit", class: "button button--primary", text: "✓ Zahlung bestätigen" });
    const cancel = el("button", { type: "button", class: "button button--ghost", text: "Abbrechen" });
    cancel.addEventListener("click", () => toggle(open.form));
    f.append(el("div", { class: "admin-org-card__actions" }, [save, cancel]));
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(f);
      const row = {
        client_id: c.id, amount: calc().net, vat_rate: calc().rate, vat_amount: calc().vat, paid_on: fd.get("paid_on"),
        period_from: fd.get("period_from"), period_to: fd.get("period_to"), method: fd.get("method"),
        note: String(fd.get("note") || "").trim() || null
      };
      if (row.period_to < row.period_from) { feedback("„bis“ liegt vor „von“.", "error"); return; }
      save.disabled = true;
      try {
        const { error } = await getClient().from("marcha_client_payments").insert(row);
        if (error) throw error;
        open.form = null;
        await fetchAll(); render();
        feedback(`Zahlung ${eur(row.amount + row.vat_amount)} gespeichert – „${c.name}“ ist aktiv bis ${de(row.period_to)}.`, "success");
      } catch (error) {
        feedback(`Zahlung speichern fehlgeschlagen: ${error?.message || error}`, "error");
        save.disabled = false;
      }
    });
    return f;
  }

  // ── Pakete ─────────────────────────────────────────────────────────────────
  function kitsSection(c) {
    const box = el("div", { class: "mc-section" }, [el("h4", { class: "mc-h", text: "📦 Pakete" })]);
    const today = todayYmd();
    const kits = data.kits.filter((k) => k.client_id === c.id);
    const upcoming = kits.filter((k) => !k.event_date || k.event_date >= today);
    const unsent = upcoming.filter((k) => k.status === "approved" && !k.sent_at);

    if (unsent.length > 1) {
      const all = el("button", { type: "button", class: "button button--primary", text: `📤 ${unsent.length} neue Pakete zusammen senden` });
      all.addEventListener("click", () => sendKits(c, unsent, all));
      box.append(el("div", { class: "admin-org-card__actions" }, [all]));
    }
    if (!upcoming.length) box.append(el("p", { class: "mc-muted", text: "Keine kommenden Pakete." }));
    upcoming.forEach((k) => box.append(kitRow(c, k)));
    const free = el("button", { type: "button", class: "button button--ghost", text: "➕ Paket ohne Event (z. B. Restaurant, Angebot)" });
    free.addEventListener("click", () => toggle(`newkit:${c.id}`));
    box.append(el("div", { class: "admin-org-card__actions" }, [free]));
    if (open.form === `newkit:${c.id}`) box.append(kitForm(null, c));

    const used = new Set(kits.map((k) => k.event_id));
    const suggestions = data.events.filter((ev) => !ev.is_recurring && matchesClient(ev, c) && !used.has(ev.id));
    if (suggestions.length) {
      box.append(el("h4", { class: "mc-h mc-h--sub", text: "Events ohne Paket" }));
      suggestions.slice(0, 12).forEach((ev) => {
        const b = el("button", { type: "button", class: "button button--ghost", text: "➕ Paket anlegen" });
        b.addEventListener("click", () => createKit(c, ev, b));
        box.append(el("div", { class: "mc-row" }, [
          el("span", { class: "mc-row__main", text: `${de(ev.event_date)} ${timeOf(ev.event_time)} · ${ev.name}${ev.image_url ? "" : " (ohne Bild)"}` }), b
        ]));
      });
    } else if (!c.venue_instagram && !c.location_match) {
      box.append(el("p", { class: "mc-muted", text: "Tipp: Instagram des Lokals oder Ortsnamen eintragen (✏️ Bearbeiten), dann erscheinen hier die passenden Events." }));
    }
    return box;
  }

  function kitRow(c, k) {
    const sent = k.sent_at ? `gesendet ${de(String(k.sent_at).slice(0, 10))}` : (k.status === "draft" ? "Entwurf" : "noch nicht gesendet");
    const thumb = k.post_url ? el("img", { src: k.post_url, alt: "", class: "mc-thumb", loading: "lazy" }) : el("span", { class: "mc-thumb mc-thumb--empty", text: "kein Bild" });
    const actions = el("div", { class: "mc-row__actions" });
    const b = (label, fn, cls = "button--ghost") => {
      const x = el("button", { type: "button", class: `button ${cls}`, text: label });
      x.addEventListener("click", () => fn(x)); actions.append(x);
    };
    if (k.status === "approved") b(k.sent_at ? "📤 Nochmal senden" : "📤 Senden", (x) => sendKits(c, [k], x), k.sent_at ? "button--ghost" : "button--primary");
    else b("✓ Freigeben", (x) => updateKit(k, { status: "approved" }, x, "Paket freigegeben."), "button--primary");
    b("✏️ Text & Bilder", () => toggle(`kit:${k.id}`));
    b("🗑", (x) => {
      if (!window.confirm(`Paket „${k.title}“ löschen? Das Event in Marcha bleibt.`)) return;
      void removeRow("marcha_client_kits", k.id, x, "Paket gelöscht.");
    });
    const row = el("div", { class: "mc-kit" }, [
      thumb,
      el("div", { class: "mc-kit__body" }, [
        el("strong", { text: k.title }),
        el("div", { class: "mc-muted", text: `${k.event_date ? de(k.event_date) : "ohne Datum"}${k.event_time ? ` · ${k.event_time}` : ""} · ${k.story_url ? "Post + Story" : "nur Post"} · ${sent}` }),
        el("div", { class: "mc-slots" }, slotsOf(c, k).map((x) => el("span", {
          class: `mc-slot${x.doneAt ? " is-done" : x.due && x.due <= todayYmd() ? " is-due" : ""}`,
          text: `${x.doneAt ? "✓" : x.due && x.due < todayYmd() ? "⏰" : "○"} ${KIND[x.kind]}${x.due ? ` ${de(x.due).slice(0, 6)}` : ""}${x.doneAt ? " gepostet" : ""}`
        }))),
        actions
      ])
    ]);
    if (open.form === `kit:${k.id}`) row.append(kitForm(k, c));
    return row;
  }

  function kitForm(kit, c) {
    const k = kit || {};
    const f = el("form", { class: "mc-form mc-form--wide" });
    const ta = (name, value) => { const t = el("textarea", { name, class: "mc-input", rows: "9", maxlength: "2200" }); t.value = value || ""; return t; };
    if (!kit) f.append(el("p", { class: "card__intro", text: "Paket ohne Marcha-Event (z. B. Menü, Angebot, Restaurant). Mit Datum erscheint es im Portal nach dem Posting-Plan, ohne Datum unter „Cuando quieras“." }));
    f.append(
      field("Titel", input("title", k.title, { maxlength: "200", required: "required" })),
      field("Datum (optional)", input("event_date", k.event_date, { type: "date" })),
      field("Uhrzeit (optional)", input("event_time", k.event_time, { maxlength: "20", placeholder: "19:30" })),
      field("Post-Bild (Adresse)", input("post_url", k.post_url, { type: "url", placeholder: "https://…" })),
      field("Story-Bild (Adresse)", input("story_url", k.story_url, { type: "url", placeholder: "https://…-story.jpg" })),
      field("Text Spanisch", ta("caption_es", k.caption_es)),
      field("Text Englisch", ta("caption_en", k.caption_en))
    );
    const save = el("button", { type: "submit", class: "button button--primary", text: "Speichern" });
    const cancel = el("button", { type: "button", class: "button button--ghost", text: "Abbrechen" });
    cancel.addEventListener("click", () => toggle(open.form));
    f.append(el("div", { class: "admin-org-card__actions" }, [save, cancel]));
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(f);
      const s = (x) => String(fd.get(x) || "").trim() || null;
      const bad = ["post_url", "story_url"].find((x) => s(x) && !/^https:\/\//.test(s(x)));
      if (bad) { feedback("Bild-Adressen müssen mit https:// beginnen.", "error"); return; }
      const row = { title: s("title"), event_date: s("event_date"), event_time: s("event_time"), post_url: s("post_url"),
        story_url: s("story_url"), caption_es: s("caption_es"), caption_en: s("caption_en") };
      if (!row.post_url && !row.story_url) { feedback("Bitte mindestens ein Bild (Post oder Story) eintragen.", "error"); return; }
      open.form = null;
      if (kit) void updateKit(kit, row, save, "Paket gespeichert.");
      else void insertKit(Object.assign({ client_id: c.id, status: "approved" }, row), save);
    });
    return f;
  }

  async function createKit(c, ev, button) {
    button.disabled = true;
    try {
      const cap = buildCaptions(ev, c);
      const post = /^https:\/\//.test(String(ev.image_url || "")) ? ev.image_url : null;
      const story = await guessStoryUrl(post);
      const { error } = await getClient().from("marcha_client_kits").insert({
        client_id: c.id, event_id: ev.id, title: cap.title, event_date: ev.event_date,
        event_time: timeOf(ev.event_time) || null, post_url: post, story_url: story,
        caption_es: cap.es, caption_en: cap.en, status: "approved"
      });
      if (error) throw error;
      await fetchAll(); render();
      feedback(`Paket „${cap.title}“ angelegt${story ? " (Post + Story)" : " – Story-Bild fehlt, ggf. unter ✏️ eintragen"}.`, "success");
    } catch (error) {
      feedback(`Paket anlegen fehlgeschlagen: ${error?.message || error}`, "error");
      button.disabled = false;
    }
  }

  function sendKits(c, kits, button) {
    if (!c.whatsapp) { feedback(`Für „${c.name}“ ist keine WhatsApp-Nummer eingetragen (✏️ Bearbeiten).`, "error"); return; }
    if (statusOf(c).key !== "active" && !window.confirm(`„${c.name}“ ist nicht aktiv – auf der Paket-Seite sieht der Kunde dann keine Pakete. Trotzdem senden?`)) return;
    const hello = c.contact_name ? `¡Hola ${c.contact_name}!` : "¡Hola!";
    const lines = kits.map((k) => {
      const d = parseYmd(k.event_date);
      return `• ${k.title}${d ? ` (${ES_DAY[d.getUTCDay()]} ${d.getUTCDate()} de ${ES_MON[d.getUTCMonth()]})` : ""}`;
    });
    const text = kits.length === 1
      ? `${hello} 🎶 Ya tienes listo tu paquete para «${kits[0].title}»:\n${kitLink(c)}\n\nAhí tienes el post, la story y el texto para copiar (español e inglés). ¡A compartir! 🙌\n\nFrank · Marcha`
      : `${hello} 🎶 Ya tienes listos tus paquetes:\n${lines.join("\n")}\n\nTodo aquí (post, story y texto para copiar):\n${kitLink(c)}\n\n¡A compartir! 🙌\n\nFrank · Marcha`;
    window.open(`https://wa.me/${c.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    void markSent(kits, button);
  }

  async function markSent(kits, button) {
    button.disabled = true;
    try {
      const { error } = await getClient().from("marcha_client_kits")
        .update({ sent_at: new Date().toISOString() }).in("id", kits.map((k) => k.id));
      if (error) throw error;
      await fetchAll(); render();
      feedback(kits.length === 1 ? "WhatsApp geöffnet – Paket als gesendet markiert." : `WhatsApp geöffnet – ${kits.length} Pakete als gesendet markiert.`, "success");
    } catch (error) {
      feedback(`„Gesendet“ speichern fehlgeschlagen: ${error?.message || error}`, "error");
      button.disabled = false;
    }
  }

  // ── Zahlungen ──────────────────────────────────────────────────────────────
  function paymentsSection(c) {
    const pays = data.payments.filter((p) => p.client_id === c.id);
    const box = el("details", { class: "mc-section" }, [
      el("summary", { class: "mc-h", text: `💶 Zahlungen (${pays.length}) · gesamt ${eur(pays.reduce((s, p) => s + Number(p.amount || 0), 0))} netto` })
    ]);
    if (!pays.length) box.append(el("p", { class: "mc-muted", text: "Noch keine Zahlung." }));
    pays.forEach((p) => {
      const del = el("button", { type: "button", class: "button button--ghost", text: "✕", title: "Zahlung löschen" });
      del.addEventListener("click", () => {
        if (!window.confirm(`Zahlung ${eur(p.amount)} vom ${de(p.paid_on)} löschen? „Bezahlt bis“ wird neu berechnet.`)) return;
        void removeRow("marcha_client_payments", p.id, del, "Zahlung gelöscht.");
      });
      box.append(el("div", { class: "mc-row" }, [
        el("span", { class: "mc-row__main", text: `${de(p.paid_on)} · ${eur(p.amount)} netto${Number(p.vat_amount) ? ` + IVA ${eur(p.vat_amount)} = ${eur(p.total)}` : " (ohne IVA)"} · ${METHODS[p.method] || p.method} · für ${de(p.period_from)} – ${de(p.period_to)}${p.note ? ` · ${p.note}` : ""}` }),
        del
      ]));
    });
    return box;
  }

  // ── Speichern / Löschen ────────────────────────────────────────────────────
  async function updateClient(c, patch, button, done) {
    button.disabled = true;
    try {
      const { error } = await getClient().from("marcha_clients").update(Object.assign({ updated_at: new Date().toISOString() }, patch)).eq("id", c.id);
      if (error) throw error;
      await fetchAll(); render(); feedback(done, "success");
    } catch (error) { feedback(`Speichern fehlgeschlagen: ${error?.message || error}`, "error"); button.disabled = false; }
  }
  async function updateKit(k, patch, button, done) {
    button.disabled = true;
    try {
      const { error } = await getClient().from("marcha_client_kits").update(Object.assign({ updated_at: new Date().toISOString() }, patch)).eq("id", k.id);
      if (error) throw error;
      await fetchAll(); render(); feedback(done, "success");
    } catch (error) { feedback(`Speichern fehlgeschlagen: ${error?.message || error}`, "error"); button.disabled = false; }
  }
  async function insertKit(row, button) {
    button.disabled = true;
    try {
      const { error } = await getClient().from("marcha_client_kits").insert(row);
      if (error) throw error;
      await fetchAll(); render(); feedback(`Paket „${row.title}“ angelegt. Mit 📤 Senden an den Kunden schicken.`, "success");
    } catch (error) { feedback(`Paket anlegen fehlgeschlagen: ${error?.message || error}`, "error"); button.disabled = false; }
  }
  async function removeRow(table, id, button, done) {
    button.disabled = true;
    try {
      const { error } = await getClient().from(table).delete().eq("id", id);
      if (error) throw error;
      await fetchAll(); render(); feedback(done, "success");
    } catch (error) { feedback(`Löschen fehlgeschlagen: ${error?.message || error}`, "error"); button.disabled = false; }
  }

  // ── Stil (hier statt admin.css, damit dessen Build-Nummer unberührt bleibt) ─
  const css = `
    .mc-status--active { background: rgba(95,211,141,.18); color: #5fd38d; }
    .mc-status--inactive { background: rgba(255,107,107,.18); color: #ff6b6b; }
    .mc-status--paused { background: rgba(255,200,87,.18); color: #ffc857; }
    .mc-card--inactive { border-color: rgba(255,107,107,.35); }
    .mc-section { margin-top: 14px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,.08); }
    .mc-h { margin: 0 0 8px; font-size: .98rem; cursor: default; }
    details.mc-section > summary.mc-h { cursor: pointer; }
    .mc-h--sub { margin-top: 12px; opacity: .8; font-size: .9rem; }
    .mc-muted { opacity: .7; font-size: .88rem; margin: 2px 0; }
    .mc-row { display: flex; gap: 10px; align-items: center; justify-content: space-between; padding: 4px 0; font-size: .9rem; }
    .mc-row__main { overflow-wrap: anywhere; }
    .mc-row .button { min-height: 38px; }
    .mc-kit { display: grid; grid-template-columns: 64px 1fr; gap: 10px; padding: 8px 0; border-bottom: 1px solid rgba(255,255,255,.06); }
    .mc-kit > .mc-form { grid-column: 1 / -1; }
    .mc-thumb { width: 64px; height: 80px; object-fit: cover; border-radius: 8px; background: rgba(255,255,255,.06); }
    .mc-thumb--empty { display: grid; place-items: center; font-size: .7rem; opacity: .6; }
    .mc-kit__body { display: grid; gap: 4px; }
    .mc-row__actions { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
    .mc-row__actions .button { min-height: 38px; }
    .mc-form { display: grid; gap: 10px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); margin: 12px 0; padding: 12px; border-radius: 12px; background: rgba(0,0,0,.22); }
    .mc-form > p.card__intro, .mc-form > .admin-org-card__actions { grid-column: 1 / -1; margin: 0; }
    .mc-form--wide { grid-template-columns: 1fr; }
    .mc-field { display: grid; gap: 4px; font-size: .85rem; }
    .mc-field > span { opacity: .75; }
    .mc-due { border-color: rgba(255,200,87,.35); }
    .mc-slots { display: flex; flex-wrap: wrap; gap: 4px; }
    .mc-slot { font-size: .78rem; padding: 2px 8px; border-radius: 999px; background: rgba(255,255,255,.07); }
    .mc-slot.is-done { background: rgba(95,211,141,.16); color: #5fd38d; }
    .mc-slot.is-due { background: rgba(255,200,87,.18); color: #ffc857; }
    .mc-input { width: 100%; box-sizing: border-box; border-radius: 10px; padding: 8px 10px; font: inherit;
      background: rgba(0,0,0,.25); color: inherit; border: 1px solid rgba(255,255,255,.15); }
  `;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.append(style);

  // ── Start ──────────────────────────────────────────────────────────────────
  let lastSection = null;
  window.addEventListener("marcha-admin-nav", (ev) => {
    const section = ev.detail?.section;
    if (section === "clients" && lastSection !== "clients") { feedback(""); void load(); }
    lastSection = section;
  });

  // Für Tests in der Konsole (z. B. Text-Vorlage prüfen)
  window.MarchaClients = { buildCaptions, reload: load };
})();
