/*
 * Marcha Admin – Bereich „Buchhaltung“ (Teil 2, 8.12.2026, Freigabe Frank)
 *
 * Eigene Datei wie admin-clients.js (admin.js meldet Seitenwechsel über „marcha-admin-nav“).
 * Daten: Einnahmen = marcha_client_payments (#36), Ausgaben = marcha_expenses (#39),
 * Belege im PRIVATEN Bucket „marcha-receipts“ (#39). Alles nur für Admins (RLS). Kein Secret im Browser.
 *
 *  • Monatsübersicht je Jahr: Einnahmen, Ausgaben, Gewinn (netto) + IVA eingenommen/bezahlt.
 *    Einnahmen zählen im Monat „bezahlt am“. Monatliche Ausgaben zählen ab ihrem Datum jeden
 *    Monat bis „monatlich bis“ (leer = bis zum aktuellen Monat, nie in die Zukunft).
 *  • Ausgaben anlegen/bearbeiten/löschen, Beleg (Foto/PDF) hochladen und ansehen.
 *  • ⬇️ Export je Quartal als CSV (Spanisch, Excel-tauglich) für den Gestor: Ingresos, Gastos,
 *    Resumen. Belege als Links (7 Tage gültig).
 */
(function () {
  "use strict";

  const SUPABASE_URL = "https://dwyhpirtbjfmohcnhdak.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable__H_WNdy1NIfoQbQfyNILKQ_Qb8wQfgn";
  const BUCKET = "marcha-receipts";
  const TZ = "Europe/Madrid";
  const MAX_FILE = 10 * 1024 * 1024;
  const LINK_DAYS = 7;

  let client = null;
  let loading = false;
  let data = { payments: [], clients: [], expenses: [] };
  const ui = { year: null, form: null, month: null, open: new Set() }; // open: aufgeklappte Bereiche im Monat ("<ym>:inc" / "<ym>:exp") // form: null | "new" | "edit:<id>" | "mnew:<ym>" | "medit:<ym>:<id>"; month: aufgeklappter Monat "YYYY-MM"

  function getClient() {
    if (!client) client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    return client;
  }
  const $ = (id) => document.getElementById(id);

  // ── Sprache (gleicher Schlüssel wie der Kunden-Bereich) ─────────────────────
  const ADMIN_LANG_KEY = "marcha_admin_lang";
  const ADMIN_LOCALE = { de: "de-DE", en: "en-GB", es: "es-ES" };
  const I18N = {
    de: {
      viewTitle: "📒 Buchhaltung",
      viewIntro: "Einnahmen kommen automatisch aus den bestätigten Kunden-Zahlungen. Hier trägst du <strong>Ausgaben</strong> mit Beleg ein. Oben siehst du den <strong>Gewinn pro Monat</strong>, mit <strong>⬇️ Export</strong> bekommt der Gestor das Quartal als Excel-Datei.",
      langLabel: "Sprache", year: "Jahr",
      monthTitle: "Monatsübersicht {y}", colMonth: "Monat", colIncome: "Einnahmen", colExpense: "Ausgaben", colProfit: "Gewinn",
      colVatIn: "IVA eingenommen", colVatOut: "IVA bezahlt", sumYear: "Summe {y}", netNote: "Alle Beträge netto (ohne IVA).",
      exportTitle: "⬇️ Export für den Gestor", exportIntro: "CSV-Datei (öffnet in Excel) mit Einnahmen, Ausgaben und Zusammenfassung des Quartals – auf Spanisch. Belege sind als Links drin (7 Tage gültig).",
      exportBtn: "⬇️ {q} herunterladen", exportDone: "Export {q} erstellt.", exportFail: "Export fehlgeschlagen: {e}",
      expTitle: "Ausgaben", newExpense: "➕ Ausgabe erfassen",
      monthHint: "Monat antippen → alle Posten sehen und bearbeiten.", mIncome: "Einnahmen", mExpense: "Ausgaben", mNone: "keine",
      mNewExpense: "➕ Ausgabe im {m}", mEditPay: "Zahlung bearbeiten (öffnet „Kunden“)", mRecurring: "🔁 monatlich – Änderung gilt für alle Monate", noExpenses: "Noch keine Ausgaben in {y}.",
      monthlyTag: "🔁 monatlich", monthlyUntil: "bis {d}", monthlyRunning: "läuft",
      receipt: "📎 Beleg", noReceipt: "kein Beleg", edit: "✏️", del: "✕", delConfirm: "Ausgabe „{v}“ ({a}) löschen? Der Beleg wird mit gelöscht.",
      deleted: "Ausgabe gelöscht.", saved: "Ausgabe gespeichert.", saveFail: "Speichern fehlgeschlagen: {e}", deleteFail: "Löschen fehlgeschlagen: {e}",
      loadFail: "Buchhaltung laden fehlgeschlagen: {e}", tablesMissing: "Die Tabelle für Ausgaben fehlt noch – bitte zuerst SQL #39 (supabase-buchhaltung.sql) ausführen.",
      receiptFail: "Beleg öffnen fehlgeschlagen: {e}", fileTooBig: "Datei ist größer als 10 MB.", uploading: "Beleg wird hochgeladen …",
      fDate: "Datum *", fVendor: "Anbieter *", fCategory: "Kategorie", fDesc: "Beschreibung", fInvoice: "Rechnungsnummer",
      fAmount: "Betrag netto (€) *", fVatRate: "IVA-Satz (%)", fMethod: "Zahlungsart", fMonthly: "Monatlich wiederkehrend (z. B. Abo)",
      fMonthlyUntil: "Monatlich bis (leer = läuft noch)", fReceipt: "Beleg (Foto oder PDF, max. 10 MB)", fReceiptKeep: "Vorhandenen Beleg behalten – neue Datei ersetzt ihn",
      fNote: "Notiz", phVendor: "z. B. Postiz", phDesc: "z. B. Abo Social-Media-Tool", vatTotal: "IVA {v} · Gesamt {t}",
      save: "✓ Speichern", cancel: "Abbrechen", net: "netto",
      cat_software: "Software/Abos", cat_werbung: "Werbung", cat_telefon: "Telefon/Internet", cat_hardware: "Geräte", cat_buero: "Büro",
      cat_reise: "Fahrten/Reisen", cat_gebuehren: "Gebühren/Bank", cat_beratung: "Beratung/Gestor", cat_sonstiges: "Sonstiges",
      mTransfer: "Überweisung", mBizum: "Bizum", mCash: "Bar", mCard: "Karte", mOther: "Sonstiges"
    },
    en: {
      viewTitle: "📒 Accounting",
      viewIntro: "Income comes automatically from confirmed customer payments. Enter <strong>expenses</strong> with receipts here. At the top you see <strong>profit per month</strong>; <strong>⬇️ Export</strong> gives the accountant the quarter as an Excel file.",
      langLabel: "Language", year: "Year",
      monthTitle: "Monthly overview {y}", colMonth: "Month", colIncome: "Income", colExpense: "Expenses", colProfit: "Profit",
      colVatIn: "VAT collected", colVatOut: "VAT paid", sumYear: "Total {y}", netNote: "All amounts net (without VAT).",
      exportTitle: "⬇️ Export for the accountant", exportIntro: "CSV file (opens in Excel) with the quarter's income, expenses and summary – in Spanish. Receipts are included as links (valid 7 days).",
      exportBtn: "⬇️ Download {q}", exportDone: "Export {q} created.", exportFail: "Export failed: {e}",
      expTitle: "Expenses", newExpense: "➕ Add expense",
      monthHint: "Tap a month → see and edit all entries.", mIncome: "Income", mExpense: "Expenses", mNone: "none",
      mNewExpense: "➕ Expense in {m}", mEditPay: "Edit payment (opens “Customers”)", mRecurring: "🔁 monthly – changes apply to all months", noExpenses: "No expenses in {y} yet.",
      monthlyTag: "🔁 monthly", monthlyUntil: "until {d}", monthlyRunning: "running",
      receipt: "📎 Receipt", noReceipt: "no receipt", edit: "✏️", del: "✕", delConfirm: "Delete expense “{v}” ({a})? The receipt is deleted too.",
      deleted: "Expense deleted.", saved: "Expense saved.", saveFail: "Saving failed: {e}", deleteFail: "Deleting failed: {e}",
      loadFail: "Loading accounting failed: {e}", tablesMissing: "The expenses table is missing – please run SQL #39 (supabase-buchhaltung.sql) first.",
      receiptFail: "Opening receipt failed: {e}", fileTooBig: "File is larger than 10 MB.", uploading: "Uploading receipt …",
      fDate: "Date *", fVendor: "Vendor *", fCategory: "Category", fDesc: "Description", fInvoice: "Invoice number",
      fAmount: "Net amount (€) *", fVatRate: "VAT rate (%)", fMethod: "Payment method", fMonthly: "Recurring monthly (e.g. subscription)",
      fMonthlyUntil: "Monthly until (empty = still running)", fReceipt: "Receipt (photo or PDF, max 10 MB)", fReceiptKeep: "Keep existing receipt – a new file replaces it",
      fNote: "Note", phVendor: "e.g. Postiz", phDesc: "e.g. social media tool subscription", vatTotal: "VAT {v} · Total {t}",
      save: "✓ Save", cancel: "Cancel", net: "net",
      cat_software: "Software/subscriptions", cat_werbung: "Advertising", cat_telefon: "Phone/internet", cat_hardware: "Equipment", cat_buero: "Office",
      cat_reise: "Travel", cat_gebuehren: "Fees/bank", cat_beratung: "Advice/accountant", cat_sonstiges: "Other",
      mTransfer: "Bank transfer", mBizum: "Bizum", mCash: "Cash", mCard: "Card", mOther: "Other"
    },
    es: {
      viewTitle: "📒 Contabilidad",
      viewIntro: "Los ingresos salen solos de los pagos confirmados de clientes. Aquí apuntas los <strong>gastos</strong> con su justificante. Arriba ves el <strong>beneficio por mes</strong>; con <strong>⬇️ Exportar</strong> el gestor recibe el trimestre en Excel.",
      langLabel: "Idioma", year: "Año",
      monthTitle: "Resumen mensual {y}", colMonth: "Mes", colIncome: "Ingresos", colExpense: "Gastos", colProfit: "Beneficio",
      colVatIn: "IVA repercutido", colVatOut: "IVA soportado", sumYear: "Total {y}", netNote: "Todos los importes sin IVA.",
      exportTitle: "⬇️ Exportar para el gestor", exportIntro: "Archivo CSV (se abre en Excel) con ingresos, gastos y resumen del trimestre. Los justificantes van como enlaces (válidos 7 días).",
      exportBtn: "⬇️ Descargar {q}", exportDone: "Exportación {q} creada.", exportFail: "Error al exportar: {e}",
      expTitle: "Gastos", newExpense: "➕ Añadir gasto",
      monthHint: "Toca un mes → ver y editar todos los apuntes.", mIncome: "Ingresos", mExpense: "Gastos", mNone: "ninguno",
      mNewExpense: "➕ Gasto en {m}", mEditPay: "Editar pago (abre «Clientes»)", mRecurring: "🔁 mensual – el cambio vale para todos los meses", noExpenses: "Aún no hay gastos en {y}.",
      monthlyTag: "🔁 mensual", monthlyUntil: "hasta {d}", monthlyRunning: "activo",
      receipt: "📎 Justificante", noReceipt: "sin justificante", edit: "✏️", del: "✕", delConfirm: "¿Borrar el gasto «{v}» ({a})? También se borra el justificante.",
      deleted: "Gasto borrado.", saved: "Gasto guardado.", saveFail: "Error al guardar: {e}", deleteFail: "Error al borrar: {e}",
      loadFail: "Error al cargar la contabilidad: {e}", tablesMissing: "Falta la tabla de gastos – ejecuta primero el SQL #39 (supabase-buchhaltung.sql).",
      receiptFail: "Error al abrir el justificante: {e}", fileTooBig: "El archivo pesa más de 10 MB.", uploading: "Subiendo justificante …",
      fDate: "Fecha *", fVendor: "Proveedor *", fCategory: "Categoría", fDesc: "Descripción", fInvoice: "Nº de factura",
      fAmount: "Base imponible (€) *", fVatRate: "Tipo IVA (%)", fMethod: "Forma de pago", fMonthly: "Gasto mensual (p. ej. suscripción)",
      fMonthlyUntil: "Mensual hasta (vacío = sigue)", fReceipt: "Justificante (foto o PDF, máx. 10 MB)", fReceiptKeep: "Se mantiene el justificante actual – un archivo nuevo lo sustituye",
      fNote: "Nota", phVendor: "p. ej. Postiz", phDesc: "p. ej. suscripción herramienta redes", vatTotal: "IVA {v} · Total {t}",
      save: "✓ Guardar", cancel: "Cancelar", net: "base",
      cat_software: "Software/suscripciones", cat_werbung: "Publicidad", cat_telefon: "Teléfono/internet", cat_hardware: "Equipos", cat_buero: "Oficina",
      cat_reise: "Desplazamientos", cat_gebuehren: "Comisiones/banco", cat_beratung: "Asesoría/gestor", cat_sonstiges: "Otros",
      mTransfer: "Transferencia", mBizum: "Bizum", mCash: "Efectivo", mCard: "Tarjeta", mOther: "Otro"
    }
  };
  const CATS = ["software", "werbung", "telefon", "hardware", "buero", "reise", "gebuehren", "beratung", "sonstiges"];
  const METHOD_KEY = { tarjeta: "mCard", transferencia: "mTransfer", bizum: "mBizum", efectivo: "mCash", otro: "mOther" };
  // Spanische Bezeichnungen für den Export (immer Spanisch, unabhängig von der Admin-Sprache)
  const ES = I18N.es;

  function lang() {
    try { const s = localStorage.getItem(ADMIN_LANG_KEY); return I18N[s] ? s : "de"; } catch (_e) { return "de"; }
  }
  let LANG = lang();
  function t(key, params) {
    const s = (I18N[LANG] && I18N[LANG][key]) ?? I18N.de[key] ?? key;
    return String(s).replace(/\{(\w+)\}/g, (_m, k) => (params && params[k] !== undefined ? params[k] : ""));
  }
  const catLabel = (c, dict) => (dict || I18N[LANG])[`cat_${c}`] || c;
  const methodLabel = (m, dict) => (METHOD_KEY[m] ? (dict || I18N[LANG])[METHOD_KEY[m]] : m);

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
    const f = $("adminAccountingFeedback");
    if (!f) return;
    f.hidden = !text;
    f.textContent = text || "";
    f.className = `feedback${kind ? ` is-${kind}` : ""}`;
  }

  // ── Datum / Zahlen ──────────────────────────────────────────────────────────
  function todayYmd() {
    return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  }
  const ymOf = (ymd) => String(ymd || "").slice(0, 7); // "2026-12"
  function nextYm(ym) {
    let [y, m] = ym.split("-").map(Number);
    m += 1; if (m > 12) { m = 1; y += 1; }
    return `${y}-${String(m).padStart(2, "0")}`;
  }
  function fmtDate(ymd, forExport) {
    const [y, m, d] = String(ymd || "").slice(0, 10).split("-");
    if (!y) return "–";
    return !forExport && LANG === "de" ? `${d}.${m}.${y}` : `${d}/${m}/${y}`;
  }
  const monthName = (ym, dict) => new Date(`${ym}-15T12:00:00Z`).toLocaleString(ADMIN_LOCALE[dict ? "es" : LANG], { month: "long", timeZone: "UTC" });
  const round2 = (n) => Math.round(Number(n || 0) * 100) / 100;
  const eur = (n) => Number(n || 0).toLocaleString(ADMIN_LOCALE[LANG], { style: "currency", currency: "EUR" });
  const num = (n) => round2(n).toFixed(2).replace(".", ","); // Export: Komma als Dezimalzeichen (Excel Spanien)
  const quarterOf = (ym) => Math.floor((Number(ym.slice(5, 7)) - 1) / 3) + 1;

  // Monatliche Ausgaben: ein Eintrag je Monat ab spent_on bis monthly_until bzw. aktuellem Monat
  function expenseMonths(x) {
    const start = ymOf(x.spent_on);
    if (!x.monthly) return [start];
    const nowYm = ymOf(todayYmd());
    const end = x.monthly_until ? (ymOf(x.monthly_until) < nowYm ? ymOf(x.monthly_until) : nowYm) : nowYm;
    const out = [];
    for (let ym = start; ym <= end && out.length < 240; ym = nextYm(ym)) out.push(ym);
    return out.length ? out : [start];
  }
  // Alle Buchungen (Einnahmen + Ausgaben) aufgeteilt nach Monat
  function bookings() {
    const names = new Map(data.clients.map((c) => [c.id, c]));
    const income = data.payments.map((p) => ({
      ym: ymOf(p.paid_on), date: p.paid_on, net: Number(p.amount || 0), vat: Number(p.vat_amount || 0), rate: Number(p.vat_rate || 0),
      client: names.get(p.client_id) || {}, p
    }));
    const expense = data.expenses.flatMap((x) => expenseMonths(x).map((ym, i) => ({
      ym, date: i === 0 ? x.spent_on : `${ym}-${x.spent_on.slice(8, 10)}`.replace(/-(29|30|31)$/, "-28"),
      net: Number(x.amount || 0), vat: Number(x.vat_amount || 0), rate: Number(x.vat_rate || 0), recurring: x.monthly, x
    })));
    return { income, expense };
  }
  function sumBy(list, ym) {
    return list.filter((b) => b.ym === ym).reduce((s, b) => ({ net: s.net + b.net, vat: s.vat + b.vat }), { net: 0, vat: 0 });
  }

  // ── Laden ───────────────────────────────────────────────────────────────────
  async function isAdmin() {
    const { data: s } = await getClient().auth.getSession();
    return s?.session?.user?.app_metadata?.role === "admin";
  }
  async function fetchAll() {
    const c = getClient();
    const [pay, cl, exp] = await Promise.all([
      c.from("marcha_client_payments").select("*").order("paid_on").limit(5000),
      c.from("marcha_clients").select("id,name,legal_name,tax_id").limit(1000),
      c.from("marcha_expenses").select("*").order("spent_on", { ascending: false }).limit(5000)
    ]);
    for (const r of [pay, cl, exp]) if (r.error) throw r.error;
    data = { payments: pay.data || [], clients: cl.data || [], expenses: exp.data || [] };
  }
  async function load() {
    if (!$("adminAccountingList") || loading) return;
    loading = true;
    try {
      if (!(await isAdmin())) return;
      LANG = lang();
      await fetchAll();
      render();
    } catch (error) {
      console.error("Buchhaltung laden fehlgeschlagen:", error);
      const msg = String(error?.message || error);
      feedback(/marcha_expenses/.test(msg) && /exist|schema cache/i.test(msg) ? t("tablesMissing") : t("loadFail", { e: msg }), "error");
    } finally {
      loading = false;
    }
  }

  // ── Anzeige ─────────────────────────────────────────────────────────────────
  function applyViewTexts() {
    const view = $("adminViewAccounting");
    if (!view) return;
    const h = view.querySelector(".admin-view__h");
    const intro = view.querySelector(".card__intro");
    if (h) h.textContent = t("viewTitle");
    if (intro) intro.innerHTML = t("viewIntro"); // feste Texte aus der Tabelle oben
  }
  function langSwitch() {
    const box = el("div", { class: "mc-lang", role: "group", "aria-label": t("langLabel") });
    [["de", "DE"], ["en", "EN"], ["es", "ES"]].forEach(([code, label]) => {
      const b = el("button", { type: "button", class: `button ${code === LANG ? "button--primary" : "button--ghost"}`, text: label, "aria-pressed": String(code === LANG) });
      b.addEventListener("click", () => {
        if (code === LANG) return;
        LANG = code;
        try { localStorage.setItem(ADMIN_LANG_KEY, code); } catch (_e) { /* egal */ }
        render();
      });
      box.append(b);
    });
    return box;
  }
  function years() {
    const ys = new Set([Number(todayYmd().slice(0, 4))]);
    data.payments.forEach((p) => ys.add(Number(String(p.paid_on).slice(0, 4))));
    data.expenses.forEach((x) => ys.add(Number(String(x.spent_on).slice(0, 4))));
    return [...ys].filter(Boolean).sort((a, b) => b - a);
  }

  function render() {
    const list = $("adminAccountingList");
    if (!list) return;
    list.textContent = "";
    applyViewTexts();
    if (!ui.year) ui.year = Number(todayYmd().slice(0, 4));

    const yearSel = el("select", { class: "mc-input ma-year", "aria-label": t("year") },
      years().map((y) => el("option", { value: String(y), text: String(y), selected: y === ui.year ? "selected" : null })));
    yearSel.addEventListener("change", () => { ui.year = Number(yearSel.value); render(); });
    const add = el("button", { type: "button", class: "button button--primary", text: t("newExpense") });
    add.addEventListener("click", () => { ui.form = ui.form === "new" ? null : "new"; render(); });
    list.append(el("div", { class: "admin-org-card__actions" }, [add, yearSel, langSwitch()]));
    if (ui.form === "new") list.append(expenseForm(null));

    list.append(monthTable(), exportBox()); // Ausgaben nur im aufgeklappten Monat (10.12.2026, Wunsch Frank)
  }

  function monthTable() {
    const y = ui.year;
    const { income, expense } = bookings();
    const nowYm = ymOf(todayYmd());
    const rows = [];
    const tot = { inc: 0, exp: 0, vin: 0, vout: 0 };
    for (let m = 1; m <= 12; m++) {
      const ym = `${y}-${String(m).padStart(2, "0")}`;
      if (ym > nowYm) break; // keine leeren Zukunftsmonate
      const i = sumBy(income, ym); const e = sumBy(expense, ym);
      tot.inc += i.net; tot.exp += e.net; tot.vin += i.vat; tot.vout += e.vat;
      rows.push([ym, i.net, e.net, i.vat, e.vat]);
    }
    const tr = (cells, cls, ym) => el("tr", { class: cls }, cells.map((c, idx) => {
      if (idx === 0) {
        if (!ym) return el("th", { scope: "row", text: c });
        const b = el("button", { type: "button", class: "ma-month", "aria-expanded": ui.month === ym ? "true" : "false",
          text: `${ui.month === ym ? "▾" : "▸"} ${c}` });
        b.addEventListener("click", () => { ui.month = ui.month === ym ? null : ym; ui.form = null; render(); });
        return el("th", { scope: "row" }, [b]);
      }
      const profit = idx === 3;
      return el("td", { class: profit ? (c < 0 ? "ma-neg" : "ma-pos") : null, text: eur(c) });
    }));
    const table = el("table", { class: "ma-table" }, [
      el("thead", {}, [el("tr", {}, [t("colMonth"), t("colIncome"), t("colExpense"), t("colProfit"), t("colVatIn"), t("colVatOut")]
        .map((h) => el("th", { scope: "col", text: h })))]),
      el("tbody", {}, rows.flatMap(([ym, inc, exp, vin, vout]) => {
        const row = tr([monthName(ym), inc, exp, inc - exp, vin, vout], ui.month === ym ? "ma-open" : null, ym);
        if (ui.month !== ym) return [row];
        return [row, el("tr", { class: "ma-detail" }, [el("td", { colspan: "6" }, [monthDetail(ym, income, expense)])])];
      })),
      el("tfoot", {}, [tr([t("sumYear", { y }), tot.inc, tot.exp, tot.inc - tot.exp, tot.vin, tot.vout], "ma-total")])
    ]);
    return el("section", { class: "admin-org-card" }, [
      el("h3", { class: "mc-h", text: t("monthTitle", { y }) }),
      el("p", { class: "mc-muted", text: t("monthHint") }),
      el("div", { class: "ma-scroll" }, [table]),
      el("p", { class: "mc-muted", text: t("netNote") })
    ]);
  }

  function exportBox() {
    const y = ui.year;
    const nowYm = ymOf(todayYmd());
    const actions = el("div", { class: "admin-org-card__actions" });
    for (let q = 1; q <= 4; q++) {
      const firstYm = `${y}-${String((q - 1) * 3 + 1).padStart(2, "0")}`;
      if (firstYm > nowYm) break;
      const label = `Q${q} ${y}`;
      const b = el("button", { type: "button", class: "button button--ghost", text: t("exportBtn", { q: label }) });
      b.addEventListener("click", () => void exportQuarter(y, q, b));
      actions.append(b);
    }
    return el("section", { class: "admin-org-card" }, [
      el("h3", { class: "mc-h", text: t("exportTitle") }),
      el("p", { class: "mc-muted", text: t("exportIntro") }),
      actions
    ]);
  }

  // Aufgeklappter Monat (10.12.2026, Wunsch Frank): alle Posten des Monats, Ausgaben direkt bearbeiten
  function monthDetail(ym, income, expense) {
    const box = el("div", { class: "ma-month-box" });
    const add = el("button", { type: "button", class: "button button--primary", text: t("mNewExpense", { m: monthName(ym) }) });
    add.addEventListener("click", () => { ui.form = ui.form === `mnew:${ym}` ? null : `mnew:${ym}`; render(); });
    box.append(el("div", { class: "admin-org-card__actions" }, [add]));
    if (ui.form === `mnew:${ym}`) {
      const nowYmd = todayYmd();
      box.append(expenseForm(null, ymOf(nowYmd) === ym ? nowYmd : `${ym}-01`));
    }

    const inc = income.filter((b) => b.ym === ym).sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const incBox = el("details", { class: "ma-sec", open: ui.open.has(`${ym}:inc`) ? "open" : null }, [el("summary", { class: "ma-sub",
      text: `${t("mIncome")} (${inc.length}) · ${eur(inc.reduce((sum, b) => sum + b.net, 0))}` })]);
    incBox.addEventListener("toggle", () => { if (incBox.open) ui.open.add(`${ym}:inc`); else ui.open.delete(`${ym}:inc`); });
    box.append(incBox);
    if (!inc.length) incBox.append(el("p", { class: "mc-muted", text: t("mNone") }));
    inc.forEach((b) => {
      const p = b.p;
      const ed = el("button", { type: "button", class: "button button--ghost", text: t("edit"), title: t("mEditPay"), "aria-label": t("mEditPay") });
      ed.addEventListener("click", () => {
        if (window.MarchaClients?.openPayment) window.MarchaClients.openPayment(p.id);
        document.querySelector('[data-admin-nav="clients"]')?.click();
      });
      const vat = Number(p.vat_amount) ? ` + IVA ${eur(p.vat_amount)} = ${eur(p.total)}` : "";
      incBox.append(el("div", { class: "ma-exp" }, [
        el("div", { class: "mc-row__main" }, [
          el("strong", { text: b.client.name || "–" }),
          ` · ${fmtDate(p.paid_on)} · ${eur(p.amount)} ${t("net")}${vat} · ${methodLabel(p.method)}`,
          p.note ? el("div", { class: "mc-muted", text: p.note }) : null
        ]),
        el("div", { class: "mc-row__actions" }, [ed])
      ]));
    });

    const exp = expense.filter((b) => b.ym === ym).sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const editingHere = exp.some((b) => ui.form === `medit:${ym}:${b.x.id}`);
    const expBox = el("details", { class: "ma-sec", open: editingHere || ui.open.has(`${ym}:exp`) ? "open" : null }, [el("summary", { class: "ma-sub",
      text: `${t("mExpense")} (${exp.length}) · ${eur(exp.reduce((sum, b) => sum + b.net, 0))}` })]);
    expBox.addEventListener("toggle", () => { if (expBox.open) ui.open.add(`${ym}:exp`); else ui.open.delete(`${ym}:exp`); });
    box.append(expBox);
    if (!exp.length) expBox.append(el("p", { class: "mc-muted", text: t("mNone") }));
    exp.forEach((b) => {
      const key = `medit:${ym}:${b.x.id}`;
      expBox.append(expenseRow(b.x, key, b.date));
      if (ui.form === key) {
        if (b.x.monthly) expBox.append(el("p", { class: "mc-muted", text: t("mRecurring") }));
        expBox.append(expenseForm(b.x));
      }
    });
    return box;
  }

  function expenseRow(x, formKey, shownDate) {
    const actions = el("div", { class: "mc-row__actions" });
    if (x.receipt_path) {
      const r = el("button", { type: "button", class: "button button--ghost", text: t("receipt") });
      r.addEventListener("click", () => void openReceipt(x, r));
      actions.append(r);
    }
    const ed = el("button", { type: "button", class: "button button--ghost", text: t("edit"), title: "Bearbeiten" });
    ed.addEventListener("click", () => { ui.form = ui.form === formKey ? null : formKey; render(); });
    const del = el("button", { type: "button", class: "button button--ghost", text: t("del") });
    del.addEventListener("click", () => {
      if (!window.confirm(t("delConfirm", { v: x.vendor, a: eur(x.total) }))) return;
      void removeExpense(x, del);
    });
    actions.append(ed, del);
    const monthly = x.monthly ? ` · ${t("monthlyTag")} ${x.monthly_until ? t("monthlyUntil", { d: fmtDate(x.monthly_until) }) : `(${t("monthlyRunning")})`}` : "";
    const vat = Number(x.vat_amount) ? ` + IVA ${eur(x.vat_amount)} = ${eur(x.total)}` : "";
    return el("div", { class: "ma-exp" }, [
      el("div", { class: "mc-row__main" }, [
        el("strong", { text: x.vendor }),
        ` · ${fmtDate(shownDate || x.spent_on)} · ${eur(x.amount)} ${t("net")}${vat} · ${catLabel(x.category)} · ${methodLabel(x.method)}${monthly}`,
        x.description ? el("div", { class: "mc-muted", text: x.description }) : null,
        !x.receipt_path ? el("div", { class: "mc-muted", text: `⚠️ ${t("noReceipt")}` }) : null
      ]),
      actions
    ]);
  }

  function input(name, value, attrs) {
    return el("input", Object.assign({ name, class: "mc-input", value: value ?? "" }, attrs || {}));
  }
  function field(label, control) {
    return el("label", { class: "mc-field" }, [el("span", { text: label }), control]);
  }
  function expenseForm(x, defaultDate) {
    const f = el("form", { class: "mc-form" });
    const amountI = input("amount", x ? x.amount : "", { type: "number", min: "0", step: "0.01", required: "required", inputmode: "decimal" });
    const rateI = input("vat_rate", x ? x.vat_rate : 21, { type: "number", min: "0", max: "30", step: "0.01" });
    const totalLine = el("p", { class: "mc-muted" });
    const calc = () => {
      const net = round2(amountI.value); const rate = Number(rateI.value || 0); const vat = round2(net * rate / 100);
      totalLine.textContent = t("vatTotal", { v: eur(vat), t: eur(net + vat) });
      return { net, vat, rate };
    };
    amountI.addEventListener("input", calc); rateI.addEventListener("input", calc);
    calc();
    const cat = el("select", { name: "category", class: "mc-input" },
      CATS.map((c) => el("option", { value: c, text: catLabel(c), selected: (x ? x.category : "software") === c ? "selected" : null })));
    const method = el("select", { name: "method", class: "mc-input" },
      Object.keys(METHOD_KEY).map((m) => el("option", { value: m, text: methodLabel(m), selected: (x ? x.method : "tarjeta") === m ? "selected" : null })));
    const monthlyI = el("input", { type: "checkbox", name: "monthly", checked: x?.monthly ? "checked" : null });
    const untilI = input("monthly_until", x?.monthly_until || "", { type: "date" });
    const untilField = field(t("fMonthlyUntil"), untilI);
    const syncMonthly = () => { untilField.hidden = !monthlyI.checked; };
    monthlyI.addEventListener("change", syncMonthly); syncMonthly();
    const fileI = el("input", { type: "file", name: "receipt", class: "mc-input", accept: "image/*,application/pdf" });

    f.append(...[
      field(t("fDate"), input("spent_on", x ? x.spent_on : (defaultDate || todayYmd()), { type: "date", required: "required" })),
      field(t("fVendor"), input("vendor", x?.vendor, { required: "required", maxlength: "120", placeholder: t("phVendor") })),
      field(t("fCategory"), cat),
      field(t("fDesc"), input("description", x?.description, { maxlength: "300", placeholder: t("phDesc") })),
      field(t("fAmount"), amountI),
      field(t("fVatRate"), rateI),
      totalLine,
      field(t("fMethod"), method),
      field(t("fInvoice"), input("invoice_no", x?.invoice_no, { maxlength: "80" })),
      el("label", { class: "mc-field ma-check" }, [monthlyI, el("span", { text: t("fMonthly") })]),
      untilField,
      field(t("fReceipt"), fileI),
      x?.receipt_path ? el("p", { class: "mc-muted", text: `📎 ${t("fReceiptKeep")}` }) : null,
      field(t("fNote"), input("note", x?.note, { maxlength: "500" }))
    ].filter(Boolean)); // ohne Filter würde „null“ als Text erscheinen
    const save = el("button", { type: "submit", class: "button button--primary", text: t("save") });
    const cancel = el("button", { type: "button", class: "button button--ghost", text: t("cancel") });
    cancel.addEventListener("click", () => { ui.form = null; render(); });
    f.append(el("div", { class: "admin-org-card__actions" }, [save, cancel]));

    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(f);
      const { net, vat, rate } = calc();
      const file = fileI.files && fileI.files[0];
      if (file && file.size > MAX_FILE) { feedback(t("fileTooBig"), "error"); return; }
      const monthly = monthlyI.checked;
      const row = {
        spent_on: fd.get("spent_on"), vendor: String(fd.get("vendor") || "").trim(), category: fd.get("category"),
        description: String(fd.get("description") || "").trim() || null, invoice_no: String(fd.get("invoice_no") || "").trim() || null,
        amount: net, vat_rate: rate, vat_amount: vat, method: fd.get("method"),
        monthly, monthly_until: monthly ? (fd.get("monthly_until") || null) : null,
        note: String(fd.get("note") || "").trim() || null, updated_at: new Date().toISOString()
      };
      save.disabled = true;
      let uploaded = null;
      try {
        if (file) {
          feedback(t("uploading"));
          uploaded = await uploadReceipt(file, row.spent_on);
          row.receipt_path = uploaded;
        }
        const q = getClient().from("marcha_expenses");
        const { error } = x ? await q.update(row).eq("id", x.id) : await q.insert(row);
        if (error) throw error;
        if (x && uploaded && x.receipt_path) await getClient().storage.from(BUCKET).remove([x.receipt_path]); // alter Beleg weg
        ui.form = null;
        await fetchAll(); render();
        feedback(t("saved"), "success");
      } catch (error) {
        if (uploaded) await getClient().storage.from(BUCKET).remove([uploaded]); // nichts Verwaistes liegen lassen
        feedback(t("saveFail", { e: error?.message || error }), "error");
        save.disabled = false;
      }
    });
    return f;
  }

  // ── Belege ──────────────────────────────────────────────────────────────────
  async function uploadReceipt(file, ymd) {
    const ext = (String(file.name).match(/\.([a-z0-9]{2,5})$/i)?.[1] || (file.type === "application/pdf" ? "pdf" : "jpg")).toLowerCase();
    const path = `${String(ymd).slice(0, 4)}/${ymd}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    const { error } = await getClient().storage.from(BUCKET).upload(path, file, { contentType: file.type || undefined, upsert: false });
    if (error) throw error;
    return path;
  }
  async function openReceipt(x, button) {
    // Fenster sofort öffnen (sonst blockiert der Handy-Browser das Popup), Adresse danach setzen
    const win = window.open("about:blank", "_blank");
    button.disabled = true;
    try {
      const { data: s, error } = await getClient().storage.from(BUCKET).createSignedUrl(x.receipt_path, 300);
      if (error) throw error;
      if (win) win.location.href = s.signedUrl; else window.location.href = s.signedUrl;
    } catch (error) {
      if (win) win.close();
      feedback(t("receiptFail", { e: error?.message || error }), "error");
    } finally { button.disabled = false; }
  }
  async function removeExpense(x, button) {
    button.disabled = true;
    try {
      const { error } = await getClient().from("marcha_expenses").delete().eq("id", x.id);
      if (error) throw error;
      if (x.receipt_path) await getClient().storage.from(BUCKET).remove([x.receipt_path]);
      await fetchAll(); render(); feedback(t("deleted"), "success");
    } catch (error) { feedback(t("deleteFail", { e: error?.message || error }), "error"); button.disabled = false; }
  }

  // ── Export (CSV, Spanisch, Semikolon + Dezimalkomma für Excel Spanien) ──────
  function csvCell(v) {
    const s = v === null || v === undefined ? "" : String(v);
    return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }
  async function exportQuarter(y, q, button) {
    button.disabled = true;
    try {
      const months = [1, 2, 3].map((i) => `${y}-${String((q - 1) * 3 + i).padStart(2, "0")}`);
      const inQ = (b) => months.includes(b.ym);
      const { income, expense } = bookings();
      const inc = income.filter(inQ).sort((a, b) => a.date.localeCompare(b.date));
      const exp = expense.filter(inQ).sort((a, b) => a.date.localeCompare(b.date));

      // Belege als signierte Links (7 Tage)
      const paths = [...new Set(exp.map((b) => b.x.receipt_path).filter(Boolean))];
      const links = new Map();
      if (paths.length) {
        const { data: signed, error } = await getClient().storage.from(BUCKET).createSignedUrls(paths, LINK_DAYS * 86400);
        if (error) throw error;
        (signed || []).forEach((s) => { if (s.signedUrl) links.set(s.path, s.signedUrl); });
      }

      const lines = [];
      const push = (cells) => lines.push(cells.map(csvCell).join(";"));
      const qLabel = `${q}T ${y}`;
      push([`MARCHA – Libro de ingresos y gastos – ${qLabel}`]);
      push([`Generado el ${fmtDate(todayYmd(), true)}. Importes en euros.`]);
      push([]);
      push(["INGRESOS"]);
      push(["Fecha", "Cliente", "Razón social", "CIF/NIF", "Concepto", "Periodo", "Base imponible", "Tipo IVA %", "Cuota IVA", "Total", "Forma de pago"]);
      inc.forEach((b) => push([
        fmtDate(b.date, true), b.client.name || "", b.client.legal_name || "", b.client.tax_id || "",
        b.p.note || "Servicio de promoción Marcha", `${fmtDate(b.p.period_from, true)} – ${fmtDate(b.p.period_to, true)}`,
        num(b.net), num(b.rate), num(b.vat), num(b.net + b.vat), methodLabel(b.p.method, ES)
      ]));
      const si = inc.reduce((s, b) => ({ net: s.net + b.net, vat: s.vat + b.vat }), { net: 0, vat: 0 });
      push(["Total ingresos", "", "", "", "", "", num(si.net), "", num(si.vat), num(si.net + si.vat), ""]);
      push([]);
      push(["GASTOS"]);
      push(["Fecha", "Proveedor", "Nº factura", "Categoría", "Descripción", "Mensual", "Base imponible", "Tipo IVA %", "Cuota IVA", "Total", "Forma de pago", "Justificante"]);
      exp.forEach((b) => push([
        fmtDate(b.date, true), b.x.vendor, b.x.invoice_no || "", catLabel(b.x.category, ES), b.x.description || "",
        b.recurring ? "sí" : "no", num(b.net), num(b.rate), num(b.vat), num(b.net + b.vat), methodLabel(b.x.method, ES),
        b.x.receipt_path ? (links.get(b.x.receipt_path) || "sí") : "FALTA"
      ]));
      const se = exp.reduce((s, b) => ({ net: s.net + b.net, vat: s.vat + b.vat }), { net: 0, vat: 0 });
      push(["Total gastos", "", "", "", "", "", num(se.net), "", num(se.vat), num(se.net + se.vat), "", ""]);
      push([]);
      push(["RESUMEN"]);
      push(["Mes", "Ingresos (base)", "Gastos (base)", "Resultado", "IVA repercutido", "IVA soportado"]);
      months.forEach((ym) => {
        const i = sumBy(inc, ym); const e = sumBy(exp, ym);
        push([monthName(ym, true), num(i.net), num(e.net), num(i.net - e.net), num(i.vat), num(e.vat)]);
      });
      push([`Total ${qLabel}`, num(si.net), num(se.net), num(si.net - se.net), num(si.vat), num(se.vat)]);
      if (paths.length) { push([]); push([`Los enlaces a los justificantes caducan a los ${LINK_DAYS} días.`]); }

      const blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
      const a = el("a", { href: URL.createObjectURL(blob), download: `marcha-contabilidad-${y}-T${q}.csv` });
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      feedback(t("exportDone", { q: `Q${q} ${y}` }), "success");
    } catch (error) {
      feedback(t("exportFail", { e: error?.message || error }), "error");
    } finally { button.disabled = false; }
  }

  // ── Stil (ergänzt die mc-* Klassen aus admin-clients.js) ────────────────────
  const style = document.createElement("style");
  style.textContent = `
    .ma-year { width: auto; min-width: 96px; }
    .ma-scroll { overflow-x: auto; }
    .ma-table { width: 100%; border-collapse: collapse; font-size: .88rem; font-variant-numeric: tabular-nums; }
    .ma-table th, .ma-table td { padding: 6px 8px; text-align: right; white-space: nowrap; border-bottom: 1px solid rgba(255,255,255,.07); }
    .ma-table th:first-child { text-align: left; text-transform: capitalize; }
    .ma-table thead th { opacity: .7; font-weight: 600; }
    .ma-table .ma-total th, .ma-table .ma-total td { font-weight: 700; border-top: 1px solid rgba(255,255,255,.2); border-bottom: 0; }
    .ma-pos { color: #5fd38d; } .ma-neg { color: #ff6b6b; }
    .ma-month { all: unset; cursor: pointer; text-transform: capitalize; font-weight: 600; padding: 4px 0; }
    .ma-month:focus-visible { outline: 2px solid #ff7a3d; outline-offset: 2px; }
    .ma-table tr.ma-open th, .ma-table tr.ma-open td { background: rgba(255,122,61,.10); }
    .ma-table tr.ma-detail td { text-align: left; white-space: normal; padding: 10px 8px 14px; background: rgba(255,255,255,.03); }
    .ma-sub { margin: 12px 0 4px; font-size: .9rem; opacity: .85; cursor: pointer; font-weight: 600; }
    .ma-sec { margin-top: 4px; }
    .ma-exp { display: flex; gap: 10px; align-items: flex-start; justify-content: space-between; padding: 8px 0;
      border-bottom: 1px solid rgba(255,255,255,.06); font-size: .9rem; flex-wrap: wrap; }
    .ma-exp .mc-row__actions { margin-top: 0; }
    .ma-check { grid-template-columns: auto 1fr; align-items: center; }
    .ma-check > input { width: 20px; height: 20px; }
  `;
  document.head.append(style);

  // ── Start ───────────────────────────────────────────────────────────────────
  let lastSection = null;
  window.addEventListener("marcha-admin-nav", (ev) => {
    const section = ev.detail?.section;
    if (section === "accounting" && lastSection !== "accounting") { feedback(""); ui.form = null; void load(); }
    lastSection = section;
  });

  window.MarchaAccounting = { reload: load, expenseMonths };
})();
