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

  const ES_DAY = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const EN_DAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const ES_MON = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const EN_MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  let client = null;
  let loading = false;
  let data = { clients: [], payments: [], kits: [], events: [], posts: [] };
let scrollToForm = false; // nach Sprung aus der Buchhaltung zur Zahlung scrollen
    const open = { form: null }; // welches Formular gerade offen ist (z. B. "pay:3", "payedit:7")
  const expanded = new Set();  // aufgeklappte Kunden-Karten (Kunden-ID)
  const view = { q: "", filter: "all" }; // Suche + Status-Filter der Kundenliste
  const EXPIRE_SOON_DAYS = 14;  // „läuft bald ab“ = aktiv und höchstens so viele Tage übrig

  function getClient() {
    if (!client) client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    return client;
  }
  const $ = (id) => document.getElementById(id);

  // ── Sprache (Kunden-Bereich: Deutsch / English / Español) ─────────────────
  const ADMIN_LANG_KEY = "marcha_admin_lang";
  const ADMIN_LOCALE = { de: "de-DE", en: "en-GB", es: "es-ES" };
  const I18N = {
    de: {
      viewTitle: "💼 Kunden",
      viewIntro: "Zahlende Kunden mit Paket-Seite. <strong>Zahlung bestätigen</strong> = Kunde ist bis zum Ende des Zeitraums aktiv (ohne IVA). <strong>Pakete</strong> aus passenden Events anlegen und per WhatsApp senden – der Kunde findet Post, Story und Text auf seiner Paket-Seite.",
      langLabel: "Sprache",
      mTransfer: "Überweisung", mBizum: "Bizum", mCash: "Bar", mCard: "Karte", mOther: "Sonstiges",
      paused: "Pausiert", activeUntil: "Aktiv bis {d}", inactivePaid: "Inaktiv – bezahlt bis {d}", inactiveNone: "Inaktiv – noch keine Zahlung",
      noBilling: "– (noch keine Rechnungsdaten)", vatWith: "mit IVA {r} %", vatWithout: "ohne IVA",
      sameDay: "am Eventtag", oneDay: "1 Tag vorher", nDays: "{n} Tage vorher",
      noWhatsapp: "Für „{name}“ ist keine WhatsApp-Nummer eingetragen (✏️ Bearbeiten).",
      remind: "📲 Erinnern", reminded: "✓ Erinnert", remindedAgain: "✓ Erinnert (nochmal)",
      dueTitle: "🔔 Heute fällig (Kunden posten selbst)", dueNone: "Heute steht bei keinem aktiven Kunden etwas an.", overdue: "(überfällig)",
      tablesMissing: "Die Kunden-Tabellen fehlen noch – bitte zuerst SQL #36 (supabase-kunden-pakete.sql) ausführen.",
      loadFail: "Laden fehlgeschlagen: {e}",
      newClient: "➕ Neuer Kunde", summary: "{n} Kunden · {a} aktiv · {m} pro Monat netto (aktive Kunden)",
      noClients: "Noch keine Kunden. Mit „➕ Neuer Kunde“ anlegen.", perMonth: "{p}/Monat",
      contact: "Kontakt", email: "E-Mail", billTo: "Rechnung an", vat: "IVA", eventsFrom: "Events von", or: "oder",
      nothing: "– (nichts eingetragen)", postingPlan: "Posting-Plan", planNote: "(ändert der Kunde selbst im Portal unter „Mein Plan“ / „Mi plan“)",
      kitLinkLabel: "Paket-Link", openKit: "Paket-Seite öffnen", note: "Notiz",
      confirmPay: "💶 Zahlung bestätigen", copyLink: "🔗 Link kopieren", linkCopied: "Link kopiert", edit: "✏️ Bearbeiten",
      resume: "▶ Fortsetzen", pause: "⏸ Pausieren", resumed: "„{name}“ läuft wieder.",
      pausedMsg: "„{name}“ ist pausiert – die Paket-Seite zeigt keine Pakete.",
      newLink: "🔄 Neuer Link", newLinkConfirm: "Neuen Link für „{name}“ erzeugen? Der alte Link funktioniert dann nicht mehr.",
      newLinkDone: "Neuer Link erzeugt – bitte dem Kunden schicken.", copyPrompt: "Kopieren:",
      fName: "Name (Kunde) *", phName: "z. B. Lola's Bar", fVenue: "Lokal (so steht es im Paket-Text)",
      fIg: "Instagram des Lokals (ohne @)", fLoc: "…oder Teil des Ortsnamens in Marcha", fContact: "Ansprechpartner",
      fWa: "WhatsApp (mit Ländervorwahl, nur Ziffern)", fEmail: "E-Mail", fLegal: "Firmenname / Razón social",
      phLegal: "z. B. Lolas Fuengirola S.L.", fTax: "CIF / NIF / NIE", fAddr: "Adresse (Straße, Nr.)", fZip: "PLZ",
      fCity: "Ort", fProv: "Provinz", fCountry: "Land", optVat: "mit IVA", fVatRate: "IVA-Satz (%)",
      fPlan: "Paket / Plan", fPrice: "Preis pro Monat netto (€)", fNotes: "Interne Notiz",
      save: "Speichern", createClient: "Kunde anlegen", cancel: "Abbrechen", saved: "Gespeichert.",
      created: "„{name}“ angelegt. Als Nächstes: 💶 Zahlung bestätigen – dann ist der Kunde aktiv.",
      saveFail: "Speichern fehlgeschlagen: {e}",
      vatTotal: "IVA {v} · Gesamt {t}",
      payIntro: "Zahlung von „{name}“ bestätigen ({vat}). Der Kunde ist dann bis zum Ende des Zeitraums aktiv.",
      fAmount: "Betrag netto (€) *", fPaidOn: "Bezahlt am", fFrom: "Gilt von", fTo: "bis", fMethod: "Zahlungsart", fNote: "Notiz",
      phPayNote: "z. B. Einführungspreis erster Monat", payConfirmBtn: "✓ Zahlung bestätigen", toBeforeFrom: "„bis“ liegt vor „von“.",
      paySaved: "Zahlung {amt} gespeichert – „{name}“ ist aktiv bis {d}.", paySaveFail: "Zahlung speichern fehlgeschlagen: {e}",
      packages: "📦 Pakete", sendAll: "📤 {n} neue Pakete zusammen senden", noUpcoming: "Keine kommenden Pakete.",
      freeKit: "➕ Paket ohne Event (z. B. Restaurant, Angebot)", eventsNoKit: "Events ohne Paket", createKit: "➕ Paket anlegen",
      noImage: "(ohne Bild)", tipMatch: "Tipp: Instagram des Lokals oder Ortsnamen eintragen (✏️ Bearbeiten), dann erscheinen hier die passenden Events.",
      sentOn: "gesendet {d}", draft: "Entwurf", notSent: "noch nicht gesendet", sendAgain: "📤 Nochmal senden", send: "📤 Senden",
      approve: "✓ Freigeben", approved: "Paket freigegeben.", textImages: "✏️ Text & Bilder",
      delKitConfirm: "Paket „{t}“ löschen? Das Event in Marcha bleibt.", kitDeleted: "Paket gelöscht.",
      noDate: "ohne Datum", postStory: "Post + Story", postOnly: "nur Post", posted: "gepostet",
      freeKitIntro: "Paket ohne Marcha-Event (z. B. Menü, Angebot, Restaurant). Mit Datum erscheint es im Portal nach dem Posting-Plan, ohne Datum unter „Wann du willst“.",
      fTitle: "Titel", fDate: "Datum (optional)", fTime: "Uhrzeit (optional)", fPostImg: "Post-Bild (Adresse)", fStoryImg: "Story-Bild (Adresse)",
      fTextEs: "Text Spanisch", fTextEn: "Text Englisch", httpsOnly: "Bild-Adressen müssen mit https:// beginnen.",
      needImage: "Bitte mindestens ein Bild (Post oder Story) eintragen.", kitSaved: "Paket gespeichert.",
      kitCreatedBoth: "Paket „{t}“ angelegt (Post + Story).", kitCreatedNoStory: "Paket „{t}“ angelegt – Story-Bild fehlt, ggf. unter ✏️ eintragen.",
      kitCreateFail: "Paket anlegen fehlgeschlagen: {e}", kitInserted: "Paket „{t}“ angelegt. Mit 📤 Senden an den Kunden schicken.",
      notActiveConfirm: "„{name}“ ist nicht aktiv – auf der Paket-Seite sieht der Kunde dann keine Pakete. Trotzdem senden?",
      markedSentOne: "WhatsApp geöffnet – Paket als gesendet markiert.", markedSentMany: "WhatsApp geöffnet – {n} Pakete als gesendet markiert.",
      sentSaveFail: "„Gesendet“ speichern fehlgeschlagen: {e}",
      paymentsSummary: "💶 Zahlungen ({n}) · gesamt {s} netto", noPayment: "Noch keine Zahlung.", delPayment: "Zahlung löschen",
      delPayConfirm: "Zahlung {a} vom {d} löschen? „Bezahlt bis“ wird neu berechnet.", payDeleted: "Zahlung gelöscht.",
      net: "netto", noVatPart: " (ohne IVA)", forPeriod: "für {from} – {to}", deleteFail: "Löschen fehlgeschlagen: {e}",
      editPayment: "Zahlung bearbeiten", editPayIntro: "Zahlung von „{name}“ ändern. „Bezahlt bis“ wird danach neu berechnet.",
      paySaveEditBtn: "✓ Änderung speichern", payUpdated: "Zahlung geändert – „{name}“ ist bezahlt bis {d}.",
      searchPh: "🔍 Kunde suchen (Name, Lokal, Kontakt)", fAll: "Alle", fActive: "Aktiv", fInactive: "Inaktiv", fPaused: "Pausiert",
      noMatch: "Kein Kunde passt zu Suche/Filter.", expiresIn: "⏳ läuft ab in {n} Tagen", expiresToday: "⏳ läuft heute ab",
      expiresTomorrow: "⏳ läuft morgen ab", dueCount: "🔔 {n} fällig", openDetails: "Details"
    },
    en: {
      viewTitle: "💼 Customers",
      viewIntro: "Paying customers with a package page. <strong>Confirm payment</strong> = the customer is active until the end of the period (without IVA). Create <strong>packages</strong> from matching events and send them via WhatsApp – the customer finds post, story and text on their package page.",
      langLabel: "Language",
      mTransfer: "Bank transfer", mBizum: "Bizum", mCash: "Cash", mCard: "Card", mOther: "Other",
      paused: "Paused", activeUntil: "Active until {d}", inactivePaid: "Inactive – paid until {d}", inactiveNone: "Inactive – no payment yet",
      noBilling: "– (no billing details yet)", vatWith: "with IVA {r} %", vatWithout: "without IVA",
      sameDay: "on the day", oneDay: "1 day before", nDays: "{n} days before",
      noWhatsapp: "No WhatsApp number for “{name}” (✏️ Edit).",
      remind: "📲 Remind", reminded: "✓ Reminded", remindedAgain: "✓ Reminded (again)",
      dueTitle: "🔔 Due today (customers post themselves)", dueNone: "Nothing due today for active customers.", overdue: "(overdue)",
      tablesMissing: "The customer tables are missing – please run SQL #36 (supabase-kunden-pakete.sql) first.",
      loadFail: "Loading failed: {e}",
      newClient: "➕ New customer", summary: "{n} customers · {a} active · {m} per month net (active customers)",
      noClients: "No customers yet. Add one with “➕ New customer”.", perMonth: "{p}/month",
      contact: "Contact", email: "Email", billTo: "Invoice to", vat: "IVA", eventsFrom: "Events from", or: "or",
      nothing: "– (nothing entered)", postingPlan: "Posting plan", planNote: "(the customer changes it in the portal under “My plan”)",
      kitLinkLabel: "Package link", openKit: "Open package page", note: "Note",
      confirmPay: "💶 Confirm payment", copyLink: "🔗 Copy link", linkCopied: "Link copied", edit: "✏️ Edit",
      resume: "▶ Resume", pause: "⏸ Pause", resumed: "“{name}” is running again.",
      pausedMsg: "“{name}” is paused – the package page shows no packages.",
      newLink: "🔄 New link", newLinkConfirm: "Create a new link for “{name}”? The old link will stop working.",
      newLinkDone: "New link created – please send it to the customer.", copyPrompt: "Copy:",
      fName: "Name (customer) *", phName: "e.g. Lola's Bar", fVenue: "Venue (as shown in the package text)",
      fIg: "Venue Instagram (without @)", fLoc: "…or part of the venue name in Marcha", fContact: "Contact person",
      fWa: "WhatsApp (with country code, digits only)", fEmail: "Email", fLegal: "Company name / Razón social",
      phLegal: "e.g. Lolas Fuengirola S.L.", fTax: "CIF / NIF / NIE", fAddr: "Address (street, no.)", fZip: "Postcode",
      fCity: "Town", fProv: "Province", fCountry: "Country", optVat: "with IVA", fVatRate: "IVA rate (%)",
      fPlan: "Package / plan", fPrice: "Price per month net (€)", fNotes: "Internal note",
      save: "Save", createClient: "Add customer", cancel: "Cancel", saved: "Saved.",
      created: "“{name}” added. Next: 💶 Confirm payment – then the customer is active.",
      saveFail: "Saving failed: {e}",
      vatTotal: "IVA {v} · Total {t}",
      payIntro: "Confirm payment from “{name}” ({vat}). The customer is then active until the end of the period.",
      fAmount: "Net amount (€) *", fPaidOn: "Paid on", fFrom: "Valid from", fTo: "until", fMethod: "Payment method", fNote: "Note",
      phPayNote: "e.g. introductory price first month", payConfirmBtn: "✓ Confirm payment", toBeforeFrom: "“until” is before “from”.",
      paySaved: "Payment {amt} saved – “{name}” is active until {d}.", paySaveFail: "Saving payment failed: {e}",
      packages: "📦 Packages", sendAll: "📤 Send {n} new packages together", noUpcoming: "No upcoming packages.",
      freeKit: "➕ Package without event (e.g. restaurant, offer)", eventsNoKit: "Events without package", createKit: "➕ Create package",
      noImage: "(no image)", tipMatch: "Tip: enter the venue's Instagram or venue name (✏️ Edit) and matching events will show up here.",
      sentOn: "sent {d}", draft: "Draft", notSent: "not sent yet", sendAgain: "📤 Send again", send: "📤 Send",
      approve: "✓ Approve", approved: "Package approved.", textImages: "✏️ Text & images",
      delKitConfirm: "Delete package “{t}”? The event in Marcha stays.", kitDeleted: "Package deleted.",
      noDate: "no date", postStory: "Post + Story", postOnly: "post only", posted: "posted",
      freeKitIntro: "Package without a Marcha event (e.g. menu, offer, restaurant). With a date it appears in the portal following the posting plan; without a date under “Whenever you like”.",
      fTitle: "Title", fDate: "Date (optional)", fTime: "Time (optional)", fPostImg: "Post image (URL)", fStoryImg: "Story image (URL)",
      fTextEs: "Spanish text", fTextEn: "English text", httpsOnly: "Image URLs must start with https://.",
      needImage: "Please add at least one image (post or story).", kitSaved: "Package saved.",
      kitCreatedBoth: "Package “{t}” created (post + story).", kitCreatedNoStory: "Package “{t}” created – story image missing, add it under ✏️ if needed.",
      kitCreateFail: "Creating package failed: {e}", kitInserted: "Package “{t}” created. Send it to the customer with 📤 Send.",
      notActiveConfirm: "“{name}” is not active – the customer won't see any packages on the package page. Send anyway?",
      markedSentOne: "WhatsApp opened – package marked as sent.", markedSentMany: "WhatsApp opened – {n} packages marked as sent.",
      sentSaveFail: "Saving “sent” failed: {e}",
      paymentsSummary: "💶 Payments ({n}) · total {s} net", noPayment: "No payment yet.", delPayment: "Delete payment",
      delPayConfirm: "Delete payment {a} from {d}? “Paid until” will be recalculated.", payDeleted: "Payment deleted.",
      net: "net", noVatPart: " (without IVA)", forPeriod: "for {from} – {to}", deleteFail: "Deleting failed: {e}",
      editPayment: "Edit payment", editPayIntro: "Change payment from “{name}”. “Paid until” will be recalculated.",
      paySaveEditBtn: "✓ Save changes", payUpdated: "Payment changed – “{name}” is paid until {d}.",
      searchPh: "🔍 Search customer (name, venue, contact)", fAll: "All", fActive: "Active", fInactive: "Inactive", fPaused: "Paused",
      noMatch: "No customer matches search/filter.", expiresIn: "⏳ expires in {n} days", expiresToday: "⏳ expires today",
      expiresTomorrow: "⏳ expires tomorrow", dueCount: "🔔 {n} due", openDetails: "Details"
    },
    es: {
      viewTitle: "💼 Clientes",
      viewIntro: "Clientes de pago con página de paquete. <strong>Confirmar pago</strong> = el cliente está activo hasta el final del periodo (sin IVA). Crea <strong>paquetes</strong> a partir de sus eventos y envíalos por WhatsApp – el cliente encuentra post, story y texto en su página.",
      langLabel: "Idioma",
      mTransfer: "Transferencia", mBizum: "Bizum", mCash: "Efectivo", mCard: "Tarjeta", mOther: "Otro",
      paused: "En pausa", activeUntil: "Activo hasta {d}", inactivePaid: "Inactivo – pagado hasta {d}", inactiveNone: "Inactivo – sin pago todavía",
      noBilling: "– (sin datos de facturación)", vatWith: "con IVA {r} %", vatWithout: "sin IVA",
      sameDay: "el mismo día", oneDay: "1 día antes", nDays: "{n} días antes",
      noWhatsapp: "«{name}» no tiene número de WhatsApp (✏️ Editar).",
      remind: "📲 Recordar", reminded: "✓ Recordado", remindedAgain: "✓ Recordado (otra vez)",
      dueTitle: "🔔 Pendiente hoy (los clientes publican ellos mismos)", dueNone: "Hoy no hay nada pendiente para clientes activos.", overdue: "(atrasado)",
      tablesMissing: "Faltan las tablas de clientes – ejecuta primero el SQL #36 (supabase-kunden-pakete.sql).",
      loadFail: "Error al cargar: {e}",
      newClient: "➕ Nuevo cliente", summary: "{n} clientes · {a} activos · {m} al mes neto (clientes activos)",
      noClients: "Todavía no hay clientes. Añade uno con «➕ Nuevo cliente».", perMonth: "{p}/mes",
      contact: "Contacto", email: "Email", billTo: "Facturar a", vat: "IVA", eventsFrom: "Eventos de", or: "o",
      nothing: "– (nada indicado)", postingPlan: "Plan de publicación", planNote: "(el cliente lo cambia en el portal en «Mi plan»)",
      kitLinkLabel: "Enlace del paquete", openKit: "Abrir página del paquete", note: "Nota",
      confirmPay: "💶 Confirmar pago", copyLink: "🔗 Copiar enlace", linkCopied: "Enlace copiado", edit: "✏️ Editar",
      resume: "▶ Reanudar", pause: "⏸ Pausar", resumed: "«{name}» vuelve a estar activo.",
      pausedMsg: "«{name}» está en pausa – la página del paquete no muestra paquetes.",
      newLink: "🔄 Nuevo enlace", newLinkConfirm: "¿Crear un enlace nuevo para «{name}»? El enlace antiguo dejará de funcionar.",
      newLinkDone: "Enlace nuevo creado – envíaselo al cliente.", copyPrompt: "Copiar:",
      fName: "Nombre (cliente) *", phName: "p. ej. Lola's Bar", fVenue: "Local (como aparece en el texto del paquete)",
      fIg: "Instagram del local (sin @)", fLoc: "…o parte del nombre del local en Marcha", fContact: "Persona de contacto",
      fWa: "WhatsApp (con prefijo, solo números)", fEmail: "Email", fLegal: "Razón social",
      phLegal: "p. ej. Lolas Fuengirola S.L.", fTax: "CIF / NIF / NIE", fAddr: "Dirección (calle, nº)", fZip: "Código postal",
      fCity: "Localidad", fProv: "Provincia", fCountry: "País", optVat: "con IVA", fVatRate: "Tipo de IVA (%)",
      fPlan: "Paquete / plan", fPrice: "Precio al mes neto (€)", fNotes: "Nota interna",
      save: "Guardar", createClient: "Crear cliente", cancel: "Cancelar", saved: "Guardado.",
      created: "«{name}» creado. Siguiente paso: 💶 Confirmar pago – así el cliente queda activo.",
      saveFail: "Error al guardar: {e}",
      vatTotal: "IVA {v} · Total {t}",
      payIntro: "Confirmar el pago de «{name}» ({vat}). El cliente queda activo hasta el final del periodo.",
      fAmount: "Importe neto (€) *", fPaidOn: "Pagado el", fFrom: "Válido desde", fTo: "hasta", fMethod: "Forma de pago", fNote: "Nota",
      phPayNote: "p. ej. precio de lanzamiento primer mes", payConfirmBtn: "✓ Confirmar pago", toBeforeFrom: "«hasta» es anterior a «desde».",
      paySaved: "Pago {amt} guardado – «{name}» activo hasta {d}.", paySaveFail: "Error al guardar el pago: {e}",
      packages: "📦 Paquetes", sendAll: "📤 Enviar {n} paquetes nuevos juntos", noUpcoming: "No hay paquetes próximos.",
      freeKit: "➕ Paquete sin evento (p. ej. restaurante, oferta)", eventsNoKit: "Eventos sin paquete", createKit: "➕ Crear paquete",
      noImage: "(sin imagen)", tipMatch: "Consejo: indica el Instagram del local o el nombre del local (✏️ Editar) y aquí aparecerán sus eventos.",
      sentOn: "enviado {d}", draft: "Borrador", notSent: "sin enviar", sendAgain: "📤 Reenviar", send: "📤 Enviar",
      approve: "✓ Aprobar", approved: "Paquete aprobado.", textImages: "✏️ Texto e imágenes",
      delKitConfirm: "¿Borrar el paquete «{t}»? El evento en Marcha se mantiene.", kitDeleted: "Paquete borrado.",
      noDate: "sin fecha", postStory: "Post + Story", postOnly: "solo post", posted: "publicado",
      freeKitIntro: "Paquete sin evento de Marcha (p. ej. menú, oferta, restaurante). Con fecha aparece en el portal según el plan de publicación; sin fecha en «Cuando quieras».",
      fTitle: "Título", fDate: "Fecha (opcional)", fTime: "Hora (opcional)", fPostImg: "Imagen del post (URL)", fStoryImg: "Imagen de la story (URL)",
      fTextEs: "Texto en español", fTextEn: "Texto en inglés", httpsOnly: "Las URL de las imágenes deben empezar por https://.",
      needImage: "Añade al menos una imagen (post o story).", kitSaved: "Paquete guardado.",
      kitCreatedBoth: "Paquete «{t}» creado (post + story).", kitCreatedNoStory: "Paquete «{t}» creado – falta la imagen de la story, añádela en ✏️ si hace falta.",
      kitCreateFail: "Error al crear el paquete: {e}", kitInserted: "Paquete «{t}» creado. Envíalo al cliente con 📤 Enviar.",
      notActiveConfirm: "«{name}» no está activo – el cliente no verá paquetes en su página. ¿Enviar de todos modos?",
      markedSentOne: "WhatsApp abierto – paquete marcado como enviado.", markedSentMany: "WhatsApp abierto – {n} paquetes marcados como enviados.",
      sentSaveFail: "Error al guardar «enviado»: {e}",
      paymentsSummary: "💶 Pagos ({n}) · total {s} neto", noPayment: "Sin pagos todavía.", delPayment: "Borrar pago",
      delPayConfirm: "¿Borrar el pago de {a} del {d}? «Pagado hasta» se recalcula.", payDeleted: "Pago borrado.",
      net: "neto", noVatPart: " (sin IVA)", forPeriod: "para {from} – {to}", deleteFail: "Error al borrar: {e}",
      editPayment: "Editar pago", editPayIntro: "Cambiar el pago de «{name}». «Pagado hasta» se recalcula.",
      paySaveEditBtn: "✓ Guardar cambios", payUpdated: "Pago cambiado – «{name}» está pagado hasta {d}.",
      searchPh: "🔍 Buscar cliente (nombre, local, contacto)", fAll: "Todos", fActive: "Activos", fInactive: "Inactivos", fPaused: "Pausados",
      noMatch: "Ningún cliente coincide con la búsqueda/filtro.", expiresIn: "⏳ vence en {n} días", expiresToday: "⏳ vence hoy",
      expiresTomorrow: "⏳ vence mañana", dueCount: "🔔 {n} pendiente(s)", openDetails: "Detalles"
    }
  };
  let LANG = (() => { try { const s = localStorage.getItem(ADMIN_LANG_KEY); return I18N[s] ? s : "de"; } catch (_e) { return "de"; } })();
  function t(key, params) {
    const s = (I18N[LANG] && I18N[LANG][key]) ?? I18N.de[key] ?? key;
    return String(s).replace(/\{(\w+)\}/g, (_m, k) => (params && params[k] !== undefined ? params[k] : ""));
  }
  const METHOD_KEY = { transferencia: "mTransfer", bizum: "mBizum", efectivo: "mCash", tarjeta: "mCard", otro: "mOther" };
  const methodLabel = (m) => (METHOD_KEY[m] ? t(METHOD_KEY[m]) : m);

  // Überschrift, Einleitung und Sprach-Umschalter des Kunden-Bereichs
  function applyViewTexts() {
    const view = $("adminViewClients");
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
        applyViewTexts(); render();
      });
      box.append(b);
    });
    return box;
  }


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
    if (!d) return "–";
    const dd = String(d.getUTCDate()).padStart(2, "0"); const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
    return LANG === "de" ? `${dd}.${mm}.${d.getUTCFullYear()}` : `${dd}/${mm}/${d.getUTCFullYear()}`;
  }
  function eur(n) {
    return n === null || n === undefined || n === "" ? "–" :
      Number(n).toLocaleString(ADMIN_LOCALE[LANG], { style: "currency", currency: "EUR" });
  }
  function timeOf(t) { const m = String(t || "").match(/^(\d{1,2}):(\d{2})/); return m ? `${m[1].padStart(2, "0")}:${m[2]}` : ""; }

  // ── Status ─────────────────────────────────────────────────────────────────
  function statusOf(c) {
    if (c.paused) return { key: "paused", label: t("paused") };
    if (c.paid_until && c.paid_until >= todayYmd()) return { key: "active", label: t("activeUntil", { d: de(c.paid_until) }) };
    return { key: "inactive", label: c.paid_until ? t("inactivePaid", { d: de(c.paid_until) }) : t("inactiveNone") };
  }
  function billingLine(c) {
    const place = [c.postal_code, c.city].filter(Boolean).join(" ");
    const parts = [c.legal_name, c.tax_id ? `CIF/NIF ${c.tax_id}` : "", c.address, place, c.province,
      c.country && c.country !== "España" ? c.country : ""].filter(Boolean);
    return parts.length ? parts.join(" · ") : t("noBilling");
  }
  const vatOn = (c) => c.vat_mode === "standard";
  const vatRateOf = (c) => (vatOn(c) ? Number(c.vat_rate ?? 21) : 0);
  const vatLabel = (c) => (vatOn(c) ? t("vatWith", { r: Number(c.vat_rate ?? 21).toLocaleString(ADMIN_LOCALE[LANG]) }) : t("vatWithout"));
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
      "📲 Toda la música en directo de la Costa del Sol: @gomarcha · gomarcha.com",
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
      "📲 All the live music on the Costa del Sol: @gomarcha · gomarcha.com",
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
  const dayDe = (n) => (n === 0 ? t("sameDay") : n === 1 ? t("oneDay") : t("nDays", { n }));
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
    if (!c.whatsapp) { feedback(t("noWhatsapp", { name: c.name }), "error"); return; }
    const today = todayYmd();
    const hello = c.contact_name ? `¡Hola ${c.contact_name}! 👋` : "¡Hola! 👋";
    const lines = due.map((d) => `• ${KIND[d.kind]} – ${d.kit.title} (${shortEs(d.kit.event_date)})${d.due < today ? " ⏰ pendiente" : ""}`);
    const text = `${hello} Hoy toca publicar:\n${lines.join("\n")}\n\nLo tienes todo listo aquí (pulsa «Publicar ahora» y después «✓ Hecho»):\n${kitLink(c)}\n\nFrank · Marcha`;
    window.open(`https://wa.me/${c.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    try { localStorage.setItem(remindKey(c), "1"); } catch (_e) { /* egal */ }
    button.textContent = t("reminded");
  }
  function dueBox() {
    const rows = data.clients.map((c) => ({ c, due: dueOf(c) })).filter((x) => x.due.length);
    const box = el("section", { class: "admin-org-card mc-due" }, [el("h3", { class: "mc-h", text: t("dueTitle") })]);
    if (!rows.length) { box.append(el("p", { class: "mc-muted", text: t("dueNone") })); return box; }
    rows.forEach(({ c, due }) => {
      let reminded = false;
      try { reminded = localStorage.getItem(remindKey(c)) === "1"; } catch (_e) { /* egal */ }
      const b = el("button", { type: "button", class: `button ${reminded ? "button--ghost" : "button--primary"}`, text: reminded ? t("remindedAgain") : t("remind") });
      b.addEventListener("click", () => remind(c, due, b));
      box.append(el("div", { class: "mc-row" }, [
        el("span", { class: "mc-row__main" }, [el("strong", { text: c.name }), ` – ${due.map((d) => `${KIND[d.kind]} „${d.kit.title}“${d.due < todayYmd() ? ` ${t("overdue")}` : ""}`).join(", ")}`]),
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
      feedback(missing ? t("tablesMissing") : t("loadFail", { e: error?.message || error }), "error");
    } finally {
      loading = false;
    }
  }

  // ── Anzeige ────────────────────────────────────────────────────────────────
  function render() {
    const list = $("adminClientsList");
    list.textContent = "";
    applyViewTexts();
    const top = el("div", { class: "admin-org-card__actions" });
    const add = el("button", { type: "button", class: "button button--primary", text: t("newClient") });
    add.addEventListener("click", () => { open.form = open.form === "new" ? null : "new"; render(); });
    top.append(add, langSwitch());
    list.append(top);
    if (open.form === "new") list.append(clientForm(null));

    const active = data.clients.filter((c) => statusOf(c).key === "active");
    const monthly = active.reduce((s, c) => s + Number(c.monthly_price || 0), 0);
    list.append(el("p", { class: "card__intro", text:
      t("summary", { n: data.clients.length, a: active.length, m: eur(monthly) }) }));

    if (!data.clients.length) {
      list.append(el("p", { class: "card__intro", text: t("noClients") }));
      return;
    }
    list.append(dueBox());

    // Suche + Filter (Suche baut nur die Liste neu, damit das Eingabefeld den Fokus behält)
    const box = el("div", { class: "mc-list" });
    const search = el("input", { type: "search", class: "mc-input mc-search", placeholder: t("searchPh"), value: view.q });
    search.addEventListener("input", () => { view.q = search.value; fillList(box); });
    const filters = el("div", { class: "mc-filter", role: "group" });
    [["all", "fAll"], ["active", "fActive"], ["inactive", "fInactive"], ["paused", "fPaused"]].forEach(([key, label]) => {
      const n = key === "all" ? data.clients.length : data.clients.filter((c) => statusOf(c).key === key).length;
      const b = el("button", { type: "button", class: `button ${view.filter === key ? "button--primary" : "button--ghost"}`,
        text: `${t(label)} (${n})`, "aria-pressed": String(view.filter === key) });
      b.addEventListener("click", () => { view.filter = key; render(); });
      filters.append(b);
    });
    list.append(el("div", { class: "mc-toolbar" }, [search, filters]), box);
    fillList(box);
    if (scrollToForm) {
      scrollToForm = false;
      const f = box.querySelector("details[open] form");
      if (f) setTimeout(() => f.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
    }
  }

  // Tage bis „bezahlt bis“ (nur aktive Kunden), sonst null
  function daysLeft(c) {
    if (statusOf(c).key !== "active") return null;
    return Math.round((parseYmd(c.paid_until) - parseYmd(todayYmd())) / 86400000);
  }
  // Reihenfolge: läuft bald ab (am dringendsten zuerst) → aktiv → inaktiv → pausiert, jeweils nach Name
  function sortKey(c) {
    const left = daysLeft(c);
    if (left !== null && left <= EXPIRE_SOON_DAYS) return [0, left];
    return [{ active: 1, inactive: 2, paused: 3 }[statusOf(c).key], 0];
  }
  function fillList(box) {
    box.textContent = "";
    const q = view.q.trim().toLowerCase();
    const rows = data.clients
      .filter((c) => view.filter === "all" || statusOf(c).key === view.filter)
      .filter((c) => !q || [c.name, c.venue_name, c.contact_name, c.legal_name, c.city, c.venue_instagram]
        .some((v) => String(v || "").toLowerCase().includes(q)))
      .sort((a, b) => { const ka = sortKey(a); const kb = sortKey(b);
        return ka[0] - kb[0] || ka[1] - kb[1] || String(a.name).localeCompare(String(b.name)); });
    if (!rows.length) { box.append(el("p", { class: "mc-muted", text: t("noMatch") })); return; }
    rows.forEach((c) => box.append(clientCard(c)));
  }

  function clientCard(c) {
    const st = statusOf(c);
    const left = daysLeft(c);
    const dueN = dueOf(c).length;
    const badges = el("div", { class: "mc-badges" }, [
      el("span", { class: `admin-org-status mc-status--${st.key}`, text: st.label }),
      left !== null && left <= EXPIRE_SOON_DAYS ? el("span", { class: "admin-org-status mc-status--soon",
        text: left === 0 ? t("expiresToday") : left === 1 ? t("expiresTomorrow") : t("expiresIn", { n: left }) }) : null,
      dueN ? el("span", { class: "admin-org-status mc-status--paused", text: t("dueCount", { n: dueN }) }) : null
    ]);
    const head = el("summary", { class: "admin-org-card__head mc-summary" }, [
      el("div", {}, [
        el("h3", { class: "admin-org-card__name", text: c.name }),
        el("div", { class: "admin-org-card__meta", text: [c.venue_name, c.plan_name, c.monthly_price != null ? t("perMonth", { p: eur(c.monthly_price) }) : ""].filter(Boolean).join(" · ") || "–" })
      ]),
      badges
    ]);

    const wa = String(c.whatsapp || "");
    const details = el("dl", { class: "admin-org-card__details" }, [
      el("dt", { text: t("contact") }), el("dd", { text: c.contact_name || "–" }),
      el("dt", { text: "WhatsApp" }), el("dd", {}, [wa ? el("a", { href: `https://wa.me/${wa}`, target: "_blank", rel: "noopener", text: `+${wa}` }) : "–"]),
      el("dt", { text: t("email") }), el("dd", { text: c.email || "–" }),
      el("dt", { text: t("billTo") }), el("dd", { text: billingLine(c) }),
      el("dt", { text: t("vat") }), el("dd", { text: vatLabel(c) }),
      el("dt", { text: t("eventsFrom") }), el("dd", { text: [c.venue_instagram ? `@${c.venue_instagram}` : "", c.location_match ? `„${c.location_match}“` : ""].filter(Boolean).join(` ${t("or")} `) || t("nothing") }),
      el("dt", { text: t("postingPlan") }), el("dd", { text: `${planText(c)} ${t("planNote")}` }),
      el("dt", { text: t("kitLinkLabel") }), el("dd", {}, [el("a", { href: kitLink(c), target: "_blank", rel: "noopener", text: t("openKit") })])
    ]);
    if (c.notes) details.append(el("dt", { text: t("note") }), el("dd", { text: c.notes }));

    const actions = el("div", { class: "admin-org-card__actions" });
    const btn = (label, fn, cls = "button--ghost") => {
      const b = el("button", { type: "button", class: `button ${cls}`, text: label });
      b.addEventListener("click", () => fn(b));
      actions.append(b);
      return b;
    };
    btn(t("confirmPay"), () => toggle(`pay:${c.id}`), "button--primary");
    btn(t("copyLink"), (b) => copy(kitLink(c), b, t("linkCopied")));
    btn(t("edit"), () => toggle(`edit:${c.id}`));
    btn(c.paused ? t("resume") : t("pause"), (b) => updateClient(c, { paused: !c.paused }, b,
      c.paused ? t("resumed", { name: c.name }) : t("pausedMsg", { name: c.name })));
    btn(t("newLink"), (b) => {
      if (!window.confirm(t("newLinkConfirm", { name: c.name }))) return;
      void updateClient(c, { kit_token: crypto.randomUUID() }, b, t("newLinkDone"));
    });

    const formHere = open.form && (open.form === `pay:${c.id}` || open.form === `edit:${c.id}` ||
      (open.form.startsWith("payedit:") && data.payments.some((p) => `payedit:${p.id}` === open.form && p.client_id === c.id)));
    if (formHere) expanded.add(c.id);
    const card = el("details", { class: `admin-org-card mc-card mc-card--${st.key}`, open: expanded.has(c.id) ? "open" : null }, [head, details, actions]);
    card.addEventListener("toggle", () => { if (card.open) expanded.add(c.id); else expanded.delete(c.id); });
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
    } catch (_e) { window.prompt(t("copyPrompt"), text); }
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
      field(t("fName"), input("name", v.name, { required: "required", maxlength: "120", placeholder: t("phName") })),
      field(t("fVenue"), input("venue_name", v.venue_name, { maxlength: "120", placeholder: "Lola's Bar" })),
      field(t("fIg"), input("venue_instagram", v.venue_instagram, { maxlength: "30", placeholder: "lolasbarfuengirola" })),
      field(t("fLoc"), input("location_match", v.location_match, { maxlength: "120", placeholder: "Lola's" })),
      field(t("fContact"), input("contact_name", v.contact_name, { maxlength: "120", placeholder: "Alejandro" })),
      field(t("fWa"), input("whatsapp", v.whatsapp, { inputmode: "numeric", maxlength: "15", placeholder: "34600123456" })),
      field(t("fEmail"), input("email", v.email, { type: "email", maxlength: "200" })),
      field(t("fLegal"), input("legal_name", v.legal_name, { maxlength: "200", placeholder: t("phLegal") })),
      field(t("fTax"), input("tax_id", v.tax_id, { maxlength: "12", placeholder: "B12345678" })),
      field(t("fAddr"), input("address", v.address, { maxlength: "200", placeholder: "Av. Condes de San Isidro 22" })),
      field(t("fZip"), input("postal_code", v.postal_code, { maxlength: "12", placeholder: "29640" })),
      field(t("fCity"), input("city", v.city, { maxlength: "80", placeholder: "Fuengirola" })),
      field(t("fProv"), input("province", v.province, { maxlength: "80", placeholder: "Málaga" })),
      field(t("fCountry"), input("country", v.country || "España", { maxlength: "60" })),
      field(t("vat"), (() => {
        const sel = el("select", { name: "vat_mode", class: "mc-input" }, [
          el("option", { value: "none", text: t("vatWithout") }), el("option", { value: "standard", text: t("optVat") })]);
        sel.value = v.vat_mode || "none"; return sel;
      })()),
      field(t("fVatRate"), input("vat_rate", v.vat_rate ?? 21, { type: "number", min: "0", max: "30", step: "0.01" })),
      field(t("fPlan"), input("plan_name", v.plan_name, { maxlength: "120", placeholder: "Pack mensual – hasta 20 flyers" })),
      field(t("fPrice"), input("monthly_price", v.monthly_price, { type: "number", min: "0", step: "0.01" })),
      field(t("fNotes"), el("textarea", { name: "notes", class: "mc-input", rows: "2", maxlength: "2000" }))
    );
    f.querySelector("[name=notes]").value = v.notes || "";
    const save = el("button", { type: "submit", class: "button button--primary", text: c ? t("save") : t("createClient") });
    const cancel = el("button", { type: "button", class: "button button--ghost", text: t("cancel") });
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
        feedback(c ? t("saved") : t("created", { name: row.name }), "success");
      } catch (error) {
        feedback(t("saveFail", { e: error?.message || error }), "error");
        save.disabled = false;
      }
    });
    return f;
  }

  // p = bestehende Zahlung → Formular bearbeitet sie (statt neue anzulegen)
  function paymentForm(c, p) {
    const today = todayYmd();
    const from = p ? p.period_from : (c.paid_until && c.paid_until >= addDays(today, -1) ? addDays(c.paid_until, 1) : today);
    const f = el("form", { class: "mc-form" });
    const fromI = input("period_from", from, { type: "date", required: "required" });
    const toI = input("period_to", p ? p.period_to : addMonthsMinusDay(from, 1), { type: "date", required: "required" });
    fromI.addEventListener("change", () => { if (fromI.value) toI.value = addMonthsMinusDay(fromI.value, 1); });
    const amountI = input("amount", p ? p.amount : (c.monthly_price ?? ""), { type: "number", min: "0", step: "0.01", required: "required" });
    const rateI = input("vat_rate", p ? Number(p.vat_rate || 0) : vatRateOf(c), { type: "number", min: "0", max: "30", step: "0.01" });
    const totalLine = el("p", { class: "mc-muted" });
    const calc = () => {
      const net = round2(amountI.value); const vat = round2(net * Number(rateI.value || 0) / 100);
      totalLine.textContent = t("vatTotal", { v: eur(vat), t: eur(net + vat) });
      return { net, vat, rate: Number(rateI.value || 0) };
    };
    amountI.addEventListener("input", calc); rateI.addEventListener("input", calc);
    calc();
    const method = el("select", { name: "method", class: "mc-input" },
      Object.keys(METHOD_KEY).map((k) => el("option", { value: k, text: methodLabel(k), selected: p && p.method === k ? "selected" : null })));
    f.append(
      el("p", { class: "card__intro", text: p ? t("editPayIntro", { name: c.name }) : t("payIntro", { name: c.name, vat: vatLabel(c) }) }),
      field(t("fAmount"), amountI),
      field(t("fVatRate"), rateI),
      totalLine,
      field(t("fPaidOn"), input("paid_on", p ? p.paid_on : today, { type: "date", required: "required" })),
      field(t("fFrom"), fromI), field(t("fTo"), toI),
      field(t("fMethod"), method),
      field(t("fNote"), input("note", p ? (p.note || "") : "", { maxlength: "500", placeholder: t("phPayNote") }))
    );
    const save = el("button", { type: "submit", class: "button button--primary", text: p ? t("paySaveEditBtn") : t("payConfirmBtn") });
    const cancel = el("button", { type: "button", class: "button button--ghost", text: t("cancel") });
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
      if (row.period_to < row.period_from) { feedback(t("toBeforeFrom"), "error"); return; }
      save.disabled = true;
      try {
        const tbl = getClient().from("marcha_client_payments");
        const { error } = p ? await tbl.update(row).eq("id", p.id) : await tbl.insert(row);
        if (error) throw error;
        open.form = null;
        await fetchAll(); render();
        const fresh = data.clients.find((x) => x.id === c.id);
        feedback(p ? t("payUpdated", { name: c.name, d: de(fresh?.paid_until) })
          : t("paySaved", { amt: eur(row.amount + row.vat_amount), name: c.name, d: de(row.period_to) }), "success");
      } catch (error) {
        feedback(t("paySaveFail", { e: error?.message || error }), "error");
        save.disabled = false;
      }
    });
    return f;
  }

  // ── Pakete ─────────────────────────────────────────────────────────────────
  function kitsSection(c) {
    const box = el("div", { class: "mc-section" }, [el("h4", { class: "mc-h", text: t("packages") })]);
    const today = todayYmd();
    const kits = data.kits.filter((k) => k.client_id === c.id);
    const upcoming = kits.filter((k) => !k.event_date || k.event_date >= today);
    const unsent = upcoming.filter((k) => k.status === "approved" && !k.sent_at);

    if (unsent.length > 1) {
      const all = el("button", { type: "button", class: "button button--primary", text: t("sendAll", { n: unsent.length }) });
      all.addEventListener("click", () => sendKits(c, unsent, all));
      box.append(el("div", { class: "admin-org-card__actions" }, [all]));
    }
    if (!upcoming.length) box.append(el("p", { class: "mc-muted", text: t("noUpcoming") }));
    upcoming.forEach((k) => box.append(kitRow(c, k)));
    const free = el("button", { type: "button", class: "button button--ghost", text: t("freeKit") });
    free.addEventListener("click", () => toggle(`newkit:${c.id}`));
    box.append(el("div", { class: "admin-org-card__actions" }, [free]));
    if (open.form === `newkit:${c.id}`) box.append(kitForm(null, c));

    const used = new Set(kits.map((k) => k.event_id));
    const suggestions = data.events.filter((ev) => !ev.is_recurring && matchesClient(ev, c) && !used.has(ev.id));
    if (suggestions.length) {
      box.append(el("h4", { class: "mc-h mc-h--sub", text: t("eventsNoKit") }));
      suggestions.slice(0, 12).forEach((ev) => {
        const b = el("button", { type: "button", class: "button button--ghost", text: t("createKit") });
        b.addEventListener("click", () => createKit(c, ev, b));
        box.append(el("div", { class: "mc-row" }, [
          el("span", { class: "mc-row__main", text: `${de(ev.event_date)} ${timeOf(ev.event_time)} · ${ev.name}${ev.image_url ? "" : ` ${t("noImage")}`}` }), b
        ]));
      });
    } else if (!c.venue_instagram && !c.location_match) {
      box.append(el("p", { class: "mc-muted", text: t("tipMatch") }));
    }
    return box;
  }

  function kitRow(c, k) {
    const sent = k.sent_at ? t("sentOn", { d: de(String(k.sent_at).slice(0, 10)) }) : (k.status === "draft" ? t("draft") : t("notSent"));
    const thumb = k.post_url ? el("img", { src: k.post_url, alt: "", class: "mc-thumb", loading: "lazy" }) : el("span", { class: "mc-thumb mc-thumb--empty", text: "kein Bild" });
    const actions = el("div", { class: "mc-row__actions" });
    const b = (label, fn, cls = "button--ghost") => {
      const x = el("button", { type: "button", class: `button ${cls}`, text: label });
      x.addEventListener("click", () => fn(x)); actions.append(x);
    };
    if (k.status === "approved") b(k.sent_at ? t("sendAgain") : t("send"), (x) => sendKits(c, [k], x), k.sent_at ? "button--ghost" : "button--primary");
    else b(t("approve"), (x) => updateKit(k, { status: "approved" }, x, t("approved")), "button--primary");
    b(t("textImages"), () => toggle(`kit:${k.id}`));
    b("🗑", (x) => {
      if (!window.confirm(t("delKitConfirm", { t: k.title }))) return;
      void removeRow("marcha_client_kits", k.id, x, t("kitDeleted"));
    });
    const row = el("div", { class: "mc-kit" }, [
      thumb,
      el("div", { class: "mc-kit__body" }, [
        el("strong", { text: k.title }),
        el("div", { class: "mc-muted", text: `${k.event_date ? de(k.event_date) : t("noDate")}${k.event_time ? ` · ${k.event_time}` : ""} · ${k.story_url ? t("postStory") : t("postOnly")} · ${sent}` }),
        el("div", { class: "mc-slots" }, slotsOf(c, k).map((x) => el("span", {
          class: `mc-slot${x.doneAt ? " is-done" : x.due && x.due <= todayYmd() ? " is-due" : ""}`,
          text: `${x.doneAt ? "✓" : x.due && x.due < todayYmd() ? "⏰" : "○"} ${KIND[x.kind]}${x.due ? ` ${de(x.due).slice(0, 5)}` : ""}${x.doneAt ? ` ${t("posted")}` : ""}`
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
    if (!kit) f.append(el("p", { class: "card__intro", text: t("freeKitIntro") }));
    f.append(
      field(t("fTitle"), input("title", k.title, { maxlength: "200", required: "required" })),
      field(t("fDate"), input("event_date", k.event_date, { type: "date" })),
      field(t("fTime"), input("event_time", k.event_time, { maxlength: "20", placeholder: "19:30" })),
      field(t("fPostImg"), input("post_url", k.post_url, { type: "url", placeholder: "https://…" })),
      field(t("fStoryImg"), input("story_url", k.story_url, { type: "url", placeholder: "https://…-story.jpg" })),
      field(t("fTextEs"), ta("caption_es", k.caption_es)),
      field(t("fTextEn"), ta("caption_en", k.caption_en))
    );
    const save = el("button", { type: "submit", class: "button button--primary", text: t("save") });
    const cancel = el("button", { type: "button", class: "button button--ghost", text: t("cancel") });
    cancel.addEventListener("click", () => toggle(open.form));
    f.append(el("div", { class: "admin-org-card__actions" }, [save, cancel]));
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(f);
      const s = (x) => String(fd.get(x) || "").trim() || null;
      const bad = ["post_url", "story_url"].find((x) => s(x) && !/^https:\/\//.test(s(x)));
      if (bad) { feedback(t("httpsOnly"), "error"); return; }
      const row = { title: s("title"), event_date: s("event_date"), event_time: s("event_time"), post_url: s("post_url"),
        story_url: s("story_url"), caption_es: s("caption_es"), caption_en: s("caption_en") };
      if (!row.post_url && !row.story_url) { feedback(t("needImage"), "error"); return; }
      open.form = null;
      if (kit) void updateKit(kit, row, save, t("kitSaved"));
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
      feedback(t(story ? "kitCreatedBoth" : "kitCreatedNoStory", { t: cap.title }), "success");
    } catch (error) {
      feedback(t("kitCreateFail", { e: error?.message || error }), "error");
      button.disabled = false;
    }
  }

  function sendKits(c, kits, button) {
    if (!c.whatsapp) { feedback(t("noWhatsapp", { name: c.name }), "error"); return; }
    if (statusOf(c).key !== "active" && !window.confirm(t("notActiveConfirm", { name: c.name }))) return;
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
      feedback(kits.length === 1 ? t("markedSentOne") : t("markedSentMany", { n: kits.length }), "success");
    } catch (error) {
      feedback(t("sentSaveFail", { e: error?.message || error }), "error");
      button.disabled = false;
    }
  }

  // ── Zahlungen ──────────────────────────────────────────────────────────────
  function paymentsSection(c) {
    const pays = data.payments.filter((p) => p.client_id === c.id);
    const editing = pays.some((p) => open.form === `payedit:${p.id}`);
    const box = el("details", { class: "mc-section", open: editing ? "open" : null }, [
      el("summary", { class: "mc-h", text: t("paymentsSummary", { n: pays.length, s: eur(pays.reduce((sum, p) => sum + Number(p.amount || 0), 0)) }) })
    ]);
    if (!pays.length) box.append(el("p", { class: "mc-muted", text: t("noPayment") }));
    pays.forEach((p) => {
      const del = el("button", { type: "button", class: "button button--ghost", text: "✕", title: t("delPayment") });
      del.addEventListener("click", () => {
        if (!window.confirm(t("delPayConfirm", { a: eur(p.amount), d: de(p.paid_on) }))) return;
        void removeRow("marcha_client_payments", p.id, del, t("payDeleted"));
      });
      const edit = el("button", { type: "button", class: "button button--ghost", text: "✏️", title: t("editPayment"), "aria-label": t("editPayment") });
      edit.addEventListener("click", () => toggle(`payedit:${p.id}`));
      del.setAttribute("aria-label", t("delPayment"));
      box.append(el("div", { class: "mc-row" }, [
        el("span", { class: "mc-row__main", text: `${de(p.paid_on)} · ${eur(p.amount)} ${t("net")}${Number(p.vat_amount) ? ` + IVA ${eur(p.vat_amount)} = ${eur(p.total)}` : t("noVatPart")} · ${methodLabel(p.method)} · ${t("forPeriod", { from: de(p.period_from), to: de(p.period_to) })}${p.note ? ` · ${p.note}` : ""}` }),
        el("span", { class: "mc-row__btns" }, [edit, del])
      ]));
      if (open.form === `payedit:${p.id}`) box.append(paymentForm(c, p));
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
    } catch (error) { feedback(t("saveFail", { e: error?.message || error }), "error"); button.disabled = false; }
  }
  async function updateKit(k, patch, button, done) {
    button.disabled = true;
    try {
      const { error } = await getClient().from("marcha_client_kits").update(Object.assign({ updated_at: new Date().toISOString() }, patch)).eq("id", k.id);
      if (error) throw error;
      await fetchAll(); render(); feedback(done, "success");
    } catch (error) { feedback(t("saveFail", { e: error?.message || error }), "error"); button.disabled = false; }
  }
  async function insertKit(row, button) {
    button.disabled = true;
    try {
      const { error } = await getClient().from("marcha_client_kits").insert(row);
      if (error) throw error;
      await fetchAll(); render(); feedback(t("kitInserted", { t: row.title }), "success");
    } catch (error) { feedback(t("kitCreateFail", { e: error?.message || error }), "error"); button.disabled = false; }
  }
  async function removeRow(table, id, button, done) {
    button.disabled = true;
    try {
      const { error } = await getClient().from(table).delete().eq("id", id);
      if (error) throw error;
      await fetchAll(); render(); feedback(done, "success");
    } catch (error) { feedback(t("deleteFail", { e: error?.message || error }), "error"); button.disabled = false; }
  }

  // ── Stil (hier statt admin.css, damit dessen Build-Nummer unberührt bleibt) ─
  const css = `
    .mc-status--active { background: rgba(95,211,141,.18); color: #5fd38d; }
    .mc-status--inactive { background: rgba(255,107,107,.18); color: #ff6b6b; }
    .mc-status--paused { background: rgba(255,200,87,.18); color: #ffc857; }
    .mc-status--soon { background: rgba(255,159,67,.2); color: #ff9f43; }
    .mc-toolbar { display: grid; gap: 8px; margin: 12px 0; }
    .mc-filter { display: flex; flex-wrap: wrap; gap: 6px; }
    .mc-filter .button { min-height: 36px; padding: 4px 12px; font-size: .85rem; }
    .mc-list { display: grid; gap: 10px; }
    details.mc-card > summary.mc-summary { cursor: pointer; list-style: none; }
    details.mc-card > summary.mc-summary::-webkit-details-marker { display: none; }
    details.mc-card > summary.mc-summary h3::before { content: "▸ "; opacity: .6; }
    details.mc-card[open] > summary.mc-summary h3::before { content: "▾ "; }
    details.mc-card:not([open]) { padding-bottom: 12px; }
    .mc-badges { display: flex; flex-wrap: wrap; gap: 6px; justify-content: flex-end; }
    .mc-row__btns { display: flex; gap: 6px; flex-shrink: 0; }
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
    .mc-lang { display: inline-flex; gap: 4px; margin-left: auto; }
    .mc-lang .button { min-height: 34px; padding: 4px 10px; font-size: .8rem; }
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
  // Aus der Buchhaltung (10.12.2026): Zahlung zum Bearbeiten öffnen, bevor „Kunden“ geladen wird
  function openPayment(paymentId) { open.form = `payedit:${paymentId}`; view.filter = "all"; view.q = ""; scrollToForm = true; }
  window.MarchaClients = { buildCaptions, reload: load, openPayment };
})();
