/*
 * Marcha Admin – App-Warteliste (14.12.2026, Auftrag Frank „Reichweite“)
 * Zeigt im Bereich „Social“, wie viele Leute sich auf gomarcha.com/app eingetragen haben
 * (Tabelle public.app_waitlist, SQL #40 – lesen nur Admin) und nach welcher Herkunft (?source=).
 * „📋 E-Mails kopieren“ für den Tag, an dem die App erscheint. Es wird nichts verschickt.
 */
(function () {
  "use strict";

  const SUPABASE_URL = "https://dwyhpirtbjfmohcnhdak.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable__H_WNdy1NIfoQbQfyNILKQ_Qb8wQfgn";
  let client = null;
  let loading = false;
  const $ = (id) => document.getElementById(id);
  const getClient = () => (client ||= window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY));

  function ensureBox() {
    const view = $("adminViewSocial");
    if (!view) return null;
    let box = $("adminWaitlist");
    if (box) return box;
    box = document.createElement("div");
    box.id = "adminWaitlist";
    box.className = "card card--glass";
    box.innerHTML = `
      <h2 class="admin-view__h">📱 App-Warteliste</h2>
      <p class="card__intro">Einträge von <a href="https://www.gomarcha.com/app/?source=ig_bio" target="_blank" rel="noopener">gomarcha.com/app</a> („Avísame cuando salga la app“). Link für die Instagram-Bio: <code>https://www.gomarcha.com/app/?source=ig_bio</code></p>
      <p id="adminWaitlistInfo" class="card__intro">Lade …</p>
      <div class="sk-actions" style="display:flex;gap:6px;flex-wrap:wrap">
        <button type="button" class="btn-pill btn-pill--soft" id="adminWaitlistCopy" hidden>📋 E-Mails kopieren</button>
        <button type="button" class="btn-pill btn-pill--soft" id="adminWaitlistReload">🔄 Neu laden</button>
      </div>`;
    view.append(box);
    $("adminWaitlistReload").addEventListener("click", () => void load());
    return box;
  }

  let emails = [];

  async function load() {
    if (!ensureBox() || loading) return;
    loading = true;
    const info = $("adminWaitlistInfo");
    try {
      const { data: s } = await getClient().auth.getSession();
      if (s?.session?.user?.app_metadata?.role !== "admin") { info.textContent = "Nur für Admins."; return; }
      const { data, error } = await getClient().from("app_waitlist").select("email,language,source,created_at").order("created_at", { ascending: false }).limit(5000);
      if (error) {
        info.textContent = /app_waitlist|does not exist|schema cache/i.test(error.message)
          ? "Tabelle fehlt noch – SQL #40 (supabase-app-waitlist.sql) ausführen."
          : `Konnte nicht laden: ${error.message}`;
        return;
      }
      const rows = data || [];
      emails = rows.map((r) => r.email);
      const week = Date.now() - 7 * 86400000;
      const last7 = rows.filter((r) => Date.parse(r.created_at) >= week).length;
      const bySource = {};
      const byLang = {};
      rows.forEach((r) => {
        bySource[r.source || "direct"] = (bySource[r.source || "direct"] || 0) + 1;
        byLang[r.language] = (byLang[r.language] || 0) + 1;
      });
      const fmt = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(", ");
      info.textContent = rows.length
        ? `${rows.length} Eintr${rows.length === 1 ? "ag" : "äge"} (letzte 7 Tage: ${last7}). Herkunft: ${fmt(bySource)}. Sprache: ${fmt(byLang)}.`
        : "Noch keine Einträge.";
      const copyBtn = $("adminWaitlistCopy");
      copyBtn.hidden = !rows.length;
      copyBtn.onclick = async () => {
        try { await navigator.clipboard.writeText(emails.join(", ")); copyBtn.textContent = "✅ Kopiert"; }
        catch (_) { copyBtn.textContent = "Kopieren nicht möglich"; }
        setTimeout(() => { copyBtn.textContent = "📋 E-Mails kopieren"; }, 1500);
      };
    } catch (err) {
      info.textContent = `Konnte nicht laden: ${err?.message || err}`;
    } finally {
      loading = false;
    }
  }

  window.addEventListener("marcha-admin-nav", (ev) => {
    if (ev.detail?.section === "social") setTimeout(() => void load(), 400);
  });
  setTimeout(() => {
    const view = $("adminViewSocial");
    if (view && !view.hidden) void load();
  }, 2200);
})();
