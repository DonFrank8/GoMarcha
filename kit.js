/*
 * Marcha – Kundenportal für Bezahlkunden (kit.html?k=<schlüssel>)
 *
 * 4.12.2026: Paket-Seite (SQL #36)
 * 4.12.2026: Stufe A (SQL #37) – „Por publicar“ (was laut Plan ansteht), „✓ Hecho“,
 *            „Publicados“ (zum Wiederholen), „Mi plan“ (Kunde stellt seine Posting-Zeiten ein).
 *
 * Alles läuft über die öffentlichen Funktionen marcha_client_kit / _kit_mark / _set_plan,
 * die nur mit dem geheimen Schlüssel genau dieses Kunden funktionieren.
 */
(function () {
  "use strict";

  const SUPABASE_URL = "https://dwyhpirtbjfmohcnhdak.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable__H_WNdy1NIfoQbQfyNILKQ_Qb8wQfgn";
  const ES_DAY = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const ES_MON = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const DEFAULT_PLAN = [{ kind: "post", days_before: 3, time: "12:00" }, { kind: "story", days_before: 0, time: "13:00" }];
  const KIND = { post: "Post", story: "Story" };

  const $ = (id) => document.getElementById(id);
  const list = $("list");
  let sb = null;
  let token = "";
  let data = null;
  let tab = "todo";

  function el(tag, attrs, children) {
    const n = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (v === null || v === undefined || v === false) return;
      if (k === "text") n.textContent = v; else if (k === "class") n.className = v; else n.setAttribute(k, v);
    });
    (children || []).forEach((c) => c && n.append(typeof c === "string" ? document.createTextNode(c) : c));
    return n;
  }

  let toastTimer = null;
  function toast(text) {
    const t = $("toast");
    t.textContent = text; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
  }

  function state(text) { $("tabs").hidden = true; list.textContent = ""; list.append(el("p", { class: "state", text })); }

  // ── Datum ──────────────────────────────────────────────────────────────────
  function parseYmd(ymd) {
    const [y, m, d] = String(ymd || "").slice(0, 10).split("-").map(Number);
    return y ? new Date(Date.UTC(y, m - 1, d)) : null;
  }
  function addDays(ymd, n) { const d = parseYmd(ymd); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function dateEs(ymd, time) {
    const dt = parseYmd(ymd);
    if (!dt) return "";
    const day = ES_DAY[dt.getUTCDay()];
    return `${day[0].toUpperCase()}${day.slice(1)} ${dt.getUTCDate()} de ${ES_MON[dt.getUTCMonth()]}${time ? ` · ${time}` : ""}`;
  }
  function shortEs(ymd) {
    const dt = parseYmd(ymd);
    return dt ? `${ES_DAY[dt.getUTCDay()].slice(0, 3)} ${dt.getUTCDate()} ${ES_MON[dt.getUTCMonth()].slice(0, 3)}` : "";
  }
  function dayLabel(n) { return n === 0 ? "el mismo día" : n === 1 ? "1 día antes" : `${n} días antes`; }
  function postedOn(iso) {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("es-ES", { timeZone: "Europe/Madrid", day: "numeric", month: "short" });
  }

  // ── Bilder teilen / speichern ──────────────────────────────────────────────
  function fileName(item, kind, url) {
    const ext = (String(url).match(/\.(jpe?g|png|webp)(\?|$)/i) || [, "jpg"])[1].toLowerCase();
    const slug = String(item.title || "flyer").normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase().slice(0, 40) || "flyer";
    return `${item.event_date || "flyer"}-${slug}-${kind}.${ext}`;
  }

  // Bilder vorab laden: iOS erlaubt „Teilen“ nur direkt nach dem Tippen, ohne lange Wartezeit.
  const fileCache = new Map();
  function getFile(item, kind, url) {
    if (!fileCache.has(url)) {
      const p = loadFile(item, kind, url);
      p.catch(() => fileCache.delete(url));
      fileCache.set(url, p);
    }
    return fileCache.get(url);
  }
  async function loadFile(item, kind, url) {
    const r = await fetch(url, { mode: "cors" });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const blob = await r.blob();
    return new File([blob], fileName(item, kind, url), { type: blob.type || "image/jpeg" });
  }

  async function copyText(text, silent) {
    try {
      await navigator.clipboard.writeText(text);
      if (!silent) toast("Texto copiado ✓");
      return true;
    } catch (_e) {
      if (!silent) window.prompt("Copia el texto:", text);
      return false;
    }
  }

  async function save(item, kind, url, button) {
    button.disabled = true;
    try {
      const file = await getFile(item, kind, url);
      const a = el("a", { href: URL.createObjectURL(file), download: file.name });
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast("Imagen guardada ✓");
    } catch (_e) {
      window.open(url, "_blank", "noopener");
      toast("Mantén pulsada la imagen para guardarla");
    } finally { button.disabled = false; }
  }

  async function share(item, kind, url, caption, button) {
    button.disabled = true;
    try {
      const copied = kind === "post" && caption ? await copyText(caption, true) : false;
      const file = await getFile(item, kind, url);
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        if (copied) toast("Texto copiado ✓ – pégalo en Instagram");
        await navigator.share({ files: [file] });
      } else {
        await save(item, kind, url, button);
      }
    } catch (e) {
      if (e && e.name === "NotAllowedError") toast("Pulsa «Publicar» otra vez");
      else if (e && e.name !== "AbortError") toast("No se pudo compartir – usa Guardar");
    } finally { button.disabled = false; }
  }

  // Text mit Sprachwahl (ES/EN) + Kopieren; getLang/setLang teilen die Wahl mit den Knöpfen
  function captionBlock(item, ref) {
    if (!item.caption_es && !item.caption_en) return null;
    const pre = el("pre", { text: ref.get() });
    const tabs = el("div", { class: "langs" });
    const mk = (code, label) => {
      if (!item[`caption_${code}`]) return;
      const b = el("button", { type: "button", text: label, "aria-pressed": String(ref.lang === code) });
      b.addEventListener("click", () => {
        ref.lang = code; pre.textContent = ref.get();
        tabs.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      });
      tabs.append(b);
    };
    mk("es", "Español"); mk("en", "English");
    const copyBtn = el("button", { type: "button", class: "ghost", text: "📋 Copiar texto" });
    copyBtn.addEventListener("click", () => copyText(ref.get()));
    return el("details", { class: "caption" }, [el("summary", { text: "Texto para el post" }), tabs, pre, copyBtn]);
  }
  function captionRef(item) {
    const ref = { lang: item.caption_es ? "es" : "en" };
    ref.get = () => (ref.lang === "es" ? item.caption_es : item.caption_en) || "";
    return ref;
  }

  // ── Was steht an? ──────────────────────────────────────────────────────────
  const urlOf = (item, kind) => (kind === "post" ? item.post_url : item.story_url);

  function tasksOf() {
    const today = data.today;
    const plan = Array.isArray(data.plan) ? data.plan : [];
    const out = [];
    (data.items || []).forEach((item) => {
      const posted = item.posted || {};
      if (item.event_date) {
        if (item.event_date < today) return;
        plan.forEach((s) => {
          const slot = `${s.kind}:${s.days_before}`;
          if (!urlOf(item, s.kind) || posted[slot]) return;
          out.push({ item, kind: s.kind, slot, due: addDays(item.event_date, -s.days_before), time: s.time });
        });
      } else {
        ["post", "story"].forEach((kind) => {
          const slot = `${kind}:x`;
          if (!urlOf(item, kind) || posted[slot]) return;
          out.push({ item, kind, slot, due: null, time: null });
        });
      }
    });
    return out.sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999") ||
      String(a.time || "").localeCompare(String(b.time || "")) || a.item.id - b.item.id);
  }

  function groupOf(t) {
    const today = data.today;
    if (!t.due) return "any";
    if (t.due < today) return "late";
    if (t.due === today) return "today";
    if (t.due === addDays(today, 1)) return "tomorrow";
    return "later";
  }
  const GROUPS = [
    ["late", "⏰ Atrasado – publícalo cuanto antes"],
    ["today", "📣 Hoy"],
    ["tomorrow", "Mañana"],
    ["later", "Próximamente"],
    ["any", "Cuando quieras"]
  ];

  async function mark(item, slot, done, button) {
    if (button) button.disabled = true;
    try {
      const { error } = await sb.rpc("marcha_client_kit_mark", { p_token: token, p_kit_id: item.id, p_slot: slot, p_done: done });
      if (error) throw error;
      item.posted = Object.assign({}, item.posted);
      if (done) item.posted[slot] = new Date().toISOString(); else delete item.posted[slot];
      render();
      toast(done ? "¡Hecho! ✓ Lo tienes en «Publicados»" : "Vuelve a estar en «Por publicar»");
    } catch (e) {
      console.error(e);
      toast("No se pudo guardar. Inténtalo de nuevo.");
      if (button) button.disabled = false;
    }
  }

  function taskCard(t) {
    const { item, kind } = t;
    const url = urlOf(item, kind);
    const ref = captionRef(item);
    getFile(item, kind, url).catch(() => null);
    const pub = el("button", { type: "button", class: "primary", text: "📲 Publicar ahora" });
    const sav = el("button", { type: "button", class: "ghost", text: "Guardar" });
    const done = el("button", { type: "button", class: "done", text: "✓ Hecho" });
    pub.addEventListener("click", () => share(item, kind, url, ref.get(), pub));
    sav.addEventListener("click", () => save(item, kind, url, sav));
    done.addEventListener("click", () => mark(item, t.slot, true, done));
    const when = t.due ? `Publicar: ${t.due === data.today ? "hoy" : shortEs(t.due)}${t.time ? ` · ${t.time}` : ""}` : "Publicar cuando quieras";
    const body = el("div", { class: "task__body" }, [
      el("span", { class: `badge badge--${kind}`, text: KIND[kind] }),
      el("h2", { text: item.title }),
      item.event_date ? el("p", { class: "date", text: `Evento: ${dateEs(item.event_date, item.event_time)}` }) : null,
      el("p", { class: "when", text: when }),
      el("div", { class: "row" }, [pub, sav, done])
    ]);
    const urgent = t.due && t.due <= data.today;
    const card = el("article", { class: `task task--${kind}${urgent ? " task--urgent" : ""}` }, [
      el("img", { src: url, alt: KIND[kind], loading: "lazy", class: "task__img" }), body
    ]);
    if (kind === "post") { const cap = captionBlock(item, ref); if (cap) card.append(cap); }
    return card;
  }

  function renderTodo() {
    const tasks = tasksOf();
    if (!tasks.length) {
      list.append(el("p", { class: "state", text: (data.items || []).length
        ? "¡Todo publicado! 🎉 Cuando haya flyers nuevos te avisamos por WhatsApp."
        : "Todavía no hay flyers nuevos. Te avisamos por WhatsApp en cuanto estén listos. 🎶" }));
      return;
    }
    GROUPS.forEach(([key, label]) => {
      const g = tasks.filter((t) => groupOf(t) === key);
      if (!g.length) return;
      list.append(el("h3", { class: `group group--${key}`, text: label }));
      g.forEach((t) => list.append(taskCard(t)));
    });
  }

  // ── Publicados (zum Wiederholen) ───────────────────────────────────────────
  function imageBlock(item, kind, url, ref) {
    const img = el("img", { src: url, alt: KIND[kind], loading: "lazy" });
    const b1 = el("button", { type: "button", class: "primary", text: "📲 Publicar otra vez" });
    const b2 = el("button", { type: "button", class: "ghost", text: "Guardar" });
    b1.addEventListener("click", () => share(item, kind, url, ref.get(), b1));
    b2.addEventListener("click", () => save(item, kind, url, b2));
    return el("div", { class: "img" }, [el("span", { class: "label", text: kind === "post" ? "Post (feed)" : "Story" }), img, el("div", { class: "row" }, [b1, b2])]);
  }

  function slotLabel(slot) {
    const [kind, d] = slot.split(":");
    return `${KIND[kind] || kind}${d === "x" ? "" : ` (${dayLabel(Number(d))})`}`;
  }

  function renderDone() {
    const items = (data.items || []).filter((it) => Object.keys(it.posted || {}).length)
      .map((it) => ({ it, last: Object.values(it.posted).sort().pop() }))
      .sort((a, b) => String(b.last).localeCompare(String(a.last)));
    if (!items.length) {
      list.append(el("p", { class: "state", text: "Aquí aparecerán los flyers que marques con «✓ Hecho», para repetirlos cuando quieras." }));
      return;
    }
    items.forEach(({ it }) => {
      const ref = captionRef(it);
      const imgs = el("div", { class: "imgs" });
      if (it.post_url) imgs.append(imageBlock(it, "post", it.post_url, ref));
      if (it.story_url) imgs.append(imageBlock(it, "story", it.story_url, ref));
      if (!it.post_url || !it.story_url) imgs.style.gridTemplateColumns = "1fr";
      const log = el("ul", { class: "log" });
      Object.entries(it.posted).sort((a, b) => String(a[1]).localeCompare(String(b[1]))).forEach(([slot, at]) => {
        const undo = el("button", { type: "button", class: "link", text: "Deshacer" });
        undo.addEventListener("click", () => mark(it, slot, false, undo));
        log.append(el("li", {}, [`✓ ${slotLabel(slot)} publicado el ${postedOn(at)} · `, undo]));
      });
      const past = it.event_date && it.event_date < data.today;
      list.append(el("article", { class: "item" }, [
        el("h2", { text: it.title }),
        it.event_date ? el("p", { class: "date", text: `${past ? "Fue el " : ""}${dateEs(it.event_date, it.event_time)}` }) : null,
        log, imgs, captionBlock(it, ref)
      ]));
    });
  }

  // ── Mi plan ────────────────────────────────────────────────────────────────
  function renderPlan() {
    let rows = (Array.isArray(data.plan) && data.plan.length ? data.plan : DEFAULT_PLAN).map((s) => Object.assign({}, s));
    const box = el("div", { class: "item plan" });
    const draw = () => {
      box.textContent = "";
      box.append(
        el("h2", { text: "¿Cuándo quieres publicar?" }),
        el("p", { class: "sub", text: "Cada flyer aparece en «Por publicar» el día que toca. Puedes añadir varias publicaciones por evento." })
      );
      rows.forEach((s, i) => {
        const kind = el("select", { "aria-label": "Tipo", class: "k" }, ["post", "story"].map((k) => el("option", { value: k, text: KIND[k] })));
        kind.value = s.kind;
        kind.addEventListener("change", () => { s.kind = kind.value; });
        const days = el("select", { "aria-label": "Día", class: "d" });
        for (let d = 0; d <= 14; d += 1) days.append(el("option", { value: String(d), text: dayLabel(d) }));
        days.value = String(s.days_before);
        days.addEventListener("change", () => { s.days_before = Number(days.value); });
        const time = el("input", { type: "time", "aria-label": "Hora", step: "900", class: "t" });
        time.value = s.time;
        time.addEventListener("change", () => { s.time = time.value; });
        const del = el("button", { type: "button", class: "ghost x", text: "✕", "aria-label": "Quitar" });
        del.disabled = rows.length <= 1;
        del.addEventListener("click", () => { rows.splice(i, 1); draw(); });
        box.append(el("div", { class: "plan__row" }, [kind, days, time, del]));
      });
      const add = el("button", { type: "button", class: "ghost", text: "➕ Añadir publicación" });
      add.disabled = rows.length >= 8;
      add.addEventListener("click", () => { rows.push({ kind: "story", days_before: 1, time: "19:00" }); draw(); });
      const saveBtn = el("button", { type: "button", class: "primary", text: "Guardar mi plan" });
      saveBtn.addEventListener("click", () => savePlan(rows, saveBtn));
      const reset = el("button", { type: "button", class: "link", text: "Volver al plan recomendado (post 3 días antes, story el mismo día)" });
      reset.addEventListener("click", () => { rows = DEFAULT_PLAN.map((s) => Object.assign({}, s)); draw(); });
      box.append(add, saveBtn, reset);
    };
    draw();
    list.append(box);
  }

  async function savePlan(rows, button) {
    const plan = rows.map((s) => ({ kind: s.kind, days_before: Number(s.days_before), time: String(s.time || "").slice(0, 5) }));
    if (plan.some((s) => !/^([01]\d|2[0-3]):[0-5]\d$/.test(s.time))) { toast("Pon una hora en cada fila"); return; }
    const keys = plan.map((s) => `${s.kind}:${s.days_before}`);
    if (new Set(keys).size !== keys.length) { toast("Hay dos filas iguales (mismo tipo y día)"); return; }
    button.disabled = true;
    try {
      const { error } = await sb.rpc("marcha_client_set_plan", { p_token: token, p_plan: plan });
      if (error) throw error;
      data.plan = plan;
      tab = "todo"; render();
      toast("Plan guardado ✓");
    } catch (e) {
      console.error(e);
      toast("No se pudo guardar. Inténtalo de nuevo.");
      button.disabled = false;
    }
  }

  // ── Anzeige ────────────────────────────────────────────────────────────────
  function render() {
    const tabs = $("tabs");
    tabs.hidden = false;
    const n = tasksOf().filter((t) => t.due && t.due <= data.today).length;
    const doneCount = (data.items || []).filter((it) => Object.keys(it.posted || {}).length).length;
    tabs.querySelectorAll("button").forEach((b) => {
      const key = b.dataset.tab;
      b.setAttribute("aria-pressed", String(key === tab));
      if (key === "todo") b.textContent = n ? `Por publicar (${n})` : "Por publicar";
      if (key === "done") b.textContent = doneCount ? `Publicados (${doneCount})` : "Publicados";
    });
    list.textContent = "";
    if (tab === "done") renderDone(); else if (tab === "plan") renderPlan(); else renderTodo();
  }

  async function init() {
    token = new URLSearchParams(location.search).get("k") || "";
    if (!/^[0-9a-f-]{36}$/i.test(token)) { state("Este enlace no es válido. Pide uno nuevo a Marcha."); return; }
    $("tabs").addEventListener("click", (e) => {
      const b = e.target.closest("button[data-tab]");
      if (!b || !data) return;
      tab = b.dataset.tab; render(); window.scrollTo({ top: 0 });
    });
    try {
      sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false } });
      const { data: d, error } = await sb.rpc("marcha_client_kit", { p_token: token });
      if (error) throw error;
      if (!d) { state("Este enlace no es válido. Pide uno nuevo a Marcha."); return; }
      const c = d.client || {};
      const name = c.venue_name || c.name || "";
      if (name) { $("title").textContent = `Tus flyers · ${name}`; document.title = `Tus flyers · ${name} · Marcha`; }
      if (!c.active) { state("Tu paquete está en pausa en este momento. Escríbenos y lo activamos. 🙂"); return; }
      data = d;
      data.today = data.today || new Date().toISOString().slice(0, 10);
      data.items = Array.isArray(data.items) ? data.items : [];
      if (!Array.isArray(data.plan) || !data.plan.length) data.plan = DEFAULT_PLAN;
      render();
    } catch (e) {
      console.error(e);
      state("No se pudo cargar. Comprueba tu conexión e inténtalo de nuevo.");
    }
  }

  void init();
})();
