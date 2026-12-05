/* Nur für den Vergleich auf der Testumgebung: vier Entwürfe für den Kopfbereich.
   Auswahl über ?hero=1..4 (0 = bisheriger Stand) oder die Leiste unten rechts.
   Die gewählte Fassung wird später fest eingebaut, diese Datei entfällt dann. */
(function () {
  const TEXT = {
    de: { go: "Suchen", where: "Wo", when: "Wann", any: "Jederzeit", popular: "Beliebt", ex: ["Salsa in Marbella", "Jazz heute Abend", "Tributo Fuengirola", "Puerto Banús"] },
    en: { go: "Search", where: "Where", when: "When", any: "Any time", popular: "Popular", ex: ["Salsa in Marbella", "Jazz tonight", "Tribute Fuengirola", "Puerto Banús"] },
    es: { go: "Buscar", where: "Dónde", when: "Cuándo", any: "Cualquier día", popular: "Popular", ex: ["Salsa en Marbella", "Jazz esta noche", "Tributo Fuengirola", "Puerto Banús"] }
  };
  const params = new URLSearchParams(window.location.search);
  let variant = params.get("hero");
  try {
    if (variant === null) variant = window.localStorage.getItem("marcha.heroVariant");
    if (variant !== null) window.localStorage.setItem("marcha.heroVariant", variant);
  } catch (error) { /* Speicher gesperrt: egal */ }
  if (!/^[0-4]$/.test(String(variant))) variant = "1";
  document.body.classList.add(`hero-v${variant}`);

  const form = document.getElementById("heroSearchForm");
  const input = document.getElementById("heroSearchInput");
  const label = form ? form.querySelector(".hero-search__main") : null;
  const hero = document.querySelector(".hero");
  if (!form || !input || !label || !hero) return;

  const lang = () => {
    try { if (typeof state !== "undefined" && TEXT[state.lang]) return state.lang; } catch (error) { /* noch nicht geladen */ }
    return TEXT[document.documentElement.lang] ? document.documentElement.lang : "de";
  };
  const tx = () => TEXT[lang()];
  const el = (tag, className, html) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (html) node.innerHTML = html;
    return node;
  };
  const scrollToList = () => {
    input.blur();
    document.getElementById("discoverSection")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Vergleichsleiste
  const switcher = el("nav", "hv-switch");
  switcher.setAttribute("aria-label", "Hero-Entwurf");
  switcher.innerHTML = ["1", "2", "3", "4", "0"].map((id) =>
    `<a href="?hero=${id}" class="${id === variant ? "is-active" : ""}">${id === "0" ? "alt" : id}</a>`).join("");
  document.body.append(switcher);
  if (variant === "0") return;

  // Lupe und Knopf in der Suche
  const icon = el("span", "hv-icon", '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>');
  label.prepend(icon);
  const go = el("button", "hv-go");
  go.type = "button";
  go.addEventListener("click", scrollToList);
  form.addEventListener("submit", (event) => { event.preventDefault(); scrollToList(); });

  // Eigene Zählzeile: Events mit heutigem Datum
  const count = el("p", "hv-count");
  document.querySelector(".hero h1")?.after(count);
  const COUNT = { de: (n) => `${n} Events heute`, en: (n) => `${n} events today`, es: (n) => `${n} eventos hoy` };
  const todayIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

  const timeChips = () => [...document.querySelectorAll("#heroTimeRail button[data-date-preset]")];
  let citySelect = null;
  let whenSelect = null;
  let suggest = null;

  if (variant === "2") {
    const where = el("label", "hv-seg", `<small data-hv="where"></small>`);
    citySelect = el("select");
    where.append(citySelect);
    const when = el("label", "hv-seg", `<small data-hv="when"></small>`);
    whenSelect = el("select");
    when.append(whenSelect);
    form.append(where, when, go);
    citySelect.addEventListener("change", () => {
      const source = document.getElementById("cityFilter");
      if (!source) return;
      source.value = citySelect.value;
      source.dispatchEvent(new Event("change", { bubbles: true }));
    });
    whenSelect.addEventListener("change", () => {
      const active = timeChips().find((chip) => chip.classList.contains("is-active"));
      const wanted = timeChips().find((chip) => chip.dataset.datePreset === whenSelect.value);
      if (wanted && wanted !== active) wanted.click();
      else if (!wanted && active) active.click();
    });
  } else {
    label.append(go);
  }

  if (variant === "3") {
    const strip = el("div", "hv-flyers");
    strip.setAttribute("aria-hidden", "true");
    hero.prepend(strip);
    const fill = () => {
      if (strip.childElementCount) return;
      const sources = [...new Set([...document.querySelectorAll("#eventList .event-card__image")].map((image) => image.currentSrc || image.src).filter(Boolean))].slice(0, 7);
      if (sources.length < 4) return;
      sources.forEach((src) => { const image = new Image(); image.src = src; image.alt = ""; image.decoding = "async"; strip.append(image); });
    };
    const list = document.getElementById("eventList");
    if (list) new MutationObserver(fill).observe(list, { childList: true });
    fill();
  }

  if (variant === "4") {
    suggest = el("div", "hv-suggest");
    form.after(suggest);
    const slot = el("div", "hv-slot");
    form.before(slot);
    const onScroll = () => {
      const stuck = slot.getBoundingClientRect().top < 0 && document.body.dataset.viewMode !== "map";
      if (stuck && !document.body.classList.contains("hv-stuck")) slot.style.height = `${form.offsetHeight}px`;
      if (!stuck) slot.style.height = "0px";
      document.body.classList.toggle("hv-stuck", stuck);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    let exampleIndex = 0;
    window.setInterval(() => {
      if (input.value || document.activeElement === input) return;
      const examples = tx().ex;
      exampleIndex = (exampleIndex + 1) % examples.length;
      input.placeholder = `${examples[exampleIndex]} …`;
    }, 2800);
  }

  const refresh = () => {
    const text = tx();
    go.textContent = text.go;
    try {
      const today = todayIso();
      const ids = new Set((state.allEvents || []).filter((event) => String(event.event_date || "").slice(0, 10) === today).map((event) => String(event.parent_event_id || event.id)));
      count.textContent = ids.size ? COUNT[lang()](ids.size) : "";
    } catch (error) { count.textContent = ""; }
    document.querySelectorAll("[data-hv]").forEach((node) => { node.textContent = text[node.dataset.hv]; });
    if (citySelect) {
      const source = document.getElementById("cityFilter");
      if (source && source.options.length && citySelect.dataset.sig !== source.innerHTML) {
        citySelect.innerHTML = source.innerHTML;
        citySelect.dataset.sig = source.innerHTML;
      }
      if (source) citySelect.value = source.value;
    }
    if (whenSelect) {
      const chips = timeChips();
      const sig = chips.map((chip) => chip.textContent).join("|") + text.any;
      if (whenSelect.dataset.sig !== sig) {
        whenSelect.innerHTML = `<option value="">${text.any}</option>` + chips.map((chip) => `<option value="${chip.dataset.datePreset}">${chip.textContent.trim()}</option>`).join("");
        whenSelect.dataset.sig = sig;
      }
      const active = chips.find((chip) => chip.classList.contains("is-active"));
      whenSelect.value = active ? active.dataset.datePreset : "";
    }
    if (suggest) {
      let events = [];
      try { events = state.allEvents || []; } catch (error) { events = []; }
      const counts = new Map();
      events.forEach((event) => { const city = String(event.city || "").trim(); if (city) counts.set(city, (counts.get(city) || 0) + 1); });
      const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([city]) => city);
      const sig = top.join("|") + text.popular;
      if (top.length && suggest.dataset.sig !== sig) {
        suggest.dataset.sig = sig;
        suggest.innerHTML = `<span>${text.popular}</span>`;
        top.forEach((city) => {
          const chip = el("button", "hv-suggest__chip");
          chip.type = "button";
          chip.textContent = city;
          chip.addEventListener("click", () => {
            input.value = input.value === city ? "" : city;
            input.dispatchEvent(new Event("input", { bubbles: true }));
          });
          suggest.append(chip);
        });
      }
      suggest.querySelectorAll("button").forEach((chip) => chip.classList.toggle("is-active", chip.textContent === input.value));
    }
  };
  refresh();
  window.setInterval(refresh, 600);
  document.addEventListener("click", () => window.setTimeout(refresh, 60));
})();
