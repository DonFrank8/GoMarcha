/*
 * Marcha – Paket-Seite für Bezahlkunden (kit.html?k=<schlüssel>, 4.12.2026)
 *
 * Liest über die öffentliche Funktion marcha_client_kit(p_token) (SQL #36) nur die
 * freigegebenen Pakete genau dieses Kunden. Ohne gültigen Schlüssel: nichts.
 * Pro Paket: Post + Story speichern/teilen, Text ES/EN kopieren.
 */
(function () {
  "use strict";

  const SUPABASE_URL = "https://dwyhpirtbjfmohcnhdak.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable__H_WNdy1NIfoQbQfyNILKQ_Qb8wQfgn";
  const ES_DAY = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const ES_MON = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

  const $ = (id) => document.getElementById(id);
  const list = $("list");

  function el(tag, attrs, children) {
    const n = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (v === null || v === undefined || v === false) return;
      if (k === "text") n.textContent = v; else if (k === "class") n.className = v; else n.setAttribute(k, v);
    });
    (children || []).forEach((c) => c && n.append(c));
    return n;
  }

  let toastTimer = null;
  function toast(text) {
    const t = $("toast");
    t.textContent = text; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
  }

  function state(text) { list.textContent = ""; list.append(el("p", { class: "state", text })); }

  function dateEs(ymd, time) {
    const [y, m, d] = String(ymd || "").split("-").map(Number);
    if (!y) return "";
    const dt = new Date(Date.UTC(y, m - 1, d));
    const day = ES_DAY[dt.getUTCDay()];
    return `${day[0].toUpperCase()}${day.slice(1)} ${d} de ${ES_MON[m - 1]}${time ? ` · ${time}` : ""}`;
  }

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
      if (e && e.name === "NotAllowedError") toast("Pulsa «Compartir» otra vez");
      else if (e && e.name !== "AbortError") toast("No se pudo compartir – usa Guardar");
    } finally { button.disabled = false; }
  }

  function imageBlock(item, kind, url, getCaption) {
    const img = el("img", { src: url, alt: kind === "post" ? "Post" : "Story", loading: "lazy" });
    getFile(item, kind, url).catch(() => null);
    const b1 = el("button", { type: "button", class: "primary", text: "Compartir" });
    const b2 = el("button", { type: "button", class: "ghost", text: "Guardar" });
    b1.addEventListener("click", () => share(item, kind, url, getCaption(), b1));
    b2.addEventListener("click", () => save(item, kind, url, b2));
    return el("div", { class: "img" }, [
      el("span", { class: "label", text: kind === "post" ? "Post (feed)" : "Story" }), img, el("div", { class: "row" }, [b1, b2])
    ]);
  }

  function renderItem(item) {
    let lang = item.caption_es ? "es" : "en";
    const getCaption = () => (lang === "es" ? item.caption_es : item.caption_en) || "";
    const imgs = el("div", { class: "imgs" });
    if (item.post_url) imgs.append(imageBlock(item, "post", item.post_url, getCaption));
    if (item.story_url) imgs.append(imageBlock(item, "story", item.story_url, getCaption));
    if (!item.post_url || !item.story_url) imgs.style.gridTemplateColumns = "1fr";

    const card = el("article", { class: "item" }, [
      el("h2", { text: item.title }),
      el("p", { class: "date", text: dateEs(item.event_date, item.event_time) }),
      imgs
    ]);

    if (item.caption_es || item.caption_en) {
      const pre = el("pre", { text: getCaption() });
      const tabs = el("div", { class: "tabs" });
      const mk = (code, label) => {
        if (!item[`caption_${code}`]) return;
        const b = el("button", { type: "button", text: label, "aria-pressed": String(lang === code) });
        b.addEventListener("click", () => {
          lang = code; pre.textContent = getCaption();
          tabs.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        });
        tabs.append(b);
      };
      mk("es", "Español"); mk("en", "English");
      const copyBtn = el("button", { type: "button", class: "ghost", text: "📋 Copiar texto" });
      copyBtn.addEventListener("click", () => copyText(getCaption()));
      card.append(el("div", { class: "caption" }, [tabs, pre, copyBtn]));
    }
    return card;
  }

  async function init() {
    const token = new URLSearchParams(location.search).get("k") || "";
    if (!/^[0-9a-f-]{36}$/i.test(token)) { state("Este enlace no es válido. Pide uno nuevo a Marcha."); return; }
    try {
      const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false } });
      const { data, error } = await sb.rpc("marcha_client_kit", { p_token: token });
      if (error) throw error;
      if (!data) { state("Este enlace no es válido. Pide uno nuevo a Marcha."); return; }
      const c = data.client || {};
      const name = c.venue_name || c.name || "";
      if (name) { $("title").textContent = `Tus flyers · ${name}`; document.title = `Tus flyers · ${name} · Marcha`; }
      if (!c.active) { state("Tu paquete está en pausa en este momento. Escríbenos y lo activamos. 🙂"); return; }
      const items = Array.isArray(data.items) ? data.items : [];
      if (!items.length) { state("Todavía no hay flyers nuevos. Te avisamos por WhatsApp en cuanto estén listos. 🎶"); return; }
      list.textContent = "";
      items.forEach((it) => list.append(renderItem(it)));
    } catch (e) {
      console.error(e);
      state("No se pudo cargar. Comprueba tu conexión e inténtalo de nuevo.");
    }
  }

  void init();
})();
