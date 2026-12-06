/*
 * Marcha – Kundenportal für Bezahlkunden (kit.html?k=<schlüssel>)
 *
 * 4.12.2026: Paket-Seite (SQL #36)
 * 4.12.2026: Stufe A (SQL #37) – „Por publicar“ (was laut Plan ansteht), „✓ Hecho“,
 *            „Publicados“ (zum Wiederholen), „Mi plan“ (Kunde stellt seine Posting-Zeiten ein).
 * 4.12.2026: Oberfläche in Spanisch / Englisch / Deutsch. Startsprache aus der Handy-Einstellung,
 *            Umschalter oben, Wahl wird auf dem Gerät gemerkt. Post-Texte bleiben ES/EN.
 *
 * Alles läuft über die öffentlichen Funktionen marcha_client_kit / _kit_mark / _set_plan,
 * die nur mit dem geheimen Schlüssel genau dieses Kunden funktionieren.
 */
(function () {
  "use strict";

  const SUPABASE_URL = "https://dwyhpirtbjfmohcnhdak.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable__H_WNdy1NIfoQbQfyNILKQ_Qb8wQfgn";
  const DEFAULT_PLAN = [{ kind: "post", days_before: 3, time: "12:00" }, { kind: "story", days_before: 0, time: "13:00" }];
  const KIND = { post: "Post", story: "Story" };
  // Reichweite für Marcha (Freigabe Frank 4.12.2026): Zeile vor den Hashtags + Event-Link für den Story-Sticker
  const SITE = "https://www.gomarcha.com";
  const MARCHA_LINE = {
    es: "📲 Toda la música en directo de la Costa del Sol: @gomarcha · gomarcha.com",
    en: "📲 All the live music on the Costa del Sol: @gomarcha · gomarcha.com"
  };
  function withMarcha(text, code) {
    if (!text || /@gomarcha\b/i.test(text)) return text;
    const parts = text.split("\n\n");
    const last = parts[parts.length - 1].trim();
    if (parts.length > 1 && last.startsWith("#")) parts.splice(parts.length - 1, 0, MARCHA_LINE[code]);
    else parts.push(MARCHA_LINE[code]);
    return parts.join("\n\n");
  }
  const eventLink = (item) => (item.event_id
    ? `${SITE}/e/${encodeURIComponent(item.event_id)}?source=kit_story`
    : `${SITE}/?source=kit_story`);
  const LANG_KEY = "marcha_kit_lang";
  const LOCALE = { es: "es-ES", en: "en-GB", de: "de-DE" };

  // ── Texte ──────────────────────────────────────────────────────────────────
  const I18N = {
    es: {
      title: "Tus flyers", titleName: "Tus flyers · {name}",
      sub: "Listos para publicar en Instagram, Facebook y WhatsApp.",
      helpSummary: "¿Cómo publicar? (1 minuto)",
      help: [
        "En <strong>Por publicar</strong> ves lo que toca hoy y los próximos días.",
        "Pulsa <strong>📲 Publicar ahora</strong> y elige Instagram, Facebook o WhatsApp. El texto del post ya está copiado: pégalo en el pie de foto. En el ordenador: <strong>Guardar</strong> y súbelo tú.",
        "Pulsa <strong>✓ Hecho</strong>. Lo encontrarás en <strong>Publicados</strong> para repetirlo cuando quieras.",
        "En <strong>Mi plan</strong> eliges cuándo quieres publicar (por ejemplo 3 días antes y el mismo día).",
        "<strong>Post en Instagram:</strong> invita a <strong>@gomarcha</strong> como colaborador (Etiquetar personas → Invitar colaborador). El post sale en los dos perfiles y llega a mucha más gente.",
        "<strong>Story:</strong> «Publicar ahora» copia el link del evento. Añádelo con el sticker <strong>Enlace</strong> y menciona a <strong>@gomarcha</strong>."
      ],
      tabTodo: "Por publicar", tabDone: "Publicados", tabPlan: "⚙️ Mi plan", madeBy: "Hecho por",
      loading: "Cargando…",
      invalid: "Este enlace no es válido. Pide uno nuevo a Marcha.",
      paused: "Tu paquete está en pausa en este momento. Escríbenos y lo activamos. 🙂",
      loadFail: "No se pudo cargar. Comprueba tu conexión e inténtalo de nuevo.",
      copied: "Texto copiado ✓", copyPrompt: "Copia el texto:", saved: "Imagen guardada ✓",
      holdToSave: "Mantén pulsada la imagen para guardarla", copiedPaste: "Texto copiado ✓ – pégalo en Instagram",
      tapAgain: "Pulsa «Publicar» otra vez", shareFail: "No se pudo compartir – usa Guardar",
      captionSummary: "Texto para el post", copyText: "📋 Copiar texto",
      late: "⏰ Atrasado – publícalo cuanto antes", today: "📣 Hoy", tomorrow: "Mañana", later: "Próximamente", any: "Cuando quieras",
      markedDone: "¡Hecho! ✓ Lo tienes en «Publicados»", markedUndo: "Vuelve a estar en «Por publicar»",
      saveFail: "No se pudo guardar. Inténtalo de nuevo.",
      postNow: "📲 Publicar ahora", save: "Guardar", done: "✓ Hecho", postAgain: "📲 Publicar otra vez", undo: "Deshacer",
      when: "Publicar: {d}", whenToday: "hoy", whenAny: "Publicar cuando quieras", event: "Evento: {d}", wasOn: "Fue el {d}",
      allDone: "¡Todo publicado! 🎉 Cuando haya flyers nuevos te avisamos por WhatsApp.",
      noneYet: "Todavía no hay flyers nuevos. Te avisamos por WhatsApp en cuanto estén listos. 🎶",
      doneEmpty: "Aquí aparecerán los flyers que marques con «✓ Hecho», para repetirlos cuando quieras.",
      postedLine: "✓ {slot} publicado el {d} · ",
      sameDay: "el mismo día", oneDay: "1 día antes", nDays: "{n} días antes",
      planTitle: "¿Cuándo quieres publicar?",
      planSub: "Cada flyer aparece en «Por publicar» el día que toca. Puedes añadir varias publicaciones por evento.",
      type: "Tipo", day: "Día", time: "Hora", remove: "Quitar",
      addRow: "➕ Añadir publicación", savePlan: "Guardar mi plan",
      resetPlan: "Volver al plan recomendado (post 3 días antes, story el mismo día)",
      collabSummary: "⭐ Invita a @gomarcha como colaborador (más alcance)",
      collabSteps: [
        "Al publicar el post en Instagram, en la última pantalla pulsa <strong>Etiquetar personas</strong>.",
        "Pulsa <strong>Invitar colaborador</strong> y busca <strong>@gomarcha</strong>.",
        "¡Listo! Cuando lo aceptemos, el post sale también en el perfil de Marcha y lo ve mucha más gente. 🙌"
      ],
      storyTip: "🔗 En la story añade el sticker <strong>Enlace</strong> y pega el link (ya está copiado con «Publicar ahora»). Y menciona a <strong>@gomarcha</strong> con el sticker <strong>Mención</strong>: así la compartimos.",
      copyLink: "🔗 Copiar link", linkCopied: "Link copiado ✓ – pégalo en el sticker «Enlace»",
      needTime: "Pon una hora en cada fila", dupRows: "Hay dos filas iguales (mismo tipo y día)", planSaved: "Plan guardado ✓"
    },
    en: {
      title: "Your flyers", titleName: "Your flyers · {name}",
      sub: "Ready to post on Instagram, Facebook and WhatsApp.",
      helpSummary: "How to post (1 minute)",
      help: [
        "<strong>To post</strong> shows what's due today and in the next days.",
        "Tap <strong>📲 Post now</strong> and choose Instagram, Facebook or WhatsApp. The post text is already copied: paste it as the caption. On a computer: <strong>Save</strong> and upload it yourself.",
        "Tap <strong>✓ Done</strong>. You'll find it under <strong>Posted</strong> to repeat it whenever you like.",
        "In <strong>My plan</strong> you choose when you want to post (for example 3 days before and on the day).",
        "<strong>Instagram post:</strong> invite <strong>@gomarcha</strong> as a collaborator (Tag people → Invite collaborator). The post shows on both profiles and reaches many more people.",
        "<strong>Story:</strong> «Post now» copies the event link. Add it with the <strong>Link</strong> sticker and mention <strong>@gomarcha</strong>."
      ],
      tabTodo: "To post", tabDone: "Posted", tabPlan: "⚙️ My plan", madeBy: "Made by",
      loading: "Loading…",
      invalid: "This link isn't valid. Ask Marcha for a new one.",
      paused: "Your package is paused at the moment. Message us and we'll switch it back on. 🙂",
      loadFail: "Couldn't load. Check your connection and try again.",
      copied: "Text copied ✓", copyPrompt: "Copy the text:", saved: "Image saved ✓",
      holdToSave: "Press and hold the image to save it", copiedPaste: "Text copied ✓ – paste it in Instagram",
      tapAgain: "Tap «Post» again", shareFail: "Couldn't share – use Save",
      captionSummary: "Text for the post", copyText: "📋 Copy text",
      late: "⏰ Overdue – post it as soon as you can", today: "📣 Today", tomorrow: "Tomorrow", later: "Coming up", any: "Whenever you like",
      markedDone: "Done! ✓ You'll find it under «Posted»", markedUndo: "Back under «To post»",
      saveFail: "Couldn't save. Please try again.",
      postNow: "📲 Post now", save: "Save", done: "✓ Done", postAgain: "📲 Post again", undo: "Undo",
      when: "Post: {d}", whenToday: "today", whenAny: "Post whenever you like", event: "Event: {d}", wasOn: "Was on {d}",
      allDone: "All posted! 🎉 We'll message you on WhatsApp when there are new flyers.",
      noneYet: "No new flyers yet. We'll message you on WhatsApp as soon as they're ready. 🎶",
      doneEmpty: "Flyers you mark with «✓ Done» will appear here, so you can repeat them whenever you like.",
      postedLine: "✓ {slot} posted on {d} · ",
      sameDay: "on the day", oneDay: "1 day before", nDays: "{n} days before",
      planTitle: "When do you want to post?",
      planSub: "Each flyer shows up under «To post» on the right day. You can add several posts per event.",
      type: "Type", day: "Day", time: "Time", remove: "Remove",
      addRow: "➕ Add a post", savePlan: "Save my plan",
      resetPlan: "Back to the recommended plan (post 3 days before, story on the day)",
      collabSummary: "⭐ Invite @gomarcha as a collaborator (more reach)",
      collabSteps: [
        "When posting on Instagram, on the last screen tap <strong>Tag people</strong>.",
        "Tap <strong>Invite collaborator</strong> and search for <strong>@gomarcha</strong>.",
        "Done! Once we accept, the post also shows on Marcha's profile and reaches many more people. 🙌"
      ],
      storyTip: "🔗 In the story, add the <strong>Link</strong> sticker and paste the link (already copied by «Post now»). And mention <strong>@gomarcha</strong> with the <strong>Mention</strong> sticker so we can share it.",
      copyLink: "🔗 Copy link", linkCopied: "Link copied ✓ – paste it into the «Link» sticker",
      needTime: "Add a time to every row", dupRows: "Two rows are the same (same type and day)", planSaved: "Plan saved ✓"
    },
    de: {
      title: "Deine Flyer", titleName: "Deine Flyer · {name}",
      sub: "Fertig zum Posten auf Instagram, Facebook und WhatsApp.",
      helpSummary: "So postest du (1 Minute)",
      help: [
        "Unter <strong>Zu posten</strong> siehst du, was heute und in den nächsten Tagen ansteht.",
        "Tippe auf <strong>📲 Jetzt posten</strong> und wähle Instagram, Facebook oder WhatsApp. Der Text ist schon kopiert: einfach als Bildtext einfügen. Am Computer: <strong>Speichern</strong> und selbst hochladen.",
        "Tippe auf <strong>✓ Erledigt</strong>. Du findest es dann unter <strong>Gepostet</strong> und kannst es jederzeit wiederholen.",
        "Unter <strong>Mein Plan</strong> stellst du ein, wann du posten willst (z. B. 3 Tage vorher und am Eventtag).",
        "<strong>Instagram-Post:</strong> lade <strong>@gomarcha</strong> als Mitwirkende ein (Personen markieren → Mitwirkende einladen). Der Post erscheint in beiden Profilen und erreicht viel mehr Leute.",
        "<strong>Story:</strong> „Jetzt posten“ kopiert den Link zum Event. Füge ihn mit dem Sticker <strong>Link</strong> ein und erwähne <strong>@gomarcha</strong>."
      ],
      tabTodo: "Zu posten", tabDone: "Gepostet", tabPlan: "⚙️ Mein Plan", madeBy: "Erstellt von",
      loading: "Lädt…",
      invalid: "Dieser Link ist nicht gültig. Bitte Marcha um einen neuen.",
      paused: "Dein Paket ist gerade pausiert. Schreib uns, dann schalten wir es wieder frei. 🙂",
      loadFail: "Laden hat nicht geklappt. Prüfe deine Verbindung und versuche es nochmal.",
      copied: "Text kopiert ✓", copyPrompt: "Text kopieren:", saved: "Bild gespeichert ✓",
      holdToSave: "Bild gedrückt halten, um es zu speichern", copiedPaste: "Text kopiert ✓ – in Instagram einfügen",
      tapAgain: "Tippe nochmal auf „Posten“", shareFail: "Teilen ging nicht – nutze Speichern",
      captionSummary: "Text für den Post", copyText: "📋 Text kopieren",
      late: "⏰ Überfällig – bitte bald posten", today: "📣 Heute", tomorrow: "Morgen", later: "Demnächst", any: "Wann du willst",
      markedDone: "Erledigt! ✓ Du findest es unter „Gepostet“", markedUndo: "Wieder unter „Zu posten“",
      saveFail: "Speichern hat nicht geklappt. Bitte nochmal versuchen.",
      postNow: "📲 Jetzt posten", save: "Speichern", done: "✓ Erledigt", postAgain: "📲 Nochmal posten", undo: "Rückgängig",
      when: "Posten: {d}", whenToday: "heute", whenAny: "Posten, wann du willst", event: "Event: {d}", wasOn: "War am {d}",
      allDone: "Alles gepostet! 🎉 Sobald es neue Flyer gibt, melden wir uns per WhatsApp.",
      noneYet: "Noch keine neuen Flyer. Wir melden uns per WhatsApp, sobald sie fertig sind. 🎶",
      doneEmpty: "Hier erscheinen die Flyer, die du mit „✓ Erledigt“ abhakst – zum Wiederholen, wann du willst.",
      postedLine: "✓ {slot} gepostet am {d} · ",
      sameDay: "am Eventtag", oneDay: "1 Tag vorher", nDays: "{n} Tage vorher",
      planTitle: "Wann möchtest du posten?",
      planSub: "Jeder Flyer erscheint am passenden Tag unter „Zu posten“. Du kannst mehrere Postings pro Event anlegen.",
      type: "Art", day: "Tag", time: "Uhrzeit", remove: "Entfernen",
      addRow: "➕ Posting hinzufügen", savePlan: "Plan speichern",
      resetPlan: "Zurück zum empfohlenen Plan (Post 3 Tage vorher, Story am Eventtag)",
      collabSummary: "⭐ @gomarcha als Mitwirkende einladen (mehr Reichweite)",
      collabSteps: [
        "Beim Posten auf Instagram auf der letzten Seite <strong>Personen markieren</strong> antippen.",
        "<strong>Mitwirkende einladen</strong> antippen und <strong>@gomarcha</strong> suchen.",
        "Fertig! Sobald wir annehmen, erscheint der Post auch im Marcha-Profil und erreicht viel mehr Leute. 🙌"
      ],
      storyTip: "🔗 In der Story den Sticker <strong>Link</strong> hinzufügen und den Link einfügen (ist mit „Jetzt posten“ schon kopiert). Und <strong>@gomarcha</strong> mit dem Sticker <strong>Erwähnung</strong> markieren, dann teilen wir sie.",
      copyLink: "🔗 Link kopieren", linkCopied: "Link kopiert ✓ – im Sticker „Link“ einfügen",
      needTime: "Bitte in jeder Zeile eine Uhrzeit eintragen", dupRows: "Zwei Zeilen sind gleich (gleiche Art und gleicher Tag)", planSaved: "Plan gespeichert ✓"
    }
  };

  function detectLang() {
    try { const s = localStorage.getItem(LANG_KEY); if (I18N[s]) return s; } catch (_e) { /* egal */ }
    const prefs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""]);
    for (const p of prefs) { const code = String(p || "").slice(0, 2).toLowerCase(); if (I18N[code]) return code; }
    return "es";
  }
  let LANG = detectLang();
  function t(key, params) {
    const s = (I18N[LANG] && I18N[LANG][key]) ?? I18N.es[key] ?? key;
    return typeof s === "string" ? s.replace(/\{(\w+)\}/g, (_m, k) => (params && params[k] !== undefined ? params[k] : "")) : s;
  }

  const $ = (id) => document.getElementById(id);
  const list = $("list");
  let sb = null;
  let token = "";
  let data = null;
  let tab = "todo";
  let clientName = "";
  let lastState = "loading";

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
    const tEl = $("toast");
    tEl.textContent = text; tEl.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => tEl.classList.remove("show"), 2600);
  }

  function state(key) {
    lastState = key;
    $("tabs").hidden = true; list.textContent = ""; list.append(el("p", { class: "state", text: t(key) }));
  }

  // Feste Texte der Seite (Titel, Hilfe, Reiter, Fußzeile) + Sprach-Umschalter
  function applyStatic() {
    document.documentElement.lang = LANG;
    $("title").textContent = clientName ? t("titleName", { name: clientName }) : t("title");
    document.title = `${clientName ? t("titleName", { name: clientName }) : t("title")} · Marcha`;
    $("subtitle").textContent = t("sub");
    $("helpSummary").textContent = t("helpSummary");
    const ol = $("helpList");
    ol.textContent = "";
    t("help").forEach((html) => { const li = document.createElement("li"); li.innerHTML = html; ol.append(li); }); // feste Texte oben
    $("madeBy").textContent = t("madeBy");
    $("tabs").querySelector("[data-tab=plan]").textContent = t("tabPlan");
    $("langbar").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === LANG)));
  }

  function setLang(code) {
    if (!I18N[code] || code === LANG) return;
    LANG = code;
    try { localStorage.setItem(LANG_KEY, code); } catch (_e) { /* egal */ }
    applyStatic();
    if (data) render(); else state(lastState);
  }

  // ── Datum ──────────────────────────────────────────────────────────────────
  function parseYmd(ymd) {
    const [y, m, d] = String(ymd || "").slice(0, 10).split("-").map(Number);
    return y ? new Date(Date.UTC(y, m - 1, d)) : null;
  }
  function addDays(ymd, n) { const d = parseYmd(ymd); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function fmt(date, opts) { return new Intl.DateTimeFormat(LOCALE[LANG], Object.assign({ timeZone: "UTC" }, opts)).format(date); }
  function dateLong(ymd, time) {
    const dt = parseYmd(ymd);
    if (!dt) return "";
    const s = fmt(dt, { weekday: "long", day: "numeric", month: "long" });
    return `${s[0].toUpperCase()}${s.slice(1)}${time ? ` · ${time}` : ""}`;
  }
  function dateShort(ymd) { const dt = parseYmd(ymd); return dt ? fmt(dt, { weekday: "short", day: "numeric", month: "short" }) : ""; }
  function dayLabel(n) { return n === 0 ? t("sameDay") : n === 1 ? t("oneDay") : t("nDays", { n }); }
  function postedOn(iso) {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString(LOCALE[LANG], { timeZone: "Europe/Madrid", day: "numeric", month: "short" });
  }

  // ── Bilder teilen / speichern ──────────────────────────────────────────────
  function fileName(item, kind, url) {
    const ext = (String(url).match(/\.(jpe?g|png|webp|mp4)(\?|$)/i) || [, "jpg"])[1].toLowerCase();
    const slug = String(item.title || "flyer").normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase().slice(0, 40) || "flyer";
    return `${item.event_date || "flyer"}-${slug}-${kind}.${ext}`;
  }

  // Video (.mp4) statt Bild: Player anzeigen (stumm, mit Steuerung)
  const isVideo = (url) => /\.mp4(\?|$)/i.test(String(url));
  function media(url, alt, cls, lazy) {
    if (isVideo(url)) return el("video", { src: url, poster: String(url).replace(/\.mp4(\?.*)?$/i, "-poster.jpg"), class: cls || null, muted: "", playsinline: "", loop: "", controls: "", preload: "none" });
    return el("img", { src: url, alt, loading: lazy ? "lazy" : null, class: cls || null });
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
    return new File([blob], fileName(item, kind, url), { type: blob.type || (isVideo(url) ? "video/mp4" : "image/jpeg") });
  }

  async function copyText(text, silent) {
    try {
      await navigator.clipboard.writeText(text);
      if (!silent) toast(t("copied"));
      return true;
    } catch (_e) {
      if (!silent) window.prompt(t("copyPrompt"), text);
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
      toast(t("saved"));
    } catch (_e) {
      window.open(url, "_blank", "noopener");
      toast(t("holdToSave"));
    } finally { button.disabled = false; }
  }

  async function share(item, kind, url, caption, button) {
    button.disabled = true;
    try {
      const copied = kind === "post" && caption ? await copyText(caption, true) : false;
      const linkCopied = kind === "story" ? await copyText(eventLink(item), true) : false;
      const file = await getFile(item, kind, url);
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        if (copied) toast(t("copiedPaste"));
        else if (linkCopied) toast(t("linkCopied"));
        await navigator.share({ files: [file] });
      } else {
        await save(item, kind, url, button);
      }
    } catch (e) {
      if (e && e.name === "NotAllowedError") toast(t("tapAgain"));
      else if (e && e.name !== "AbortError") toast(t("shareFail"));
    } finally { button.disabled = false; }
  }

  // Post-Text mit Wahl Español/English + Kopieren (die Texte selbst gibt es nur ES/EN)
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
    const copyBtn = el("button", { type: "button", class: "ghost", text: t("copyText") });
    copyBtn.addEventListener("click", () => copyText(ref.get()));
    return el("details", { class: "caption" }, [el("summary", { text: t("captionSummary") }), tabs, pre, copyBtn]);
  }
  function captionRef(item) {
    const ref = { lang: (LANG === "en" && item.caption_en) || !item.caption_es ? "en" : "es" };
    ref.get = () => withMarcha((ref.lang === "es" ? item.caption_es : item.caption_en) || "", ref.lang);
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

  function groupOf(task) {
    const today = data.today;
    if (!task.due) return "any";
    if (task.due < today) return "late";
    if (task.due === today) return "today";
    if (task.due === addDays(today, 1)) return "tomorrow";
    return "later";
  }
  const GROUPS = ["late", "today", "tomorrow", "later", "any"];

  async function mark(item, slot, done, button) {
    if (button) button.disabled = true;
    try {
      const { error } = await sb.rpc("marcha_client_kit_mark", { p_token: token, p_kit_id: item.id, p_slot: slot, p_done: done });
      if (error) throw error;
      item.posted = Object.assign({}, item.posted);
      if (done) item.posted[slot] = new Date().toISOString(); else delete item.posted[slot];
      render();
      toast(done ? t("markedDone") : t("markedUndo"));
    } catch (e) {
      console.error(e);
      toast(t("saveFail"));
      if (button) button.disabled = false;
    }
  }

  function taskCard(task) {
    const { item, kind } = task;
    const url = urlOf(item, kind);
    const ref = captionRef(item);
    getFile(item, kind, url).catch(() => null);
    const pub = el("button", { type: "button", class: "primary", text: t("postNow") });
    const sav = el("button", { type: "button", class: "ghost", text: t("save") });
    const done = el("button", { type: "button", class: "done", text: t("done") });
    pub.addEventListener("click", () => share(item, kind, url, ref.get(), pub));
    sav.addEventListener("click", () => save(item, kind, url, sav));
    done.addEventListener("click", () => mark(item, task.slot, true, done));
    const when = task.due
      ? `${t("when", { d: task.due === data.today ? t("whenToday") : dateShort(task.due) })}${task.time ? ` · ${task.time}` : ""}`
      : t("whenAny");
    const body = el("div", { class: "task__body" }, [
      el("span", { class: `badge badge--${kind}`, text: KIND[kind] }),
      el("h2", { text: item.title }),
      item.event_date ? el("p", { class: "date", text: t("event", { d: dateLong(item.event_date, item.event_time) }) }) : null,
      el("p", { class: "when", text: when }),
      el("div", { class: "row" }, [pub, sav, done])
    ]);
    const urgent = task.due && task.due <= data.today;
    const card = el("article", { class: `task task--${kind}${urgent ? " task--urgent" : ""}` }, [
      media(url, KIND[kind], "task__img", true), body
    ]);
    if (kind === "post") { const cap = captionBlock(item, ref); if (cap) card.append(cap); card.append(collabTip()); }
    else card.append(storyTip(item));
    return card;
  }

  // Hinweise für mehr Reichweite: Collab-Einladung (Post) und Link-Sticker + Erwähnung (Story)
  function collabTip() {
    const ol = el("ol");
    t("collabSteps").forEach((html) => { const li = document.createElement("li"); li.innerHTML = html; ol.append(li); }); // feste Texte
    return el("details", { class: "tip" }, [el("summary", { text: t("collabSummary") }), ol]);
  }
  function storyTip(item) {
    const p = el("p"); p.innerHTML = t("storyTip"); // fester Text
    const b = el("button", { type: "button", class: "ghost", text: t("copyLink") });
    b.addEventListener("click", async () => { if (await copyText(eventLink(item), true)) toast(t("linkCopied")); else window.prompt(t("copyPrompt"), eventLink(item)); });
    return el("div", { class: "tip tip--story" }, [p, b]);
  }

  function renderTodo() {
    const tasks = tasksOf();
    if (!tasks.length) {
      list.append(el("p", { class: "state", text: (data.items || []).length ? t("allDone") : t("noneYet") }));
      return;
    }
    GROUPS.forEach((key) => {
      const g = tasks.filter((x) => groupOf(x) === key);
      if (!g.length) return;
      list.append(el("h3", { class: `group group--${key}`, text: t(key) }));
      g.forEach((x) => list.append(taskCard(x)));
    });
  }

  // ── Publicados (zum Wiederholen) ───────────────────────────────────────────
  function imageBlock(item, kind, url, ref) {
    const img = media(url, KIND[kind], null, true);
    const b1 = el("button", { type: "button", class: "primary", text: t("postAgain") });
    const b2 = el("button", { type: "button", class: "ghost", text: t("save") });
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
      list.append(el("p", { class: "state", text: t("doneEmpty") }));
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
        const undo = el("button", { type: "button", class: "link", text: t("undo") });
        undo.addEventListener("click", () => mark(it, slot, false, undo));
        log.append(el("li", {}, [t("postedLine", { slot: slotLabel(slot), d: postedOn(at) }), undo]));
      });
      const past = it.event_date && it.event_date < data.today;
      const when = dateLong(it.event_date, it.event_time);
      list.append(el("article", { class: "item" }, [
        el("h2", { text: it.title }),
        it.event_date ? el("p", { class: "date", text: past ? t("wasOn", { d: when }) : when }) : null,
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
      box.append(el("h2", { text: t("planTitle") }), el("p", { class: "sub", text: t("planSub") }));
      rows.forEach((s, i) => {
        const kind = el("select", { "aria-label": t("type"), class: "k" }, ["post", "story"].map((k) => el("option", { value: k, text: KIND[k] })));
        kind.value = s.kind;
        kind.addEventListener("change", () => { s.kind = kind.value; });
        const days = el("select", { "aria-label": t("day"), class: "d" });
        for (let d = 0; d <= 14; d += 1) days.append(el("option", { value: String(d), text: dayLabel(d) }));
        days.value = String(s.days_before);
        days.addEventListener("change", () => { s.days_before = Number(days.value); });
        const time = el("input", { type: "time", "aria-label": t("time"), step: "900", class: "t" });
        time.value = s.time;
        time.addEventListener("change", () => { s.time = time.value; });
        const del = el("button", { type: "button", class: "ghost x", text: "✕", "aria-label": t("remove") });
        del.disabled = rows.length <= 1;
        del.addEventListener("click", () => { rows.splice(i, 1); draw(); });
        box.append(el("div", { class: "plan__row" }, [kind, days, time, del]));
      });
      const add = el("button", { type: "button", class: "ghost", text: t("addRow") });
      add.disabled = rows.length >= 8;
      add.addEventListener("click", () => { rows.push({ kind: "story", days_before: 1, time: "19:00" }); draw(); });
      const saveBtn = el("button", { type: "button", class: "primary", text: t("savePlan") });
      saveBtn.addEventListener("click", () => savePlan(rows, saveBtn));
      const reset = el("button", { type: "button", class: "link", text: t("resetPlan") });
      reset.addEventListener("click", () => { rows = DEFAULT_PLAN.map((s) => Object.assign({}, s)); draw(); });
      box.append(add, saveBtn, reset);
    };
    draw();
    list.append(box);
  }

  async function savePlan(rows, button) {
    const plan = rows.map((s) => ({ kind: s.kind, days_before: Number(s.days_before), time: String(s.time || "").slice(0, 5) }));
    if (plan.some((s) => !/^([01]\d|2[0-3]):[0-5]\d$/.test(s.time))) { toast(t("needTime")); return; }
    const keys = plan.map((s) => `${s.kind}:${s.days_before}`);
    if (new Set(keys).size !== keys.length) { toast(t("dupRows")); return; }
    button.disabled = true;
    try {
      const { error } = await sb.rpc("marcha_client_set_plan", { p_token: token, p_plan: plan });
      if (error) throw error;
      data.plan = plan;
      tab = "todo"; render();
      toast(t("planSaved"));
    } catch (e) {
      console.error(e);
      toast(t("saveFail"));
      button.disabled = false;
    }
  }

  // ── Anzeige ────────────────────────────────────────────────────────────────
  function render() {
    const tabs = $("tabs");
    tabs.hidden = false;
    const n = tasksOf().filter((x) => x.due && x.due <= data.today).length;
    const doneCount = (data.items || []).filter((it) => Object.keys(it.posted || {}).length).length;
    tabs.querySelectorAll("button").forEach((b) => {
      const key = b.dataset.tab;
      b.setAttribute("aria-pressed", String(key === tab));
      if (key === "todo") b.textContent = n ? `${t("tabTodo")} (${n})` : t("tabTodo");
      if (key === "done") b.textContent = doneCount ? `${t("tabDone")} (${doneCount})` : t("tabDone");
    });
    list.textContent = "";
    if (tab === "done") renderDone(); else if (tab === "plan") renderPlan(); else renderTodo();
  }

  async function init() {
    applyStatic();
    $("langbar").addEventListener("click", (e) => { const b = e.target.closest("button[data-lang]"); if (b) setLang(b.dataset.lang); });
    token = new URLSearchParams(location.search).get("k") || "";
    if (!/^[0-9a-f-]{36}$/i.test(token)) { state("invalid"); return; }
    state("loading");
    $("tabs").addEventListener("click", (e) => {
      const b = e.target.closest("button[data-tab]");
      if (!b || !data) return;
      tab = b.dataset.tab; render(); window.scrollTo({ top: 0 });
    });
    try {
      sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false } });
      const { data: d, error } = await sb.rpc("marcha_client_kit", { p_token: token });
      if (error) throw error;
      if (!d) { state("invalid"); return; }
      const c = d.client || {};
      clientName = c.venue_name || c.name || "";
      applyStatic();
      if (!c.active) { state("paused"); return; }
      data = d;
      data.today = data.today || new Date().toISOString().slice(0, 10);
      data.items = Array.isArray(data.items) ? data.items : [];
      if (!Array.isArray(data.plan) || !data.plan.length) data.plan = DEFAULT_PLAN;
      render();
    } catch (e) {
      console.error(e);
      state("loadFail");
    }
  }

  void init();
})();
