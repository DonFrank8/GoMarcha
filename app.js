const SUPABASE_URL = "https://dwyhpirtbjfmohcnhdak.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable__H_WNdy1NIfoQbQfyNILKQ_Qb8wQfgn";
const APP_BUILD_VERSION = "2026.04.08-14";
const ADMIN_REQUIRED_ROLE = "admin";
const USE_MODERATION_EDGE_FUNCTION = false;
const MODERATION_EDGE_FUNCTION_NAME = "moderate-event";
const SMART_ACTION_FUNCTION_NAME = "smart-action";
const SMART_ACTION_ENDPOINT = `${SUPABASE_URL}/functions/v1/${SMART_ACTION_FUNCTION_NAME}`;
const PUBLIC_SITE_URL = "https://gomarcha.com";
const ENABLE_AUTO_GEOCODING = true;
const GEOCODING_PROVIDER = "nominatim";
const GEOCODING_MIN_INTERVAL_MS = 850;
const GEOCODING_MAX_RETRIES = 2;
const MAPBOX_ACCESS_TOKEN = (window.PARTYRADAR_MAPBOX_TOKEN || "").toString().trim();
const EVENT_IMAGES_BUCKET = "event-images";
const MAX_EVENT_IMAGE_BYTES = 40 * 1024 * 1024; // Rohdatei; wird vor dem Upload verkleinert
const ALLOWED_EVENT_IMAGE_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const DEFAULT_NAVIGATION_PROVIDER = "google";
const GOOGLE_PLACES_AUTOCOMPLETE_DEBOUNCE_MS = 220;
const GOOGLE_PLACES_AUTOCOMPLETE_MIN_CHARS = 3;
const BETA_FEEDBACK_EMAIL = "support@gomarcha.com";
const FAVORITES_STORAGE_KEY = "vibeon_event_favorites";
const SUBMITTER_PROFILE_STORAGE_KEY = "vibeon.submitterProfile.v1";
const INSTALL_BANNER_DISMISS_STORAGE_KEY = "vibeon.installBanner.dismissedUntil";
const INSTALL_BANNER_INSTALLED_STORAGE_KEY = "vibeon.installBanner.installedUntil";
const MOBILE_INSTALL_CTA_DISMISS_STORAGE_KEY = "vibeon.installCta.dismissedUntil";
const VISIT_COUNT_STORAGE_KEY = "marcha.visitCount";
const VISIT_COUNTED_SESSION_KEY = "marcha.visitCounted";
const USER_LOCATION_STORAGE_KEY = "vibeon.userLocation.v1";
const LANGUAGE_STORAGE_KEY = "vibeon.language";
const SOURCE_STORAGE_KEY = "source";
const SOURCE_TRACKED_SESSION_STORAGE_KEY = "qr_tracked_this_session";
const EVENT_ANALYTICS_TABLE = "event_analytics";
// Spalten, die Besucher lesen dürfen. Einreicher-Daten (contact_email, submitted_by,
// verification_notes) sind für anon gesperrt (supabase-security-hardening-4.sql).
// Neue Spalte in der Tabelle events? Hier UND in der SQL-Datei ergänzen.
const EVENT_PUBLIC_COLUMNS =
  "id,name,location_name,city,country,event_date,event_time,genre,price_text,description,image_url,lat,lng,is_published,created_at,status,address,postal_code,geocoding_query,featured,promoted,is_recurring,recurrence_type,recurrence_interval,recurrence_days,recurrence_end_date,recurrence_until,recurrence_rule,recurrence_start_date,recurrence_weekday,recurrence_day_of_month,artist_name,title_de,title_en,title_es,description_de,description_en,description_es,artist_bio_de,artist_bio_en,artist_bio_es,image_urls,archived_at,original_event_id,is_featured,recurring_social_enabled,recurring_social_opt_out,end_time";
// Admin: öffentliche Spalten + organizer_id; Einreicher-Daten kommen über marcha_admin_event_private.
const EVENT_ADMIN_COLUMNS = `${EVENT_PUBLIC_COLUMNS},organizer_id`;
const ANALYTICS_SESSION_VIEW_PREFIX = "marcha_analytics_view_";
const TRANSLATION_TARGET_LANGUAGE_BY_CODE = Object.freeze({
  de: "German",
  en: "English",
  es: "Spanish"
});
const TRANSLATION_TARGET_ALIASES_BY_CODE = Object.freeze({
  de: ["de", "German"],
  en: ["en", "English"],
  es: ["es", "Spanish"]
});
const AUTO_TRANSLATABLE_FIELD_GROUPS = Object.freeze([
  {
    key: "description",
    languageFieldByCode: { de: "description_de", en: "description_en", es: "description_es" },
    sourceCandidates: ["description", "descrption", "details", "event_description"]
  },
  {
    key: "artist_bio",
    languageFieldByCode: { de: "artist_bio_de", en: "artist_bio_en", es: "artist_bio_es" },
    sourceCandidates: ["artist_bio", "artist_biography", "bio"]
  }
]);
const INSTALL_BANNER_DISMISS_DAYS = 5;
const INSTALL_BANNER_INSTALLED_DAYS = 180;
const MOBILE_INSTALL_CTA_DISMISS_DAYS = 21;
const USER_LOCATION_CACHE_TTL_MS = 12 * 60 * 60 * 1000;
const INSTALL_BANNER_SHOW_DELAY_MS = 2800;
const ENABLE_LEGACY_INSTALL_BANNER = false;
const INSTALL_UI_DEBUG = false;
const MAP_DEBUG_LOGS = !["prod", "production"].includes(String(window.location?.hostname || "").toLowerCase());

window.PARTYRADAR_CACHE_BUSTER = APP_BUILD_VERSION;

const DEFAULT_CENTER = [36.5101, -4.8824];
const DEFAULT_ZOOM = 11;
const DEFAULT_SINGLE_MARKER_ZOOM = 14;
const COSTA_DEL_SOL_BOUNDS = Object.freeze({
  minLat: 35.9,
  maxLat: 36.95,
  minLng: -5.75,
  maxLng: -4.05
});

function mapDebugLog(message, payload = {}) {
  if (!MAP_DEBUG_LOGS) return;
  console.info(message, payload);
}

function isCoordinateWithinBounds(lat, lng, bounds = COSTA_DEL_SOL_BOUNDS) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  return lat >= bounds.minLat && lat <= bounds.maxLat && lng >= bounds.minLng && lng <= bounds.maxLng;
}

function hasValidUserCoordinates(location, { enforceRegion = false } = {}) {
  const lat = Number(location?.lat);
  const lng = Number(location?.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return false;
  if (enforceRegion && !isCoordinateWithinBounds(lat, lng)) return false;
  return true;
}

const demoEvents = [
  {
    id: "demo-1",
    name: "Latin Night Marbella",
    location_name: "Max Beach",
    city: "Mijas Costa",
    event_date: "2026-07-12",
    event_time: "20:30",
    genre: "Latin",
    price_text: "25 EUR",
    description: "Open-Air Latin Night mit lokalen Dance-Artists.",
    lat: 36.4959,
    lng: -4.7345
  },
  {
    id: "demo-2",
    name: "Salsa Party",
    location_name: "Ocean Club",
    city: "Marbella",
    event_date: "2026-07-13",
    event_time: "19:00",
    genre: "Salsa",
    price_text: "30 EUR",
    description: "Salsa Floor mit DJ Set und Show-Acts.",
    lat: 36.4879,
    lng: -4.953
  },
  {
    id: "demo-3",
    name: "Rock Night",
    location_name: "Fuengirola Port Stage",
    city: "Fuengirola",
    event_date: "2026-07-14",
    event_time: "21:30",
    genre: "Rock",
    price_text: "18 EUR",
    description: "Live Band Show mit regionalen Rock-Bands.",
    lat: 36.5336,
    lng: -4.6207
  },
  {
    id: "demo-4",
    name: "Bachata Sunset Session",
    location_name: "Plaza del Mar",
    city: "Estepona",
    event_date: "2026-07-15",
    event_time: "20:00",
    genre: "Bachata, DJ Set",
    price_text: "22 EUR",
    description: "Bachata Social mit Workshop und DJ Set.",
    lat: 36.4292,
    lng: -5.1474
  }
];

const GENRE_ORDER = [
  "Salsa",
  "Bachata",
  "Reggaeton",
  "Latin",
  "Rock",
  "Electro",
  "House",
  "Jazz",
  "Blues",
  "Live Band",
  "Acoustic",
  "Chill",
  "DJ Set",
  "DJ",
  "Live Music",
  "Techno",
  "Hip-Hop",
  "Pop",
  "R&B",
  "Flamenco"
];

const GENRE_ICON_MAP = {
  Latin: "💃",
  Salsa: "🕺",
  Rock: "🎸",
  Electro: "⚡",
  House: "🏠",
  Techno: "🔊",
  "R&B": "🎶",
  Flamenco: "🌹",
  DJ: "🎛️",
  "Live Music": "🥁",
  Jazz: "🎷",
  Pop: "🎤",
  Bachata: "💞",
  Reggaeton: "🔥",
  "Hip-Hop": "🧢",
  "Live Band": "🥁",
  "DJ Set": "🎛️"
};

const QUICK_CATEGORY_DEFINITIONS = [
  {
    id: "all",
    labelKey: "quick_all",
    keywords: []
  },
  {
    id: "salsa",
    labelKey: "quick_salsa",
    keywords: ["salsa"]
  },
  {
    id: "bachata",
    labelKey: "quick_bachata",
    keywords: ["bachata"]
  },
  {
    id: "reggaeton-latin",
    labelKey: "quick_reggaeton_latin",
    keywords: ["reggaeton", "latin", "latino", "dembow"]
  },
  {
    id: "rock",
    labelKey: "quick_rock",
    keywords: ["rock"]
  },
  {
    id: "electro-house",
    labelKey: "quick_electro_house",
    keywords: ["electro", "house", "techno", "dj", "edm"]
  },
  {
    id: "jazz-blues",
    labelKey: "quick_jazz_blues",
    keywords: ["jazz", "blues"]
  },
  {
    id: "live-band",
    labelKey: "quick_live_band",
    keywords: ["live band", "live music", "band"]
  },
  {
    id: "acoustic-chill",
    labelKey: "quick_acoustic_chill",
    keywords: ["acoustic", "chill", "unplugged", "lounge"]
  }
];
const QUICK_CATEGORY_DYNAMIC_MAX = 10;

const MAP_SHEET_STATE_ORDER = ["full", "half", "peek"];
const MAP_SHEET_DEFAULT_STATE = "half";
const MAP_SHEET_DRAG_THRESHOLD = 56;
const MAP_SHEET_VELOCITY_THRESHOLD = 0.55;
const MAP_SEARCH_AREA_MOVE_THRESHOLD_RATIO = 0.18;
const RECURRENCE_OCCURRENCE_HORIZON_DAYS = 60;
const RECURRENCE_MAX_OCCURRENCES_PER_EVENT = 64;
const RECURRENCE_TYPE_NONE = "none";
const RECURRENCE_TYPE_WEEKLY = "weekly";
const RECURRENCE_TYPE_MONTHLY = "monthly";
const WEEKDAYS = Object.freeze({
  de: ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"],
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  es: ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"]
});
const RECURRING_LABELS = Object.freeze({
  de: { weekly: "Jeden", monthly: "Jeden" },
  en: { weekly: "Every", monthly: "Every" },
  es: { weekly: "Cada", monthly: "Cada" }
});
const RECURRING_FALLBACK_LABELS = Object.freeze({
  de: { weekly: "Jede Woche", monthly: "Jeden Monat", until: "bis", generic: "Wiederkehrendes Event" },
  en: { weekly: "Every week", monthly: "Every month", until: "until", generic: "Recurring event" },
  es: { weekly: "Cada semana", monthly: "Cada mes", until: "hasta", generic: "Evento recurrente" }
});
const WEEKDAY_NAME_TO_INDEX = Object.freeze({
  sunday: 0,
  sonntag: 0,
  domingo: 0,
  monday: 1,
  montag: 1,
  lunes: 1,
  tuesday: 2,
  dienstag: 2,
  martes: 2,
  wednesday: 3,
  mittwoch: 3,
  miercoles: 3,
  thursday: 4,
  donnerstag: 4,
  jueves: 4,
  friday: 5,
  freitag: 5,
  viernes: 5,
  saturday: 6,
  samstag: 6,
  sabado: 6
});
const SHEET_SNAP_VISUAL_MS = 220;
const VIEW_TRANSITION_MS = 360;
const TAP_FEEDBACK_MS = 180;
const PRESS_FEEDBACK_SELECTOR = [
  ".button-secondary",
  ".button-link",
  ".quick-category-chip",
  ".view-toggle__button",
  ".map-sheet-chip",
  ".bottom-nav__item",
  ".location-chip",
  ".language-switch__button",
  ".event-card",
  ".featured-card",
  ".modal__close"
].join(", ");
const TAP_FEEDBACK_SELECTOR = `${PRESS_FEEDBACK_SELECTOR}, .event-card__favorite, .marker-pin`;
const TRANSITION_STATE_CLASSES = ["is-transitioning", "is-transitioning-to-map", "is-transitioning-to-list"];
const DATE_PRESET_IDS = Object.freeze({
  TODAY: "today",
  TOMORROW: "tomorrow",
  THIS_WEEKEND: "this-weekend",
  NEXT_WEEKEND: "next-weekend",
  CUSTOM: "custom"
});
const NEARBY_RADIUS_OPTIONS = Object.freeze([5, 10, 25, 50]);
const DEFAULT_NEARBY_RADIUS_KM = 10;

const NAVIGATION_URL_BUILDERS = {
  google: {
    byCoordinates: ({ lat, lng }) =>
      `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${lat},${lng}`)}&travelmode=driving`,
    byAddress: (query) =>
      `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}&travelmode=driving`
  },
  apple: {
    byCoordinates: ({ lat, lng }) =>
      `https://maps.apple.com/?daddr=${encodeURIComponent(`${lat},${lng}`)}&dirflg=d`,
    byAddress: (query) => `https://maps.apple.com/?daddr=${encodeURIComponent(query)}&dirflg=d`
  },
  waze: {
    byCoordinates: ({ lat, lng }) => `https://waze.com/ul?ll=${encodeURIComponent(`${lat},${lng}`)}&navigate=yes`,
    byAddress: (query) => `https://waze.com/ul?q=${encodeURIComponent(query)}&navigate=yes`
  }
};

const I18N = {
  de: {
    hero_title: "Livemusik & Partys an der Costa del Sol",
    hero_subtitle: "Live Musik, DJs und besondere Locations – alles an einem Ort.",
    hero_beta_label: "Early Access",
    hero_value_proposition: "Finde heute Live-Musik, DJs und besondere Spots in deiner Nähe.",
    hero_first_open_text: "Marcha zeigt dir kuratierte Events auf Karte und in Liste. Als App bist du mit einem Tap wieder drin.",
    hero_discover_cta: "Jetzt entdecken",
    hero_feedback_cta: "Beta-Feedback senden",
    hero_location_label: "In deiner Nähe",
    hero_chip_fallback: "Live-Momente entdecken",
    hero_chip_vibe: "Salsa • Sunset • Live Vibes",
    featured_title: "Heute im Trend",
    view_list: "Liste",
    featured_open: "Mehr Infos",
    view_map: "Karte",
    nav_discover: "Liste",
    map_back_to_list: "← Liste",
    nav_map: "Karte",
    nav_submit: "Einreichen",
    nav_saved: "Gemerkt",
    card_favorite: "Merken",
    submit_cta_short: "+ Event",
    submit_teaser_title: "Du veranstaltest Livemusik?",
    submit_teaser_text: "Locations, Bars und Bands tragen ihre Events selbst ein – kostenlos. Wir prüfen jedes Event vor der Veröffentlichung.",
    list_title_saved: "Deine gemerkten Events",
    saved_empty: "Noch nichts gemerkt. Tippe bei einem Event auf ♥, dann findest du es hier wieder.",
    saved_show_all: "Alle Events zeigen",
    sheet_title: "Events in deiner Nähe",
    sheet_sort_nearby: "Nahe",
    sheet_sort_soonest: "Bald",
    sheet_filter: "Filter",
    sheet_search_placeholder: "Im Bereich suchen...",
    sheet_count_total_zero: "Keine Events",
    sheet_count_total: "{count} Events",
    sheet_count_selected: "{count} ausgewählt",
    map_search_area: "In diesem Bereich suchen",
    map_search_loading: "Suche...",
    quick_all: "Alle",
    quick_salsa: "Salsa",
    quick_bachata: "Bachata",
    quick_reggaeton_latin: "Reggaeton / Latin",
    quick_rock: "Rock",
    quick_electro_house: "Electro / House",
    quick_jazz_blues: "Jazz / Blues",
    quick_live_band: "Live Band",
    quick_acoustic_chill: "Acoustic / Chill",
    hero_search_label: "Suche",
    hero_search_placeholder: "Events, Künstler, Locations suchen...",
    hero_search_go: "Suchen",
    hero_count_today: "{count} Events heute",
    discover_title: "Wo ist der beste Sound gerade?",
    discover_subtitle: "Finde Salsa, Bachata, Live Bands und DJ-Sessions mit echter Marbella-Energie.",
    filter_search: "Suche",
    filter_search_placeholder: "Events, Künstler, Locations suchen...",
    filter_city: "Stadt",
    filter_city_all: "Alle Städte",
    filter_date: "Datum",
    filter_date_all: "Alle Daten",
    filter_time: "Zeitraum",
    filter_time_today: "Heute",
    price_free_short: "Gratis",
    filter_more: "Mehr Filter",
    filter_time_weekend_short: "Wochenende",
    list_more: "Mehr Events anzeigen",
    filter_time_tomorrow: "Morgen",
    filter_time_this_weekend: "Dieses Wochenende",
    filter_time_next_weekend: "Nächstes Wochenende",
    filter_time_custom: "Datum wählen",
    filter_time_custom_start: "Von",
    filter_time_custom_end: "Bis",
    filter_nearby_toggle: "In meiner Nähe",
    filter_nearby_radius: "Radius",
    filter_nearby_hint: "Standortzugriff aktivieren, um Nähe-Filter zu nutzen.",
    filter_genre: "Genres",
    filter_genre_all: "Alle Genres",
    filter_reset: "Alle Filter zurücksetzen",
    list_title: "Für dich entdeckt",
    debug_title: "Debug-Modus",
    debug_table: "Tabelle:",
    debug_loaded: "Geladene Events:",
    debug_error: "Fehler:",
    debug_note: "Hinweis:",
    result_count: "{count} Treffer",
    status_loading: "Events werden geladen...",
    status_connected: "{count} Events verfügbar.",
    status_no_data: "Aktuell sind keine Events verfügbar.",
    status_error: "Events konnten aktuell nicht geladen werden.",
    status_filtered: "{shown} von {total} Events",
    source_supabase: "Live",
    source_demo_no_data: "Keine Live-Daten",
    source_demo_error: "Temporäre Daten",
    no_events_found: "Keine passenden Vibes gefunden.",
    details_empty: "Wähle ein Event aus, um Details, Bild und Route zu sehen.",
    details_artist: "Künstler",
    details_location: "Location",
    details_address: "Adresse",
    details_description: "Beschreibung",
    details_date: "Datum",
    details_time: "Uhrzeit",
    details_category: "Kategorie",
    details_entry: "Eintritt",
    details_genre: "Kategorie",
    details_price: "Eintritt",
    details_navigate: "Route öffnen",
    details_view: "Details ansehen",
    details_when: "Wann",
    details_where: "Wo",
    details_repeat: "Wiederholung",
    details_image_counter: "{current} / {total}",
    details_share: "Teilen",
    details_copy_link: "Link kopieren",
    details_share_whatsapp: "WhatsApp",
    details_share_telegram: "Telegram",
    details_share_facebook: "Facebook",
    details_share_instagram: "Instagram",
    details_share_vibe: "Live-Vibes heute Abend",
    details_share_text: "🎶 {title}\n✨ {vibe}\n📍 {location}\n🕒 {time}\n🔗 {link}",
    details_calendar_add: "Zum Kalender",
    details_close_short: "Zurück",
    details_share_copy_success: "Link kopiert.",
    details_share_not_supported: "Teilen wird auf diesem Gerät nicht unterstützt.",
    details_share_error: "Teilen ist gerade nicht möglich.",
    details_calendar_success: "Kalendereintrag heruntergeladen.",
    details_calendar_error: "Kalendereintrag konnte nicht erstellt werden.",
    badge_tonight: "Heute Abend",
    badge_now: "Jetzt",
    badge_popular: "Beliebt",
    details_free: "Eintritt frei",
    details_no_description: "Keine Beschreibung vorhanden.",
    details_time_fallback: "Uhrzeit folgt",
    distance_under_1km: "unter 1 km",
    distance_km_away: "{distance} km entfernt",
    navigation_unavailable: "Für dieses Event sind keine Navigationsdaten vorhanden.",
    debug_no_error: "Nein",
    debug_note_pending: "Noch keine Entscheidung",
    debug_note_supabase: "Live-Daten aktiv",
    debug_note_no_data: "Keine Live-Daten gefunden",
    debug_note_error: "Live-Daten derzeit nicht erreichbar",
    button_all: "Alle",
    submit_cta: "Event eintragen",
    feedback_cta: "Feedback senden",
    feedback_email_subject: "Marcha Beta Feedback",
    feedback_email_body: "Hi Marcha Team,%0A%0Amein Feedback zur Beta:%0A",
    admin_quick_access: "Admin",
    form_title: "Event hinzufügen",
    form_hint: "Dein Event wird eingereicht und vor Veröffentlichung kuratiert.",
    form_submit: "Event hinzufügen",
    form_loading: "Speichere...",
    form_success: "Dein Event wurde eingereicht und wird vor der Veröffentlichung geprüft.",
    form_error_generic: "Event konnte nicht gespeichert werden.",
    form_error_rls_submit:
      "Zugriff durch Datenbank-Sicherheitsregel (RLS) blockiert. Bitte supabase-rls.sql ausführen/aktualisieren, damit pending Einreichungen erlaubt sind.",
    form_error_geocoding_failed: "Adresse konnte nicht geokodiert werden. Bitte Eingabe prüfen.",
    form_error_places_details_cors:
      "Google Places Detailabfrage wurde durch Browser/CORS blockiert. Bitte Domain-/Referrer-Regeln oder einen Places-Proxy prüfen.",
    form_error_image_required: "Bitte ein Hauptbild auswählen.",
    form_error_image_type: "Bitte ein gültiges Bild (JPG, PNG oder WebP) auswählen.",
    form_error_image_size: "Das Bild ist zu groß. Maximal 5 MB erlaubt.",
    form_error_image_upload: "Bild-Upload fehlgeschlagen. Bitte erneut versuchen.",
    form_error_image_too_large: "Das Bild ist zu groß (max. 40 MB). Bitte ein kleineres Foto wählen.",
    form_error_image_unsupported: "Dieses Dateiformat geht leider nicht. Bitte ein Foto als JPG, PNG oder WebP wählen.",
    form_error_image_cleanup: "Hinweis: Das hochgeladene Bild konnte nicht automatisch bereinigt werden.",
    admin_title: "Moderation",
    admin_subtitle: "Prüfe Einreichungen und entscheide, was im Marcha Feed sichtbar wird.",
    admin_pending_count: "{count} ausstehend",
    admin_no_pending: "Keine ausstehenden Einreichungen.",
    admin_submitted_by: "Eingereicht von",
    admin_contact: "Kontakt",
    admin_notes: "Prüfnotiz",
    admin_notes_placeholder: "Optional: Grund / Hinweis",
    admin_action_approve: "Freigeben",
    admin_action_reject: "Ablehnen",
    admin_replace_image: "Bild ersetzen",
    admin_replace_image_loading: "Wird hochgeladen…",
    admin_replace_image_success: "Bild wurde ersetzt.",
    admin_replace_image_error: "Bild konnte nicht ersetzt werden.",
    admin_replace_image_invalid_type: "Nur JPG, PNG oder WEBP sind erlaubt.",
    admin_replace_image_too_large: "Datei ist zu groß (max. 8 MB).",
    admin_replace_image_error_empty: "Keine gültige Bilddatei ausgewählt.",
    admin_update_success_approved: "Event wurde freigegeben.",
    admin_update_success_rejected: "Event wurde abgelehnt.",
    admin_update_error: "Moderation konnte nicht gespeichert werden.",
    admin_social_title: "Social Automation",
    admin_social_event_id_label: "Event-ID",
    admin_social_event_id_placeholder: "UUID des Events eingeben",
    admin_social_load: "Queue laden",
    admin_social_generate: "Jobs erzeugen",
    admin_social_retry: "Fehlgeschlagene retry",
    admin_social_skip: "Pending auf skipped",
    admin_social_jobs_title: "Social Queue",
    admin_social_jobs_empty: "Keine Social-Jobs für dieses Event.",
    admin_social_generate_success: "{count} Social-Jobs erstellt.",
    admin_social_retry_success: "{count} Jobs auf pending gesetzt.",
    admin_social_skip_success: "{count} Jobs auf skipped gesetzt.",
    admin_social_action_error: "Social-Aktion fehlgeschlagen.",
    admin_social_job_line: "{stage} · {status} · {date}",
    admin_social_stage_approval: "Approval",
    admin_social_stage_two_days_before: "2 Tage vorher",
    admin_social_stage_one_day_before: "1 Tag vorher",
    admin_social_stage_same_day: "Am selben Tag",
    admin_social_stage_last_call: "Last Call",
    admin_geo_label: "Koordinaten",
    admin_geo_ok: "vorhanden",
    admin_geo_missing: "fehlt",
    admin_geo_unknown: "unbekannt",
    admin_mode_active: "Admin-Modus aktiv: Pending Events können moderiert werden.",
    admin_login_title: "Admin Login",
    admin_login_hint: "Melde dich mit Admin-E-Mail und Passwort an, um Einreichungen zu moderieren.",
    admin_login_email_label: "Admin E-Mail",
    admin_login_email_placeholder: "z. B. admin@deinedomain.com",
    admin_login_password_label: "Passwort",
    admin_login_password_placeholder: "Dein Passwort",
    admin_login_submit: "Mit Passwort anmelden",
    admin_logout: "Abmelden",
    admin_auth_required: "Admin-Authentifizierung erforderlich.",
    admin_role_required: "Admin-Rolle erforderlich.",
    admin_logged_in_as: "Angemeldet als {email}",
    admin_login_sent: "Login-Link wurde versendet. Bitte E-Mail prüfen.",
    admin_login_success: "Login erfolgreich.",
    admin_login_error: "Login fehlgeschlagen.",
    admin_session_error: "Admin-Session konnte nicht geprüft werden.",
    form_error_required: "Bitte Pflichtfelder ausfüllen.",
    form_error_email: "Bitte eine gültige E-Mail-Adresse angeben.",
    form_error_recurrence_start_required: "Bitte Startdatum für wiederkehrende Events angeben.",
    form_error_recurrence_time_required: "Bitte Uhrzeit für wiederkehrende Events angeben.",
    form_error_recurrence_weekday_required: "Bitte Wochentag für wöchentliche Wiederholung wählen.",
    form_error_recurrence_day_of_month_required: "Bitte Tag im Monat für monatliche Wiederholung angeben.",
    form_error_recurrence_end_before_start: "Enddatum darf nicht vor Startdatum liegen.",
    form_error_recurrence_day_of_month_invalid: "Tag im Monat muss zwischen 1 und 31 liegen.",
    form_error_recurrence_schema_missing:
      "Wiederkehrende Events sind noch nicht freigeschaltet. Bitte zuerst supabase-rls.sql mit Recurrence-Spalten in Supabase ausführen.",
    form_error_geocode_pending: "Adresse gespeichert. Koordinaten werden bei der Freigabe ergänzt.",
    form_section_event_details: "Event Details",
    form_section_submitter_details: "Deine Angaben",
    form_label_name: "Event Name",
    form_label_location_name: "Location",
    form_label_address: "Adresse",
    form_label_postal_code: "PLZ",
    form_label_city: "Stadt",
    form_label_country: "Land",
    form_label_event_date: "Datum",
    form_label_event_time: "Uhrzeit",
    form_label_recurrence_type: "Event-Typ",
    form_recurrence_none: "Einmaliges Event",
    form_recurrence_weekly: "Wöchentlich wiederkehrend",
    form_recurrence_monthly: "Monatlich wiederkehrend",
    form_label_recurrence_start_date: "Startdatum Wiederholung",
    form_label_recurrence_end_date: "Enddatum Wiederholung (optional)",
    form_label_recurrence_weekday: "Wochentag",
    form_label_recurrence_day_of_month: "Tag im Monat",
    form_recurrence_weekday_choose: "Wochentag wählen",
    weekday_monday: "Montag",
    weekday_tuesday: "Dienstag",
    weekday_wednesday: "Mittwoch",
    weekday_thursday: "Donnerstag",
    weekday_friday: "Freitag",
    weekday_saturday: "Samstag",
    weekday_sunday: "Sonntag",
    form_label_genre: "Genre",
    form_label_main_artist: "Künstler",
    form_label_additional_artists: "Weitere Künstler (optional)",
    form_label_price_text: "Preis (EUR)",
    form_label_price_free: "Eintritt frei",
    form_error_price_required: "Bitte einen Preis angeben oder „Eintritt frei“ ankreuzen.",
    price_on_request: "Preis auf Anfrage",
    form_label_description: "Beschreibung",
    form_label_main_image: "Hauptbild (optional)",
    form_label_submitted_by: "Dein Name (Einreicher)",
    form_label_contact_email: "Kontakt E-Mail",
    form_label_contact_email_remember: "E-Mail auf diesem Gerät merken",
    footer_organizers: "Für Veranstalter",
    footer_tagline: "Livemusik, DJs und Partys an der Costa del Sol. Alle Termine an einem Ort.",
    footer_col_discover: "Entdecken",
    footer_col_legal: "Rechtliches",
    footer_account: "Veranstalter-Konto",
    footer_privacy: "Datenschutz",
    footer_legal: "Impressum",
    footer_data_deletion: "Datenlöschung",
    aria_when: "Wann",
    aria_quick_categories: "Musikrichtungen",
    aria_view_mode: "Ansicht",
    aria_language: "Sprache",
    form_hint_main_image: "1 Foto oder Flyer (JPG, PNG, WebP, iPhone-Foto) – große Bilder werden automatisch verkleinert",
    form_hint_gallery_premium: "Weitere Bilder und erweiterte Galerie kommen in der bezahlten Version.",
    form_hint_price_eur: "Betrag in Euro, z. B. 25 – oder „Eintritt frei“ ankreuzen.",
    form_placeholder_name: "z. B. Summer Beats Night",
    form_placeholder_location_name: "z. B. Beach Club",
    form_placeholder_address: "z. B. Paseo Marítimo 1",
    form_placeholder_postal_code: "z. B. 29660",
    form_placeholder_city: "z. B. Marbella",
    form_placeholder_country: "z. B. Spanien",
    form_placeholder_event_time: "z. B. 20:30",
    form_placeholder_genre: "z. B. Latin, DJ Set",
    form_placeholder_additional_artists: "z. B. DJ X, Live Band Y",
    form_placeholder_price_text: "z. B. 25 EUR",
    form_placeholder_description: "Kurzbeschreibung des Events",
    install_banner_title: "Marcha installieren",
    install_banner_text_ios: "In Safari öffnen, auf Teilen tippen und „Zum Home-Bildschirm“ wählen.",
    install_banner_text_android_prompt: "Installiere Marcha für schnelleren Zugriff direkt vom Homescreen.",
    install_banner_text_android_manual: "Über das Browser-Menü „Zum Startbildschirm hinzufügen“ auswählen.",
    install_banner_cta: "Installieren",
    install_banner_dismiss: "Später",
    install_mobile_title: "Marcha als App",
    install_mobile_hint_android: "Direkt vom Homescreen öffnen – schnell und ohne Browserleiste.",
    install_mobile_hint_ios: "Tippe auf Teilen und dann „Zum Home-Bildschirm“.",
    install_mobile_android_helper: "Im Browser-Menü „Zum Startbildschirm hinzufügen“ auswählen.",
    install_mobile_ios_helper: "Safari: Teilen → „Zum Home-Bildschirm“.",
    install_mobile_cta: "Installieren",
    install_mobile_dismiss: "Später",
    create_title: "Neues Event",
    create_toggle: "Event hinzufügen",
    create_name: "Name",
    create_location: "Location",
    create_postal_code: "PLZ",
    create_city: "Stadt",
    create_country: "Land",
    create_date: "Datum",
    create_time: "Uhrzeit",
    create_genre: "Genre",
    create_price: "Preistext",
    create_lat: "Latitude",
    create_lng: "Longitude",
    create_description: "Beschreibung",
    create_submit: "Speichern"
  },
  en: {
    hero_title: "Live music & parties on the Costa del Sol",
    hero_subtitle: "Live music, DJs and unique venues – all in one place.",
    hero_beta_label: "Early Access",
    hero_value_proposition: "Find live music, DJs and unique spots happening near you today.",
    hero_first_open_text: "Marcha helps you discover curated events on map and list. Install it for instant one-tap access.",
    hero_discover_cta: "Start discovering",
    hero_feedback_cta: "Send beta feedback",
    hero_location_label: "Near you",
    hero_chip_fallback: "Discover live moments",
    hero_chip_vibe: "Salsa • Sunset • Live Vibes",
    featured_title: "Trending tonight",
    view_list: "List",
    featured_open: "Details",
    view_map: "Map",
    nav_discover: "List",
    map_back_to_list: "← List",
    nav_map: "Map",
    nav_submit: "Submit",
    nav_saved: "Saved",
    card_favorite: "Save",
    submit_cta_short: "+ Event",
    submit_teaser_title: "Do you host live music?",
    submit_teaser_text: "Venues, bars and bands add their own events – for free. We check every event before it goes live.",
    list_title_saved: "Your saved events",
    saved_empty: "Nothing saved yet. Tap ♥ on an event to find it here again.",
    saved_show_all: "Show all events",
    sheet_title: "Events near you",
    sheet_sort_nearby: "Nearby",
    sheet_sort_soonest: "Soonest",
    sheet_filter: "Filter",
    sheet_search_placeholder: "Search in this area...",
    sheet_count_total_zero: "No events",
    sheet_count_total: "{count} events",
    sheet_count_selected: "{count} selected",
    map_search_area: "Search this area",
    map_search_loading: "Searching...",
    quick_all: "All",
    quick_salsa: "Salsa",
    quick_bachata: "Bachata",
    quick_reggaeton_latin: "Reggaeton / Latin",
    quick_rock: "Rock",
    quick_electro_house: "Electro / House",
    quick_jazz_blues: "Jazz / Blues",
    quick_live_band: "Live Band",
    quick_acoustic_chill: "Acoustic / Chill",
    hero_search_label: "Search",
    hero_search_placeholder: "Search events, artists, locations...",
    hero_search_go: "Search",
    hero_count_today: "{count} events today",
    discover_title: "Where is the best vibe right now?",
    discover_subtitle: "Find Salsa, Bachata, live bands and DJ sessions with authentic Marbella energy.",
    filter_search: "Search",
    filter_search_placeholder: "Search events, artists, locations...",
    filter_city: "City",
    filter_city_all: "All cities",
    filter_date: "Date",
    filter_date_all: "All dates",
    filter_time: "Time",
    filter_time_today: "Today",
    price_free_short: "Free",
    filter_more: "More filters",
    filter_time_weekend_short: "Weekend",
    list_more: "Show more events",
    filter_time_tomorrow: "Tomorrow",
    filter_time_this_weekend: "This weekend",
    filter_time_next_weekend: "Next weekend",
    filter_time_custom: "Pick date",
    filter_time_custom_start: "Start",
    filter_time_custom_end: "End",
    filter_nearby_toggle: "Near me",
    filter_nearby_radius: "Radius",
    filter_nearby_hint: "Enable location access to use nearby filtering.",
    filter_genre: "Genres",
    filter_genre_all: "All genres",
    filter_reset: "Reset all filters",
    list_title: "Curated for you",
    debug_title: "Debug mode",
    debug_table: "Table:",
    debug_loaded: "Loaded events:",
    debug_error: "Error:",
    debug_note: "Note:",
    result_count: "{count} results",
    status_loading: "Loading events...",
    status_connected: "{count} events available.",
    status_no_data: "No events are currently available.",
    status_error: "Events could not be loaded right now.",
    status_filtered: "{shown} of {total} events",
    source_supabase: "Live",
    source_demo_no_data: "No live data",
    source_demo_error: "Temporary data",
    no_events_found: "No matching vibes found.",
    details_empty: "Select an event to view details, image and directions.",
    details_artist: "Artist",
    details_location: "Location",
    details_address: "Address",
    details_description: "Description",
    details_date: "Date",
    details_time: "Time",
    details_category: "Category",
    details_entry: "Entry",
    details_genre: "Category",
    details_price: "Entry",
    details_navigate: "Open route",
    details_view: "View details",
    details_when: "When",
    details_where: "Where",
    details_repeat: "Repeats",
    details_image_counter: "{current} / {total}",
    details_share: "Share",
    details_copy_link: "Copy link",
    details_share_whatsapp: "WhatsApp",
    details_share_telegram: "Telegram",
    details_share_facebook: "Facebook",
    details_share_instagram: "Instagram",
    details_share_vibe: "Live vibes tonight",
    details_share_text: "🎶 {title}\n✨ {vibe}\n📍 {location}\n🕒 {time}\n🔗 {link}",
    details_calendar_add: "Add to calendar",
    details_close_short: "Back",
    details_share_copy_success: "Link copied.",
    details_share_not_supported: "Sharing is not supported on this device.",
    details_share_error: "Unable to share right now.",
    details_calendar_success: "Calendar entry downloaded.",
    details_calendar_error: "Unable to create calendar entry.",
    badge_tonight: "Tonight",
    badge_now: "Now",
    badge_popular: "Popular",
    details_free: "Free entry",
    details_no_description: "No description available.",
    details_time_fallback: "Time TBD",
    distance_under_1km: "under 1 km",
    distance_km_away: "{distance} km away",
    navigation_unavailable: "No navigation data is available for this event.",
    debug_no_error: "No",
    debug_note_pending: "No decision yet",
    debug_note_supabase: "Live data active",
    debug_note_no_data: "No live data found",
    debug_note_error: "Live data currently unavailable",
    button_all: "All",
    submit_cta: "List your event",
    feedback_cta: "Send feedback",
    feedback_email_subject: "Marcha Beta Feedback",
    feedback_email_body: "Hi Marcha Team,%0A%0Amy beta feedback:%0A",
    admin_quick_access: "Admin",
    form_title: "Add your event",
    form_hint: "Your event will be reviewed and curated before publication.",
    form_submit: "Add your event",
    form_loading: "Saving...",
    form_success: "Your event was submitted and will be reviewed before it is published.",
    form_error_generic: "Event could not be saved.",
    form_error_rls_submit:
      "Permission denied by database security (RLS). Please run/update supabase-rls.sql to allow pending event submissions.",
    form_error_geocoding_failed: "Address could not be geocoded. Please check your input.",
    form_error_places_details_cors:
      "Google Places detail request was blocked by browser/CORS. Please verify domain/referrer restrictions.",
    form_error_image_required: "Please select a main image.",
    form_error_image_type: "Please upload a valid image (JPG, PNG, or WebP).",
    form_error_image_size: "The image is too large. Maximum is 5 MB.",
    form_error_image_upload: "Image upload failed. Please try again.",
    form_error_image_too_large: "The image is too large (max. 40 MB). Please choose a smaller photo.",
    form_error_image_unsupported: "This file type isn’t supported. Please choose a JPG, PNG or WebP photo.",
    form_error_image_cleanup: "Note: Uploaded image could not be cleaned up automatically.",
    admin_title: "Moderation",
    admin_subtitle: "Review submissions and decide what appears in the Marcha feed.",
    admin_pending_count: "{count} pending",
    admin_no_pending: "No pending submissions.",
    admin_submitted_by: "Submitted by",
    admin_contact: "Contact",
    admin_notes: "Review note",
    admin_notes_placeholder: "Optional: reason / note",
    admin_action_approve: "Approve",
    admin_action_reject: "Reject",
    admin_replace_image: "Replace image",
    admin_replace_image_loading: "Uploading…",
    admin_replace_image_success: "Image replaced.",
    admin_replace_image_error: "Could not replace image.",
    admin_replace_image_invalid_type: "Only JPG, PNG, or WEBP are allowed.",
    admin_replace_image_too_large: "File is too large (max 8 MB).",
    admin_replace_image_error_empty: "No valid image file selected.",
    admin_update_success_approved: "Event approved.",
    admin_update_success_rejected: "Event rejected.",
    admin_update_error: "Moderation update failed.",
    admin_social_title: "Social automation",
    admin_social_event_id_label: "Event ID",
    admin_social_event_id_placeholder: "Enter event UUID",
    admin_social_load: "Load queue",
    admin_social_generate: "Generate jobs",
    admin_social_retry: "Retry failed",
    admin_social_skip: "Mark pending skipped",
    admin_social_jobs_title: "Social queue",
    admin_social_jobs_empty: "No social jobs for this event.",
    admin_social_generate_success: "{count} social jobs created.",
    admin_social_retry_success: "{count} jobs reset to pending.",
    admin_social_skip_success: "{count} jobs set to skipped.",
    admin_social_action_error: "Social action failed.",
    admin_social_job_line: "{stage} · {status} · {date}",
    admin_social_stage_approval: "Approval",
    admin_social_stage_two_days_before: "2 days before",
    admin_social_stage_one_day_before: "1 day before",
    admin_social_stage_same_day: "Same day",
    admin_social_stage_last_call: "Last call",
    admin_geo_label: "Coordinates",
    admin_geo_ok: "present",
    admin_geo_missing: "missing",
    admin_geo_unknown: "unknown",
    admin_mode_active: "Admin mode active: pending events can be moderated.",
    admin_login_title: "Admin login",
    admin_login_hint: "Sign in with admin email and password to moderate submissions.",
    admin_login_email_label: "Admin email",
    admin_login_email_placeholder: "e.g. admin@yourdomain.com",
    admin_login_password_label: "Password",
    admin_login_password_placeholder: "Your password",
    admin_login_submit: "Sign in with password",
    admin_logout: "Logout",
    admin_auth_required: "Admin authentication required.",
    admin_role_required: "Admin role required.",
    admin_logged_in_as: "Logged in as {email}",
    admin_login_sent: "Login link sent. Please check your inbox.",
    admin_login_success: "Login successful.",
    admin_login_error: "Login failed.",
    admin_session_error: "Could not validate admin session.",
    form_error_required: "Please fill in required fields.",
    form_error_email: "Please enter a valid email address.",
    form_error_recurrence_start_required: "Please provide a recurrence start date.",
    form_error_recurrence_time_required: "Please provide a start time for recurring events.",
    form_error_recurrence_weekday_required: "Please choose a weekday for weekly recurrence.",
    form_error_recurrence_day_of_month_required: "Please provide a day of month for monthly recurrence.",
    form_error_recurrence_end_before_start: "Recurrence end date cannot be before start date.",
    form_error_recurrence_day_of_month_invalid: "Day of month must be between 1 and 31.",
    form_error_recurrence_schema_missing:
      "Recurring events are not enabled yet. Please run supabase-rls.sql in Supabase to add recurrence columns first.",
    form_error_geocode_pending: "Address saved. Coordinates can be added during moderation.",
    form_section_event_details: "Event Details",
    form_section_submitter_details: "Your Details",
    form_label_name: "Event Name",
    form_label_location_name: "Location",
    form_label_address: "Address",
    form_label_postal_code: "Postal code",
    form_label_city: "City",
    form_label_country: "Country",
    form_label_event_date: "Date",
    form_label_event_time: "Time",
    form_label_recurrence_type: "Event type",
    form_recurrence_none: "One-time event",
    form_recurrence_weekly: "Recurring weekly",
    form_recurrence_monthly: "Recurring monthly",
    form_label_recurrence_start_date: "Recurrence start date",
    form_label_recurrence_end_date: "Recurrence end date (optional)",
    form_label_recurrence_weekday: "Weekday",
    form_label_recurrence_day_of_month: "Day of month",
    form_recurrence_weekday_choose: "Choose weekday",
    weekday_monday: "Monday",
    weekday_tuesday: "Tuesday",
    weekday_wednesday: "Wednesday",
    weekday_thursday: "Thursday",
    weekday_friday: "Friday",
    weekday_saturday: "Saturday",
    weekday_sunday: "Sunday",
    form_label_genre: "Genre",
    form_label_main_artist: "Artist",
    form_label_additional_artists: "Additional artists (optional)",
    form_label_price_text: "Price (EUR)",
    form_label_price_free: "Free entry",
    form_error_price_required: "Please enter a price or tick “Free entry”.",
    price_on_request: "Price on request",
    form_label_description: "Description",
    form_label_main_image: "Main image (optional)",
    form_label_submitted_by: "Your Name (Submitter)",
    form_label_contact_email: "Contact email",
    form_label_contact_email_remember: "Remember email on this device",
    footer_organizers: "For organizers",
    footer_tagline: "Live music, DJs and parties on the Costa del Sol. Every date in one place.",
    footer_col_discover: "Discover",
    footer_col_legal: "Legal",
    footer_account: "Organizer account",
    footer_privacy: "Privacy policy",
    footer_legal: "Legal notice",
    footer_data_deletion: "Data deletion",
    aria_when: "When",
    aria_quick_categories: "Music styles",
    aria_view_mode: "View",
    aria_language: "Language",
    form_hint_main_image: "1 photo or flyer (JPG, PNG, WebP, iPhone photo) – large images are resized automatically",
    form_hint_gallery_premium: "More images and an advanced gallery are coming in the paid version.",
    form_hint_price_eur: "Amount in euros, e.g. 25 – or tick “Free entry”.",
    form_placeholder_name: "e.g. Summer Beats Night",
    form_placeholder_location_name: "e.g. Beach Club",
    form_placeholder_address: "e.g. Paseo Maritimo 1",
    form_placeholder_postal_code: "e.g. 29660",
    form_placeholder_city: "e.g. Marbella",
    form_placeholder_country: "e.g. Spain",
    form_placeholder_event_time: "e.g. 20:30",
    form_placeholder_genre: "e.g. Latin, DJ Set",
    form_placeholder_additional_artists: "e.g. DJ X, Live Band Y",
    form_placeholder_price_text: "e.g. 25 EUR",
    form_placeholder_description: "Short event description",
    install_banner_title: "Install Marcha",
    install_banner_text_ios: "Open in Safari, tap Share, then choose Add to Home Screen.",
    install_banner_text_android_prompt: "Install Marcha for faster access from your home screen.",
    install_banner_text_android_manual: "Use your browser menu and choose Add to Home screen.",
    install_banner_cta: "Install",
    install_banner_dismiss: "Not now",
    install_mobile_title: "Install Marcha app",
    install_mobile_hint_android: "Open Marcha faster from your home screen in app mode.",
    install_mobile_hint_ios: "Tap Share and then Add to Home Screen.",
    install_mobile_android_helper: "Use your browser menu and choose Add to Home screen.",
    install_mobile_ios_helper: "In Safari: tap Share, then Add to Home Screen.",
    install_mobile_cta: "Install app",
    install_mobile_dismiss: "Not now",
    create_title: "New event",
    create_toggle: "Add event",
    create_name: "Name",
    create_location: "Location",
    create_postal_code: "Postal code",
    create_city: "City",
    create_country: "Country",
    create_date: "Date",
    create_time: "Time",
    create_genre: "Genre",
    create_price: "Price text",
    create_lat: "Latitude",
    create_lng: "Longitude",
    create_description: "Description",
    create_submit: "Save"
  },
  es: {
    hero_title: "Música en directo y fiesta en la Costa del Sol",
    hero_subtitle: "Música en vivo, DJs y lugares únicos – todo en un solo lugar.",
    hero_beta_label: "Acceso anticipado",
    hero_value_proposition: "Encuentra hoy música en vivo, DJs y lugares únicos cerca de ti.",
    hero_first_open_text: "Marcha te muestra eventos seleccionados en mapa y lista. Instálala para volver con un solo toque.",
    hero_discover_cta: "Descubrir ahora",
    hero_feedback_cta: "Enviar feedback beta",
    hero_location_label: "Cerca de ti",
    hero_chip_fallback: "Descubre momentos en vivo",
    hero_chip_vibe: "Salsa • Sunset • Live Vibes",
    featured_title: "Destacados de hoy",
    view_list: "Lista",
    featured_open: "Más info",
    view_map: "Mapa",
    nav_discover: "Lista",
    map_back_to_list: "← Lista",
    nav_map: "Mapa",
    nav_submit: "Enviar",
    nav_saved: "Guardados",
    card_favorite: "Guardar",
    submit_cta_short: "+ Evento",
    submit_teaser_title: "¿Organizas música en directo?",
    submit_teaser_text: "Locales, bares y bandas publican sus eventos – gratis. Revisamos cada evento antes de publicarlo.",
    list_title_saved: "Tus eventos guardados",
    saved_empty: "Aún no has guardado nada. Toca ♥ en un evento para encontrarlo aquí.",
    saved_show_all: "Ver todos los eventos",
    sheet_title: "Eventos cerca de ti",
    sheet_sort_nearby: "Cerca",
    sheet_sort_soonest: "Pronto",
    sheet_filter: "Filtros",
    sheet_search_placeholder: "Buscar en esta zona...",
    sheet_count_total_zero: "Sin eventos",
    sheet_count_total: "{count} eventos",
    sheet_count_selected: "{count} seleccionado",
    map_search_area: "Buscar en esta zona",
    map_search_loading: "Buscando...",
    quick_all: "Todo",
    quick_salsa: "Salsa",
    quick_bachata: "Bachata",
    quick_reggaeton_latin: "Reggaeton / Latin",
    quick_rock: "Rock",
    quick_electro_house: "Electro / House",
    quick_jazz_blues: "Jazz / Blues",
    quick_live_band: "Live Band",
    quick_acoustic_chill: "Acoustic / Chill",
    hero_search_label: "Buscar",
    hero_search_placeholder: "Busca eventos, artistas, ubicaciones...",
    hero_search_go: "Buscar",
    hero_count_today: "{count} eventos hoy",
    discover_title: "¿Dónde está el mejor vibe ahora?",
    discover_subtitle: "Encuentra Salsa, Bachata, Live Bands y sesiones DJ con auténtica energía de Marbella.",
    filter_search: "Buscar",
    filter_search_placeholder: "Busca eventos, artistas, ubicaciones...",
    filter_city: "Ciudad",
    filter_city_all: "Todas las ciudades",
    filter_date: "Fecha",
    filter_date_all: "Todas las fechas",
    filter_time: "Periodo",
    filter_time_today: "Hoy",
    price_free_short: "Gratis",
    filter_more: "Más filtros",
    filter_time_weekend_short: "Finde",
    list_more: "Ver más eventos",
    filter_time_tomorrow: "Mañana",
    filter_time_this_weekend: "Este fin de semana",
    filter_time_next_weekend: "Próximo fin de semana",
    filter_time_custom: "Elegir fecha",
    filter_time_custom_start: "Desde",
    filter_time_custom_end: "Hasta",
    filter_nearby_toggle: "Cerca de mí",
    filter_nearby_radius: "Radio",
    filter_nearby_hint: "Activa la ubicación para usar el filtro cercano.",
    filter_genre: "Géneros",
    filter_genre_all: "Todos los géneros",
    filter_reset: "Restablecer filtros",
    list_title: "Seleccionado para ti",
    debug_title: "Modo debug",
    debug_table: "Tabla:",
    debug_loaded: "Eventos cargados:",
    debug_error: "Error:",
    debug_note: "Nota:",
    result_count: "{count} resultados",
    status_loading: "Cargando eventos...",
    status_connected: "{count} eventos disponibles.",
    status_no_data: "Actualmente no hay eventos disponibles.",
    status_error: "No se pudieron cargar eventos en este momento.",
    status_filtered: "{shown} de {total} eventos",
    source_supabase: "Live",
    source_demo_no_data: "Sin datos en vivo",
    source_demo_error: "Datos temporales",
    no_events_found: "No se encontraron vibes para tu búsqueda.",
    details_empty: "Selecciona un evento para ver detalles, imagen y ruta.",
    details_artist: "Artista",
    details_location: "Lugar",
    details_address: "Dirección",
    details_description: "Descripción",
    details_date: "Fecha",
    details_time: "Hora",
    details_category: "Categoría",
    details_entry: "Entrada",
    details_genre: "Categoría",
    details_price: "Entrada",
    details_navigate: "Abrir ruta",
    details_view: "Ver detalles",
    details_when: "Cuándo",
    details_where: "Dónde",
    details_repeat: "Se repite",
    details_image_counter: "{current} / {total}",
    details_share: "Compartir",
    details_copy_link: "Copiar enlace",
    details_share_whatsapp: "WhatsApp",
    details_share_telegram: "Telegram",
    details_share_facebook: "Facebook",
    details_share_instagram: "Instagram",
    details_share_vibe: "Buen ambiente en vivo esta noche",
    details_share_text: "🎶 {title}\n✨ {vibe}\n📍 {location}\n🕒 {time}\n🔗 {link}",
    details_calendar_add: "Añadir al calendario",
    details_close_short: "Volver",
    details_share_copy_success: "Enlace copiado.",
    details_share_not_supported: "Compartir no es compatible en este dispositivo.",
    details_share_error: "No se puede compartir ahora mismo.",
    details_calendar_success: "Entrada de calendario descargada.",
    details_calendar_error: "No se pudo crear la entrada de calendario.",
    badge_tonight: "Esta noche",
    badge_now: "Ahora",
    badge_popular: "Popular",
    details_free: "Entrada gratuita",
    details_no_description: "No hay descripción disponible.",
    details_time_fallback: "Hora por confirmar",
    distance_under_1km: "menos de 1 km",
    distance_km_away: "a {distance} km",
    navigation_unavailable: "No hay datos de navegación disponibles para este evento.",
    debug_no_error: "No",
    debug_note_pending: "Sin decisión todavía",
    debug_note_supabase: "Datos en vivo activos",
    debug_note_no_data: "No se encontraron datos en vivo",
    debug_note_error: "Datos en vivo no disponibles temporalmente",
    button_all: "Todos",
    submit_cta: "Publicar evento",
    feedback_cta: "Enviar feedback",
    feedback_email_subject: "Feedback Beta Marcha",
    feedback_email_body: "Hola equipo Marcha,%0A%0Ami feedback de la beta:%0A",
    admin_quick_access: "Admin",
    form_title: "Añade tu evento",
    form_hint: "Tu evento será revisado y curado antes de publicarse.",
    form_submit: "Añade tu evento",
    form_loading: "Guardando...",
    form_success: "Tu evento fue enviado y será revisado antes de publicarse.",
    form_error_generic: "No se pudo guardar el evento.",
    form_error_rls_submit:
      "Permiso denegado por la seguridad de base de datos (RLS). Ejecuta/actualiza supabase-rls.sql para permitir envíos en estado pending.",
    form_error_geocoding_failed: "No se pudo geocodificar la dirección. Revisa los datos.",
    form_error_places_details_cors:
      "La consulta de detalles de Google Places fue bloqueada por el navegador/CORS. Verifica restricciones de dominio/referer.",
    form_error_image_required: "Selecciona una imagen principal.",
    form_error_image_type: "Sube una imagen válida (JPG, PNG o WebP).",
    form_error_image_size: "La imagen es demasiado grande. Máximo 5 MB.",
    form_error_image_upload: "La carga de imagen falló. Inténtalo de nuevo.",
    form_error_image_too_large: "La imagen es demasiado grande (máx. 40 MB). Elige una foto más pequeña.",
    form_error_image_unsupported: "Este formato no es compatible. Elige una foto en JPG, PNG o WebP.",
    form_error_image_cleanup: "Nota: la imagen subida no se pudo limpiar automáticamente.",
    admin_title: "Moderación",
    admin_subtitle: "Revisa envíos y decide qué aparece en el feed de Marcha.",
    admin_pending_count: "{count} pendientes",
    admin_no_pending: "No hay envíos pendientes.",
    admin_submitted_by: "Enviado por",
    admin_contact: "Contacto",
    admin_notes: "Nota de revisión",
    admin_notes_placeholder: "Opcional: motivo / nota",
    admin_action_approve: "Aprobar",
    admin_action_reject: "Rechazar",
    admin_replace_image: "Cambiar imagen",
    admin_replace_image_loading: "Subiendo…",
    admin_replace_image_success: "Imagen actualizada.",
    admin_replace_image_error: "No se pudo cambiar la imagen.",
    admin_replace_image_invalid_type: "Solo se permiten JPG, PNG o WEBP.",
    admin_replace_image_too_large: "El archivo es demasiado grande (máx. 8 MB).",
    admin_replace_image_error_empty: "No se seleccionó una imagen válida.",
    admin_update_success_approved: "Evento aprobado.",
    admin_update_success_rejected: "Evento rechazado.",
    admin_update_error: "No se pudo guardar la moderación.",
    admin_social_title: "Automatización social",
    admin_social_event_id_label: "ID del evento",
    admin_social_event_id_placeholder: "Introduce el UUID del evento",
    admin_social_load: "Cargar cola",
    admin_social_generate: "Generar jobs",
    admin_social_retry: "Reintentar fallidos",
    admin_social_skip: "Marcar pendientes como skipped",
    admin_social_jobs_title: "Cola social",
    admin_social_jobs_empty: "No hay jobs sociales para este evento.",
    admin_social_generate_success: "{count} jobs sociales creados.",
    admin_social_retry_success: "{count} jobs pasados a pending.",
    admin_social_skip_success: "{count} jobs marcados como skipped.",
    admin_social_action_error: "La acción social falló.",
    admin_social_job_line: "{stage} · {status} · {date}",
    admin_social_stage_approval: "Aprobación",
    admin_social_stage_two_days_before: "2 días antes",
    admin_social_stage_one_day_before: "1 día antes",
    admin_social_stage_same_day: "Mismo día",
    admin_social_stage_last_call: "Última llamada",
    admin_geo_label: "Coordenadas",
    admin_geo_ok: "disponibles",
    admin_geo_missing: "faltan",
    admin_geo_unknown: "desconocido",
    admin_mode_active: "Modo admin activo: se pueden moderar eventos pendientes.",
    admin_login_title: "Acceso admin",
    admin_login_hint: "Inicia sesión con correo admin y contraseña para moderar envíos.",
    admin_login_email_label: "Correo admin",
    admin_login_email_placeholder: "p. ej. admin@tudominio.com",
    admin_login_password_label: "Contraseña",
    admin_login_password_placeholder: "Tu contraseña",
    admin_login_submit: "Iniciar sesión con contraseña",
    admin_logout: "Cerrar sesión",
    admin_auth_required: "Se requiere autenticación de admin.",
    admin_role_required: "Se requiere rol de admin.",
    admin_logged_in_as: "Conectado como {email}",
    admin_login_sent: "Enlace enviado. Revisa tu correo.",
    admin_login_success: "Inicio de sesión correcto.",
    admin_login_error: "No se pudo iniciar sesión.",
    admin_session_error: "No se pudo validar la sesión de admin.",
    form_error_required: "Completa los campos obligatorios.",
    form_error_email: "Ingresa un correo electrónico válido.",
    form_error_recurrence_start_required: "Indica la fecha de inicio para eventos recurrentes.",
    form_error_recurrence_time_required: "Indica la hora para eventos recurrentes.",
    form_error_recurrence_weekday_required: "Elige un día de la semana para recurrencia semanal.",
    form_error_recurrence_day_of_month_required: "Indica el día del mes para recurrencia mensual.",
    form_error_recurrence_end_before_start: "La fecha de fin no puede ser anterior a la fecha de inicio.",
    form_error_recurrence_day_of_month_invalid: "El día del mes debe estar entre 1 y 31.",
    form_error_recurrence_schema_missing:
      "Los eventos recurrentes aún no están habilitados. Ejecuta supabase-rls.sql en Supabase para agregar primero las columnas de recurrencia.",
    form_error_geocode_pending: "Dirección guardada. Las coordenadas se pueden completar durante la moderación.",
    form_section_event_details: "Detalles del evento",
    form_section_submitter_details: "Tus datos",
    form_label_name: "Nombre del evento",
    form_label_location_name: "Ubicación",
    form_label_address: "Dirección",
    form_label_postal_code: "Código postal",
    form_label_city: "Ciudad",
    form_label_country: "País",
    form_label_event_date: "Fecha",
    form_label_event_time: "Hora",
    form_label_recurrence_type: "Tipo de evento",
    form_recurrence_none: "Evento único",
    form_recurrence_weekly: "Recurrente semanal",
    form_recurrence_monthly: "Recurrente mensual",
    form_label_recurrence_start_date: "Fecha de inicio de recurrencia",
    form_label_recurrence_end_date: "Fecha de fin de recurrencia (opcional)",
    form_label_recurrence_weekday: "Día de la semana",
    form_label_recurrence_day_of_month: "Día del mes",
    form_recurrence_weekday_choose: "Elige día de la semana",
    weekday_monday: "Lunes",
    weekday_tuesday: "Martes",
    weekday_wednesday: "Miércoles",
    weekday_thursday: "Jueves",
    weekday_friday: "Viernes",
    weekday_saturday: "Sábado",
    weekday_sunday: "Domingo",
    form_label_genre: "Género",
    form_label_main_artist: "Artista",
    form_label_additional_artists: "Artistas adicionales (opcional)",
    form_label_price_text: "Precio (EUR)",
    form_label_price_free: "Entrada gratuita",
    form_error_price_required: "Indica un precio o marca «Entrada gratuita».",
    price_on_request: "Precio a consultar",
    form_label_description: "Descripción",
    form_label_main_image: "Imagen principal (opcional)",
    form_label_submitted_by: "Tu nombre (remitente)",
    form_label_contact_email: "Correo de contacto",
    form_label_contact_email_remember: "Recordar el correo en este dispositivo",
    footer_organizers: "Para organizadores",
    footer_tagline: "Música en directo, DJs y fiestas en la Costa del Sol. Todas las fechas en un solo lugar.",
    footer_col_discover: "Descubrir",
    footer_col_legal: "Legal",
    footer_account: "Cuenta de organizador",
    footer_privacy: "Política de privacidad",
    footer_legal: "Aviso legal",
    footer_data_deletion: "Eliminación de datos",
    aria_when: "Cuándo",
    aria_quick_categories: "Estilos de música",
    aria_view_mode: "Vista",
    aria_language: "Idioma",
    form_hint_main_image: "1 foto o flyer (JPG, PNG, WebP, foto de iPhone): las imágenes grandes se reducen automáticamente",
    form_hint_gallery_premium: "Más imágenes y una galería avanzada llegarán en la versión de pago.",
    form_hint_price_eur: "Importe en euros, p. ej. 25, o marca «Entrada gratuita».",
    form_placeholder_name: "p. ej. Summer Beats Night",
    form_placeholder_location_name: "p. ej. Beach Club",
    form_placeholder_address: "p. ej. Paseo Marítimo 1",
    form_placeholder_postal_code: "p. ej. 29660",
    form_placeholder_city: "p. ej. Marbella",
    form_placeholder_country: "p. ej. España",
    form_placeholder_event_time: "p. ej. 20:30",
    form_placeholder_genre: "p. ej. Latin, DJ Set",
    form_placeholder_additional_artists: "p. ej. DJ X, Live Band Y",
    form_placeholder_price_text: "p. ej. 25 EUR",
    form_placeholder_description: "Descripción breve del evento",
    install_banner_title: "Instala Marcha",
    install_banner_text_ios: "Ábrelo en Safari, toca Compartir y elige Añadir a pantalla de inicio.",
    install_banner_text_android_prompt: "Instala Marcha para acceder más rápido desde tu pantalla de inicio.",
    install_banner_text_android_manual: "Usa el menú del navegador y selecciona Añadir a pantalla de inicio.",
    install_banner_cta: "Instalar",
    install_banner_dismiss: "Ahora no",
    install_mobile_title: "Marcha como app",
    install_mobile_hint_android: "Abre Marcha más rápido desde tu pantalla de inicio.",
    install_mobile_hint_ios: "Pulsa Compartir y luego Añadir a pantalla de inicio.",
    install_mobile_android_helper: "En el menú del navegador, elige Añadir a pantalla de inicio.",
    install_mobile_ios_helper: "En Safari: pulsa Compartir y luego Añadir a pantalla de inicio.",
    install_mobile_cta: "Instalar app",
    install_mobile_dismiss: "Ahora no",
    create_title: "Nuevo evento",
    create_toggle: "Añadir evento",
    create_name: "Nombre",
    create_location: "Ubicación",
    create_postal_code: "Código postal",
    create_city: "Ciudad",
    create_country: "País",
    create_date: "Fecha",
    create_time: "Hora",
    create_genre: "Género",
    create_price: "Precio",
    create_lat: "Latitud",
    create_lng: "Longitud",
    create_description: "Descripción",
    create_submit: "Guardar"
  }
};

const LOCALE_MAP = {
  de: "de-DE",
  en: "en-GB",
  es: "es-ES"
};

const SUPPORTED_LANGUAGES = [
  { code: "de", label: "Deutsch", short: "DE" },
  { code: "en", label: "English", short: "EN" },
  { code: "es", label: "Español", short: "ES" }
];

const state = {
  allEvents: [],
  moderationEvents: [],
  filteredEvents: [],
  eventsLoaded: false,
  userLocation: null,
  selectedEventId: null,
  activeEventId: null,
  activeEvent: null,
  adminSession: null,
  sourceType: "unknown",
  isAdminMode: false,
  availableGenres: [],
  availableDates: [],
  activeGenres: new Set(),
  dateRange: {
    start: null,
    end: null
  },
  activeDatePreset: "",
  nearbyOnly: false,
  radiusKm: DEFAULT_NEARBY_RADIUS_KM,
  nearbyHintVisible: false,
  locationPermissionState: "unknown",
  discoverySort: "soonest",
  activeQuickCategoryId: "all",
  viewMode: "list",
  mapSheet: {
    enabled: false,
    state: "half",
    snapPx: {
      peek: 0,
      half: 0,
      full: 0
    },
    currentTop: 0,
    snapVisualTimer: null
  },
  mapSearchArea: {
    visible: false,
    loading: false,
    pendingViewportChange: false,
    lastCenter: null,
    lastZoom: null,
    hideTimer: null
  },
  favoriteEventIds: new Set(),
  savedOnly: false,
  lang: "de",
  debug: {
    enabled: true,
    tableName: "events",
    supabaseLoadedCount: 0,
    hasError: false,
    errorMessage: "",
    fallbackReason: ""
  }
};

const EARTH_RADIUS_KM = 6371;

const dom = {
  htmlRoot: document.documentElement,
  sidebar: document.querySelector(".sidebar"),
  discoverSection: document.getElementById("discoverSection"),
  listSection: document.getElementById("listSection"),
  mapSection: document.getElementById("mapSection"),
  mapSearchAreaCta: document.getElementById("mapSearchAreaCta"),
  mapBottomSheet: document.getElementById("mapBottomSheet"),
  mapBottomSheetHandle: document.getElementById("mapBottomSheetHandle"),
  mapBottomSheetCount: document.getElementById("mapBottomSheetCount"),
  mapSheetSortNearby: document.getElementById("mapSheetSortNearby"),
  mapSheetSortSoonest: document.getElementById("mapSheetSortSoonest"),
  mapSheetFilter: document.getElementById("mapSheetFilter"),
  mapSheetSearchInput: document.getElementById("mapSheetSearchInput"),
  mapSheetCityFilter: document.getElementById("mapSheetCityFilter"),
  mapSheetDateFilter: document.getElementById("mapSheetDateFilter"),
  locationChip: document.getElementById("locationChip"),
  locationChipLabel: document.getElementById("locationChipLabel"),
  openSubmitModalHero: document.getElementById("openSubmitModalHero"),
  bottomNavDiscover: document.getElementById("bottomNavDiscover"),
  bottomNavMap: document.getElementById("bottomNavMap"),
  bottomNavSubmit: document.getElementById("bottomNavSubmit"),
  heroTodayCountLabel: document.getElementById("heroTodayCountLabel"),
  quickCategoryRail: document.getElementById("quickCategoryRail"),
  viewToggleList: document.getElementById("viewToggleList"),
  viewToggleMap: document.getElementById("viewToggleMap"),
  languageSwitch: document.getElementById("languageSwitch"),
  heroSearchForm: document.getElementById("heroSearchForm"),
  heroSearchInput: document.getElementById("heroSearchInput"),
  heroFeedbackCta: document.getElementById("heroFeedbackCta"),
  submitModal: document.getElementById("submitModal"),
  closeSubmitModal: document.getElementById("closeSubmitModal"),
  status: document.getElementById("status"),
  eventList: document.getElementById("eventList"),
  eventDetails: document.getElementById("eventDetails"),
  moderationPanel: document.getElementById("moderationPanel"),
  adminAuthGate: document.getElementById("adminAuthGate"),
  adminAuthFeedback: document.getElementById("adminAuthFeedback"),
  adminAuthEmail: document.getElementById("adminAuthEmail"),
  adminAuthPassword: document.getElementById("adminAuthPassword"),
  adminAuthForm: document.getElementById("adminAuthForm"),
  adminSignOut: document.getElementById("adminSignOut"),
  moderationWorkspace: document.getElementById("moderationWorkspace"),
  adminSessionInfo: document.getElementById("adminSessionInfo"),
  moderationCount: document.getElementById("moderationCount"),
  moderationFeedback: document.getElementById("moderationFeedback"),
  socialQueueEventIdInput: document.getElementById("socialQueueEventIdInput"),
  socialQueueLoadButton: document.getElementById("socialQueueLoadButton"),
  socialQueueGenerateButton: document.getElementById("socialQueueGenerateButton"),
  socialQueueRetryButton: document.getElementById("socialQueueRetryButton"),
  socialQueueSkipButton: document.getElementById("socialQueueSkipButton"),
  socialQueueJobs: document.getElementById("socialQueueJobs"),
  moderationList: document.getElementById("moderationList"),
  resultCount: document.getElementById("resultCount"),
  filtersForm: document.getElementById("filtersForm"),
  searchInput: document.getElementById("searchInput"),
  cityFilter: document.getElementById("cityFilter"),
  dateFilter: document.getElementById("dateFilter"),
  timePresetGroup: document.getElementById("timePresetGroup"),
  customDateRange: document.getElementById("customDateRange"),
  dateRangeStart: document.getElementById("dateRangeStart"),
  dateRangeEnd: document.getElementById("dateRangeEnd"),
  nearbyToggle: document.getElementById("nearbyToggle"),
  nearbyRadiusWrap: document.getElementById("nearbyRadiusWrap"),
  nearbyRadiusGroup: document.getElementById("nearbyRadiusGroup"),
  nearbyHint: document.getElementById("nearbyHint"),
  genreFilterGroup: document.getElementById("genreFilterGroup"),
  clearGenresButton: document.getElementById("clearGenresButton"),
  resetFilters: document.getElementById("resetFilters"),
  eventForm: document.getElementById("eventForm"),
  formFeedback: document.getElementById("formFeedback"),
  formSubmitButton: document.getElementById("formSubmitButton"),
  formName: document.getElementById("formName"),
  formLocationName: document.getElementById("formLocationName"),
  formLocationSuggestionList: document.getElementById("formLocationSuggestions"),
  formLocationAutocompleteStatus: document.getElementById("formLocationAutocompleteStatus"),
  formAddress: document.getElementById("formAddress"),
  formPostalCode: document.getElementById("formPostalCode"),
  formCity: document.getElementById("formCity"),
  formCountry: document.getElementById("formCountry"),
  formDate: document.getElementById("formDate"),
  formEventDateField: document.getElementById("formEventDateField"),
  formTime: document.getElementById("formTime"),
  formEventTimeField: document.getElementById("formEventTimeField"),
  formRecurrenceType: document.getElementById("formRecurrenceType"),
  formRecurrenceStartDateField: document.getElementById("formRecurrenceStartDateField"),
  formRecurrenceStartDate: document.getElementById("formRecurrenceStartDate"),
  formRecurrenceEndDateField: document.getElementById("formRecurrenceEndDateField"),
  formRecurrenceEndDate: document.getElementById("formRecurrenceEndDate"),
  formRecurrenceWeekdayField: document.getElementById("formRecurrenceWeekdayField"),
  formRecurrenceWeekday: document.getElementById("formRecurrenceWeekday"),
  formRecurrenceDayOfMonthField: document.getElementById("formRecurrenceDayOfMonthField"),
  formRecurrenceDayOfMonth: document.getElementById("formRecurrenceDayOfMonth"),
  formGenre: document.getElementById("formGenre"),
  formArtistName: document.getElementById("formArtistName"),
  formAdditionalArtists: document.getElementById("formAdditionalArtists"),
  formPrice: document.getElementById("formPrice"),
  formPriceFree: document.getElementById("formPriceFree"),
  formMainImage: document.getElementById("formMainImage"),
  formSubmittedBy: document.getElementById("formSubmittedBy"),
  formContactEmail: document.getElementById("formContactEmail"),
  formDescription: document.getElementById("formDescription"),
  mobileInstallEntry: document.getElementById("mobileInstallEntry"),
  mobileInstallEntryHint: document.getElementById("mobileInstallEntryHint"),
  mobileInstallEntryCta: document.getElementById("mobileInstallEntryCta"),
  mobileInstallEntryDismiss: document.getElementById("mobileInstallEntryDismiss"),
  mobileInstallEntryHelper: document.getElementById("mobileInstallEntryHelper"),
  installBanner: document.getElementById("installBanner"),
  installBannerText: document.getElementById("installBannerText"),
  installBannerPrimary: document.getElementById("installBannerPrimary"),
  installBannerDismiss: document.getElementById("installBannerDismiss")
};

let map;
let markersLayer;
const markersByEventId = new Map();
const markerEventsById = new Map();
let activeMarkerId = null;
let deferredInstallPromptEvent = null;
let installBannerShowTimer = null;
let serviceWorkerRegistrationPromise = null;
let serviceWorkerHasRefreshed = false;
let locationRequestInFlightPromise = null;
const locationAutocompleteState = {
  enabled: false,
  sessionToken: "",
  selectedPlace: null,
  selectedPredictionId: "",
  lastSearchText: "",
  isPointerDownOnSuggestions: false,
  suppressNextInputSearch: false,
  detailsFetchUnavailable: false,
  suggestionsByPlaceId: new Map(),
  searchCounter: 0,
  activeRequestCounter: 0
};
const throttledSelectEventMapFocus = throttle((event, zoom) => {
  flyToEventWithMapSheetOffset(event, zoom);
}, 180);
const debouncedApplyFilters = debounce(() => {
  applyFilters();
}, 90);
const debouncedHandleMapViewportChanged = debounce(() => {
  handleMapViewportChanged();
}, 120);
const throttledFitMapToBounds = throttle((bounds) => {
  if (!map) return;
  if (bounds.length) {
    map.fitBounds(bounds, { padding: [30, 30], maxZoom: 13 });
  } else {
    map.setView(DEFAULT_CENTER, DEFAULT_ZOOM);
  }
}, 140);

function resolveLanguage(langValue) {
  return I18N[langValue] ? langValue : "de";
}

function isSupportedLanguageCode(languageCode) {
  return availableLanguageCodes().includes(String(languageCode || "").trim().toLowerCase());
}

function availableLanguageCodes() {
  return SUPPORTED_LANGUAGES.map((language) => language.code);
}

function resolveLanguageFromBrowser(defaultLang = "de") {
  const candidates = [
    navigator.language,
    ...(Array.isArray(navigator.languages) ? navigator.languages : [])
  ]
    .filter(Boolean)
    .map((lang) => String(lang).toLowerCase());

  for (const candidate of candidates) {
    if (candidate.startsWith("es")) return "es";
    if (candidate.startsWith("de")) return "de";
    if (candidate.startsWith("en")) return "en";
  }

  return defaultLang;
}

function languageFallbackForHost() {
  const host = String(window.location.hostname || "").trim().toLowerCase();
  if (host === "gomarcha.com" || host === "www.gomarcha.com" || host.endsWith(".gomarcha.com")) {
    return "es";
  }
  return "de";
}

function readSavedLanguagePreference() {
  try {
    const saved = String(window.localStorage.getItem(LANGUAGE_STORAGE_KEY) || "").trim().toLowerCase();
    return isSupportedLanguageCode(saved) ? saved : "";
  } catch (_error) {
    return "";
  }
}

function persistLanguagePreference(langCode) {
  const resolved = resolveLanguage(String(langCode || "").trim().toLowerCase());
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, resolved);
  } catch (_error) {
    // Ignore storage errors to keep language switching resilient.
  }
}

function t(key, params = {}) {
  const table = I18N[state.lang] || I18N.de;
  const fallback = I18N.de[key] || key;
  const template = table[key] || fallback;
  return Object.entries(params).reduce(
    (text, [paramKey, paramValue]) => text.replaceAll(`{${paramKey}}`, String(paramValue)),
    template
  );
}

function resolveLocalizedFieldLanguage(langValue = state.lang) {
  const normalized = String(langValue || "").trim().toLowerCase();
  if (normalized === "en" || normalized === "es") return normalized;
  return "de";
}

function localizedLanguageFallbackOrder(langValue = state.lang) {
  const resolvedLang = resolveLocalizedFieldLanguage(langValue);
  if (resolvedLang === "en") return ["de", "es"];
  if (resolvedLang === "es") return ["de", "en"];
  return ["es", "en"];
}

function readEventFieldValue(event, fieldName) {
  if (!event || !fieldName) return "";
  const rawValue = event[fieldName];
  if (rawValue === null || rawValue === undefined) return "";
  return String(rawValue).trim();
}

function getLocalizedValue(event, baseKey, lang = state.lang, aliases = []) {
  const normalizedBase = String(baseKey || "").trim();
  if (!normalizedBase) return "";
  const language = resolveLocalizedFieldLanguage(lang);
  const fallbackLanguages = localizedLanguageFallbackOrder(language);
  const keys = [normalizedBase, ...aliases]
    .map((key) => String(key || "").trim())
    .filter(Boolean);
  const candidates = [];

  keys.forEach((key) => candidates.push(`${key}_${language}`));
  keys.forEach((key) => candidates.push(key));
  fallbackLanguages.forEach((fallbackLanguage) => {
    keys.forEach((key) => candidates.push(`${key}_${fallbackLanguage}`));
  });

  const seen = new Set();
  for (const candidate of candidates) {
    if (seen.has(candidate)) continue;
    seen.add(candidate);
    const value = readEventFieldValue(event, candidate);
    if (value) return value;
  }
  return "";
}

function getEventTitle(event, lang = state.lang) {
  return getLocalizedValue(event, "title", lang, ["name", "event_title"]) || "Untitled Event";
}

function getEventDescription(event, lang = state.lang) {
  return getLocalizedValue(event, "description", lang, ["descrption", "details", "event_description"])
    || t("details_no_description");
}

function normalizeDescriptionColumnVariants(payload) {
  const nextPayload = { ...(payload || {}) };
  const languageCodes = ["de", "en", "es"];
  for (const code of languageCodes) {
    const canonicalField = `description_${code}`;
    const legacyTypoField = `descrption_${code}`;
    const canonicalValue = String(nextPayload[canonicalField] || "").trim();
    const legacyValue = String(nextPayload[legacyTypoField] || "").trim();
    const merged = canonicalValue || legacyValue;
    if (!merged) continue;
    nextPayload[canonicalField] = merged;
    nextPayload[legacyTypoField] = merged;
  }
  return nextPayload;
}

function ensureActiveLanguageSeed(payload) {
  const nextPayload = normalizeDescriptionColumnVariants({ ...(payload || {}) });
  const activeLanguageCode = resolveLocalizedFieldLanguage(state.lang);

  const seedFieldGroup = (baseKeys, languageFieldByCode, legacyFieldByCode = null) => {
    if (!languageFieldByCode || !languageFieldByCode[activeLanguageCode]) return;
    const activeField = languageFieldByCode[activeLanguageCode];
    const activeLegacyField = legacyFieldByCode?.[activeLanguageCode] || "";
    const existing = String(nextPayload[activeField] || nextPayload[activeLegacyField] || "").trim();
    if (existing) {
      if (activeField && !String(nextPayload[activeField] || "").trim()) {
        nextPayload[activeField] = existing;
      }
      if (activeLegacyField && !String(nextPayload[activeLegacyField] || "").trim()) {
        nextPayload[activeLegacyField] = existing;
      }
      return;
    }
    for (const baseKey of baseKeys) {
      const baseValue = String(nextPayload[baseKey] || "").trim();
      if (!baseValue) continue;
      nextPayload[activeField] = baseValue;
      if (activeLegacyField) nextPayload[activeLegacyField] = baseValue;
      return;
    }
  };

  seedFieldGroup(
    ["description", "descrption"],
    { de: "description_de", en: "description_en", es: "description_es" },
    { de: "descrption_de", en: "descrption_en", es: "descrption_es" }
  );
  seedFieldGroup(["artist_bio"], { de: "artist_bio_de", en: "artist_bio_en", es: "artist_bio_es" });

  return normalizeDescriptionColumnVariants(nextPayload);
}

function preserveManualTitleFields(originalPayload, translatedPayload) {
  const source = originalPayload && typeof originalPayload === "object" ? originalPayload : {};
  const next = translatedPayload && typeof translatedPayload === "object" ? { ...translatedPayload } : {};
  const preservedKeys = ["name", "title", "title_de", "title_en", "title_es"];
  preservedKeys.forEach((key) => {
    if (!Object.prototype.hasOwnProperty.call(source, key)) return;
    next[key] = source[key];
  });
  return next;
}

function getEventVenue(event, lang = state.lang) {
  return getLocalizedValue(event, "venue", lang, ["location_name", "location"]);
}

function getEventAddress(event, lang = state.lang) {
  return getLocalizedValue(event, "address", lang, ["street", "formatted_address"]);
}

function getEventCategory(event, lang = state.lang) {
  return getLocalizedValue(event, "genre", lang, ["music_genre", "category", "event_category"]);
}

function getEventArtist(event, lang = state.lang) {
  return getLocalizedValue(event, "artist_name", lang, ["artist", "event_artist"]);
}

function eventDisplayVenue(event, lang = state.lang) {
  return getEventVenue(event, lang)
    || String(event?.location_name || event?.location || "").trim();
}

function eventDisplayAddress(event, lang = state.lang) {
  return getEventAddress(event, lang)
    || String(event?.address || event?.street || event?.formatted_address || "").trim();
}

function collectEventImageUrls(event) {
  if (!event || typeof event !== "object") return [];
  const candidates = [];
  const pushValue = (value) => {
    const normalized = String(value || "").trim();
    if (!normalized) return;
    candidates.push(normalized);
  };
  const collectFromEntry = (entry) => {
    if (!entry) return;
    if (typeof entry === "string" || typeof entry === "number") {
      pushValue(entry);
      return;
    }
    if (typeof entry === "object") {
      pushValue(entry.url || entry.image_url || entry.src || entry.path);
    }
  };

  collectFromEntry(event.image_url);
  collectFromEntry(event.image);

  const possibleCollections = [
    event.images,
    event.image_urls,
    event.imageUrls,
    event.gallery,
    event.gallery_images,
    event.photos
  ];
  possibleCollections.forEach((collection) => {
    if (!collection) return;
    if (Array.isArray(collection)) {
      collection.forEach(collectFromEntry);
      return;
    }
    if (typeof collection === "string") {
      collection
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
        .forEach(pushValue);
    }
  });

  const unique = [];
  const seen = new Set();
  candidates.forEach((candidate) => {
    if (seen.has(candidate)) return;
    seen.add(candidate);
    unique.push(candidate);
  });
  return unique;
}

function renderEventGalleryMarkup(imageUrls, eventTitle, eventId) {
  if (!Array.isArray(imageUrls) || !imageUrls.length) {
    return `<div class="event-details__image-fallback" aria-hidden="true"><span>🎵</span></div>`;
  }
  const isSingle = imageUrls.length <= 1;
  const counterMarkup = isSingle
    ? ""
    : `<div class="event-gallery__counter" data-gallery-counter>${t("details_image_counter", { current: 1, total: imageUrls.length })}</div>`;
  const galleryClassName = `event-gallery ${isSingle ? "event-gallery--single" : ""}`.trim();
  const itemsMarkup = imageUrls
    .map((url, index) => `
      <figure class="event-gallery-item ${index === 0 ? "is-active" : ""}" data-gallery-item data-gallery-index="${index}">
        <img class="event-details__image" src="${url}" alt="${eventTitle}" loading="lazy">
      </figure>
    `)
    .join("");
  return `
    ${counterMarkup}
    <div class="${galleryClassName}" data-event-gallery data-event-id="${eventId}">
      ${itemsMarkup}
    </div>
  `;
}

function bindEventGalleryCounter() {
  const mediaNode = dom.eventDetails?.querySelector(".event-details__media");
  if (!mediaNode) return;
  const galleryNode = mediaNode.querySelector("[data-event-gallery]");
  const counterNode = mediaNode.querySelector("[data-gallery-counter]");
  if (!galleryNode || !counterNode) return;

  const itemNodes = [...galleryNode.querySelectorAll("[data-gallery-item]")];
  if (itemNodes.length <= 1) return;

  const updateCounter = () => {
    const galleryRect = galleryNode.getBoundingClientRect();
    const galleryCenter = galleryRect.left + galleryRect.width / 2;
    let closestIndex = 0;
    let closestDistance = Number.POSITIVE_INFINITY;

    itemNodes.forEach((itemNode, index) => {
      const itemRect = itemNode.getBoundingClientRect();
      const itemCenter = itemRect.left + itemRect.width / 2;
      const distance = Math.abs(itemCenter - galleryCenter);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    itemNodes.forEach((itemNode, index) => {
      itemNode.classList.toggle("is-active", index === closestIndex);
    });
    counterNode.textContent = t("details_image_counter", { current: closestIndex + 1, total: itemNodes.length });
  };

  galleryNode.addEventListener("scroll", () => {
    window.requestAnimationFrame(updateCounter);
  }, { passive: true });
  updateCounter();
}

function bindEventDetailsGalleryInteractions() {
  if (!dom.eventDetails) return;
  bindEventGalleryCounter();
}

function applyStaticTranslations() {
  dom.htmlRoot.lang = state.lang;
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = t(element.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
    element.setAttribute("aria-label", t(element.dataset.i18nAriaLabel));
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.placeholder = t(element.dataset.i18nPlaceholder);
  });
  const buildBadge = document.getElementById("buildBadge");
  if (buildBadge) {
    buildBadge.textContent = `Build ${APP_BUILD_VERSION}`;
  }
  renderLanguageControls();
}

function renderLanguageControls() {
  if (dom.languageSwitch) {
    dom.languageSwitch.innerHTML = "";
    SUPPORTED_LANGUAGES.forEach((language) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "language-switch__button";
      button.dataset.langSwitch = language.code;
      button.textContent = language.short;
      const isActive = language.code === state.lang;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
      dom.languageSwitch.append(button);
    });
  }
}

function quickCategoryById(categoryId) {
  const categories = getQuickCategories();
  return categories.find((category) => category.id === categoryId) || categories[0];
}

function slugifyQuickCategoryValue(value) {
  const normalized = String(value || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return normalized || "genre";
}

function getQuickCategories() {
  if (state.availableGenres.length) {
    const usedIds = new Set(["all"]);
    const dynamicGenreCategories = state.availableGenres.slice(0, QUICK_CATEGORY_DYNAMIC_MAX).map((genre, index) => {
      const baseId = `genre-${slugifyQuickCategoryValue(genre) || index + 1}`;
      let nextId = baseId;
      let suffix = 2;
      while (usedIds.has(nextId)) {
        nextId = `${baseId}-${suffix}`;
        suffix += 1;
      }
      usedIds.add(nextId);
      return {
        id: nextId,
        label: genre,
        keywords: [normalizeFilterText(genre)]
      };
    });
    return [
      {
        id: "all",
        label: t("quick_all"),
        keywords: []
      },
      ...dynamicGenreCategories
    ];
  }

  return QUICK_CATEGORY_DEFINITIONS.map((category) => ({
    id: category.id,
    label: t(category.labelKey),
    keywords: category.keywords
  }));
}

function renderQuickCategories() {
  if (!dom.quickCategoryRail) return;
  dom.quickCategoryRail.innerHTML = "";
  const categories = getQuickCategories();
  if (!categories.some((category) => category.id === state.activeQuickCategoryId)) {
    state.activeQuickCategoryId = "all";
  }
  categories.forEach((category) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `quick-category-chip ${state.activeQuickCategoryId === category.id ? "is-active" : ""}`;
    button.dataset.quickCategory = category.id;
    button.textContent = category.label;
    dom.quickCategoryRail.append(button);
  });
}

function switchLanguage(nextLangCode) {
  const nextLang = resolveLanguage(nextLangCode);
  if (nextLang === state.lang) return;
  state.lang = nextLang;
  persistLanguagePreference(nextLang);
  applyStaticTranslations();
  updateInstallUiVisibility();
  if (dom.mapBottomSheet) {
    const titleElement = dom.mapBottomSheet.querySelector("[data-i18n='sheet_title']");
    if (titleElement) titleElement.textContent = t("sheet_title");
  }
  updateMapBottomSheetMeta();
  renderQuickCategories();
  updateFilterOptions();
  applyFiltersFromQuery();
  applyFilters();
  if (state.selectedEventId) {
    const selected = state.filteredEvents.find((event) => event.id === state.selectedEventId) || null;
    renderEventDetails(selected);
  } else {
    renderEventDetails(null);
  }
  updateDebugPanel();
  renderModerationPanel();
  syncMapSheetFilterOptions();
  syncMapSheetControlsFromSidebar();
  updateMapSheetSortControls();
  if (dom.mapSearchAreaCta) {
    dom.mapSearchAreaCta.textContent = state.mapSearchArea.loading
      ? t("map_search_loading")
      : t("map_search_area");
  }
  updateUrlFromFilters();
}

function openBetaFeedback() {
  const subject = encodeURIComponent(t("feedback_email_subject"));
  const body = encodeURIComponent(t("feedback_email_body"));
  window.location.href = `mailto:${BETA_FEEDBACK_EMAIL}?subject=${subject}&body=${body}`;
}

function getLocale() {
  return LOCALE_MAP[state.lang] || LOCALE_MAP.de;
}

function sanitizeStatusMessage(message) {
  return String(message || "")
    .replace(/\s*\([^)]*supabase[^)]*\)\.?/gi, "")
    .replace(/supabase/gi, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([.,!?;:])/g, "$1")
    .trim();
}

function applyLegacyUiCleanupOverrides() {
  if (dom.searchInput) {
    dom.searchInput.hidden = true;
    dom.searchInput.setAttribute("aria-hidden", "true");
    dom.searchInput.setAttribute("tabindex", "-1");
    const legacySearchField = dom.searchInput.closest("label.field");
    if (legacySearchField && dom.filtersForm?.contains(legacySearchField)) {
      legacySearchField.hidden = true;
    }
  }

}

function setStatus(message, tone = "loading") {
  dom.status.className = `status status--${tone}`;
  dom.status.textContent = sanitizeStatusMessage(message);
  if (dom.sidebar) {
    dom.sidebar.classList.toggle("is-loading-cards", tone === "loading");
  }
}

function setResultCount(count) {
  if (!dom.resultCount) return;
  dom.resultCount.classList.remove("is-updated");
  window.requestAnimationFrame(() => {
    dom.resultCount.classList.add("is-updated");
  });
  dom.resultCount.textContent = t("result_count", { count });
}

function setFormFeedback(message, tone = "info") {
  if (!dom.formFeedback) return;
  dom.formFeedback.hidden = !message;
  dom.formFeedback.textContent = message || "";
  dom.formFeedback.className = "add-event-message";
  if (message && tone === "error") dom.formFeedback.classList.add("is-error");
  if (message && tone === "success") dom.formFeedback.classList.add("is-success");
}

function isRlsInsertError(error) {
  const text = String(error?.message || "").toLowerCase();
  return text.includes("row-level security policy");
}

function setFormSubmitting(isSubmitting) {
  if (!dom.formSubmitButton) return;
  dom.formSubmitButton.disabled = isSubmitting;
  dom.formSubmitButton.textContent = isSubmitting ? t("form_loading") : t("form_submit");
}

function resetRecurrenceSpecificFields() {
  if (dom.formRecurrenceStartDate) dom.formRecurrenceStartDate.value = "";
  if (dom.formRecurrenceEndDate) dom.formRecurrenceEndDate.value = "";
  if (dom.formRecurrenceWeekday) dom.formRecurrenceWeekday.value = "";
  if (dom.formRecurrenceDayOfMonth) dom.formRecurrenceDayOfMonth.value = "";
}

function attachRecurrenceFieldListeners() {
  if (!dom.formRecurrenceType) return;
  dom.formRecurrenceType.addEventListener("change", updateRecurrenceFormState);
  updateRecurrenceFormState();
}

function updateRecurrenceFormState() {
  const recurrenceType = normalizeRecurrenceType(dom.formRecurrenceType?.value || RECURRENCE_TYPE_NONE);
  const isRecurring = recurrenceType !== RECURRENCE_TYPE_NONE;
  const isWeekly = recurrenceType === RECURRENCE_TYPE_WEEKLY;
  const isMonthly = recurrenceType === RECURRENCE_TYPE_MONTHLY;

  if (dom.formEventDateField) dom.formEventDateField.hidden = isRecurring;
  if (dom.formDate) dom.formDate.required = !isRecurring;
  if (dom.formTime) dom.formTime.required = isRecurring;

  if (dom.formRecurrenceStartDateField) dom.formRecurrenceStartDateField.hidden = !isRecurring;
  if (dom.formRecurrenceEndDateField) dom.formRecurrenceEndDateField.hidden = !isRecurring;
  if (dom.formRecurrenceWeekdayField) dom.formRecurrenceWeekdayField.hidden = !isWeekly;
  if (dom.formRecurrenceDayOfMonthField) dom.formRecurrenceDayOfMonthField.hidden = !isMonthly;

  if (dom.formRecurrenceStartDate) dom.formRecurrenceStartDate.required = isRecurring;
  if (dom.formRecurrenceWeekday) {
    dom.formRecurrenceWeekday.required = isWeekly;
    if (!isWeekly) dom.formRecurrenceWeekday.value = "";
  }
  if (dom.formRecurrenceDayOfMonth) {
    dom.formRecurrenceDayOfMonth.required = isMonthly;
    if (!isMonthly) dom.formRecurrenceDayOfMonth.value = "";
  }

  if (!isRecurring) {
    resetRecurrenceSpecificFields();
    return;
  }

  if (dom.formRecurrenceStartDate && !dom.formRecurrenceStartDate.value) {
    dom.formRecurrenceStartDate.value = dom.formDate?.value || "";
  }
}

function normalizeRecurrenceType(rawValue) {
  const normalized = String(rawValue || RECURRENCE_TYPE_NONE).trim().toLowerCase();
  if (normalized === RECURRENCE_TYPE_WEEKLY) return RECURRENCE_TYPE_WEEKLY;
  if (normalized === RECURRENCE_TYPE_MONTHLY) return RECURRENCE_TYPE_MONTHLY;
  return RECURRENCE_TYPE_NONE;
}

function normalizeWeekday(rawValue) {
  const parsed = Number.parseInt(String(rawValue ?? "").trim(), 10);
  if (!Number.isInteger(parsed) || parsed < 0 || parsed > 6) return null;
  return parsed;
}

function normalizeDayOfMonth(rawValue) {
  const parsed = Number.parseInt(String(rawValue ?? "").trim(), 10);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 31) return null;
  return parsed;
}

function parseIsoDateLocal(value) {
  const raw = String(value || "").trim();
  if (!raw) return null;
  const parsed = new Date(`${raw}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return null;
  parsed.setHours(0, 0, 0, 0);
  return parsed;
}

function formatIsoDateLocal(dateValue) {
  const year = dateValue.getFullYear();
  const month = String(dateValue.getMonth() + 1).padStart(2, "0");
  const day = String(dateValue.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function normalizeWeekdayValue(rawValue) {
  return normalizeWeekday(rawValue);
}

function normalizeDayOfMonthValue(rawValue) {
  return normalizeDayOfMonth(rawValue);
}

function setModerationFeedback(message, tone = "info") {
  if (!dom.moderationFeedback) return;
  dom.moderationFeedback.hidden = !message;
  dom.moderationFeedback.textContent = message || "";
  dom.moderationFeedback.className = "add-event-message";
  if (message && tone === "error") dom.moderationFeedback.classList.add("is-error");
  if (message && tone === "success") dom.moderationFeedback.classList.add("is-success");
}

function setAdminAuthFeedback(message, tone = "info") {
  if (!dom.adminAuthFeedback) return;
  dom.adminAuthFeedback.hidden = !message;
  dom.adminAuthFeedback.textContent = message || "";
  dom.adminAuthFeedback.className = "add-event-message";
  if (message && tone === "error") dom.adminAuthFeedback.classList.add("is-error");
  if (message && tone === "success") dom.adminAuthFeedback.classList.add("is-success");
}

function updateDebugPanel() {}

function normalizeStatus(statusValue) {
  const normalized = String(statusValue || "").trim().toLowerCase();
  if (normalized === "approved") return "approved";
  if (normalized === "rejected") return "rejected";
  if (normalized === "pending") return "pending";
  return "approved";
}

function isApprovedEvent(event) {
  return normalizeStatus(event.status) === "approved";
}

function parseCoordinateValue(rawValue) {
  if (rawValue === null || rawValue === undefined || rawValue === "") return null;
  const normalized = String(rawValue).trim().replace(",", ".");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

const EVENT_LAT_FIELD_CANDIDATES = Object.freeze([
  "lat",
  "latitude",
  "event_lat",
  "location_lat",
  "latitude_decimal"
]);

const EVENT_LNG_FIELD_CANDIDATES = Object.freeze([
  "lng",
  "longitude",
  "event_lng",
  "location_lng",
  "longitude_decimal"
]);

function pickEventCoordinateMeta(event, fieldCandidates) {
  if (!event || typeof event !== "object") {
    return { parsed: null, field: "", raw: null };
  }
  let firstSeenField = "";
  let firstSeenRaw = null;
  for (const field of fieldCandidates) {
    if (!Object.prototype.hasOwnProperty.call(event, field)) continue;
    const raw = event[field];
    if (raw === null || raw === undefined || raw === "") continue;
    if (!firstSeenField) {
      firstSeenField = field;
      firstSeenRaw = raw;
    }
    const parsed = parseCoordinateValue(raw);
    if (Number.isFinite(parsed)) {
      return { parsed, field, raw };
    }
  }
  return { parsed: null, field: firstSeenField, raw: firstSeenRaw };
}

function resolveEventCoordinates(event) {
  const latMeta = pickEventCoordinateMeta(event, EVENT_LAT_FIELD_CANDIDATES);
  const lngMeta = pickEventCoordinateMeta(event, EVENT_LNG_FIELD_CANDIDATES);
  const lat = latMeta.parsed;
  const lng = lngMeta.parsed;
  const valid = Number.isFinite(lat)
    && Number.isFinite(lng)
    && Math.abs(lat) <= 90
    && Math.abs(lng) <= 180;
  return {
    lat,
    lng,
    valid,
    rawLat: latMeta.raw,
    rawLng: lngMeta.raw,
    latField: latMeta.field,
    lngField: lngMeta.field
  };
}

function normalizeDateWithFallbackYear(rawDate, fallbackYear = null) {
  const value = String(rawDate || "").trim();
  // recurrence_end_date kommt als Zeitstempel (2026-12-31T00:00:00+00:00) aus der DB: nur der Tag zählt.
  const match = value.match(/^(\d{1,4})-(\d{2})-(\d{2})(?:[T ].*)?$/);
  if (!match) return value;
  const rawYear = Number(match[1]);
  if (!Number.isFinite(rawYear)) return value;
  const month = match[2];
  const day = match[3];
  if (rawYear >= 1000) return `${String(rawYear).padStart(4, "0")}-${month}-${day}`;
  const safeYear = Number.isFinite(fallbackYear) ? fallbackYear : new Date().getFullYear();
  return `${String(safeYear).padStart(4, "0")}-${month}-${day}`;
}

function normalizeEvent(event, index) {
  const coordinateMeta = resolveEventCoordinates(event);
  const lat = coordinateMeta.lat;
  const lng = coordinateMeta.lng;
  const address = String(event.address || event.street || "").trim();
  const postal_code = String(event.postal_code || event.zip || "").trim();
  const geocodingQuery = String(event.geocoding_query || "").trim();
  const recurrenceType = normalizeRecurrenceType(event.recurrence_type || RECURRENCE_TYPE_NONE);
  const recurrenceWeekday = normalizeWeekday(event.recurrence_weekday);
  const recurrenceDayOfMonth = normalizeDayOfMonth(event.recurrence_day_of_month);
  const composedAddress = [address, postal_code, event.city, event.country]
    .filter(Boolean)
    .join(", ");
  const normalizedGeocodingQuery = geocodingQuery || composedAddress;
  const createdAtYear = Number.isFinite(new Date(event.created_at || "").getFullYear())
    ? new Date(event.created_at || "").getFullYear()
    : null;
  const normalizedEventDate = normalizeDateWithFallbackYear(event.event_date || event.date || "", createdAtYear);
  const normalizedRecurrenceStartDate = normalizeDateWithFallbackYear(
    event.recurrence_start_date || event.event_date || event.date || "",
    createdAtYear
  );
  const normalizedRecurrenceEndDate = normalizeDateWithFallbackYear(event.recurrence_end_date || "", createdAtYear);

  return {
    ...event,
    id: String(event.id ?? `event-${index}`),
    name: event.name || event.title || "Untitled Event",
    location_name: event.location_name || event.location || "Unknown venue",
    place_id: String(event.place_id || "").trim(),
    formatted_address: String(event.formatted_address || "").trim(),
    street: String(event.street || event.address || "").trim(),
    address: event.address || event.street || "",
    postal_code,
    city: event.city || event.location_city || "",
    province: String(event.province || "").trim(),
    region: String(event.region || "").trim(),
    country: event.country || event.country_name || "",
    event_date: normalizedEventDate,
    event_time: event.event_time || event.time || "",
    genre: event.genre || event.music_genre || "",
    price_text: event.price_text || event.price || "",
    description: event.description || t("details_no_description"),
    image_url: event.image_url || event.image || "",
    artist_name: event.artist_name || "",
    address,
    status: normalizeStatus(event.status),
    contact_email: event.contact_email || "",
    submitted_by: event.submitted_by || "",
    verification_notes: event.verification_notes || "",
    geocoding_query: normalizedGeocodingQuery || "",
    recurrence_type: recurrenceType,
    recurrence_start_date: normalizedRecurrenceStartDate,
    recurrence_end_date: normalizedRecurrenceEndDate,
    recurrence_weekday: recurrenceType === RECURRENCE_TYPE_WEEKLY ? recurrenceWeekday : null,
    recurrence_day_of_month: recurrenceType === RECURRENCE_TYPE_MONTHLY ? recurrenceDayOfMonth : null,
    parent_event_id: String(event.parent_event_id || (event.id ?? `event-${index}`)),
    occurrence_date: String(event.occurrence_date || event.event_date || event.date || "").trim() || "",
    occurrence_index: Number(event.occurrence_index || 0),
    is_recurring_occurrence: Boolean(event.is_recurring_occurrence),
    lat,
    lng
  };
}

function readFormPayload() {
  const normalizePriceText = (rawValue) => {
    const raw = String(rawValue || "").trim();
    if (!raw) return "";
    if (/(€|\beur\b)/i.test(raw)) return raw;
    if (/[a-zA-Z]/.test(raw)) return raw;
    return `${raw} EUR`;
  };

  return {
    name: dom.formName.value.trim(),
    location_name: dom.formLocationName.value.trim(),
    address: dom.formAddress?.value.trim() || "",
    postal_code: dom.formPostalCode?.value.trim() || "",
    city: dom.formCity.value.trim(),
    country: dom.formCountry.value.trim(),
    recurrence_type: normalizeRecurrenceType(dom.formRecurrenceType?.value || RECURRENCE_TYPE_NONE),
    recurrence_start_date: dom.formRecurrenceStartDate?.value || "",
    recurrence_end_date: dom.formRecurrenceEndDate?.value || "",
    recurrence_weekday: dom.formRecurrenceWeekday?.value || "",
    recurrence_day_of_month: dom.formRecurrenceDayOfMonth?.value || "",
    event_date: dom.formDate.value,
    event_time: dom.formTime.value,
    genre: dom.formGenre.value.trim(),
    artist_name: dom.formArtistName?.value.trim() || "",
    additional_artists: dom.formAdditionalArtists?.value.trim() || "",
    price_text: dom.formPriceFree?.checked ? "0 EUR" : normalizePriceText(dom.formPrice.value),
    main_image: dom.formMainImage?.files?.[0] || null,
    submitted_by: dom.formSubmittedBy.value.trim(),
    contact_email: dom.formContactEmail.value.trim(),
    description: dom.formDescription.value.trim(),
    image_url: null,
    street: locationAutocompleteState.selectedPlace?.street || (dom.formAddress?.value.trim() || ""),
    province: locationAutocompleteState.selectedPlace?.province || "",
    region: locationAutocompleteState.selectedPlace?.region || "",
    place_id: locationAutocompleteState.selectedPlace?.place_id || null,
    formatted_address: locationAutocompleteState.selectedPlace?.formatted_address || null,
    lat: locationAutocompleteState.selectedPlace?.lat || null,
    lng: locationAutocompleteState.selectedPlace?.lng || null
  };
}

function ensureLocationSearchToken() {
  if (locationAutocompleteState.sessionToken) return locationAutocompleteState.sessionToken;
  locationAutocompleteState.sessionToken =
    (window.crypto && typeof window.crypto.randomUUID === "function")
      ? window.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
  return locationAutocompleteState.sessionToken;
}

function resetLocationSearchToken() {
  locationAutocompleteState.sessionToken = "";
  locationAutocompleteState.selectedPredictionId = "";
  locationAutocompleteState.lastSearchText = "";
}

function clearLocationSuggestionList() {
  if (!dom.formLocationSuggestionList) return;
  locationAutocompleteState.suggestionsByPlaceId.clear();
  dom.formLocationSuggestionList.innerHTML = "";
  dom.formLocationSuggestionList.hidden = true;
  dom.formLocationSuggestionList.dataset.state = "hidden";
  if (dom.formLocationAutocompleteStatus) {
    dom.formLocationAutocompleteStatus.hidden = true;
    dom.formLocationAutocompleteStatus.textContent = "";
    dom.formLocationAutocompleteStatus.classList.remove("is-error");
  }
  if (dom.formLocationName) {
    dom.formLocationName.setAttribute("aria-expanded", "false");
  }
}

function hideLocationSuggestionList() {
  if (locationAutocompleteState.isPointerDownOnSuggestions) return;
  clearLocationSuggestionList();
}

function resetLocationSelection() {
  locationAutocompleteState.selectedPlace = null;
  locationAutocompleteState.selectedPredictionId = "";
}

function getGooglePlacesApiKey() {
  return (
    window.VITE_GOOGLE_MAPS_API_KEY
    || window.__ENV__?.VITE_GOOGLE_MAPS_API_KEY
    || window.PARTYRADAR_GOOGLE_PLACES_KEY
    || window.PARTYRADAR_GOOGLE_MAPS_KEY
    || document.querySelector('meta[name="vite-google-maps-api-key"]')?.getAttribute("content")
    || document.querySelector('meta[name="partyradar-google-places-key"]')?.getAttribute("content")
    || ""
  ).toString().trim();
}

function buildLocationInputSearchText() {
  const locationName = String(dom.formLocationName?.value || "").trim();
  const address = String(dom.formAddress?.value || "").trim();
  const city = String(dom.formCity?.value || "").trim();
  const country = String(dom.formCountry?.value || "").trim();
  return [locationName, address, city, country].filter(Boolean).join(" ").trim();
}

function getTextFromSuggestionText(textValue) {
  if (!textValue) return "";
  if (typeof textValue === "string") return textValue.trim();
  if (typeof textValue?.text === "string") return textValue.text.trim();
  return "";
}

function normalizeGooglePlaceId(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  return raw.startsWith("places/") ? raw.slice("places/".length) : raw;
}

function buildLocationSuggestions(predictions) {
  return (Array.isArray(predictions) ? predictions : [])
    .map((prediction) => {
      const suggestionText = getTextFromSuggestionText(prediction.text || prediction.structuredFormat?.mainText) ||
        String(prediction.description || "").trim();
      const secondaryText = getTextFromSuggestionText(prediction.structuredFormat?.secondaryText);
      const placeId = normalizeGooglePlaceId(prediction.placeId || prediction.place);
      if (!suggestionText || !placeId) return null;
      return {
        placeId,
        suggestionText,
        secondaryText
      };
    })
    .filter(Boolean);
}

async function selectLocationAutocompleteOption(placeId, pointerEvent = null) {
  if (!placeId) return;
  if (pointerEvent) {
    pointerEvent.preventDefault();
    pointerEvent.stopPropagation();
  }
  locationAutocompleteState.isPointerDownOnSuggestions = true;
  renderLocationAutocompleteStatus("Loading location details...");
  await handleLocationSuggestionSelection(placeId);
}

function renderLocationSuggestions(items) {
  if (!dom.formLocationSuggestionList) return;
  locationAutocompleteState.suggestionsByPlaceId.clear();
  dom.formLocationSuggestionList.innerHTML = "";
  if (!items.length) {
    dom.formLocationSuggestionList.hidden = true;
    dom.formLocationSuggestionList.dataset.state = "hidden";
    if (dom.formLocationName) {
      dom.formLocationName.setAttribute("aria-expanded", "false");
    }
    return;
  }
  const fragment = document.createDocumentFragment();
  items.forEach((item) => {
    locationAutocompleteState.suggestionsByPlaceId.set(item.placeId, {
      placeId: item.placeId,
      suggestionText: String(item.suggestionText || "").trim(),
      secondaryText: String(item.secondaryText || "").trim()
    });
    const button = document.createElement("button");
    button.type = "button";
    button.className = "location-autocomplete__item";
    button.dataset.placeId = item.placeId;
    button.setAttribute("role", "option");
    const name = document.createElement("span");
    name.className = "location-autocomplete__name";
    name.textContent = item.suggestionText;
    button.append(name);
    if (item.secondaryText) {
      const address = document.createElement("span");
      address.className = "location-autocomplete__address";
      address.textContent = item.secondaryText;
      button.append(address);
    }
    button.style.pointerEvents = "auto";
    button.addEventListener("pointerdown", (event) => {
      selectLocationAutocompleteOption(item.placeId, event);
    });
    button.addEventListener("click", (event) => {
      selectLocationAutocompleteOption(item.placeId, event);
    });
    fragment.append(button);
  });
  dom.formLocationSuggestionList.append(fragment);
  dom.formLocationSuggestionList.hidden = false;
  dom.formLocationSuggestionList.dataset.state = "open";
  if (dom.formLocationName) {
    dom.formLocationName.setAttribute("aria-expanded", "true");
  }
}

function renderLocationAutocompleteStatus(message, tone = "info") {
  if (!dom.formLocationSuggestionList && !dom.formLocationAutocompleteStatus) return;
  const text = String(message || "").trim();
  if (!text) {
    clearLocationSuggestionList();
    return;
  }
  if (dom.formLocationSuggestionList) {
    dom.formLocationSuggestionList.innerHTML = "";
    const status = document.createElement("div");
    status.className = `location-autocomplete__status${tone === "error" ? " is-error" : ""}`;
    status.textContent = text;
    dom.formLocationSuggestionList.append(status);
    dom.formLocationSuggestionList.hidden = false;
    dom.formLocationSuggestionList.dataset.state = "status";
  }
  if (dom.formLocationAutocompleteStatus) {
    dom.formLocationAutocompleteStatus.textContent = text;
    dom.formLocationAutocompleteStatus.hidden = false;
    dom.formLocationAutocompleteStatus.classList.toggle("is-error", tone === "error");
  }
  if (dom.formLocationName) {
    dom.formLocationName.setAttribute("aria-expanded", "true");
  }
}

async function fetchGooglePlacesAutocompletePredictions(searchInput) {
  const apiKey = getGooglePlacesApiKey();
  if (!apiKey) return [];
  const endpoint = "https://places.googleapis.com/v1/places:autocomplete";
  const sessionToken = ensureLocationSearchToken();
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask":
        "suggestions.placePrediction.placeId,suggestions.placePrediction.place,suggestions.placePrediction.text,suggestions.placePrediction.structuredFormat"
    },
    body: JSON.stringify({
      input: searchInput,
      languageCode: "de",
      regionCode: "ES",
      sessionToken
    })
  });
  if (!response.ok) {
    throw new Error(`Places autocomplete HTTP ${response.status}`);
  }
  const data = await response.json();
  return buildLocationSuggestions(data?.suggestions?.map((entry) => entry.placePrediction || entry) || []);
}

function handleAutocompleteFailure(error) {
  const message = String(error?.message || "");
  if (message.includes("HTTP 403")) {
    renderLocationAutocompleteStatus(
      "Google Places is blocked for this domain. Please verify API key website restrictions.",
      "error"
    );
    setFormFeedback("Google Places is blocked for this domain. Please verify API key website restrictions.", "error");
    return;
  }
  if (message.includes("HTTP 429")) {
    renderLocationAutocompleteStatus("Google Places rate limit reached. Please try again shortly.", "error");
    setFormFeedback("Google Places rate limit reached. Please try again shortly.", "error");
    return;
  }
  renderLocationAutocompleteStatus("Location suggestions are currently unavailable. Please try again.", "error");
}

function extractAddressPart(addressComponents, type) {
  const match = (Array.isArray(addressComponents) ? addressComponents : []).find((part) =>
    Array.isArray(part?.types) && part.types.includes(type)
  );
  return String(match?.longText || match?.shortText || "").trim();
}

function resolveCityFromAddressComponents(addressComponents) {
  return (
    extractAddressPart(addressComponents, "locality")
    || extractAddressPart(addressComponents, "postal_town")
    || extractAddressPart(addressComponents, "administrative_area_level_2")
    || extractAddressPart(addressComponents, "administrative_area_level_1")
  );
}

function resolveProvinceFromAddressComponents(addressComponents) {
  return (
    extractAddressPart(addressComponents, "administrative_area_level_2")
    || extractAddressPart(addressComponents, "administrative_area_level_1")
  );
}

function resolveRegionFromAddressComponents(addressComponents) {
  return extractAddressPart(addressComponents, "administrative_area_level_1");
}

function resolveStreetFromAddressComponents(addressComponents) {
  const route = extractAddressPart(addressComponents, "route");
  const streetNumber = extractAddressPart(addressComponents, "street_number");
  const premise = extractAddressPart(addressComponents, "premise");
  const subpremise = extractAddressPart(addressComponents, "subpremise");
  const street = [route, streetNumber].filter(Boolean).join(" ").trim();
  if (street) return street;
  const venueStreet = [premise, subpremise].filter(Boolean).join(" ").trim();
  return venueStreet;
}

function splitFormattedAddressParts(formattedAddress) {
  return String(formattedAddress || "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

function parsePostalCodeAndCityFromFormattedAddress(formattedAddress) {
  const parts = splitFormattedAddressParts(formattedAddress);
  if (!parts.length) return { postal_code: "", city: "" };
  const candidates = [...parts].reverse();
  const cityPart = candidates.find((part) => /\d/.test(part));
  if (!cityPart) {
    return { postal_code: "", city: parts[parts.length - 2] || "" };
  }
  const postalMatch = cityPart.match(/\b(?:\d{4,6}|[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2})\b/i);
  const postal_code = postalMatch ? postalMatch[0] : "";
  const city = cityPart
    .replace(postal_code, "")
    .replace(/\s{2,}/g, " ")
    .trim();
  return {
    postal_code,
    city: city || parts[parts.length - 2] || ""
  };
}

function resolveFallbackCountryFromFormattedAddress(formattedAddress) {
  const parts = splitFormattedAddressParts(formattedAddress);
  if (!parts.length) return "";
  return parts[parts.length - 1] || "";
}

function resolveFallbackCityFromFormattedAddress(formattedAddress) {
  const parsed = parsePostalCodeAndCityFromFormattedAddress(formattedAddress);
  return parsed.city || "";
}

function normalizeCountryName(countryValue) {
  const raw = String(countryValue || "").trim();
  if (!raw) return "";
  const aliases = {
    espana: "Spain",
    "españa": "Spain",
    spain: "Spain",
    mexico: "Mexico",
    "méxico": "Mexico",
    germany: "Germany",
    deutschland: "Germany",
    france: "France",
    portugal: "Portugal",
    italia: "Italy",
    italy: "Italy",
    uk: "United Kingdom",
    "united kingdom": "United Kingdom",
    usa: "United States",
    "united states": "United States",
    "ee. uu.": "United States",
    osterreich: "Austria",
    österreich: "Austria",
    austria: "Austria",
    suisse: "Switzerland",
    schweiz: "Switzerland",
    switzerland: "Switzerland",
    nederland: "Netherlands",
    netherlands: "Netherlands",
    holland: "Netherlands"
  };
  const normalized = raw.toLowerCase();
  return aliases[normalized] || raw;
}

function isLikelyCityToken(token) {
  const value = String(token || "").trim();
  if (!value) return false;
  if (/\d{4,}/.test(value)) return false;
  if (/^\d/.test(value)) return false;
  if (/\b(?:calle|carrera|avenida|av\.?|road|street|st\.?|accesso|acceso|playa|beach|restaurant|restaurante|club|hotel)\b/i.test(value)) {
    return false;
  }
  return true;
}

function resolveCityFromSecondaryText(secondaryText) {
  const parts = String(secondaryText || "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  if (!parts.length) return "";
  for (let index = parts.length - 1; index >= 0; index -= 1) {
    const candidate = parts[index];
    if (!candidate) continue;
    if (normalizeCountryName(candidate) !== candidate) continue;
    const withoutPostal = candidate.replace(/\b\d{4,6}\b/g, "").replace(/\s{2,}/g, " ").trim();
    if (isLikelyCityToken(withoutPostal)) return withoutPostal;
  }
  const fallback = parts.length >= 2 ? parts[parts.length - 2] : parts[0];
  return String(fallback || "").replace(/\b\d{4,6}\b/g, "").trim();
}

function resolveCountryFromSecondaryText(secondaryText) {
  const parts = String(secondaryText || "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  if (!parts.length) return "";
  for (let index = parts.length - 1; index >= 0; index -= 1) {
    const mapped = normalizeCountryName(parts[index]);
    if (mapped !== parts[index]) return mapped;
  }
  const candidate = parts[parts.length - 1] || "";
  if (!candidate || isLikelyCityToken(candidate)) {
    return "";
  }
  return normalizeCountryName(candidate);
}

async function fetchAddressDetailsWithNominatim(queryText) {
  const query = String(queryText || "").trim();
  if (!query) return null;
  const endpoint = new URL("https://nominatim.openstreetmap.org/search");
  endpoint.searchParams.set("format", "jsonv2");
  endpoint.searchParams.set("limit", "1");
  endpoint.searchParams.set("addressdetails", "1");
  endpoint.searchParams.set("q", query);
  const response = await fetch(endpoint.toString(), {
    headers: {
      Accept: "application/json",
      "Accept-Language": "de,en,es"
    }
  });
  if (!response.ok) return null;
  const data = await response.json();
  const first = Array.isArray(data) ? data[0] : null;
  if (!first || typeof first !== "object") return null;
  const address = first.address || {};
  const postalCode = String(address.postcode || "").trim();
  const country = normalizeCountryName(String(address.country || "").trim());
  const city = String(
    address.city
    || address.town
    || address.village
    || address.municipality
    || address.county
    || ""
  ).trim();
  const street = String(
    address.road
    || address.pedestrian
    || address.footway
    || address.cycleway
    || address.path
    || ""
  ).trim();
  return {
    postal_code: postalCode,
    country,
    city,
    street
  };
}

async function enrichPlaceDataWithFallbackAddressDetails(placeData) {
  if (!placeData || typeof placeData !== "object") return placeData;
  const missingPostal = !String(placeData.postal_code || "").trim();
  const missingCountry = !String(placeData.country || "").trim();
  const missingCity = !String(placeData.city || "").trim();
  if (!missingPostal && !missingCountry && !missingCity) return placeData;
  const query = [
    placeData.formatted_address,
    placeData.location_name,
    placeData.street
  ].filter(Boolean).join(", ");
  if (!query) return placeData;
  try {
    const fallbackDetails = await fetchAddressDetailsWithNominatim(query);
    if (!fallbackDetails) return placeData;
    return {
      ...placeData,
      postal_code: placeData.postal_code || fallbackDetails.postal_code || "",
      country: placeData.country || fallbackDetails.country || "",
      city: placeData.city || fallbackDetails.city || "",
      street: placeData.street || fallbackDetails.street || ""
    };
  } catch (_error) {
    return placeData;
  }
}

function buildFallbackPlaceDataFromSuggestion(placeId) {
  const suggestion = locationAutocompleteState.suggestionsByPlaceId.get(placeId);
  if (!suggestion) return null;
  const primary = String(suggestion.suggestionText || "").trim();
  const secondary = String(suggestion.secondaryText || "").trim();
  const primaryParts = primary.split(",").map((part) => part.trim()).filter(Boolean);
  const venueName = primaryParts[0] || primary;
  const streetFromPrimary = primaryParts.slice(1).join(", ").trim();
  const formattedAddress = [primary, secondary].filter(Boolean).join(", ");
  const parsed = parsePostalCodeAndCityFromFormattedAddress(secondary || formattedAddress);
  const cityFromSecondary = resolveCityFromSecondaryText(secondary);
  const cityFromParsed = parsed.city || "";
  const city =
    (cityFromSecondary && cityFromSecondary.length > 1 ? cityFromSecondary : "")
    || (cityFromParsed && cityFromParsed.length > 1 ? cityFromParsed : "");
  const country = resolveCountryFromSecondaryText(secondary) || resolveFallbackCountryFromFormattedAddress(formattedAddress);
  const street =
    streetFromPrimary
    || (city && primary.includes(city) ? primary.replace(city, "").replace(/,\s*$/, "").trim() : "")
    || primary;
  return {
    place_id: String(placeId || "").trim(),
    location_name: venueName,
    formatted_address: formattedAddress,
    street,
    city,
    postal_code: parsed.postal_code || "",
    province: "",
    region: "",
    country,
    lat: null,
    lng: null
  };
}

async function fetchGooglePlaceDetails(placeId) {
  const apiKey = getGooglePlacesApiKey();
  if (!apiKey) throw new Error("Google Places API key missing");
  const normalizedPlaceId = normalizeGooglePlaceId(placeId);
  if (!normalizedPlaceId) throw new Error("Google place id missing");
  const endpoint = new URL(`https://places.googleapis.com/v1/places/${encodeURIComponent(normalizedPlaceId)}`);
  endpoint.searchParams.set("key", apiKey);
  // Use query params for details call to minimize cross-browser
  // preflight/header variability in strict CORS environments.
  endpoint.searchParams.set("fields", "id,displayName,formattedAddress,addressComponents,location");
  const response = await fetch(endpoint.toString(), {
    headers: {
      Accept: "application/json"
    }
  });
  if (!response.ok) {
    throw new Error(`Place details HTTP ${response.status}`);
  }
  const place = await response.json();
  const lat = Number(place?.location?.latitude);
  const lng = Number(place?.location?.longitude);
  const addressComponents = place?.addressComponents || [];
  const street = resolveStreetFromAddressComponents(addressComponents);
  const formattedAddress = String(place?.formattedAddress || "").trim();
  const fallbackPostalCity = parsePostalCodeAndCityFromFormattedAddress(formattedAddress);
  const cityFromComponents = resolveCityFromAddressComponents(addressComponents);
  const countryFromComponents = extractAddressPart(addressComponents, "country");
  return {
    place_id: normalizeGooglePlaceId(place?.id || normalizedPlaceId),
    location_name: String(place?.displayName?.text || "").trim(),
    formatted_address: formattedAddress,
    street,
    city: cityFromComponents || resolveFallbackCityFromFormattedAddress(formattedAddress),
    postal_code: extractAddressPart(addressComponents, "postal_code") || fallbackPostalCity.postal_code,
    province: resolveProvinceFromAddressComponents(addressComponents),
    region: resolveRegionFromAddressComponents(addressComponents),
    country: countryFromComponents || resolveFallbackCountryFromFormattedAddress(formattedAddress),
    lat: Number.isFinite(lat) ? lat : null,
    lng: Number.isFinite(lng) ? lng : null
  };
}

function applySelectedPlaceToForm(placeData) {
  if (dom.formLocationName && placeData.location_name) {
    dom.formLocationName.value = placeData.location_name;
  }
  if (dom.formAddress && (placeData.street || placeData.formatted_address)) {
    dom.formAddress.value = placeData.street || placeData.formatted_address;
  }
  if (dom.formCity && placeData.city) {
    dom.formCity.value = placeData.city;
  }
  if (dom.formPostalCode && placeData.postal_code) {
    dom.formPostalCode.value = placeData.postal_code;
  }
  if (dom.formCountry && placeData.country) {
    dom.formCountry.value = placeData.country;
  }
  locationAutocompleteState.selectedPlace = placeData;
}

async function handleLocationSuggestionSelection(placeId) {
  if (!placeId) return;
  try {
    const placeData = await fetchGooglePlaceDetails(placeId);
    const enrichedPlaceData = await enrichPlaceDataWithFallbackAddressDetails(placeData);
    locationAutocompleteState.suppressNextInputSearch = true;
    applySelectedPlaceToForm(enrichedPlaceData);
    hideLocationSuggestionList();
    resetLocationSearchToken();
    setFormFeedback("", "info");
  } catch (error) {
    if (INSTALL_UI_DEBUG) {
      console.warn("[Marcha Debug] Place details fetch failed:", error);
    }
    const detailMessage = String(error?.message || "");
    const fallbackPlaceData = buildFallbackPlaceDataFromSuggestion(placeId);
    if (fallbackPlaceData) {
      const enrichedFallbackData = await enrichPlaceDataWithFallbackAddressDetails(fallbackPlaceData);
      locationAutocompleteState.suppressNextInputSearch = true;
      applySelectedPlaceToForm(enrichedFallbackData);
      hideLocationSuggestionList();
      resetLocationSearchToken();
      renderLocationAutocompleteStatus(
        "Location selected. Missing details were auto-completed when available.",
        "info"
      );
      return;
    }
    if (detailMessage.includes("HTTP 403") || detailMessage.toLowerCase().includes("failed to fetch")) {
      renderLocationAutocompleteStatus(
        "Google Place details blocked for this domain. Please verify website restrictions.",
        "error"
      );
      setFormFeedback(t("form_error_places_details_cors"), "error");
    } else {
      setFormFeedback(t("form_error_geocoding_failed"), "error");
    }
  } finally {
    locationAutocompleteState.isPointerDownOnSuggestions = false;
  }
}

const runLocationAutocompleteSearch = debounce(async () => {
  if (!locationAutocompleteState.enabled) return;
  const searchText = buildLocationInputSearchText();
  if (searchText.length < GOOGLE_PLACES_AUTOCOMPLETE_MIN_CHARS) {
    resetLocationSearchToken();
    hideLocationSuggestionList();
    return;
  }

  if (!locationAutocompleteState.lastSearchText) {
    // Start a fresh billing/session context for each new user search.
    resetLocationSearchToken();
  }

  const requestId = ++locationAutocompleteState.searchCounter;
  locationAutocompleteState.activeRequestCounter = requestId;
  try {
    const suggestions = await fetchGooglePlacesAutocompletePredictions(searchText);
    if (requestId !== locationAutocompleteState.activeRequestCounter) return;
    locationAutocompleteState.lastSearchText = searchText;
    if (!suggestions.length) {
      renderLocationAutocompleteStatus("No matching places found. Try a more specific query.");
      return;
    }
    renderLocationSuggestions(suggestions);
  } catch (error) {
    if (requestId !== locationAutocompleteState.activeRequestCounter) return;
    console.warn("[Marcha Debug] Place autocomplete failed:", error);
    handleAutocompleteFailure(error);
  }
}, GOOGLE_PLACES_AUTOCOMPLETE_DEBOUNCE_MS);

function extractSecondaryTextFromSuggestionButton(option) {
  if (!(option instanceof Element)) return "";
  const secondaryNode = option.querySelector(".location-autocomplete__address");
  return String(secondaryNode?.textContent || "").trim();
}

function applyFallbackLocationFieldsFromSuggestion(option) {
  const secondaryText = extractSecondaryTextFromSuggestionButton(option);
  if (!secondaryText) return;
  if (dom.formCity && !String(dom.formCity.value || "").trim()) {
    const city = resolveCityFromSecondaryText(secondaryText);
    if (city) dom.formCity.value = city;
  }
  if (dom.formCountry && !String(dom.formCountry.value || "").trim()) {
    const country = resolveCountryFromSecondaryText(secondaryText);
    if (country) dom.formCountry.value = country;
  }
}

function setupEventLocationAutocomplete() {
  if (
    !dom.formLocationName
    || !dom.formLocationSuggestionList
  ) {
    locationAutocompleteState.enabled = false;
    hideLocationSuggestionList();
    return;
  }
  const apiKey = getGooglePlacesApiKey();
  if (!apiKey) {
    console.warn("[Marcha Debug] Google Places key not present at setup; waiting for runtime key.");
    renderLocationAutocompleteStatus("Waiting for Google Places key...", "info");
  }
  locationAutocompleteState.enabled = true;
  dom.formLocationName.setAttribute("aria-expanded", "false");
  const locationInputs = [dom.formLocationName, dom.formAddress, dom.formCity, dom.formCountry].filter(Boolean);
  locationInputs.forEach((input) => {
    input.addEventListener("input", () => {
      if (locationAutocompleteState.suppressNextInputSearch) {
        locationAutocompleteState.suppressNextInputSearch = false;
        return;
      }
      resetLocationSelection();
      runLocationAutocompleteSearch();
    });
    input.addEventListener("focus", () => {
      if (!dom.formLocationSuggestionList.hidden) return;
      runLocationAutocompleteSearch();
    });
  });
  [dom.formAddress, dom.formCity, dom.formPostalCode, dom.formCountry]
    .filter(Boolean)
    .forEach((input) => {
      input.addEventListener("input", () => {
        resetLocationSelection();
      });
    });
  dom.formLocationName.addEventListener("blur", () => {
    window.setTimeout(() => {
      if (locationAutocompleteState.isPointerDownOnSuggestions) return;
      const activeElement = document.activeElement;
      if (!(activeElement instanceof Element) || !activeElement.closest(".location-suggestions")) {
        hideLocationSuggestionList();
      }
    }, 100);
  });
  dom.formLocationName.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== "Tab") return;
    if (!dom.formLocationSuggestionList || dom.formLocationSuggestionList.hidden) return;
    const firstOption = dom.formLocationSuggestionList.querySelector(".location-autocomplete__item");
    if (!(firstOption instanceof HTMLButtonElement)) return;
    const placeId = String(firstOption.dataset.placeId || "").trim();
    if (!placeId) return;
    event.preventDefault();
    selectLocationAutocompleteOption(placeId).then(() => {
      dom.formAddress?.focus();
    });
  });

  dom.formLocationSuggestionList.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const option = target?.closest(".location-autocomplete__item");
    if (!option) return;
    const placeId = String(option.dataset.placeId || "").trim();
    if (!placeId) return;
    applyFallbackLocationFieldsFromSuggestion(option);
    selectLocationAutocompleteOption(placeId, event);
  });
  dom.formLocationSuggestionList.addEventListener("pointerdown", () => {
    locationAutocompleteState.isPointerDownOnSuggestions = true;
  });
  dom.formLocationSuggestionList.addEventListener("pointerup", () => {
    window.setTimeout(() => {
      locationAutocompleteState.isPointerDownOnSuggestions = false;
    }, 0);
  });
  dom.formLocationSuggestionList.addEventListener("mouseup", () => {
    locationAutocompleteState.isPointerDownOnSuggestions = false;
  });
  dom.formLocationSuggestionList.addEventListener("pointercancel", () => {
    locationAutocompleteState.isPointerDownOnSuggestions = false;
  });

  document.addEventListener("click", (event) => {
    if (!dom.formLocationSuggestionList || dom.formLocationSuggestionList.hidden) return;
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const insideAutocomplete = target.closest(".location-autocomplete-field");
    const insideSuggestion = target.closest(".location-suggestions");
    if (insideSuggestion) return;
    if (insideAutocomplete) return;
    hideLocationSuggestionList();
  });
}

function validateFormPayload(payload) {
  const recurrenceType = normalizeRecurrenceType(payload.recurrence_type);
  const isRecurring = recurrenceType !== RECURRENCE_TYPE_NONE;
  const requiredFilled =
    payload.name &&
    payload.location_name &&
    payload.address &&
    payload.postal_code &&
    payload.city &&
    payload.country &&
    (isRecurring ? payload.recurrence_start_date : payload.event_date) &&
    payload.genre &&
    payload.artist_name &&
    payload.submitted_by &&
    payload.contact_email;
  if (!requiredFilled) {
    return { valid: false, message: t("form_error_required") };
  }
  if (!String(payload.price_text || "").trim()) {
    return { valid: false, message: t("form_error_price_required") };
  }
  if (isRecurring) {
    if (!payload.recurrence_start_date) {
      return { valid: false, message: t("form_error_recurrence_start_required") };
    }
    if (!payload.event_time) {
      return { valid: false, message: t("form_error_recurrence_time_required") };
    }
    const startDate = parseIsoDateLocal(payload.recurrence_start_date);
    const endDate = parseIsoDateLocal(payload.recurrence_end_date);
    if (payload.recurrence_end_date && !endDate) {
      return { valid: false, message: t("form_error_recurrence_end_before_start") };
    }
    if (startDate && endDate && endDate < startDate) {
      return { valid: false, message: t("form_error_recurrence_end_before_start") };
    }
    if (recurrenceType === RECURRENCE_TYPE_WEEKLY && normalizeWeekday(payload.recurrence_weekday) === null) {
      return { valid: false, message: t("form_error_recurrence_weekday_required") };
    }
    if (recurrenceType === RECURRENCE_TYPE_MONTHLY) {
      const dayOfMonth = normalizeDayOfMonth(payload.recurrence_day_of_month);
      if (payload.recurrence_day_of_month === "" || payload.recurrence_day_of_month === null) {
        return { valid: false, message: t("form_error_recurrence_day_of_month_required") };
      }
      if (dayOfMonth === null) {
        return { valid: false, message: t("form_error_recurrence_day_of_month_invalid") };
      }
    }
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(payload.contact_email)) {
    return { valid: false, message: t("form_error_email") };
  }
  if (payload.main_image) {
    // Große Fotos werden vor dem Hochladen automatisch verkleinert (prepareImageForUpload).
    if (!guessImageContentType(payload.main_image)) {
      return { valid: false, message: t("form_error_image_unsupported") };
    }
    if (payload.main_image.size > MAX_EVENT_IMAGE_BYTES) {
      return { valid: false, message: t("form_error_image_too_large") };
    }
  }
  return { valid: true, message: "" };
}

async function hasRecurrenceColumns(client) {
  const probeColumns = "recurrence_type,recurrence_start_date,recurrence_end_date,recurrence_weekday,recurrence_day_of_month";
  const { error } = await client
    .from(state.debug.tableName || "events")
    .select(probeColumns)
    .limit(1);
  if (!error) return true;
  const message = String(error?.message || "").toLowerCase();
  return !(message.includes("does not exist") && message.includes("recurrence_"));
}

// „Eintritt frei“: Preisfeld ausgrauen und leeren; wer einen Betrag tippt, nimmt das Häkchen raus.
function syncPriceFreeState() {
  if (!dom.formPrice || !dom.formPriceFree) return;
  const isFree = dom.formPriceFree.checked;
  dom.formPrice.disabled = isFree;
  if (isFree) dom.formPrice.value = "";
}

function bindPriceFreeToggle() {
  if (!dom.formPrice || !dom.formPriceFree) return;
  dom.formPriceFree.addEventListener("change", syncPriceFreeState);
  dom.formPrice.addEventListener("input", () => {
    if (dom.formPrice.value.trim() && dom.formPriceFree.checked) {
      dom.formPriceFree.checked = false;
      syncPriceFreeState();
    }
  });
}

function clearEventForm() {
  if (!dom.eventForm) return;
  dom.eventForm.reset();
  resetLocationSelection();
  resetLocationSearchToken();
  hideLocationSuggestionList();
  if (dom.formMainImage) dom.formMainImage.value = "";
  syncPriceFreeState();
  if (dom.formRecurrenceType) {
    dom.formRecurrenceType.value = RECURRENCE_TYPE_NONE;
    updateRecurrenceFormState();
  }
  // Keep fields empty by default unless user explicitly opted in to remember details.
  applySavedSubmitterProfile();
}

function readSavedSubmitterProfile() {
  try {
    const raw = window.localStorage.getItem(SUBMITTER_PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const remember = Boolean(parsed.remember);
    const contact_email = String(parsed.contact_email || "").trim();
    const submitted_by = String(parsed.submitted_by || "").trim();
    if (!remember) return null;
    return {
      remember,
      contact_email,
      submitted_by
    };
  } catch (error) {
    return null;
  }
}

function applySavedSubmitterProfile() {
  const profile = readSavedSubmitterProfile();
  if (!profile) return;
  if (dom.formContactEmail && profile.contact_email) dom.formContactEmail.value = profile.contact_email;
  if (dom.formSubmittedBy && profile.submitted_by) dom.formSubmittedBy.value = profile.submitted_by;
}

function persistSubmitterProfile(payload) {
  try {
    const remember =
      window.confirm("Kontakt-E-Mail und Name auf diesem Gerät für künftige Einreichungen speichern?");
    if (!remember) {
      window.localStorage.removeItem(SUBMITTER_PROFILE_STORAGE_KEY);
      return;
    }
    const profile = {
      remember: true,
      contact_email: payload.contact_email || "",
      submitted_by: payload.submitted_by || ""
    };
    window.localStorage.setItem(SUBMITTER_PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch (error) {
    // Ignore storage errors to keep submission flow unaffected.
  }
}

function buildInsertPayload(payload) {
  // Address is collected now; geocoding can later resolve this into coordinates.
  const normalizedPayload = normalizeDescriptionColumnVariants(payload);
  const geocoding_query = payload.formatted_address || buildGeocodingQuery(payload);
  const recurrenceType = normalizeRecurrenceType(normalizedPayload.recurrence_type);
  const isRecurring = recurrenceType !== RECURRENCE_TYPE_NONE;
  const currentYear = new Date().getFullYear();
  const recurrenceStartDate = isRecurring
    ? normalizeDateWithFallbackYear(String(normalizedPayload.recurrence_start_date || "").trim(), currentYear) || null
    : null;
  const recurrenceEndDate = isRecurring
    ? normalizeDateWithFallbackYear(String(normalizedPayload.recurrence_end_date || "").trim(), currentYear) || null
    : null;
  const recurrenceWeekday =
    recurrenceType === RECURRENCE_TYPE_WEEKLY ? normalizeWeekday(normalizedPayload.recurrence_weekday) : null;
  const recurrenceDayOfMonth =
    recurrenceType === RECURRENCE_TYPE_MONTHLY ? normalizeDayOfMonth(normalizedPayload.recurrence_day_of_month) : null;
  const eventDate = isRecurring
    ? recurrenceStartDate
    : normalizeDateWithFallbackYear(String(normalizedPayload.event_date || "").trim(), currentYear);
  const activeLanguageCode = resolveLocalizedFieldLanguage(state.lang);
  const titleBase = String(normalizedPayload.title || normalizedPayload.name || "").trim();
  const descriptionBase = String(normalizedPayload.description || "").trim();
  const artistBioBase = String(
    normalizedPayload.artist_bio || normalizedPayload.artist_biography || normalizedPayload.bio || ""
  ).trim();
  const titleByCode = {
    de: String(normalizedPayload.title_de || "").trim(),
    en: String(normalizedPayload.title_en || "").trim(),
    es: String(normalizedPayload.title_es || "").trim()
  };
  const descriptionByCode = {
    de: String(normalizedPayload.description_de || "").trim(),
    en: String(normalizedPayload.description_en || "").trim(),
    es: String(normalizedPayload.description_es || "").trim()
  };
  const artistBioByCode = {
    de: String(normalizedPayload.artist_bio_de || "").trim(),
    en: String(normalizedPayload.artist_bio_en || "").trim(),
    es: String(normalizedPayload.artist_bio_es || "").trim()
  };
  if (!titleByCode[activeLanguageCode] && titleBase) {
    titleByCode[activeLanguageCode] = titleBase;
  }
  if (!descriptionByCode[activeLanguageCode] && descriptionBase) {
    descriptionByCode[activeLanguageCode] = descriptionBase;
  }
  if (!artistBioByCode[activeLanguageCode] && artistBioBase) {
    artistBioByCode[activeLanguageCode] = artistBioBase;
  }

  return {
    name: normalizedPayload.name,
    title: titleBase || null,
    location_name: normalizedPayload.location_name,
    street: normalizedPayload.street || normalizedPayload.address || null,
    address: normalizedPayload.address || null,
    postal_code: normalizedPayload.postal_code || null,
    city: normalizedPayload.city,
    province: normalizedPayload.province || null,
    region: normalizedPayload.region || null,
    country: normalizedPayload.country || null,
    event_date: eventDate,
    event_time: normalizedPayload.event_time || null,
    is_recurring: isRecurring,
    recurrence_type: recurrenceType,
    recurrence_start_date: recurrenceStartDate,
    recurrence_end_date: recurrenceEndDate,
    recurrence_weekday: recurrenceWeekday,
    recurrence_day_of_month: recurrenceDayOfMonth,
    genre: normalizedPayload.genre,
    artist_name: normalizedPayload.artist_name,
    additional_artists: normalizedPayload.additional_artists || null,
    price_text: normalizedPayload.price_text || null,
    description: descriptionBase || null,
    artist_bio: artistBioBase || null,
    title_de: titleByCode.de || null,
    title_en: titleByCode.en || null,
    title_es: titleByCode.es || null,
    description_de: descriptionByCode.de || null,
    description_en: descriptionByCode.en || null,
    description_es: descriptionByCode.es || null,
    descrption_de: descriptionByCode.de || null,
    descrption_en: descriptionByCode.en || null,
    descrption_es: descriptionByCode.es || null,
    artist_bio_de: artistBioByCode.de || null,
    artist_bio_en: artistBioByCode.en || null,
    artist_bio_es: artistBioByCode.es || null,
    image_url: normalizedPayload.image_url || null,
    contact_email: normalizedPayload.contact_email,
    submitted_by: normalizedPayload.submitted_by,
    status: "pending",
    verification_notes: null,
    geocoding_query: geocoding_query || null,
    lat: normalizedPayload.lat || null,
    lng: normalizedPayload.lng || null,
    place_id: normalizedPayload.place_id || null,
    formatted_address: normalizedPayload.formatted_address || null
  };
}

function sanitizeFileName(fileName) {
  const raw = String(fileName || "").trim();
  const normalized = raw.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return normalized.replace(/[^a-zA-Z0-9._-]/g, "_");
}

function fileExtension(fileName) {
  const parts = String(fileName || "").split(".");
  if (parts.length < 2) return "jpg";
  const ext = String(parts.pop() || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  return ext || "jpg";
}

function buildEventImagePath(file) {
  const date = new Date();
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(date.getUTCDate()).padStart(2, "0");
  const safeBase = sanitizeFileName((file?.name || "event-image").replace(/\.[^.]+$/, ""));
  const ext = fileExtension(file?.name);
  const random = Math.random().toString(36).slice(2, 10);
  return `pending/${yyyy}/${mm}/${dd}/${Date.now()}-${random}-${safeBase}.${ext}`;
}

// Bilder vor dem Hochladen automatisch verkleinern (max. 2000 px, JPG), damit
// große Handyfotos ohne Fehlermeldung durchgehen. Der Speicher erlaubt max. 10 MB
// und nur JPG/PNG/WebP/HEIC (siehe supabase-security-hardening.sql).
const UPLOAD_MAX_BYTES = 10 * 1024 * 1024;
const UPLOAD_KEEP_ORIGINAL_BYTES = 1.5 * 1024 * 1024;
const UPLOAD_MAX_EDGE_PX = 2000;
const UPLOAD_ALLOWED_TYPES = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  heic: "image/heic",
  heif: "image/heif"
};

function guessImageContentType(file) {
  const type = String(file?.type || "").toLowerCase();
  if (Object.values(UPLOAD_ALLOWED_TYPES).includes(type)) return type;
  return UPLOAD_ALLOWED_TYPES[fileExtension(file?.name)] || "";
}

async function prepareImageForUpload(file) {
  const contentType = guessImageContentType(file);
  const isWebFriendly = ["image/jpeg", "image/png", "image/webp"].includes(contentType);
  if (isWebFriendly && file.size <= UPLOAD_KEEP_ORIGINAL_BYTES) return file;

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, UPLOAD_MAX_EDGE_PX / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close?.();
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    if (blob && blob.size > 0 && blob.size < file.size * 1.05 + 1) {
      const baseName = String(file.name || "event-image").replace(/\.[^.]+$/, "") || "event-image";
      return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
    }
  } catch (error) {
    console.warn("[Marcha] Bild konnte nicht verkleinert werden, nutze Original:", error);
  }

  if (contentType && file.size <= UPLOAD_MAX_BYTES) return file;
  // Nicht verkleinerbar (z. B. HEIC am Computer) und zu groß/unbekannt: um JPG/PNG/WebP bitten.
  const unsupported = new Error(t("form_error_image_unsupported"));
  unsupported.isUserFacing = true;
  throw unsupported;
}

async function uploadEventImage(client, originalFile) {
  const file = await prepareImageForUpload(originalFile);
  const path = buildEventImagePath(file);
  const { error: uploadError } = await client.storage
    .from(EVENT_IMAGES_BUCKET)
    .upload(path, file, {
      contentType: guessImageContentType(file) || "image/jpeg",
      upsert: false
    });

  if (uploadError) throw uploadError;

  const {
    data: { publicUrl }
  } = client.storage.from(EVENT_IMAGES_BUCKET).getPublicUrl(path);

  if (!publicUrl) {
    throw new Error("Could not resolve public image URL");
  }

  return { path, publicUrl };
}

async function deleteUploadedEventImage(client, storagePath) {
  if (!storagePath) return;
  const { error } = await client.storage.from(EVENT_IMAGES_BUCKET).remove([storagePath]);
  if (error) throw error;
}

const ADMIN_REPLACE_IMAGE_MAX_BYTES = 8 * 1024 * 1024;
const ADMIN_REPLACE_ALLOWED_EXT = new Set(["jpg", "jpeg", "png", "webp"]);

function escapeHtmlAttribute(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

function sanitizeEventIdForStoragePath(eventId) {
  const raw = String(eventId || "").trim();
  const safe = raw.replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");
  return safe || "event";
}

function buildAdminReplacementImagePath(eventId, file) {
  const date = new Date();
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(date.getUTCDate()).padStart(2, "0");
  const idPart = sanitizeEventIdForStoragePath(eventId);
  const ext = fileExtension(file?.name);
  const safeExt = ADMIN_REPLACE_ALLOWED_EXT.has(ext) ? ext : "jpg";
  const random = Math.random().toString(36).slice(2, 10);
  return `admin-replacements/${yyyy}/${mm}/${dd}/${idPart}-${random}.${safeExt}`;
}

function validateAdminReplacementImageFile(file) {
  if (!file || !Number.isFinite(file.size) || file.size <= 0) {
    return { ok: false, messageKey: "admin_replace_image_error_empty" };
  }
  if (file.size > ADMIN_REPLACE_IMAGE_MAX_BYTES) {
    return { ok: false, messageKey: "admin_replace_image_too_large" };
  }
  const ext = fileExtension(file.name);
  if (!ADMIN_REPLACE_ALLOWED_EXT.has(ext)) {
    return { ok: false, messageKey: "admin_replace_image_invalid_type" };
  }
  const mime = String(file.type || "").trim().toLowerCase();
  if (mime) {
    const allowedMime = new Set(["image/jpeg", "image/png", "image/webp"]);
    if (!allowedMime.has(mime)) {
      return { ok: false, messageKey: "admin_replace_image_invalid_type" };
    }
  }
  return { ok: true };
}

/**
 * New image as featured; previous main and gallery URLs kept (not featured), not deleted.
 * @returns {Array<{ url: string; featured: boolean }>}
 */
function buildImageUrlsAfterAdminReplacement(event, newPublicUrl) {
  const newMain = String(newPublicUrl || "").trim();
  const oldMain = String(event.image_url || "").trim();
  const out = [];
  const seen = new Set();

  const pushUnique = (url, featured) => {
    const u = String(url || "").trim();
    if (!u) return;
    const key = u.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ url: u, featured: Boolean(featured) });
  };

  pushUnique(newMain, true);

  if (oldMain && oldMain.toLowerCase() !== newMain.toLowerCase()) {
    pushUnique(oldMain, false);
  }

  const raw = event.image_urls;
  if (Array.isArray(raw)) {
    for (const entry of raw) {
      const u =
        typeof entry === "string"
          ? entry.trim()
          : String(entry?.url || entry?.image_url || "").trim();
      if (!u || u.toLowerCase() === newMain.toLowerCase()) continue;
      pushUnique(u, false);
    }
  }

  return out;
}

async function uploadAdminReplacementEventImage(client, eventId, file) {
  const path = buildAdminReplacementImagePath(eventId, file);
  const contentType = String(file.type || "").trim() || "application/octet-stream";
  const { error: uploadError } = await client.storage.from(EVENT_IMAGES_BUCKET).upload(path, file, {
    contentType,
    upsert: false
  });
  if (uploadError) throw uploadError;
  const {
    data: { publicUrl }
  } = client.storage.from(EVENT_IMAGES_BUCKET).getPublicUrl(path);
  if (!publicUrl) {
    throw new Error("Could not resolve public image URL");
  }
  return { path, publicUrl };
}

async function replaceAdminEventMainImage(eventId, file) {
  const session = await checkAdminSession();
  if (!isSessionAdmin(session)) {
    throw new Error("Admin session required");
  }
  const v = validateAdminReplacementImageFile(file);
  if (!v.ok) {
    throw new Error(t(v.messageKey));
  }
  const event = state.moderationEvents.find((e) => String(e.id) === String(eventId));
  if (!event) {
    throw new Error("Event not found in moderation list");
  }
  const client = supabaseClient();
  const { publicUrl } = await uploadAdminReplacementEventImage(client, eventId, file);
  const nextImageUrls = buildImageUrlsAfterAdminReplacement(event, publicUrl);
  const tableName = state.debug.tableName || "events";
  const { error } = await client.from(tableName).update({ image_url: publicUrl, image_urls: nextImageUrls }).eq("id", eventId);
  if (error) throw error;
  return { publicUrl, nextImageUrls };
}

async function geocodeAddressWithNominatim(query) {
  const endpoint = new URL("https://nominatim.openstreetmap.org/search");
  endpoint.searchParams.set("format", "jsonv2");
  endpoint.searchParams.set("limit", "1");
  endpoint.searchParams.set("q", query);

  const response = await fetch(endpoint.toString(), {
    headers: {
      Accept: "application/json",
      "Accept-Language": "de,en,es",
      "User-Agent": "Marcha/1.0 (event-submission geocoding)"
    }
  });

  if (!response.ok) {
    throw new Error(`Geocoding HTTP ${response.status}`);
  }

  const data = await response.json();
  const first = Array.isArray(data) ? data[0] : null;
  if (!first) return null;

  const lat = Number(first.lat);
  const lng = Number(first.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { lat, lng };
}

async function geocodeAddressWithMapbox(query) {
  if (!MAPBOX_ACCESS_TOKEN) {
    return null;
  }

  const endpoint = new URL(
    `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json`
  );
  endpoint.searchParams.set("access_token", MAPBOX_ACCESS_TOKEN);
  endpoint.searchParams.set("limit", "1");
  endpoint.searchParams.set("types", "address,place,poi");
  endpoint.searchParams.set("language", "de,en,es");

  const response = await fetch(endpoint.toString(), {
    headers: {
      Accept: "application/json"
    }
  });

  if (!response.ok) {
    throw new Error(`Mapbox geocoding HTTP ${response.status}`);
  }

  const data = await response.json();
  const first = Array.isArray(data?.features) ? data.features[0] : null;
  if (!first || !Array.isArray(first.center) || first.center.length < 2) return null;

  const lng = Number(first.center[0]);
  const lat = Number(first.center[1]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { lat, lng };
}

function buildGeocodingQuery(payload) {
  return [
    payload.address,
    payload.postal_code,
    payload.city,
    payload.country
  ]
    .filter(Boolean)
    .join(", ");
}

function normalizeCountryForGeocoding(countryValue) {
  const raw = String(countryValue || "").trim();
  if (!raw) return "";

  const normalized = raw.toLowerCase();
  if (["deutschland", "germany", "alemania"].includes(normalized)) return "Germany";
  if (["spanien", "spain", "espana", "españa"].includes(normalized)) return "Spain";
  if (["frankreich", "france", "francia"].includes(normalized)) return "France";
  if (["italien", "italy", "italia"].includes(normalized)) return "Italy";
  if (["österreich", "oesterreich", "austria", "austria"].includes(normalized)) return "Austria";
  if (["schweiz", "switzerland", "suiza"].includes(normalized)) return "Switzerland";
  if (["niederlande", "netherlands", "paises bajos", "países bajos", "holland"].includes(normalized)) {
    return "Netherlands";
  }
  return raw;
}

function buildGeocodingQueries(payload) {
  const address = String(payload.address || "").trim();
  const postalCode = String(payload.postal_code || "").trim();
  const city = String(payload.city || "").trim();
  const country = normalizeCountryForGeocoding(payload.country);

  const queries = [
    [address, postalCode, city, country],
    [address, city, country],
    [postalCode, city, country],
    [city, postalCode, country],
    [city, country]
  ]
    .map((parts) => parts.filter(Boolean).join(", "))
    .filter(Boolean);

  return [...new Set(queries)];
}

const GEOCODING_PROVIDERS = {
  nominatim: geocodeAddressWithNominatim,
  mapbox: geocodeAddressWithMapbox
};

let lastGeocodingRequestAt = 0;

function sleep(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function debounce(func, waitMs) {
  let timeoutId = null;
  return (...args) => {
    if (timeoutId) window.clearTimeout(timeoutId);
    timeoutId = window.setTimeout(() => {
      timeoutId = null;
      func(...args);
    }, waitMs);
  };
}

function canUseHaptics() {
  return typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
}

function pulseHaptic(durationMs = 12) {
  if (!canUseHaptics()) return;
  navigator.vibrate(durationMs);
}

function flashPressFeedback(target, durationMs = TAP_FEEDBACK_MS) {
  if (!(target instanceof Element)) return;
  target.classList.remove("is-pressing");
  window.requestAnimationFrame(() => {
    target.classList.add("is-pressing");
    window.setTimeout(() => target.classList.remove("is-pressing"), durationMs);
  });
}

function attachTapFeedback() {
  document.addEventListener(
    "click",
    (event) => {
      const target = event.target instanceof Element ? event.target.closest(TAP_FEEDBACK_SELECTOR) : null;
      if (!target) return;
      flashPressFeedback(target);
      pulseHaptic(10);
    },
    { passive: true }
  );
}

function triggerViewModeFeedback() {
  pulseHaptic(9);
}

function setDocumentTransitionState(nextMode) {
  const root = document.body;
  if (!root) return;
  if (setDocumentTransitionState.timerId) {
    window.clearTimeout(setDocumentTransitionState.timerId);
    setDocumentTransitionState.timerId = 0;
  }
  TRANSITION_STATE_CLASSES.forEach((className) => root.classList.remove(className));
  window.requestAnimationFrame(() => {
    root.classList.add("is-transitioning", nextMode === "map" ? "is-transitioning-to-map" : "is-transitioning-to-list");
    setDocumentTransitionState.timerId = window.setTimeout(() => {
      TRANSITION_STATE_CLASSES.forEach((className) => root.classList.remove(className));
      setDocumentTransitionState.timerId = 0;
    }, VIEW_TRANSITION_MS);
  });
}
setDocumentTransitionState.timerId = 0;

function throttle(func, waitMs) {
  let lastRunAt = 0;
  let trailingTimeoutId = null;
  let trailingArgs = null;
  return (...args) => {
    const now = Date.now();
    const remaining = waitMs - (now - lastRunAt);
    trailingArgs = args;
    if (remaining <= 0) {
      if (trailingTimeoutId) {
        window.clearTimeout(trailingTimeoutId);
        trailingTimeoutId = null;
      }
      lastRunAt = now;
      func(...trailingArgs);
      trailingArgs = null;
      return;
    }
    if (trailingTimeoutId) return;
    trailingTimeoutId = window.setTimeout(() => {
      trailingTimeoutId = null;
      lastRunAt = Date.now();
      if (trailingArgs) {
        func(...trailingArgs);
        trailingArgs = null;
      }
    }, remaining);
  };
}

async function geocodingRateLimitWait() {
  if (!GEOCODING_MIN_INTERVAL_MS) return;
  const elapsed = Date.now() - lastGeocodingRequestAt;
  if (elapsed >= GEOCODING_MIN_INTERVAL_MS) return;
  await sleep(GEOCODING_MIN_INTERVAL_MS - elapsed);
}

async function geocodeWithRetry(provider, query) {
  const maxAttempts = Math.max(1, GEOCODING_MAX_RETRIES + 1);
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      await geocodingRateLimitWait();
      const result = await provider(query);
      lastGeocodingRequestAt = Date.now();
      return result;
    } catch (error) {
      lastGeocodingRequestAt = Date.now();
      if (attempt >= maxAttempts) throw error;
      await sleep(250 * attempt);
    }
  }
  return null;
}

async function resolveCoordinatesForPayload(payload) {
  if (!ENABLE_AUTO_GEOCODING) return payload;
  const knownLat = Number(payload?.lat);
  const knownLng = Number(payload?.lng);
  if (Number.isFinite(knownLat) && Number.isFinite(knownLng)) {
    return {
      ...payload,
      lat: knownLat,
      lng: knownLng
    };
  }
  const queries = buildGeocodingQueries(payload);
  if (!queries.length) {
    throw new Error("Missing geocoding address fields");
  }

  const provider = GEOCODING_PROVIDERS[GEOCODING_PROVIDER];
  if (!provider) {
    throw new Error("Geocoding provider unavailable");
  }

  try {
    for (const query of queries) {
      const coordinates = await geocodeWithRetry(provider, query);
      if (!coordinates) continue;
      return {
        ...payload,
        geocoding_query: query,
        lat: coordinates.lat,
        lng: coordinates.lng
      };
    }
    throw new Error("No geocoding result");
  } catch (error) {
    console.warn("[Marcha Debug] Geocoding failed:", error);
    throw new Error(error?.message || "Geocoding failed");
  }
}

function supabaseErrorText(error) {
  return [error?.message, error?.details, error?.hint]
    .filter(Boolean)
    .join(" | ");
}

function normalizeColumnName(rawColumn) {
  if (!rawColumn) return "";
  const cleaned = String(rawColumn).replace(/["']/g, "").trim();
  if (!cleaned) return "";
  const pathParts = cleaned.split(".");
  return pathParts[pathParts.length - 1].trim();
}

function extractMissingColumnFromSupabaseError(error) {
  const errorText = supabaseErrorText(error);
  if (!errorText) return null;

  const matchers = [
    /could not find the ['"]([^'"]+)['"] column/i,
    /could not find column ['"]([^'"]+)['"]/i,
    /column ["']([^"']+)["'] does not exist/i
  ];

  for (const pattern of matchers) {
    const match = errorText.match(pattern);
    const normalized = normalizeColumnName(match?.[1]);
    if (normalized) return normalized;
  }

  return null;
}

async function insertEventWithSchemaFallback(client, payload) {
  const tableName = state.debug.tableName || "events";
  // Avoid returning inserted rows here because strict SELECT RLS policies
  // (e.g. only approved events) can reject the return payload even when
  // the INSERT itself is valid.
  const tryInsert = async (row) => client.from(tableName).insert([row]);
  const fallbackPayload = { ...payload };
  const removedColumns = new Set();
  const schemaFallbackPriority = [
    "street",
    "province",
    "region",
    "formatted_address",
    "place_id",
    "address",
    "postal_code",
    "geocoding_query",
    "recurrence_day_of_month",
    "recurrence_weekday",
    "recurrence_end_date",
    "recurrence_start_date",
    "recurrence_type",
    "verification_notes",
    "submitted_by",
    "additional_artists",
    "artist_name",
    "contact_email",
    "status",
    "country",
    "event_time",
    "price_text",
    "description"
  ];
  let lastResult = null;
  const maxAttempts = Object.keys(fallbackPayload).length + 1;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const result = await tryInsert(fallbackPayload);
    lastResult = result;
    if (!result.error) return result;

    const errorText = supabaseErrorText(result.error);
    let missingColumn = extractMissingColumnFromSupabaseError(result.error);
    if (!missingColumn && /schema cache/i.test(errorText)) {
      missingColumn = schemaFallbackPriority.find(
        (key) => Object.prototype.hasOwnProperty.call(fallbackPayload, key) && !removedColumns.has(key)
      );
    }
    if (!missingColumn) return result;
    if (!Object.prototype.hasOwnProperty.call(fallbackPayload, missingColumn)) return result;
    if (removedColumns.has(missingColumn)) return result;

    removedColumns.add(missingColumn);
    delete fallbackPayload[missingColumn];
    console.warn(`[Marcha Debug] Retrying insert without missing column: ${missingColumn}`);
  }

  return lastResult || { data: null, error: { message: "Insert failed" } };
}

function resolveTranslationTargetLanguage(targetLang) {
  const raw = String(targetLang || "").trim();
  if (!raw) return "";
  const code = raw.toLowerCase();
  return TRANSLATION_TARGET_LANGUAGE_BY_CODE[code] || raw;
}

async function translateText(text, targetLang) {
  const sourceText = String(text || "").trim();
  const targetLanguage = resolveTranslationTargetLanguage(targetLang);
  if (!sourceText || !targetLanguage) return "";
  // TODO: Re-enable JWT verification for smart-action before production release.
  const response = await fetch(SMART_ACTION_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`
    },
    body: JSON.stringify({
      text: sourceText,
      targetLang: targetLanguage
    })
  });
  if (!response.ok) {
    throw new Error(`Translation HTTP ${response.status}`);
  }
  const data = await response.json();
  const translated = String(data?.translated || "").trim();
  if (!translated) {
    throw new Error("Translation response missing translated text.");
  }
  return translated;
}

function normalizeTranslationOutput(translatedText, sourceText = "") {
  const raw = String(translatedText || "").trim();
  if (!raw) return "";
  const source = String(sourceText || "").trim();
  const lowerRaw = raw.toLowerCase();
  const normalizedLowerRaw = lowerRaw
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
  const lowerSource = source.toLowerCase();

  const stripWrappingQuotes = (value) => {
    const text = String(value || "").trim();
    if (!text) return "";
    return text.replace(/^["“”'`]+|["“”'`]+$/g, "").trim();
  };

  const commonPrefixes = [
    "sure!",
    "here's",
    "here is",
    "translation:",
    "translated text:",
    "natural translation:",
    "claro, aqui tienes",
    "aqui tienes",
    "aqui tienes la traduccion",
    "aqui tienes la traduccion natural",
    "traduccion:",
    "texto traducido:"
  ];
  if (commonPrefixes.some((prefix) => normalizedLowerRaw.startsWith(prefix))) {
    const firstQuoted = raw.match(/["“](.+?)["”]/);
    if (firstQuoted?.[1]) {
      return stripWrappingQuotes(firstQuoted[1]);
    }
    const lines = raw
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const candidateLine = lines.find((line) => !line.endsWith(":")) || lines[0] || raw;
    return stripWrappingQuotes(candidateLine.replace(/^[-*]\s*/, "").trim());
  }

  // If model echoes mostly source text (common on fallback), treat as invalid translation.
  if (lowerSource && (lowerRaw === lowerSource || lowerRaw.includes(lowerSource))) {
    return "";
  }

  return stripWrappingQuotes(raw);
}

function languageMarkerScore(text, languageCode) {
  const tokens = new Set(tokenizeLanguageQuality(text));
  const markersByLanguage = {
    en: ["the", "and", "for", "with", "event", "description", "this", "is", "are", "to", "an", "of"],
    es: ["el", "la", "los", "las", "y", "para", "con", "evento", "descripcion", "es", "de", "una", "un"],
    de: ["der", "die", "das", "und", "mit", "fuer", "für", "veranstaltung", "beschreibung", "ist", "zu", "ein"]
  };
  const markers = markersByLanguage[languageCode] || [];
  return markers.reduce((count, marker) => count + (tokens.has(marker) ? 1 : 0), 0);
}

function tokenizeLanguageQuality(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-zA-ZÀ-ÿ0-9\s]/g, " ")
    .split(/\s+/)
    .map((token) => token.trim())
    .filter(Boolean);
}

function hasLanguageQuality(translatedText, languageCode) {
  const tokens = tokenizeLanguageQuality(translatedText);
  if (!tokens.length) return false;
  const targetScore = languageMarkerScore(translatedText, languageCode);
  if (targetScore < 1) return false;
  const competitorScores = ["de", "en", "es"]
    .filter((code) => code !== languageCode)
    .map((code) => languageMarkerScore(translatedText, code));
  const strongestCompetitor = Math.max(0, ...competitorScores);
  if (targetScore < strongestCompetitor) return false;
  if (targetScore === strongestCompetitor && targetScore < 2) return false;
  return true;
}

function buildStrictTranslationPrompt(sourceText, languageCode) {
  const cleanSource = String(sourceText || "").trim();
  if (!cleanSource) return "";
  const targetLanguageName = TRANSLATION_TARGET_LANGUAGE_BY_CODE[languageCode] || languageCode;
  return [
    `Translate the following text into ${targetLanguageName}.`,
    "Return only the translated text in the target language.",
    "Do not include explanations, labels, or prefixes.",
    "",
    cleanSource
  ].join("\n");
}

async function translateTextByLanguageCode(text, languageCode) {
  const normalizedLanguageCode = String(languageCode || "").trim().toLowerCase();
  const targetLanguage = TRANSLATION_TARGET_LANGUAGE_BY_CODE[normalizedLanguageCode];
  const targets = targetLanguage ? [targetLanguage] : [];
  let lastError = null;
  for (const target of targets) {
    try {
      const translated = await translateText(text, target);
      const normalized = normalizeTranslationOutput(translated, text);
      if (!normalized) continue;
      if (!hasLanguageQuality(normalized, languageCode)) continue;
      return normalized;
    } catch (error) {
      lastError = error;
    }
  }
  // Last attempt with an explicit instruction prompt to reduce mixed-language outputs.
  const strictPrompt = buildStrictTranslationPrompt(text, languageCode);
  if (strictPrompt) {
    for (const target of targets) {
      try {
        const translated = await translateText(strictPrompt, target);
        const normalized = normalizeTranslationOutput(translated, text);
        if (!normalized) continue;
        if (!hasLanguageQuality(normalized, languageCode)) continue;
        return normalized;
      } catch (error) {
        lastError = error;
      }
    }
  }
  throw lastError || new Error(`No translation target resolved for ${languageCode}`);
}

function readFirstNonEmptyValue(payload, fieldNames = []) {
  for (const fieldName of fieldNames) {
    const value = String(payload?.[fieldName] || "").trim();
    if (value) return value;
  }
  return "";
}

const GERMAN_LANGUAGE_INDICATORS = [
  "erlebe",
  "erleben",
  "genieße",
  "geniesse",
  "entspannter",
  "atmosphäre",
  "atmosphare",
  "abend",
  "musik",
  "meer",
  "direkt am",
  "die besten",
  "und den",
  "unvergesslich",
  "unvergesslichen"
];
const SPANISH_LANGUAGE_INDICATORS = [
  "vive",
  "disfruta",
  "ambiente",
  "música",
  "musica",
  "mar",
  "atardecer",
  "buen rollo",
  "junto al",
  "una noche",
  "los mejores",
  "velada"
];
const ENGLISH_LANGUAGE_INDICATORS = [
  "experience",
  "enjoy",
  "atmosphere",
  "music",
  "sunset",
  "good vibes",
  "by the sea",
  "by the beach",
  "by the",
  "beach",
  "evening"
];

function normalizeTextForPhraseMatch(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

function countLanguageIndicators(text, indicators) {
  const lower = normalizeTextForPhraseMatch(text);
  if (!lower) return 0;
  let hits = 0;
  for (const indicator of indicators) {
    const needle = normalizeTextForPhraseMatch(indicator);
    if (needle && lower.includes(needle)) hits += 1;
  }
  return hits;
}

function languageScores(text) {
  const raw = String(text || "").trim();
  if (!raw) return { german: 0, spanish: 0, english: 0 };
  return {
    german: countLanguageIndicators(raw, GERMAN_LANGUAGE_INDICATORS) + languageMarkerScore(raw, "de") * 0.25,
    spanish: countLanguageIndicators(raw, SPANISH_LANGUAGE_INDICATORS) + languageMarkerScore(raw, "es") * 0.25,
    english: countLanguageIndicators(raw, ENGLISH_LANGUAGE_INDICATORS) + languageMarkerScore(raw, "en") * 0.25
  };
}

function isProbablyGerman(text) {
  const { german, spanish, english } = languageScores(text);
  return german > 0 && german >= spanish && german >= english;
}

function isProbablySpanish(text) {
  const { german, spanish, english } = languageScores(text);
  return spanish > 0 && spanish >= german && spanish >= english;
}

function isProbablyEnglish(text) {
  const { german, spanish, english } = languageScores(text);
  return english > 0 && english >= german && english >= spanish;
}

function localizedFieldLanguageValid(field, text) {
  const raw = String(text || "").trim();
  const fieldName = String(field || "").toLowerCase();
  const { german, spanish, english } = languageScores(raw);
  if (!raw) return false;
  if (fieldName.endsWith("_es")) {
    if (german > spanish || english > spanish) return false;
    if (spanish === 0 && (german > 0 || english > 0)) return false;
    if (isProbablyGerman(raw) && !isProbablySpanish(raw)) return false;
    return true;
  }
  if (fieldName.endsWith("_de")) {
    if (spanish > german) return false;
    if (isProbablySpanish(raw) && !isProbablyGerman(raw)) return false;
    return true;
  }
  if (fieldName.endsWith("_en")) {
    if (german > english || spanish > english) return false;
    if ((isProbablyGerman(raw) || isProbablySpanish(raw)) && !isProbablyEnglish(raw)) return false;
    return true;
  }
  return true;
}

function localizedDescriptionSanityFailed(text, languageCode) {
  const field = `description_${String(languageCode || "").toLowerCase()}`;
  return !localizedFieldLanguageValid(field, text);
}

function resolveTranslationGroupSource(payload, group) {
  if (group.key === "description") {
    const mainSource = readFirstNonEmptyValue(payload, group.sourceCandidates || []);
    if (mainSource) {
      let sourceLanguageCode = resolveLocalizedFieldLanguage(state.lang);
      if (hasLanguageQuality(mainSource, "es")) sourceLanguageCode = "es";
      else if (hasLanguageQuality(mainSource, "en")) sourceLanguageCode = "en";
      else if (hasLanguageQuality(mainSource, "de")) sourceLanguageCode = "de";
      return { sourceText: mainSource, sourceLanguageCode };
    }
  }

  const languageCodesByPriority = ["es", "de", "en"];
  for (const languageCode of languageCodesByPriority) {
    const fieldName = group.languageFieldByCode?.[languageCode];
    const languageAliasFields = (group.sourceCandidates || []).map((candidate) => `${candidate}_${languageCode}`);
    const sourceText = readFirstNonEmptyValue(payload, [fieldName, ...languageAliasFields]);
    if (sourceText) {
      return {
        sourceText,
        sourceLanguageCode: languageCode
      };
    }
  }

  const genericSourceText = readFirstNonEmptyValue(payload, group.sourceCandidates || []);
  if (!genericSourceText) {
    return {
      sourceText: "",
      sourceLanguageCode: ""
    };
  }

  return {
    sourceText: genericSourceText,
    sourceLanguageCode: resolveLocalizedFieldLanguage(state.lang)
  };
}

function fillMissingLocalizedFieldsWithSource(payload) {
  const workingPayload = ensureActiveLanguageSeed(normalizeDescriptionColumnVariants({ ...(payload || {}) }));
  const targetLanguageCodes = ["de", "en", "es"];
  for (const group of AUTO_TRANSLATABLE_FIELD_GROUPS) {
    const { sourceText, sourceLanguageCode } = resolveTranslationGroupSource(workingPayload, group);
    if (!sourceText) continue;
    for (const languageCode of targetLanguageCodes) {
      const fieldName = group.languageFieldByCode?.[languageCode];
      if (!fieldName) continue;
      if (languageCode !== sourceLanguageCode) continue;
      if (!String(workingPayload[fieldName] || "").trim()) {
        workingPayload[fieldName] = sourceText;
      }
    }
    if (!String(workingPayload[group.key] || "").trim()) {
      workingPayload[group.key] = sourceText;
    }
  }
  return normalizeDescriptionColumnVariants(workingPayload);
}

function shouldAvoidCrossLanguageTranslationFallback(group, languageCode, sourceLanguageCode) {
  if (languageCode === sourceLanguageCode) return false;
  if (group.key === "description") return true;
  return false;
}

async function generateMissingEventTranslations(eventPayload) {
  const payload = ensureActiveLanguageSeed(normalizeDescriptionColumnVariants({ ...(eventPayload || {}) }));
  const targetLanguageCodes = ["de", "en", "es"];
  const failedTargets = [];

  for (const group of AUTO_TRANSLATABLE_FIELD_GROUPS) {
    for (const languageCode of targetLanguageCodes) {
      const fieldName = group.languageFieldByCode?.[languageCode];
      if (!fieldName) continue;
      const existingValue = String(payload[fieldName] || "").trim();
      if (existingValue) payload[fieldName] = existingValue;
    }

    const { sourceText, sourceLanguageCode } = resolveTranslationGroupSource(payload, group);
    if (!sourceText) continue;

    for (const languageCode of targetLanguageCodes) {
      const fieldName = group.languageFieldByCode?.[languageCode];
      if (!fieldName) continue;
      if (String(payload[fieldName] || "").trim()) continue;
      if (languageCode === sourceLanguageCode) {
        payload[fieldName] = sourceText;
        continue;
      }

      const targetLanguage = TRANSLATION_TARGET_LANGUAGE_BY_CODE[languageCode];
      if (!targetLanguage) continue;

      try {
        if (group.key === "description" && languageCode === "en") {
          console.log("Translating description to EN");
        }
        if (group.key === "description" && languageCode === "es") {
          console.log("Translating description to ES");
        }
        const result = await translateTextByLanguageCode(sourceText, languageCode);
        if (group.key === "description" && languageCode === "en") {
          console.log("EN result:", result);
        }
        if (group.key === "description" && languageCode === "es") {
          console.log("ES result:", result);
        }
        if (result) {
          if (group.key === "description" && !localizedFieldLanguageValid(fieldName, result)) {
            console.warn("TRANSLATION LANGUAGE REJECTED", { field: fieldName, sample: result.slice(0, 120) });
            failedTargets.push(fieldName);
            payload[fieldName] = null;
          } else {
            payload[fieldName] = result;
          }
        } else {
          failedTargets.push(fieldName);
          payload[fieldName] = shouldAvoidCrossLanguageTranslationFallback(group, languageCode, sourceLanguageCode)
            ? null
            : sourceLanguageCode === languageCode
              ? sourceText
              : null;
        }
      } catch (error) {
        if (group.key === "description" && languageCode === "en") {
          console.log("EN result:", "");
        }
        if (group.key === "description" && languageCode === "es") {
          console.log("ES result:", "");
        }
        failedTargets.push(fieldName);
        payload[fieldName] = shouldAvoidCrossLanguageTranslationFallback(group, languageCode, sourceLanguageCode)
          ? null
          : sourceLanguageCode === languageCode
            ? sourceText
            : null;
        console.warn(
          `[Marcha Debug] Translation failed for ${fieldName} (${targetLanguage}): ${error?.message || error}`
        );
      }
    }

    const baseFieldName = group.key;
    if (!String(payload[baseFieldName] || "").trim()) {
      payload[baseFieldName] = sourceText;
    }
  }

  return {
    payload: normalizeDescriptionColumnVariants(payload),
    warning: failedTargets.length > 0,
    failedTargets
  };
}

function splitGenres(value) {
  if (!value) return [];
  if (Array.isArray(value)) {
    return [...new Set(
      value
        .flatMap((item) => normalizedGenresFromRaw(item))
        .filter(Boolean)
    )];
  }
  const normalized = normalizedGenresFromRaw(value);
  if (normalized.length) return normalized;
  return [String(value).trim()].filter(Boolean);
}

const GENRE_NORMALIZATION_RULES = [
  {
    canonical: "Salsa",
    patterns: [/\bsalsa\b/i, /\bslasa\b/i, /\bsalza\b/i, /\bsalssa\b/i]
  },
  {
    canonical: "Bachata",
    patterns: [/\bbachata\b/i, /\bbachatta\b/i, /\bbacchata\b/i]
  },
  {
    canonical: "Latin",
    patterns: [/\blatin\b/i, /\blatino\b/i, /\blatina\b/i, /\blatina?o?s?\b/i, /\bmusica latina\b/i, /\bmusica latin\b/i, /\bmúsica latina\b/i]
  },
  {
    canonical: "Reggaeton",
    patterns: [/\breggaeton\b/i, /\bregueton\b/i]
  },
  {
    canonical: "DJ Set",
    patterns: [/\bdj\s*set\b/i, /\bdjset\b/i]
  },
  {
    canonical: "DJ",
    patterns: [/\bdj\b/i]
  },
  {
    canonical: "Live Band",
    patterns: [/\blive\s*band\b/i]
  },
  {
    canonical: "Live Music",
    patterns: [/\blive\s*music\b/i, /\bmusica\s+en\s+vivo\b/i, /\bmúsica\s+en\s+vivo\b/i]
  },
  {
    canonical: "House",
    patterns: [/\bhouse\b/i, /\btech\s*house\b/i, /\bdeep\s*house\b/i]
  },
  {
    canonical: "Techno",
    patterns: [/\btechno\b/i]
  },
  {
    canonical: "Electro",
    patterns: [/\belectro\b/i]
  },
  {
    canonical: "Rock",
    patterns: [/\brock\b/i]
  },
  {
    canonical: "Jazz",
    patterns: [/\bjazz\b/i]
  },
  {
    canonical: "Flamenco",
    patterns: [/\bflamenco\b/i]
  },
  {
    canonical: "Pop",
    patterns: [/\bpop\b/i]
  },
  {
    canonical: "Hip-Hop",
    patterns: [/\bhip[\s-]?hop\b/i]
  },
  {
    canonical: "R&B",
    patterns: [/\br&b\b/i]
  }
];

function normalizeGenreToken(rawToken) {
  const token = String(rawToken || "").trim();
  if (!token) return "";
  const matchedRule = GENRE_NORMALIZATION_RULES.find((rule) => rule.patterns.some((pattern) => pattern.test(token)));
  if (matchedRule) return matchedRule.canonical;
  const normalized = token
    .replace(/\b(y|and|&|con|mas|más|etc\.?)\b/gi, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
  if (!normalized) return "";
  if (normalized.length <= 2) return "";
  return normalized
    .split(" ")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

function normalizedGenresFromRaw(value) {
  const text = String(value || "").trim();
  if (!text) return [];
  const rawParts = text
    .split(/[,/|;]+|\s+\+\s+|\s+-\s+|\s+y\s+|\s+and\s+|\s+con\s+|\s+mas\s+|\s+más\s+/i)
    .map((part) => part.trim())
    .filter(Boolean);
  if (!rawParts.length) rawParts.push(text);
  const normalized = rawParts
    .map((part) => normalizeGenreToken(part))
    .filter(Boolean);

  // If only a single broad token was recognized but source text implies "mixed latin",
  // include the most common dance subgenres so users can find it via Salsa/Bachata chips.
  if (normalized.length <= 1 && /\bbachata\b/i.test(text) && /\bsalsa\b|\bslasa\b|\bsalza\b/i.test(text)) {
    normalized.push("Bachata", "Salsa");
  }
  if (normalized.length <= 1 && /\blatin|latino|latina|musica latina|música latina\b/i.test(text)) {
    normalized.push("Latin");
  }

  return [...new Set(normalized)];
}

function loadFavoriteEventIds() {
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.map((item) => String(item)));
  } catch (_error) {
    return new Set();
  }
}

function persistFavoriteEventIds() {
  try {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([...state.favoriteEventIds]));
  } catch (_error) {
    // Ignore storage errors to keep the UI usable.
  }
}

function isIosDevice() {
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent || "");
}

function isAndroidDevice() {
  return /android/i.test(window.navigator.userAgent || "");
}

function isAppInstalled() {
  const isDisplayModeStandalone = window.matchMedia?.("(display-mode: standalone)")?.matches === true;
  const isIosStandalone = window.navigator.standalone === true;
  return isDisplayModeStandalone || isIosStandalone;
}

function isRunningStandalone() {
  return isAppInstalled();
}

function isStandaloneMode() {
  return isRunningStandalone();
}

function applyRuntimeEnvironmentState() {
  if (!document.body) return;
  const standalone = isRunningStandalone();
  const iosDevice = isIosDevice();
  document.body.classList.toggle("is-standalone-app", standalone);
  document.body.classList.toggle("is-ios-device", iosDevice);
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return Promise.resolve(null);
  if (serviceWorkerRegistrationPromise) return serviceWorkerRegistrationPromise;

  serviceWorkerRegistrationPromise = new Promise((resolve) => {
    const setupServiceWorkerUpdateHandling = (registration) => {
      if (!registration) return;

      // Trigger update check after first registration.
      registration.update().catch(() => {});

      registration.addEventListener("updatefound", () => {
        const installingWorker = registration.installing;
        if (!installingWorker) return;
        installingWorker.addEventListener("statechange", () => {
          if (installingWorker.state === "installed" && navigator.serviceWorker.controller) {
            console.log("[Marcha PWA] New version installed, waiting for activation.");
          }
        });
      });
    };

    const handleControllerChange = () => {
      if (serviceWorkerHasRefreshed) return;
      serviceWorkerHasRefreshed = true;
      console.log("[Marcha PWA] Controller changed, reloading app for latest assets.");
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", handleControllerChange);

    const registerNow = () => {
      navigator.serviceWorker.register("/service-worker.js", { updateViaCache: "none" })
        .then((registration) => {
          setupServiceWorkerUpdateHandling(registration);
          console.log("[Marcha PWA] Service worker registered:", registration.scope);
          resolve(registration);
        })
        .catch((error) => {
          console.warn("[Marcha PWA] Service worker registration failed:", error);
          resolve(null);
        });
    };

    if (document.readyState === "complete") {
      registerNow();
      return;
    }
    window.addEventListener("load", registerNow, { once: true });
  });

  return serviceWorkerRegistrationPromise;
}

function persistInstallBannerTimestamp(key, days) {
  try {
    const expiresAt = Date.now() + days * 24 * 60 * 60 * 1000;
    window.localStorage.setItem(key, String(expiresAt));
  } catch (_error) {
    // Ignore storage errors to keep the app usable.
  }
}

function isInstallBannerSuppressed(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return false;
    const timestamp = Number(raw);
    if (!Number.isFinite(timestamp)) return false;
    return Date.now() < timestamp;
  } catch (_error) {
    return false;
  }
}

function isInstallSuppressed(dismissStorageKey) {
  if (isRunningStandalone()) return true;
  if (isInstallBannerSuppressed(INSTALL_BANNER_INSTALLED_STORAGE_KEY)) return true;
  if (dismissStorageKey && isInstallBannerSuppressed(dismissStorageKey)) return true;
  return false;
}

function getInstallDebugSnapshot() {
  const standalone = isRunningStandalone();
  const installedSuppressed = isInstallBannerSuppressed(INSTALL_BANNER_INSTALLED_STORAGE_KEY);
  const bannerDismissed = isInstallBannerSuppressed(INSTALL_BANNER_DISMISS_STORAGE_KEY);
  const mobileDismissed = isInstallBannerSuppressed(MOBILE_INSTALL_CTA_DISMISS_STORAGE_KEY);
  const hasDeferredPrompt = Boolean(deferredInstallPromptEvent);
  const mobileEntryVisible = Boolean(dom.mobileInstallEntry && !dom.mobileInstallEntry.hidden);
  const bannerVisible = Boolean(dom.installBanner && !dom.installBanner.hidden);
  const relevantSurface = isInstallSurfaceRelevant();
  const mobileViewport = window.matchMedia?.("(max-width: 780px)")?.matches === true;
  return {
    standalone,
    installedSuppressed,
    bannerDismissed,
    mobileDismissed,
    legacyBannerEnabled: ENABLE_LEGACY_INSTALL_BANNER,
    hasDeferredPrompt,
    relevantSurface,
    mobileViewport,
    mobileEntryVisible,
    bannerVisible
  };
}

function logInstallUiState(reason, extra = {}) {
  if (!INSTALL_UI_DEBUG) return;
  const snapshot = getInstallDebugSnapshot();
  console.log("[Marcha Install Debug]", reason, { ...snapshot, ...extra });
}

function isInstallSurfaceRelevant() {
  return isIosDevice() || isAndroidDevice();
}

function syncInstalledStateFromStandalone() {
  if (!isRunningStandalone()) return;
  // Keep persisted installed state as backup for future sessions.
  persistInstallBannerTimestamp(INSTALL_BANNER_INSTALLED_STORAGE_KEY, INSTALL_BANNER_INSTALLED_DAYS);
}

function hideInstallBanner() {
  if (!dom.installBanner) return;
  if (installBannerShowTimer) {
    window.clearTimeout(installBannerShowTimer);
    installBannerShowTimer = null;
  }
  dom.installBanner.classList.remove("is-visible");
  dom.installBanner.hidden = true;
}

function showInstallBanner() {
  if (!ENABLE_LEGACY_INSTALL_BANNER) return;
  if (isRunningStandalone()) return;
  if (!dom.installBanner) return;
  dom.installBanner.hidden = false;
  window.requestAnimationFrame(() => dom.installBanner?.classList.add("is-visible"));
}

function updateInstallBannerContent() {
  if (!dom.installBannerText || !dom.installBannerPrimary) return;
  if (isIosDevice()) {
    dom.installBannerText.textContent = t("install_banner_text_ios");
    dom.installBannerPrimary.disabled = true;
    return;
  }
  if (isAndroidDevice() && deferredInstallPromptEvent) {
    dom.installBannerText.textContent = t("install_banner_text_android_prompt");
    dom.installBannerPrimary.disabled = false;
    return;
  }
  dom.installBannerText.textContent = t("install_banner_text_android_manual");
  dom.installBannerPrimary.disabled = true;
}

function canShowInstallBanner() {
  if (!dom.installBanner) return false;
  if (!ENABLE_LEGACY_INSTALL_BANNER) return false;
  if (!isInstallSurfaceRelevant()) return false;
  if (dom.mobileInstallEntry) return false;
  if (isInstallSuppressed(INSTALL_BANNER_DISMISS_STORAGE_KEY)) return false;
  return true;
}

function setupInstallBanner() {
  updateInstallUiVisibility();
}

function hideMobileInstallEntry() {
  if (!dom.mobileInstallEntry) return;
  // Force-hide to avoid any responsive CSS overrides leaking visibility.
  dom.mobileInstallEntry.style.display = "none";
  dom.mobileInstallEntry.classList.remove("is-visible");
  dom.mobileInstallEntry.hidden = true;
  if (dom.mobileInstallEntryHelper) dom.mobileInstallEntryHelper.hidden = true;
  if (dom.mobileInstallEntryCta) dom.mobileInstallEntryCta.setAttribute("aria-expanded", "false");
}

function showMobileInstallEntry() {
  if (!dom.mobileInstallEntry) return;
  dom.mobileInstallEntry.style.removeProperty("display");
  dom.mobileInstallEntry.hidden = false;
  window.requestAnimationFrame(() => dom.mobileInstallEntry?.classList.add("is-visible"));
}

function suppressInstallUiOnAppLoad() {
  if (!isAppInstalled()) return;
  syncInstalledStateFromStandalone();
  hideInstallBanner();
  hideMobileInstallEntry();
  logInstallUiState("load:installed-hide-install-ui");
}

function updateMobileInstallEntryContent() {
  if (!dom.mobileInstallEntryHint || !dom.mobileInstallEntryCta || !dom.mobileInstallEntryHelper) return;
  const isIos = isIosDevice();
  const canPromptAndroid = isAndroidDevice() && Boolean(deferredInstallPromptEvent);
  dom.mobileInstallEntryHint.textContent = isIos ? t("install_mobile_hint_ios") : t("install_mobile_hint_android");
  dom.mobileInstallEntryCta.textContent = t("install_mobile_cta");
  dom.mobileInstallEntryCta.dataset.installMode = isIos ? "ios" : "android";
  dom.mobileInstallEntryCta.disabled = !isIos && !canPromptAndroid;
  dom.mobileInstallEntryCta.setAttribute("aria-disabled", dom.mobileInstallEntryCta.disabled ? "true" : "false");
  dom.mobileInstallEntryHelper.textContent = isIos ? t("install_mobile_ios_helper") : t("install_mobile_android_helper");
  dom.mobileInstallEntryHelper.hidden = true;
}

// Besuche zählen (einmal pro Browser-Sitzung).
function countVisitOnce() {
  try {
    if (window.sessionStorage.getItem(VISIT_COUNTED_SESSION_KEY)) return;
    window.sessionStorage.setItem(VISIT_COUNTED_SESSION_KEY, "1");
    const count = Number(window.localStorage.getItem(VISIT_COUNT_STORAGE_KEY) || 0) + 1;
    window.localStorage.setItem(VISIT_COUNT_STORAGE_KEY, String(count));
  } catch (_error) {
    // Ignore storage errors.
  }
}

// Install-Hinweis erst, wenn jemand wiederkommt oder ein Event gemerkt hat.
function hasEarnedInstallHint() {
  if (state.favoriteEventIds && state.favoriteEventIds.size > 0) return true;
  try {
    return Number(window.localStorage.getItem(VISIT_COUNT_STORAGE_KEY) || 0) >= 2;
  } catch (_error) {
    return false;
  }
}

function canShowMobileInstallEntry() {
  if (!dom.mobileInstallEntry) return false;
  if (!hasEarnedInstallHint()) return false;
  if (window.matchMedia?.("(max-width: 780px)")?.matches !== true) return false;
  if (!isInstallSurfaceRelevant()) return false;
  if (isInstallSuppressed(MOBILE_INSTALL_CTA_DISMISS_STORAGE_KEY)) return false;
  return true;
}

function setupMobileInstallEntry() {
  updateInstallUiVisibility();
}

function updateInstallUiVisibility() {
  applyRuntimeEnvironmentState();
  syncInstalledStateFromStandalone();
  logInstallUiState("recompute:start");

  if (installBannerShowTimer) {
    window.clearTimeout(installBannerShowTimer);
    installBannerShowTimer = null;
  }

  if (isRunningStandalone()) {
    hideInstallBanner();
    hideMobileInstallEntry();
    logInstallUiState("recompute:standalone-hide-all");
    return;
  }

  updateInstallBannerContent();
  updateMobileInstallEntryContent();

  if (canShowMobileInstallEntry()) {
    hideInstallBanner();
    showMobileInstallEntry();
    logInstallUiState("recompute:show-mobile-entry");
    return;
  }
  hideMobileInstallEntry();

  if (!canShowInstallBanner()) {
    hideInstallBanner();
    logInstallUiState("recompute:hide-all-no-surface");
    return;
  }

  installBannerShowTimer = window.setTimeout(() => {
    if (isRunningStandalone()) {
      hideInstallBanner();
      logInstallUiState("banner-timer:cancel-standalone");
      return;
    }
    if (canShowInstallBanner()) {
      showInstallBanner();
      logInstallUiState("banner-timer:show-banner");
    } else {
      logInstallUiState("banner-timer:skip-banner");
    }
  }, INSTALL_BANNER_SHOW_DELAY_MS);
}

async function handleMobileInstallEntryAction() {
  if (isRunningStandalone()) {
    updateInstallUiVisibility();
    return;
  }
  if (isIosDevice()) {
    if (dom.mobileInstallEntryHelper) {
      const isOpen = !dom.mobileInstallEntryHelper.hidden;
      dom.mobileInstallEntryHelper.hidden = isOpen;
      dom.mobileInstallEntryCta?.setAttribute("aria-expanded", isOpen ? "false" : "true");
    }
    return;
  }
  if (!deferredInstallPromptEvent) return;
  try {
    await deferredInstallPromptEvent.prompt();
    const choice = await deferredInstallPromptEvent.userChoice;
    if (choice?.outcome === "accepted") {
      persistInstallBannerTimestamp(INSTALL_BANNER_INSTALLED_STORAGE_KEY, INSTALL_BANNER_INSTALLED_DAYS);
      updateInstallUiVisibility();
    }
  } catch (_error) {
    // Keep CTA visible so users can retry.
  } finally {
    deferredInstallPromptEvent = null;
    updateInstallUiVisibility();
  }
}

async function handleInstallBannerPrimaryAction() {
  if (isRunningStandalone()) {
    updateInstallUiVisibility();
    return;
  }
  if (!deferredInstallPromptEvent) return;
  try {
    await deferredInstallPromptEvent.prompt();
    const choice = await deferredInstallPromptEvent.userChoice;
    if (choice?.outcome === "accepted") {
      persistInstallBannerTimestamp(INSTALL_BANNER_INSTALLED_STORAGE_KEY, INSTALL_BANNER_INSTALLED_DAYS);
      updateInstallUiVisibility();
    }
  } catch (_error) {
    // Keep banner visible so users can retry.
  } finally {
    deferredInstallPromptEvent = null;
    updateInstallUiVisibility();
  }
}

function isFavoriteEvent(eventId) {
  return state.favoriteEventIds.has(String(eventId));
}

function toggleFavoriteEvent(eventId) {
  const id = String(eventId);
  if (state.favoriteEventIds.has(id)) state.favoriteEventIds.delete(id);
  else state.favoriteEventIds.add(id);
  persistFavoriteEventIds();
  if (state.favoriteEventIds.size === 1) updateInstallUiVisibility();
  return state.favoriteEventIds.has(id);
}

function sortGenres(genres) {
  return [...genres].sort((a, b) => {
    const ai = GENRE_ORDER.indexOf(a);
    const bi = GENRE_ORDER.indexOf(b);
    if (ai !== -1 && bi !== -1) return ai - bi;
    if (ai !== -1) return -1;
    if (bi !== -1) return 1;
    return a.localeCompare(b, getLocale());
  });
}

function collectUniqueGenres(events) {
  const set = new Set();
  events.forEach((event) => splitGenres(event.genre).forEach((genre) => set.add(genre)));
  return sortGenres(set);
}

function collectUniqueDates(events) {
  return [...new Set(events.map((event) => event.event_date).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b)
  );
}

function iconForGenre(genre) {
  return GENRE_ICON_MAP[genre] || "🎵";
}

function formatDate(dateString, includeWeekday = true) {
  if (!dateString) return "-";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  const options = {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  };
  if (includeWeekday) options.weekday = "short";
  return new Intl.DateTimeFormat(getLocale(), options).format(date);
}

function formatDateTime(event) {
  const base = formatDate(event.event_date, true);
  const timePart = event.event_time ? event.event_time : t("details_time_fallback");
  return `${base} ${timePart}`;
}

function formatPrice(priceText) {
  // Entscheidung Frank (3.12.2026): Kein Preis angegeben = gratis.
  if (!String(priceText || "").trim()) return t("details_free");
  const normalized = String(priceText).trim().toLowerCase();
  if (normalized === "free" || normalized === "0" || normalized === "0 eur") return t("details_free");
  return String(priceText);
}

function formatEventPlace(event) {
  const venue = getEventVenue(event);
  const address = getEventAddress(event);
  const parts = [venue, address, event.city].filter(Boolean);
  return parts.length ? parts.join(", ") : "-";
}

function resolveRecurringLanguage(lang) {
  const requested = String(lang || "").trim().toLowerCase();
  if (WEEKDAYS[requested] && RECURRING_LABELS[requested]) return requested;
  if (WEEKDAYS[state.lang] && RECURRING_LABELS[state.lang]) return state.lang;
  return "de";
}

function normalizeWeekdayName(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

function resolveWeekdayIndex(rawValue) {
  const fromNumber = normalizeWeekday(rawValue);
  if (fromNumber !== null) return fromNumber;
  const normalizedName = normalizeWeekdayName(rawValue);
  if (!normalizedName) return null;
  return Number.isInteger(WEEKDAY_NAME_TO_INDEX[normalizedName]) ? WEEKDAY_NAME_TO_INDEX[normalizedName] : null;
}

function formatEnglishOrdinal(dayOfMonth) {
  const day = Number(dayOfMonth);
  if (!Number.isInteger(day)) return "";
  const mod100 = day % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${day}th`;
  const mod10 = day % 10;
  if (mod10 === 1) return `${day}st`;
  if (mod10 === 2) return `${day}nd`;
  if (mod10 === 3) return `${day}rd`;
  return `${day}th`;
}

function getRecurringText(event, lang = state.lang) {
  const recurrenceType = normalizeRecurrenceType(event?.recurrence_type || RECURRENCE_TYPE_NONE);
  const isRecurring = Boolean(event?.is_recurring) || recurrenceType !== RECURRENCE_TYPE_NONE;
  if (!isRecurring) return "";

  const activeLang = resolveRecurringLanguage(lang);
  const recurrenceInterval = Math.max(1, Number.parseInt(String(event?.recurrence_interval || "1"), 10) || 1);
  const labels = RECURRING_LABELS[activeLang];
  const fallbacks = RECURRING_FALLBACK_LABELS[activeLang];
  const weekdays = WEEKDAYS[activeLang];
  const recurrenceDays = Array.isArray(event?.recurrence_days)
    ? event.recurrence_days
    : String(event?.recurrence_days || "")
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean);
  const weekdayFromList = recurrenceDays
    .map((value) => resolveWeekdayIndex(value))
    .find((value) => value !== null);
  const weekdayIndex = weekdayFromList ?? resolveWeekdayIndex(event?.recurrence_weekday);
  const weekdayText = weekdayIndex === null ? "" : weekdays[weekdayIndex] || "";

  let recurringText = "";
  if (recurrenceType === RECURRENCE_TYPE_WEEKLY && weekdayText) {
    recurringText = recurrenceInterval > 1
      ? `${labels.weekly} ${recurrenceInterval}. ${weekdayText}`
      : `${labels.weekly} ${weekdayText}`;
  } else if (recurrenceType === RECURRENCE_TYPE_MONTHLY) {
    const dayOfMonth = normalizeDayOfMonth(event?.recurrence_day_of_month);
    if (!dayOfMonth) {
      recurringText = fallbacks.monthly;
    } else if (activeLang === "en") {
      recurringText = `${labels.monthly} ${formatEnglishOrdinal(dayOfMonth)}`;
    } else if (activeLang === "es") {
      recurringText = `${labels.monthly} día ${dayOfMonth}`;
    } else {
      recurringText = `${labels.monthly} ${dayOfMonth}.`;
    }
  } else if (recurrenceType === RECURRENCE_TYPE_WEEKLY) {
    recurringText = recurrenceInterval > 1
      ? `${labels.weekly} ${recurrenceInterval}.`
      : fallbacks.weekly;
  } else {
    recurringText = fallbacks.generic;
  }

  const recurrenceEndDate = parseIsoDate(event?.recurrence_end_date || "");
  if (recurrenceEndDate) {
    recurringText += ` • ${fallbacks.until} ${formatDate(formatIsoDate(recurrenceEndDate), false)}`;
  }
  return recurringText;
}

function buildNavigationAddressQuery(event) {
  const address = eventDisplayAddress(event);
  const strictAddressQuery = [event.formatted_address, address, event.city, event.country]
    .map((value) => String(value || "").trim())
    .filter(Boolean)
    .join(", ");
  if (strictAddressQuery) return strictAddressQuery;

  // Fallback for legacy records where only geocoding_query/postal data exists.
  return [event.geocoding_query, address, event.postal_code, event.city, event.country, eventDisplayVenue(event)]
    .map((value) => String(value || "").trim())
    .filter(Boolean)
    .join(", ");
}

function resolveNavigationDestination(event) {
  if (Number.isFinite(event?.lat) && Number.isFinite(event?.lng)) {
    return {
      type: "coordinates",
      lat: event.lat,
      lng: event.lng
    };
  }

  const addressQuery = buildNavigationAddressQuery(event);
  if (!addressQuery) return null;

  return {
    type: "address",
    query: addressQuery
  };
}

function buildNavigationUrl(event) {
  if (Number.isFinite(event?.lat) && Number.isFinite(event?.lng)) {
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${event.lat},${event.lng}`)}`;
  }

  const addressQuery = [event?.formatted_address, eventDisplayAddress(event), event?.city]
    .map((value) => String(value || "").trim())
    .filter(Boolean)
    .join(" ");

  if (addressQuery) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressQuery)}`;
  }

  const fallbackQuery = [eventDisplayVenue(event), event?.city, event?.country]
    .map((value) => String(value || "").trim())
    .filter(Boolean)
    .join(" ");

  if (!fallbackQuery) return "";
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fallbackQuery)}`;
}

function openRoute(event) {
  const url = buildNavigationUrl(event);
  if (!url) {
    setStatus(t("navigation_unavailable"), "warning");
    return;
  }
  // Weiterklick (North Star „Weiterklicks pro Woche“, SOCIAL_MEDIA_KONZEPT.md Abschnitt 8)
  if (event?.id) trackEventAnalytics(event.id, "outbound_map");

  openExternalInNewTab(url);
}

// Öffnet externe Links (Google Maps, WhatsApp …) in einem neuen Tab, Marcha bleibt offen.
// Hinweis: window.open(..., "noopener") liefert laut Standard immer null zurück. Früher wurde das
// als „Popup blockiert“ gewertet und Marcha selbst auf die externe Seite umgeleitet.
function openExternalInNewTab(url) {
  const targetUrl = String(url || "").trim();
  if (!targetUrl) return false;
  const openedWindow = window.open(targetUrl, "_blank");
  if (openedWindow) {
    try {
      openedWindow.opener = null;
    } catch (error) {
      // ignorieren
    }
    return true;
  }
  const link = document.createElement("a");
  link.href = targetUrl;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  document.body.append(link);
  link.click();
  link.remove();
  return true;
}

function openNavigationForEvent(event) {
  openRoute(event);
}

function buildEventPublicLink(event) {
  const currentUrl = new URL(window.location.pathname, window.location.origin);
  const eventId = String(event?.id || "").trim();
  if (eventId) currentUrl.searchParams.set("event_id", eventId);
  if (state.lang && state.lang !== "de") currentUrl.searchParams.set("lang", state.lang);
  return currentUrl.toString();
}

function buildEventAppUrl(eventId) {
  const url = new URL("/index.html", PUBLIC_SITE_URL);
  const normalizedEventId = String(eventId || "").trim();
  if (normalizedEventId) url.searchParams.set("event_id", normalizedEventId);
  if (state.lang && state.lang !== "de") url.searchParams.set("lang", state.lang);
  return url.toString();
}

function buildEventShareUrl(eventId) {
  // Serientermine ("<master_id>::<YYYY-MM-DD>") teilen die Master-Seite; sie zeigt den nächsten Termin.
  const normalizedEventId = String(eventId || "").split("::")[0].trim();
  if (!normalizedEventId) return buildEventAppUrl("");
  const url = new URL(`/e/${encodeURIComponent(normalizedEventId)}`, PUBLIC_SITE_URL);
  if (state.lang && state.lang !== "de") url.searchParams.set("lang", state.lang);
  return url.toString();
}

async function copyTextToClipboard(text) {
  const value = String(text || "").trim();
  if (!value) return false;
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch (_error) {
      // Continue with legacy fallback for older devices.
    }
  }
  try {
    const helper = document.createElement("textarea");
    helper.value = value;
    helper.setAttribute("readonly", "true");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    helper.style.pointerEvents = "none";
    document.body.append(helper);
    helper.select();
    const copied = document.execCommand("copy");
    helper.remove();
    return Boolean(copied);
  } catch (_error) {
    return false;
  }
}

function buildEventShareText(event) {
  if (!event) return "";
  const title = getEventTitle(event) || "Marcha Event";
  const location = [getEventVenue(event), event.city]
    .map((value) => String(value || "").trim())
    .filter(Boolean)
    .join(", ");
  const time = [formatDate(event.event_date, true), event.event_time || t("details_time_fallback")]
    .filter(Boolean)
    .join(" / ");
  const link = buildEventShareUrl(event.id);
  return t("details_share_text", {
    title,
    vibe: t("details_share_vibe"),
    location: location || "-",
    time: time || "-",
    link
  });
}

function buildEventSharePayload(event) {
  if (!event) return null;
  const title = getEventTitle(event) || "Marcha Event";
  const url = buildEventShareUrl(event.id);
  const text = buildEventShareText(event);
  return {
    title,
    text,
    url
  };
}

function openExternalShareUrl(url) {
  const targetUrl = String(url || "").trim();
  if (!targetUrl) return false;
  return openExternalInNewTab(targetUrl);
}

function buildWhatsappShareUrl(event) {
  const payload = buildEventSharePayload(event);
  if (!payload) return "";
  const shareText = [payload.text, payload.url].filter(Boolean).join("\n");
  if (!shareText) return "";
  return `https://wa.me/?text=${encodeURIComponent(shareText)}`;
}

function buildTelegramShareUrl(event) {
  const payload = buildEventSharePayload(event);
  if (!payload) return "";
  const params = new URLSearchParams();
  params.set("url", payload.url);
  params.set("text", payload.text);
  return `https://t.me/share/url?${params.toString()}`;
}

function buildFacebookShareUrl(event) {
  const payload = buildEventSharePayload(event);
  if (!payload) return "";
  const params = new URLSearchParams();
  params.set("u", payload.url);
  if (payload.text) params.set("quote", payload.text);
  return `https://www.facebook.com/sharer/sharer.php?${params.toString()}`;
}

async function shareEventViaQuickPlatform(event, platform) {
  if (!event) return false;
  const normalizedPlatform = String(platform || "").trim().toLowerCase();
  if (normalizedPlatform === "instagram") {
    if (typeof navigator.share === "function") {
      await shareEventFromDetails(event);
      return true;
    }
    await copyEventLinkFromDetails(event);
    return true;
  }
  if (normalizedPlatform === "facebook") {
    trackEventAnalytics(String(event.id), "share", { share_channel: "facebook" });
    return openExternalShareUrl(buildFacebookShareUrl(event));
  }
  if (normalizedPlatform === "telegram") {
    trackEventAnalytics(String(event.id), "share", { share_channel: "telegram" });
    return openExternalShareUrl(buildTelegramShareUrl(event));
  }
  if (normalizedPlatform === "whatsapp") {
    trackEventAnalytics(String(event.id), "share", { share_channel: "whatsapp" });
    return openExternalShareUrl(buildWhatsappShareUrl(event));
  }
  return false;
}

async function copyEventLinkFromDetails(event) {
  const copied = await copyTextToClipboard(buildEventShareUrl(event?.id));
  if (copied) {
    trackEventAnalytics(String(event?.id || ""), "share", { share_channel: "copy_link" });
    setStatus(t("details_share_copy_success"), "ok");
    return true;
  }
  setStatus(t("details_share_not_supported"), "warning");
  return false;
}

function formatEventCalendarDateStamp(dateValue, allDay = false) {
  const year = dateValue.getUTCFullYear();
  const month = String(dateValue.getUTCMonth() + 1).padStart(2, "0");
  const day = String(dateValue.getUTCDate()).padStart(2, "0");
  if (allDay) return `${year}${month}${day}`;
  const hours = String(dateValue.getUTCHours()).padStart(2, "0");
  const minutes = String(dateValue.getUTCMinutes()).padStart(2, "0");
  const seconds = String(dateValue.getUTCSeconds()).padStart(2, "0");
  return `${year}${month}${day}T${hours}${minutes}${seconds}Z`;
}

function escapeIcsText(value) {
  return String(value || "")
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function buildEventCalendarData(event) {
  if (!event) return null;
  const dateRaw = String(event.event_date || "").trim();
  if (!dateRaw) return null;

  const startTime = String(event.event_time || "").trim();
  const hasTime = /^\d{1,2}:\d{2}/.test(startTime);
  const allDay = !hasTime;
  const startDate = hasTime
    ? new Date(`${dateRaw}T${startTime.length === 5 ? `${startTime}:00` : startTime}`)
    : new Date(`${dateRaw}T00:00:00`);
  if (Number.isNaN(startDate.getTime())) return null;

  let endDate;
  if (allDay) {
    endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 1);
  } else {
    endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000);
  }

  const title = getEventTitle(event) || "GoMarcha Event";
  const description = getEventDescription(event) || "";
  const location = [getEventVenue(event), getEventAddress(event), event.city, event.country]
    .map((value) => String(value || "").trim())
    .filter(Boolean)
    .join(", ");
  const uid = `${String(event.id || `${dateRaw}-${title}`)}@gomarcha.app`;
  const generatedAt = new Date();
  const stamp = formatEventCalendarDateStamp(generatedAt, false);
  const startStamp = formatEventCalendarDateStamp(startDate, allDay);
  const endStamp = formatEventCalendarDateStamp(endDate, allDay);

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GoMarcha//Events//DE",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${escapeIcsText(uid)}`,
    `DTSTAMP:${stamp}`,
    allDay ? `DTSTART;VALUE=DATE:${startStamp}` : `DTSTART:${startStamp}`,
    allDay ? `DTEND;VALUE=DATE:${endStamp}` : `DTEND:${endStamp}`,
    `SUMMARY:${escapeIcsText(title)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `LOCATION:${escapeIcsText(location)}`,
    "END:VEVENT",
    "END:VCALENDAR"
  ];

  return {
    fileName: `gomarcha-${String(event.id || "event")}.ics`,
    content: `${lines.join("\r\n")}\r\n`
  };
}

function addEventToCalendar(event) {
  const calendarData = buildEventCalendarData(event);
  if (!calendarData) {
    setStatus(t("details_calendar_error"), "warning");
    return;
  }
  const blob = new Blob([calendarData.content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = calendarData.fileName;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1200);
  setStatus(t("details_calendar_success"), "ok");
}

async function shareEventFromDetails(event) {
  if (!event) return;
  const eventUrl = buildEventShareUrl(event.id);
  const generatedShareText = buildEventShareText(event);
  const eventTitle = getEventTitle(event) || "Marcha Event";
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({
        title: eventTitle,
        text: generatedShareText,
        url: eventUrl
      });
      trackEventAnalytics(String(event.id), "share", { share_channel: "native" });
      return;
    } catch (error) {
      if (error?.name === "AbortError") return;
    }
  }
  await copyEventLinkFromDetails(event);
}

function normalizeFilterText(value) {
  return String(value || "")
    .trim()
    .toLowerCase();
}

function currentSearchQuery() {
  return normalizeFilterText(
    dom.heroSearchInput?.value
    || dom.searchInput?.value
    || ""
  );
}

function eventSearchText(event) {
  // Unified search: name, artist, location and city are core dimensions.
  const eventTitle = getEventTitle(event);
  const eventArtist = getEventArtist(event);
  const eventVenue = getEventVenue(event);
  const eventAddress = getEventAddress(event);
  const eventCategory = getEventCategory(event);
  const eventDescription = getEventDescription(event);
  const normalizedGenreText = splitGenres(eventCategory).join(" ");
  return [
    eventTitle,
    eventArtist,
    eventVenue,
    event.city,
    eventAddress,
    eventCategory,
    normalizedGenreText,
    eventDescription
  ]
    .join(" ")
    .toLowerCase();
}

function sourceLabel() {
  return "";
}

function sourceTone() {
  if (state.isAdminMode) return "ok";
  return state.sourceType === "supabase" ? "ok" : "warning";
}

function getGenreByLowerMap() {
  const mapByLower = new Map();
  state.availableGenres.forEach((genre) => mapByLower.set(genre.toLowerCase(), genre));
  return mapByLower;
}

function normalizeRequestedGenres(rawGenres) {
  const mapByLower = getGenreByLowerMap();
  const selected = [];
  rawGenres.forEach((genre) => {
    const mapped = mapByLower.get(genre.toLowerCase().trim());
    if (mapped) selected.push(mapped);
  });
  return [...new Set(selected)];
}

function normalizeDatePresetId(value) {
  const preset = String(value || "").trim().toLowerCase();
  const knownPresets = new Set(Object.values(DATE_PRESET_IDS));
  return knownPresets.has(preset) ? preset : "";
}

function cloneDateAtStartOfDay(dateValue) {
  const cloned = new Date(dateValue);
  cloned.setHours(0, 0, 0, 0);
  return cloned;
}

function cloneDateAtEndOfDay(dateValue) {
  const cloned = new Date(dateValue);
  cloned.setHours(23, 59, 59, 999);
  return cloned;
}

function normalizeDateRange(range) {
  if (!range?.start || !range?.end) {
    return { start: null, end: null };
  }
  const parsedStart = cloneDateAtStartOfDay(range.start);
  const parsedEnd = cloneDateAtEndOfDay(range.end);
  if (Number.isNaN(parsedStart.getTime()) || Number.isNaN(parsedEnd.getTime())) {
    return { start: null, end: null };
  }
  if (parsedStart <= parsedEnd) {
    return { start: parsedStart, end: parsedEnd };
  }
  return {
    start: cloneDateAtStartOfDay(parsedEnd),
    end: cloneDateAtEndOfDay(parsedStart)
  };
}

function cloneDateRange(range) {
  return normalizeDateRange(range);
}

function getTodayRange(referenceDate = new Date()) {
  const today = cloneDateAtStartOfDay(referenceDate);
  return {
    start: cloneDateAtStartOfDay(today),
    end: cloneDateAtEndOfDay(today)
  };
}

function getTomorrowRange(referenceDate = new Date()) {
  const tomorrow = cloneDateAtStartOfDay(referenceDate);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return {
    start: cloneDateAtStartOfDay(tomorrow),
    end: cloneDateAtEndOfDay(tomorrow)
  };
}

function getWeekendRange(referenceDate = new Date()) {
  const date = cloneDateAtStartOfDay(referenceDate);
  const day = date.getDay();
  let fridayOffset = 5 - day;
  if (day === 6) fridayOffset = -1;
  if (day === 0) fridayOffset = -2;

  const friday = cloneDateAtStartOfDay(date);
  friday.setDate(friday.getDate() + fridayOffset);
  const sunday = cloneDateAtStartOfDay(friday);
  sunday.setDate(friday.getDate() + 2);

  return {
    start: cloneDateAtStartOfDay(friday),
    end: cloneDateAtEndOfDay(sunday)
  };
}

function getNextWeekendRange(referenceDate = new Date()) {
  const thisWeekend = getWeekendRange(referenceDate);
  const nextFriday = cloneDateAtStartOfDay(thisWeekend.start);
  nextFriday.setDate(nextFriday.getDate() + 7);

  const nextSunday = cloneDateAtStartOfDay(nextFriday);
  nextSunday.setDate(nextFriday.getDate() + 2);

  return {
    start: cloneDateAtStartOfDay(nextFriday),
    end: cloneDateAtEndOfDay(nextSunday)
  };
}

function resolveDateRangeForPreset(presetId) {
  if (presetId === DATE_PRESET_IDS.TODAY) return getTodayRange();
  if (presetId === DATE_PRESET_IDS.TOMORROW) return getTomorrowRange();
  if (presetId === DATE_PRESET_IDS.THIS_WEEKEND) return getWeekendRange();
  if (presetId === DATE_PRESET_IDS.NEXT_WEEKEND) return getNextWeekendRange();
  return { start: null, end: null };
}

function sameDayRange(range) {
  if (!range?.start || !range?.end) return false;
  return formatIsoDate(range.start) === formatIsoDate(range.end);
}

function rangesAreEqual(rangeA, rangeB) {
  if (!rangeA?.start || !rangeA?.end || !rangeB?.start || !rangeB?.end) return false;
  return (
    formatIsoDate(rangeA.start) === formatIsoDate(rangeB.start) &&
    formatIsoDate(rangeA.end) === formatIsoDate(rangeB.end)
  );
}

function inferPresetFromDateRange(range, referenceDate = new Date()) {
  const normalizedRange = normalizeDateRange(range);
  if (!normalizedRange.start || !normalizedRange.end) return "";

  if (rangesAreEqual(normalizedRange, getTodayRange(referenceDate))) return DATE_PRESET_IDS.TODAY;
  if (rangesAreEqual(normalizedRange, getTomorrowRange(referenceDate))) return DATE_PRESET_IDS.TOMORROW;
  if (rangesAreEqual(normalizedRange, getWeekendRange(referenceDate))) return DATE_PRESET_IDS.THIS_WEEKEND;
  if (rangesAreEqual(normalizedRange, getNextWeekendRange(referenceDate))) return DATE_PRESET_IDS.NEXT_WEEKEND;
  return "";
}

function syncLegacyDateFilterValue() {
  if (!dom.dateFilter) return;
  const currentRange = state.dateRange;
  if (sameDayRange(currentRange)) {
    dom.dateFilter.value = formatIsoDate(currentRange.start);
    return;
  }
  dom.dateFilter.value = "";
}

function renderTimePresetButtons() {
  const activePreset = normalizeDatePresetId(state.activeDatePreset);
  document.querySelectorAll("button[data-date-preset]").forEach((button) => {
    const preset = normalizeDatePresetId(button.dataset.datePreset);
    const isActive = Boolean(activePreset && preset === activePreset);
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function updateCustomDateRangeVisibility() {
  if (!dom.customDateRange) return;
  const isCustom = state.activeDatePreset === DATE_PRESET_IDS.CUSTOM;
  dom.customDateRange.hidden = !isCustom;
  dom.customDateRange.setAttribute("aria-hidden", String(!isCustom));
}

function setDateRangeState(range, presetId = "", options = { syncInputs: true }) {
  const normalizedRange = normalizeDateRange(range);
  const normalizedPreset = normalizeDatePresetId(presetId);
  state.dateRange = normalizedRange;
  state.activeDatePreset = normalizedPreset || inferPresetFromDateRange(normalizedRange);
  renderTimePresetButtons();
  updateCustomDateRangeVisibility();
  syncLegacyDateFilterValue();

  if (options.syncInputs) {
    if (state.activeDatePreset === DATE_PRESET_IDS.CUSTOM) {
      if (dom.dateRangeStart) dom.dateRangeStart.value = normalizedRange.start ? formatIsoDate(normalizedRange.start) : "";
      if (dom.dateRangeEnd) dom.dateRangeEnd.value = normalizedRange.end ? formatIsoDate(normalizedRange.end) : "";
    } else {
      if (dom.dateRangeStart) dom.dateRangeStart.value = "";
      if (dom.dateRangeEnd) dom.dateRangeEnd.value = "";
    }
  }
}

function applyDatePreset(presetId) {
  const normalizedPreset = normalizeDatePresetId(presetId);
  if (!normalizedPreset) return;

  if (normalizedPreset === DATE_PRESET_IDS.CUSTOM) {
    setDateRangeState({ start: null, end: null }, DATE_PRESET_IDS.CUSTOM);
    applyFilters();
    return;
  }

  setDateRangeState(resolveDateRangeForPreset(normalizedPreset), normalizedPreset);
  applyFilters();
}

function parseCustomDateRangeInputs() {
  const start = parseIsoDate(dom.dateRangeStart?.value || "");
  const end = parseIsoDate(dom.dateRangeEnd?.value || "");
  if (!start || !end) return { start: null, end: null };
  return { start, end };
}

function handleCustomDateRangeInputChange() {
  const parsedRange = parseCustomDateRangeInputs();
  setDateRangeState(parsedRange, DATE_PRESET_IDS.CUSTOM, { syncInputs: false });
  applyFilters();
}

function handleLegacyDateFilterChange() {
  const selectedDate = parseIsoDate(dom.dateFilter?.value || "");
  if (selectedDate) {
    setDateRangeState({ start: selectedDate, end: selectedDate }, "");
  } else {
    setDateRangeState({ start: null, end: null }, "");
  }
  syncHeroControlsFromSidebar();
  syncMapSheetControlsFromSidebar();
  debouncedApplyFilters();
}

function readQueryParams() {
  const params = new URLSearchParams(window.location.search);
  return {
    lang: params.get("lang") || "",
    source: params.get("source") || "",
    eventId: params.get("event_id") || "",
    q: params.get("q") || "",
    city: params.get("city") || "",
    date: params.get("date") || "",
    dateStart: params.get("date_start") || "",
    dateEnd: params.get("date_end") || "",
    datePreset: params.get("date_preset") || "",
    nearby: params.get("nearby") || "",
    radius: params.get("radius") || "",
    admin: params.get("admin") || "",
    genres: (params.get("genres") || "")
      .split(",")
      .map((genre) => genre.trim())
      .filter(Boolean)
  };
}

/** Grobe Geräteklasse statt vollständigem User-Agent (Datenschutz, Rat Analytics 15.11.2026). */
function analyticsDeviceClass() {
  try {
    const ua = String(navigator.userAgent || "");
    if (/iPad|Tablet/i.test(ua)) return "tablet";
    return /Mobi|Android|iPhone/i.test(ua) ? "mobile" : "desktop";
  } catch (_error) {
    return "unknown";
  }
}

/**
 * Herkunft aus ?source= (z. B. ig_post, fb_group, qr_<ort>) merken – nur für diese Sitzung
 * (sessionStorage statt dauerhaft; LSSI Art. 22.2) – und einmal pro Sitzung als „landing“ zählen.
 * Früher: Tabelle qr_tracking (gibt es nicht) → jetzt event_analytics.
 */
async function trackLandingSource(sourceValue) {
  try {
    // Alte, dauerhaft gespeicherte Herkunft aus früheren Versionen entfernen.
    window.localStorage.removeItem(SOURCE_STORAGE_KEY);
  } catch (_error) {
    // ignorieren
  }
  const source = String(sourceValue || "").trim().slice(0, 128);
  if (!source) return;
  try {
    window.sessionStorage.setItem(SOURCE_STORAGE_KEY, source);
    if (window.sessionStorage.getItem(SOURCE_TRACKED_SESSION_STORAGE_KEY)) return;
    window.sessionStorage.setItem(SOURCE_TRACKED_SESSION_STORAGE_KEY, "1");
  } catch (_error) {
    return;
  }
  trackEventAnalytics("_landing", "landing", { source });
}

function resolveAdminMode(queryValue) {
  return queryValue === "1" || queryValue === "true";
}

function updateUrlFromFilters() {
  const params = new URLSearchParams();
  const search = dom.searchInput.value.trim();
  const city = dom.cityFilter.value;
  const dateRange = cloneDateRange(state.dateRange);
  const activeDatePreset = normalizeDatePresetId(state.activeDatePreset);

  if (state.lang !== "de") params.set("lang", state.lang);
  if (state.isAdminMode) params.set("admin", "1");
  if (search) params.set("q", search);
  if (city) params.set("city", city);
  if (activeDatePreset) params.set("date_preset", activeDatePreset);
  if (state.nearbyOnly) {
    params.set("nearby", "1");
    params.set("radius", String(state.radiusKm));
  }
  if (dateRange.start && dateRange.end) {
    params.set("date_start", formatIsoDate(dateRange.start));
    params.set("date_end", formatIsoDate(dateRange.end));
    if (sameDayRange(dateRange)) params.set("date", formatIsoDate(dateRange.start));
  }
  if (state.activeGenres.size) params.set("genres", [...state.activeGenres].join(","));

  const queryString = params.toString();
  const nextUrl = queryString ? `${window.location.pathname}?${queryString}` : window.location.pathname;
  window.history.replaceState({}, "", nextUrl);
}

function supabaseClient() {
  return window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

function readTrafficSourceForAnalytics() {
  try {
    const params = new URLSearchParams(window.location.search || "");
    const fromUrl = String(params.get("source") || "").trim();
    if (fromUrl) return fromUrl.slice(0, 128);
  } catch (_e) {
    /* ignore */
  }
  try {
    const stored = String(window.sessionStorage?.getItem(SOURCE_STORAGE_KEY) || "").trim();
    if (stored) return stored.slice(0, 128);
  } catch (_e) {
    /* ignore */
  }
  return "";
}

function sanitizeAnalyticsMetadata(meta) {
  const out = {};
  if (!meta || typeof meta !== "object") return out;
  for (const [k, v] of Object.entries(meta)) {
    if (k === "share_channel" || k === "source") continue;
    const key = String(k).slice(0, 64);
    if (!key) continue;
    if (typeof v === "string") out[key] = v.slice(0, 256);
    else if (typeof v === "number" && Number.isFinite(v)) out[key] = v;
    else if (typeof v === "boolean") out[key] = v;
  }
  return out;
}

/**
 * Fire-and-forget analytics row (anon + RLS). Never throws to callers; failures are console-only.
 * @param {string} eventId
 * @param {"event_view"|"share"|"landing"|"outbound_map"} action
 * @param {Record<string, unknown>} metadata
 */
function trackEventAnalytics(eventId, action, metadata = {}) {
  void (async () => {
    try {
      const id = String(eventId || "").trim();
      if (!id || !SUPABASE_URL || !SUPABASE_URL.includes("supabase.co")) return;
      if (!SUPABASE_ANON_KEY) return;
      const act = String(action || "").trim();
      if (!["event_view", "share", "landing", "outbound_map"].includes(act)) return;
      const meta = metadata && typeof metadata === "object" ? metadata : {};
      const shareChannelRaw = typeof meta.share_channel === "string" ? meta.share_channel.trim() : "";
      const share_channel = act === "share" && shareChannelRaw ? shareChannelRaw.slice(0, 64) : null;
      let source = readTrafficSourceForAnalytics();
      if (typeof meta.source === "string" && meta.source.trim()) source = meta.source.trim().slice(0, 128);
      const row = {
        event_id: id.slice(0, 200),
        action: act,
        share_channel,
        source: source || null,
        page_url: String(window.location?.href || "").slice(0, 2048) || null,
        user_agent: analyticsDeviceClass(),
        metadata: { ...sanitizeAnalyticsMetadata(meta), lang: state.lang || "de" }
      };
      const client = supabaseClient();
      const { error } = await client.from(EVENT_ANALYTICS_TABLE).insert(row);
      if (error) console.warn("[Marcha analytics]", error.message || error);
    } catch (err) {
      console.warn("[Marcha analytics]", err?.message || err);
    }
  })();
}

function trackEventAnalyticsViewOncePerSession(eventId) {
  const id = String(eventId || "").trim();
  if (!id) return;
  try {
    const key = `${ANALYTICS_SESSION_VIEW_PREFIX}${id}`;
    if (window.sessionStorage?.getItem(key)) return;
    window.sessionStorage?.setItem(key, "1");
  } catch (_e) {
    /* sessionStorage blocked — still send one view this page load via in-memory */
    if (!window.__marchaAnalyticsViewedIds) window.__marchaAnalyticsViewedIds = new Set();
    if (window.__marchaAnalyticsViewedIds.has(id)) return;
    window.__marchaAnalyticsViewedIds.add(id);
  }
  trackEventAnalytics(id, "event_view", { surface: "discover" });
}

function sessionAdminRole(session) {
  return String(session?.user?.app_metadata?.role || "").trim().toLowerCase();
}

function isSessionAdmin(session) {
  return sessionAdminRole(session) === ADMIN_REQUIRED_ROLE.toLowerCase();
}

function renderAdminAuthState(session) {
  const adminEnabled = state.isAdminMode;
  const isAuthedAdmin = isSessionAdmin(session);
  const hasSession = Boolean(session?.user?.id);
  if (dom.moderationPanel) {
    dom.moderationPanel.hidden = !adminEnabled;
  }
  if (dom.adminAuthGate) {
    dom.adminAuthGate.hidden = isAuthedAdmin || !adminEnabled;
  }
  if (dom.moderationWorkspace) {
    dom.moderationWorkspace.hidden = !isAuthedAdmin || !adminEnabled;
  }
  if (dom.adminSignOut) {
    dom.adminSignOut.hidden = !isAuthedAdmin;
  }
  if (dom.adminAuthForm) {
    dom.adminAuthForm.hidden = isAuthedAdmin;
  }
  if (dom.adminSessionInfo) {
    dom.adminSessionInfo.textContent = isAuthedAdmin
      ? t("admin_logged_in_as", { email: session.user.email || "-" })
      : hasSession
        ? t("admin_role_required")
        : t("admin_auth_required");
  }
}

async function checkAdminSession() {
  if (!state.isAdminMode) return null;
  try {
    const client = supabaseClient();
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    const session = data?.session || null;
    state.adminSession = session;
    renderAdminAuthState(session);
    if (session && !isSessionAdmin(session)) {
      setAdminAuthFeedback(t("admin_role_required"), "error");
    }
    if (!isSessionAdmin(session)) {
      state.moderationEvents = [];
      renderModerationPanel();
    }
    return session;
  } catch (error) {
    console.error("Admin session check failed:", error);
    state.adminSession = null;
    renderAdminAuthState(null);
    setAdminAuthFeedback(t("admin_session_error"), "error");
    return null;
  }
}

function renderModerationPanel() {
  if (!dom.moderationPanel || !dom.moderationList || !dom.moderationCount) return;
  if (!state.isAdminMode || !isSessionAdmin(state.adminSession)) return;

  const pendingEvents = state.moderationEvents.filter((event) => event.status === "pending");
  dom.moderationCount.textContent = t("admin_pending_count", { count: pendingEvents.length });
  dom.moderationList.innerHTML = "";

  if (!pendingEvents.length) {
    dom.moderationList.innerHTML = `<p class="admin-empty">${t("admin_no_pending")}</p>`;
    return;
  }

  pendingEvents.forEach((event) => {
    const card = document.createElement("article");
    card.className = "admin-card";
    card.dataset.eventId = event.id;
    let geoStatus = t("admin_geo_unknown");
    let geoStatusClass = "";
    if (Number.isFinite(event.lat) && Number.isFinite(event.lng)) {
      geoStatus = t("admin_geo_ok");
      geoStatusClass = "admin-geo-badge--ok";
    } else if (event.geocoding_query) {
      geoStatus = t("admin_geo_missing");
      geoStatusClass = "admin-geo-badge--missing";
    }
    const artistLine = String(event.artist_name || "").trim();
    const thumbSrc = String(event.image_url || "").trim();
    const thumbAttr = thumbSrc ? ` src="${escapeHtmlAttribute(thumbSrc)}"` : "";
    card.innerHTML = `
      <h4>${event.name}</h4>
      <div class="admin-card__media">
        <div class="admin-card__thumb-wrap">
          <img class="admin-card__thumb"${thumbAttr} alt="" loading="lazy" decoding="async" ${thumbSrc ? "" : "hidden"} />
          ${thumbSrc ? "" : `<span class="admin-card__thumb-placeholder" aria-hidden="true">🖼</span>`}
        </div>
        <div class="admin-card__media-actions">
          <button type="button" class="button-secondary button-secondary--replace-image" data-action="replace-image">${t("admin_replace_image")}</button>
          <input type="file" class="admin-card__replace-input" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" data-admin-replace-input tabindex="-1" aria-hidden="true" />
        </div>
      </div>
      <div class="admin-card__meta">
        ${artistLine ? `<span>🎤 ${artistLine}</span>` : ""}
        <span>${formatEventPlace(event)}</span>
        <span>${formatDateTime(event)}</span>
        <span>${event.genre || "-"}</span>
        <span class="admin-card__geo">
          ${t("admin_geo_label")}:
          <strong class="admin-geo-badge ${geoStatusClass}">${geoStatus}</strong>
        </span>
        <span>${t("admin_submitted_by")}: ${event.submitted_by || "-"}</span>
        <span>${t("admin_contact")}: ${event.contact_email || "-"}</span>
      </div>
      <label class="field field--full admin-card__notes">
        <span>${t("admin_notes")}</span>
        <textarea data-notes rows="2" placeholder="${t("admin_notes_placeholder")}">${event.verification_notes || ""}</textarea>
      </label>
      <div class="admin-card__actions">
        <button type="button" class="button-secondary button-secondary--approve" data-action="approve">${t("admin_action_approve")}</button>
        <button type="button" class="button-secondary button-secondary--reject" data-action="reject">${t("admin_action_reject")}</button>
      </div>
    `;
    dom.moderationList.append(card);
  });
}

function renderGenreFilter() {
  if (!dom.genreFilterGroup) return;
  dom.genreFilterGroup.innerHTML = "";
  state.availableGenres.forEach((genre) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "genre-chip";
    const isActive = state.activeGenres.has(genre);
    if (isActive) button.classList.add("is-active");
    button.dataset.genre = genre;
    button.setAttribute("aria-pressed", String(isActive));
    button.innerHTML = `<span class="genre-chip__icon">${iconForGenre(genre)}</span><span>${genre}</span>`;
    dom.genreFilterGroup.append(button);
  });
}

function updateFilterOptions() {
  const cities = [...new Set(state.allEvents.map((event) => event.city).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, getLocale())
  );
  state.availableDates = collectUniqueDates(state.allEvents);
  state.availableGenres = collectUniqueGenres(state.allEvents);

  dom.cityFilter.innerHTML = "";
  const allCitiesOption = document.createElement("option");
  allCitiesOption.value = "";
  allCitiesOption.textContent = t("filter_city_all");
  dom.cityFilter.append(allCitiesOption);
  cities.forEach((city) => {
    const option = document.createElement("option");
    option.value = city;
    option.textContent = city;
    dom.cityFilter.append(option);
  });

  dom.dateFilter.innerHTML = "";
  const allDatesOption = document.createElement("option");
  allDatesOption.value = "";
  allDatesOption.textContent = t("filter_date_all");
  dom.dateFilter.append(allDatesOption);
  state.availableDates.forEach((date) => {
    const option = document.createElement("option");
    option.value = date;
    option.textContent = formatDate(date, false);
    dom.dateFilter.append(option);
  });

  state.activeGenres.forEach((genre) => {
    if (!state.availableGenres.includes(genre)) state.activeGenres.delete(genre);
  });
  renderQuickCategories();
  renderGenreFilter();
  syncMapSheetFilterOptions();
}

function applyFiltersFromQuery() {
  const query = readQueryParams();
  if (query.q) dom.searchInput.value = query.q;
  if (query.city && [...dom.cityFilter.options].some((option) => option.value === query.city)) {
    dom.cityFilter.value = query.city;
  }
  const presetFromQuery = normalizeDatePresetId(query.datePreset);
  const rangeStart = parseIsoDate(query.dateStart || "");
  const rangeEnd = parseIsoDate(query.dateEnd || "");
  const singleDay = parseIsoDate(query.date || "");
  if (rangeStart && rangeEnd) {
    setDateRangeState(
      { start: rangeStart, end: rangeEnd },
      presetFromQuery
    );
  } else if (presetFromQuery && presetFromQuery !== DATE_PRESET_IDS.CUSTOM) {
    setDateRangeState(resolveDateRangeForPreset(presetFromQuery), presetFromQuery);
  } else if (singleDay) {
    setDateRangeState({ start: singleDay, end: singleDay }, "");
  } else if (presetFromQuery === DATE_PRESET_IDS.CUSTOM) {
    setDateRangeState({ start: null, end: null }, DATE_PRESET_IDS.CUSTOM, { syncInputs: false });
  } else {
    setDateRangeState({ start: null, end: null }, "");
  }
  const requestedNearby = String(query.nearby || "").trim().toLowerCase();
  const wantsNearby = requestedNearby === "1" || requestedNearby === "true";
  setNearbyFilterState({
    nearbyOnly: wantsNearby && hasUserLocation(),
    radiusKm: query.radius,
    showHint: wantsNearby && !hasUserLocation()
  });
  state.activeGenres = new Set(normalizeRequestedGenres(query.genres));
  renderGenreFilter();
  syncHeroControlsFromSidebar();
  syncMapSheetControlsFromSidebar();
}

function getActiveFilters() {
  const activeQuickCategory = quickCategoryById(state.activeQuickCategoryId);
  const hasUserCoordinates = hasUserLocation();
  return {
    search: currentSearchQuery(),
    city: dom.cityFilter.value,
    dateRange: cloneDateRange(state.dateRange),
    genres: new Set([...state.activeGenres].map((genre) => genre.toLowerCase())),
    quickKeywords: activeQuickCategory.keywords.map((keyword) => keyword.toLowerCase()),
    nearbyOnly: state.nearbyOnly && hasUserCoordinates,
    radiusKm: normalizeRadiusKm(state.radiusKm)
  };
}

/** Show/hide the reset button based on whether any user-facing filter is active. */
function updateResetButtonVisibility() {
  if (!dom.resetFilters) return;
  const active = Boolean(state.activeDatePreset)
    || Boolean(currentSearchQuery())
    || Boolean(dom.cityFilter?.value)
    || state.nearbyOnly
    || state.activeGenres.size > 0
    || Boolean(state.dateRange?.start || state.dateRange?.end);
  dom.resetFilters.hidden = !active;
}

function hasActiveDiscoveryFilters(filters) {
  if (!filters) return false;
  const hasDateRange = Boolean(filters.dateRange?.start && filters.dateRange?.end);
  return Boolean(
    filters.search
    || filters.city
    || hasDateRange
    || filters.nearbyOnly
    || (filters.genres instanceof Set && filters.genres.size > 0)
    || (Array.isArray(filters.quickKeywords) && filters.quickKeywords.length > 0)
  );
}

function syncMapSheetFilterOptions() {
  if (!dom.mapSheetCityFilter || !dom.mapSheetDateFilter || !dom.cityFilter || !dom.dateFilter) return;
  dom.mapSheetCityFilter.innerHTML = dom.cityFilter.innerHTML;
  dom.mapSheetDateFilter.innerHTML = dom.dateFilter.innerHTML;
  dom.mapSheetCityFilter.value = dom.cityFilter.value;
  dom.mapSheetDateFilter.value = dom.dateFilter.value;
}

function syncHeroControlsFromSidebar() {
  if (dom.heroSearchInput && dom.searchInput) dom.heroSearchInput.value = dom.searchInput.value;
}

function syncSidebarFromHeroControls() {
  if (dom.heroSearchInput && dom.searchInput) dom.searchInput.value = dom.heroSearchInput.value;
}

function syncMapSheetControlsFromSidebar() {
  if (dom.mapSheetSearchInput && dom.searchInput) dom.mapSheetSearchInput.value = dom.searchInput.value;
  if (dom.mapSheetCityFilter && dom.cityFilter) dom.mapSheetCityFilter.value = dom.cityFilter.value;
  if (dom.mapSheetDateFilter && dom.dateFilter) dom.mapSheetDateFilter.value = dom.dateFilter.value;
}

function syncSidebarFromMapSheetControls() {
  if (dom.mapSheetSearchInput && dom.searchInput) dom.searchInput.value = dom.mapSheetSearchInput.value;
  if (dom.mapSheetCityFilter && dom.cityFilter) dom.cityFilter.value = dom.mapSheetCityFilter.value;
  if (dom.mapSheetDateFilter && dom.dateFilter) dom.dateFilter.value = dom.mapSheetDateFilter.value;
}

function updateLocationChipLabel() {
  if (!dom.locationChipLabel) return;
  const selectedCity = String(dom.cityFilter?.value || "").trim();
  dom.locationChipLabel.textContent = selectedCity || t("hero_location_label");
}

function hasUserLocation() {
  return hasValidUserCoordinates(state.userLocation, { enforceRegion: true });
}

function hasValidEventCoordinates(event) {
  const lat = parseCoordinateValue(
    event?.lat
    ?? event?.latitude
    ?? event?.event_lat
    ?? event?.location_lat
    ?? event?.lat_decimal
    ?? null
  );
  const lng = parseCoordinateValue(
    event?.lng
    ?? event?.longitude
    ?? event?.event_lng
    ?? event?.location_lng
    ?? event?.lng_decimal
    ?? null
  );
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return false;
  return true;
}

function hasAnyRenderableEventCard() {
  return state.filteredEvents.length > 0 || state.allEvents.length > 0;
}

function computeMapFitPadding() {
  const mobile = mapSheetIsMobileViewport();
  const safeBottom = mobile ? 34 : 0;
  const safeTop = mobile ? 20 : 0;
  const sheetPeekHeight = mobile ? 236 : 110;
  return {
    topLeft: [22 + safeTop, 18],
    bottomRight: [sheetPeekHeight + safeBottom + 24, 20]
  };
}

function clampMapCenterToFallbackIfInvalid() {
  if (!map) return;
  const center = map.getCenter();
  if (isCoordinateWithinBounds(center.lat, center.lng)) return;
  mapDebugLog("[Marcha Debug] Map center outside expected region, resetting fallback.", {
    center: { lat: center.lat, lng: center.lng },
    fallback: { lat: DEFAULT_CENTER[0], lng: DEFAULT_CENTER[1], zoom: DEFAULT_ZOOM }
  });
  map.setView(DEFAULT_CENTER, DEFAULT_ZOOM, { animate: false });
}

function getMappableEvents(events) {
  const source = Array.isArray(events) ? events : [];
  return source
    .map((event) => {
      const coordinateMeta = resolveEventCoordinates(event);
      const normalizedEvent = {
        ...event,
        lat: coordinateMeta.lat,
        lng: coordinateMeta.lng
      };
      mapDebugLog("[Marcha Debug] Map event coordinate candidate", {
        id: normalizedEvent.id,
        title: normalizedEvent.name || normalizedEvent.title || "",
        lat: normalizedEvent.lat,
        lng: normalizedEvent.lng,
        rawLat: coordinateMeta.rawLat,
        rawLng: coordinateMeta.rawLng,
        parsedLat: coordinateMeta.lat,
        parsedLng: coordinateMeta.lng,
        latField: coordinateMeta.latField,
        lngField: coordinateMeta.lngField,
        valid: coordinateMeta.valid
      });
      return normalizedEvent;
    })
    .filter((event) => hasValidEventCoordinates(event));
}

function normalizeEventMapCoordinates(event) {
  const coordinateMeta = resolveEventCoordinates(event);
  return {
    ...event,
    lat: coordinateMeta.lat,
    lng: coordinateMeta.lng
  };
}

const mapCoordinateEnrichmentState = {
  attemptedIds: new Set(),
  inFlightById: new Map()
};

function eventGeocodingQuery(event) {
  const direct = String(event?.formatted_address || event?.geocoding_query || "").trim();
  if (direct) return direct;
  return [
    event?.address,
    event?.postal_code,
    event?.city,
    event?.country,
    event?.location_name
  ]
    .map((value) => String(value || "").trim())
    .filter(Boolean)
    .join(", ");
}

function patchEventCoordinatesById(eventId, coordinates) {
  const normalizedId = String(eventId || "").trim();
  if (!normalizedId) return false;
  const lat = Number(coordinates?.lat);
  const lng = Number(coordinates?.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  let updated = false;
  state.allEvents.forEach((event) => {
    if (String(event?.id || "") !== normalizedId) return;
    event.lat = lat;
    event.lng = lng;
    updated = true;
  });
  if (updated) {
    state.allEvents = applyDistanceData(state.allEvents);
  }
  return updated;
}

async function geocodeMissingMapCoordinates(event) {
  if (!event || hasValidEventCoordinates(event)) return null;
  const eventId = String(event.id || "").trim();
  if (!eventId) return null;
  if (mapCoordinateEnrichmentState.inFlightById.has(eventId)) {
    return mapCoordinateEnrichmentState.inFlightById.get(eventId);
  }

  const query = eventGeocodingQuery(event);
  if (!query) {
    mapCoordinateEnrichmentState.attemptedIds.add(eventId);
    return null;
  }

  const provider = GEOCODING_PROVIDERS[GEOCODING_PROVIDER] || geocodeAddressWithNominatim;
  const inFlightPromise = (async () => {
    try {
      const coordinates = await geocodeWithRetry(provider, query);
      if (!coordinates) return null;
      const lat = Number(coordinates.lat);
      const lng = Number(coordinates.lng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
      return {
        lat,
        lng
      };
    } catch (_error) {
      return null;
    } finally {
      mapCoordinateEnrichmentState.attemptedIds.add(eventId);
      mapCoordinateEnrichmentState.inFlightById.delete(eventId);
    }
  })();

  mapCoordinateEnrichmentState.inFlightById.set(eventId, inFlightPromise);
  return inFlightPromise;
}

function enqueueMapCoordinateEnrichment(events) {
  const candidates = (Array.isArray(events) ? events : [])
    .filter((event) => {
      const eventId = String(event?.id || "").trim();
      if (!eventId) return false;
      if (hasValidEventCoordinates(event)) return false;
      if (mapCoordinateEnrichmentState.attemptedIds.has(eventId)) return false;
      if (mapCoordinateEnrichmentState.inFlightById.has(eventId)) return false;
      return Boolean(eventGeocodingQuery(event));
    })
    .slice(0, 6);

  if (!candidates.length) return;

  candidates.forEach((event) => {
    geocodeMissingMapCoordinates(event).then((coordinates) => {
      if (!coordinates) return;
      const updated = patchEventCoordinatesById(event.id, coordinates);
      if (!updated) return;
      applyFilters();
    });
  });
}

function loadStoredUserLocation() {
  try {
    const raw = window.localStorage.getItem(USER_LOCATION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const lat = Number(parsed?.lat);
    const lng = Number(parsed?.lng);
    const timestamp = Number(parsed?.timestamp || 0);
    if (timestamp > 0 && Date.now() - timestamp > USER_LOCATION_CACHE_TTL_MS) {
      window.localStorage.removeItem(USER_LOCATION_STORAGE_KEY);
      return null;
    }
    if (!hasValidUserCoordinates({ lat, lng }, { enforceRegion: true })) return null;
    return { lat, lng };
  } catch (_error) {
    return null;
  }
}

function persistUserLocation(location) {
  if (!hasValidUserCoordinates(location, { enforceRegion: true })) return;
  try {
    window.localStorage.setItem(
      USER_LOCATION_STORAGE_KEY,
      JSON.stringify({
        lat: Number(location.lat),
        lng: Number(location.lng),
        timestamp: Date.now()
      })
    );
  } catch (_error) {
    // Ignore storage errors to keep UX non-blocking.
  }
}

function setUserLocation(nextLocation) {
  if (!hasValidUserCoordinates(nextLocation, { enforceRegion: true })) return;
  state.userLocation = {
    lat: Number(nextLocation.lat),
    lng: Number(nextLocation.lng)
  };
  persistUserLocation(state.userLocation);
}

function readGeolocationPermissionState() {
  if (!navigator?.permissions?.query) return Promise.resolve("unsupported");
  return navigator.permissions
    .query({ name: "geolocation" })
    .then((status) => status?.state || "unsupported")
    .catch(() => "unsupported");
}

function syncLocationPermissionFromNavigator() {
  return readGeolocationPermissionState().then((permissionState) => {
    state.locationPermissionState = permissionState;
    return permissionState;
  });
}

function normalizeRadiusKm(value) {
  const radius = Number(value);
  if (!Number.isFinite(radius)) return DEFAULT_NEARBY_RADIUS_KM;
  if (!NEARBY_RADIUS_OPTIONS.includes(radius)) return DEFAULT_NEARBY_RADIUS_KM;
  return radius;
}

function renderNearbyRadiusButtons() {
  if (!dom.nearbyRadiusGroup) return;
  dom.nearbyRadiusGroup.querySelectorAll("button[data-radius-km]").forEach((button) => {
    const radiusKm = normalizeRadiusKm(button.dataset.radiusKm || "");
    const isActive = radiusKm === state.radiusKm;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function renderNearbyFilterControls() {
  const hasLocation = hasUserLocation();
  if (dom.nearbyToggle) {
    const isActive = state.nearbyOnly && hasLocation;
    dom.nearbyToggle.classList.toggle("is-active", isActive);
    dom.nearbyToggle.classList.toggle("is-pending-location", !hasLocation);
    dom.nearbyToggle.setAttribute("aria-pressed", String(isActive));
  }
  const showRadiusControls = state.nearbyOnly && hasLocation;
  if (dom.nearbyRadiusWrap) {
    dom.nearbyRadiusWrap.hidden = !showRadiusControls;
    dom.nearbyRadiusWrap.setAttribute("aria-hidden", String(!showRadiusControls));
  }
  if (dom.nearbyHint) {
    const showHint = !hasLocation && state.nearbyHintVisible;
    dom.nearbyHint.hidden = !showHint;
    dom.nearbyHint.setAttribute("aria-hidden", String(!showHint));
  }
  renderNearbyRadiusButtons();
}

function setNearbyFilterState({ nearbyOnly = state.nearbyOnly, radiusKm = state.radiusKm, showHint = state.nearbyHintVisible } = {}) {
  state.nearbyOnly = Boolean(nearbyOnly);
  state.radiusKm = normalizeRadiusKm(radiusKm);
  state.nearbyHintVisible = Boolean(showHint);
  renderNearbyFilterControls();
}

function toRadians(value) {
  return (value * Math.PI) / 180;
}

function getDistanceKm(lat1, lng1, lat2, lng2) {
  const points = [lat1, lng1, lat2, lng2].map((value) => Number(value));
  if (points.some((value) => !Number.isFinite(value))) return null;
  const [safeLat1, safeLng1, safeLat2, safeLng2] = points;
  const dLat = toRadians(safeLat2 - safeLat1);
  const dLng = toRadians(safeLng2 - safeLng1);
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(toRadians(safeLat1)) * Math.cos(toRadians(safeLat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

function formatDistanceLabel(distanceKm) {
  if (!Number.isFinite(distanceKm)) return "";
  if (distanceKm < 1) return `📍 ${t("distance_under_1km")}`;
  return `📍 ${t("distance_km_away", { distance: distanceKm.toFixed(1) })}`;
}

function formatDistanceLabelShort(distanceKm) {
  if (!Number.isFinite(distanceKm)) return "";
  if (distanceKm < 1) return t("distance_under_1km");
  return t("distance_km_away", { distance: distanceKm.toFixed(1) });
}

function withDistanceForEvent(event) {
  const hasEventCoordinates = Number.isFinite(event?.lat) && Number.isFinite(event?.lng);
  const hasUserCoordinates = Number.isFinite(state.userLocation?.lat) && Number.isFinite(state.userLocation?.lng);
  if (!hasEventCoordinates || !hasUserCoordinates) {
    return {
      ...event,
      distance_km: null
    };
  }
  return {
    ...event,
    distance_km: getDistanceKm(state.userLocation.lat, state.userLocation.lng, event.lat, event.lng)
  };
}

function applyDistanceData(events) {
  return events.map((event) => withDistanceForEvent(event));
}

async function ensureUserLocation() {
  if (hasUserLocation()) return true;
  const nextLocation = await requestUserLocation();
  if (!nextLocation) return false;
  setUserLocation(nextLocation);
  state.allEvents = applyDistanceData(state.allEvents);
  return true;
}

function requestUserLocation() {
  if (locationRequestInFlightPromise) return locationRequestInFlightPromise;
  locationRequestInFlightPromise = syncLocationPermissionFromNavigator()
    .then((permissionState) => {
      if (permissionState === "denied") return null;
      if (permissionState === "granted") {
        // Reuse persisted coordinates instead of triggering a new lookup.
        return loadStoredUserLocation();
      }
      if (permissionState !== "prompt" && permissionState !== "unsupported") {
        return null;
      }
      if (!navigator?.geolocation?.getCurrentPosition) return null;
      return new Promise((resolve) => {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const lat = Number(position?.coords?.latitude);
            const lng = Number(position?.coords?.longitude);
            if (!hasValidUserCoordinates({ lat, lng }, { enforceRegion: true })) {
              resolve(null);
              return;
            }
            resolve({ lat, lng });
          },
          () => resolve(null),
          {
            enableHighAccuracy: false,
            timeout: 8000,
            maximumAge: 300000
          }
        );
      });
    })
    .then((location) => {
      if (location) setUserLocation(location);
      return location;
    })
    .finally(() => {
      locationRequestInFlightPromise = null;
    });
  return locationRequestInFlightPromise;
}

async function primeUserLocationOnAppLoad() {
  const storedLocation = loadStoredUserLocation();
  if (storedLocation) {
    state.userLocation = storedLocation;
  }

  // Keep permission state in sync, but avoid requesting geolocation on startup.
  await syncLocationPermissionFromNavigator();
}

function enrichDistanceSlots() {
  if (!dom.eventDetails) return;
  const hasUserLocation = Number.isFinite(state.userLocation?.lat) && Number.isFinite(state.userLocation?.lng);
  dom.eventDetails.querySelectorAll("[data-distance-slot]").forEach((slot) => {
    const lat = Number(slot.getAttribute("data-lat"));
    const lng = Number(slot.getAttribute("data-lng"));
    if (!hasUserLocation || !Number.isFinite(lat) || !Number.isFinite(lng)) {
      slot.textContent = "";
      return;
    }
    const distanceKm = getDistanceKm(state.userLocation.lat, state.userLocation.lng, lat, lng);
    slot.textContent = distanceKm === null ? "" : formatDistanceLabel(distanceKm);
  });
}

function eventMatchesGenres(event, activeGenresLower) {
  if (!activeGenresLower.size) return true;
  const eventGenresLower = splitGenres(event.genre).map((genre) => genre.toLowerCase());
  return eventGenresLower.some((genre) => activeGenresLower.has(genre));
}

function compareEventDateOrder(a, b) {
  const timestampA = eventTimestamp(a);
  const timestampB = eventTimestamp(b);
  const hasDateA = Number.isFinite(timestampA);
  const hasDateB = Number.isFinite(timestampB);
  if (hasDateA && !hasDateB) return -1;
  if (!hasDateA && hasDateB) return 1;
  if (!hasDateA && !hasDateB) return 0;
  if (timestampA !== timestampB) return timestampA - timestampB;
  return 0;
}

function compareDistanceOrder(a, b) {
  const hasDistanceA = Number.isFinite(a?.distance_km);
  const hasDistanceB = Number.isFinite(b?.distance_km);
  if (hasDistanceA && hasDistanceB && a.distance_km !== b.distance_km) return a.distance_km - b.distance_km;
  if (hasDistanceA && !hasDistanceB) return -1;
  if (!hasDistanceA && hasDistanceB) return 1;
  return 0;
}

function applyDiscoverySort(events) {
  const entries = [...events];
  const hasCoordinates = hasUserLocation();
  if (state.nearbyOnly && hasCoordinates) {
    return entries.sort((a, b) => {
      const distanceOrder = compareDistanceOrder(a, b);
      if (distanceOrder !== 0) return distanceOrder;
      return compareEventDateOrder(a, b);
    });
  }
  return entries.sort((a, b) => {
    const dateOrder = compareEventDateOrder(a, b);
    if (dateOrder !== 0) return dateOrder;
    if (hasCoordinates) return compareDistanceOrder(a, b);
    return 0;
  });
}

function updateMapSheetSortControls() {
  if (dom.mapSheetSortNearby) {
    dom.mapSheetSortNearby.classList.toggle("is-active", state.discoverySort === "nearby");
  }
  if (dom.mapSheetSortSoonest) {
    dom.mapSheetSortSoonest.classList.toggle("is-active", state.discoverySort === "soonest");
  }
}

function applyFilters() {
  const filters = getActiveFilters();
  enqueueMapCoordinateEnrichment(state.allEvents);
  const filtered = state.allEvents.filter((event) => {
    const haystack = eventSearchText(event);
    const eventDate = parseIsoDate(event.event_date || "");
    if (filters.city && event.city !== filters.city) return false;
    if (filters.dateRange.start && filters.dateRange.end) {
      if (!eventDate || eventDate < filters.dateRange.start || eventDate > filters.dateRange.end) {
        return false;
      }
    }
    if (!eventMatchesGenres(event, filters.genres)) return false;
    if (filters.quickKeywords.length) {
      const hasQuickMatch = filters.quickKeywords.some((keyword) => haystack.includes(keyword));
      if (!hasQuickMatch) return false;
    }
    if (filters.search && !haystack.includes(filters.search)) return false;
    if (state.savedOnly && !isFavoriteEvent(event.id)) return false;
    if (filters.nearbyOnly) {
      if (!Number.isFinite(event.distance_km)) return false;
      if (event.distance_km > filters.radiusKm) return false;
    }
    return true;
  });
  state.filteredEvents = applyDiscoverySort(filtered);

  if (state.selectedEventId && !state.filteredEvents.some((event) => event.id === state.selectedEventId)) {
    state.selectedEventId = null;
    renderEventDetails(null);
  }

  renderEventList();
  renderMapMarkers();
  renderFeaturedEvents();
  if (!state.selectedEventId && state.filteredEvents.length) {
    selectEvent(state.filteredEvents[0], "auto");
  }
  updateMapSheetSortControls();
  updateMapBottomSheetMeta();
  if (!state.filteredEvents.length && state.viewMode === "map") {
    renderMapSheetEmptyState();
  }
  const totalCount = state.allEvents.length;
  if (totalCount === 0) {
    setStatus(t("status_no_data"), "warning");
  } else if (hasActiveDiscoveryFilters(filters) && state.filteredEvents.length < totalCount) {
    setStatus(
      t("status_filtered", { shown: state.filteredEvents.length, total: totalCount }),
      state.filteredEvents.length ? sourceTone() : "warning"
    );
  } else {
    setStatus(t("result_count", { count: state.filteredEvents.length }), sourceTone());
  }
  updateLocationChipLabel();
  enrichDistanceSlots();
  updateUrlFromFilters();
  updateResetButtonVisibility();
}

function eventTimestamp(event) {
  const date = String(event.event_date || "").trim();
  const time = String(event.event_time || "23:59").trim();
  if (!date) return Number.POSITIVE_INFINITY;
  const iso = `${date}T${time}`;
  const parsed = new Date(iso).getTime();
  return Number.isFinite(parsed) ? parsed : Number.POSITIVE_INFINITY;
}

/** HH:MM from event_time / end_time (wall clock); invalid → null */
function parsePublicListingTimeParts(rawTime) {
  const s = String(rawTime || "").trim();
  if (!s) return null;
  const m = s.match(/^(\d{1,2}):(\d{2})/);
  if (!m) return null;
  const hour = Math.min(23, Math.max(0, Number(m[1]) || 0));
  const minute = Math.min(59, Math.max(0, Number(m[2]) || 0));
  return { hour, minute };
}

/**
 * Latest instant the event is still shown on the public map/list.
 * — end_time if parseable (end before/at start = next day, e.g. 22:00–03:00),
 *   else "open end": visible until end of the event day (0:00).
 */
function publicListingEndMs(event, referenceDate = null) {
  const dateRaw = String(event?.event_date || event?.occurrence_date || "").trim();
  if (!dateRaw) return null;
  const day = parseIsoDate(dateRaw);
  if (!day) return null;
  const endWall = parsePublicListingTimeParts(event?.end_time);
  const startWall = parsePublicListingTimeParts(event?.event_time);
  const d = new Date(day);
  if (endWall) {
    const endMinutes = endWall.hour * 60 + endWall.minute;
    const startMinutes = startWall ? startWall.hour * 60 + startWall.minute : -1;
    if (endMinutes <= startMinutes) d.setDate(d.getDate() + 1);
    d.setHours(endWall.hour, endWall.minute, 59, 999);
    return d.getTime();
  }
  // Open End (kein Ende angegeben): sichtbar bis 0:00 Uhr am Ende des Eventtags.
  d.setHours(23, 59, 59, 999);
  return d.getTime();
}

function isHiddenFromPublicListing(event, now = new Date()) {
  const end = publicListingEndMs(event);
  if (end === null) return true;
  return now.getTime() > end;
}

function parseIsoDate(value) {
  const raw = String(value || "").trim();
  if (!raw) return null;
  const parsed = new Date(`${raw}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return null;
  parsed.setHours(0, 0, 0, 0);
  return parsed;
}

function isPublicRecurringEvent(event) {
  const type = normalizeRecurrenceType(event?.recurrence_type || RECURRENCE_TYPE_NONE);
  return type === RECURRENCE_TYPE_WEEKLY || type === RECURRENCE_TYPE_MONTHLY;
}

function applyPublicEventWallTime(dayDate, event) {
  const wall = parsePublicListingTimeParts(event?.event_time || "0:00");
  const d = new Date(dayDate);
  if (wall) d.setHours(wall.hour, wall.minute, 0, 0);
  else d.setHours(23, 59, 59, 999);
  return d;
}

/**
 * Next future occurrence for a recurring series (weekly/monthly).
 * Ignores a stale event_date when recurrence is still active.
 */
function getNextRecurringOccurrence(event, now = new Date()) {
  const type = normalizeRecurrenceType(event?.recurrence_type || RECURRENCE_TYPE_NONE);
  if (type === RECURRENCE_TYPE_NONE) return null;

  const startDate = parseIsoDate(event.recurrence_start_date || event.event_date);
  if (!startDate) return null;

  const endDate = parseIsoDate(event.recurrence_end_date);
  if (endDate) endDate.setHours(23, 59, 59, 999);

  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  if (endDate && endDate < today) return null;

  if (type === RECURRENCE_TYPE_WEEKLY) {
    const targetWeekday = normalizeWeekdayValue(event.recurrence_weekday);
    if (targetWeekday === null) return null;
    let candidate = resolveWeeklyOccurrenceDate(startDate > today ? startDate : today, targetWeekday);
    for (let i = 0; i < 520; i += 1) {
      if (endDate && candidate > endDate) return null;
      if (candidate >= startDate) {
        const withTime = applyPublicEventWallTime(candidate, event);
        if (withTime > now) return withTime;
      }
      candidate = new Date(candidate);
      candidate.setDate(candidate.getDate() + 7);
      candidate.setHours(0, 0, 0, 0);
    }
    return null;
  }

  if (type === RECURRENCE_TYPE_MONTHLY) {
    const dayOfMonth = normalizeDayOfMonthValue(event.recurrence_day_of_month);
    if (dayOfMonth === null) return null;
    let cursor = new Date(today.getFullYear(), today.getMonth(), 1);
    if (startDate > today) cursor = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
    for (let i = 0; i < 36; i += 1) {
      const occ = resolveMonthlyOccurrenceDate(cursor, dayOfMonth);
      if (occ && occ >= startDate && (!endDate || occ <= endDate)) {
        const withTime = applyPublicEventWallTime(occ, event);
        if (withTime > now) return withTime;
      }
      cursor.setMonth(cursor.getMonth() + 1);
    }
    return null;
  }

  return null;
}

function isRecurringSeriesPast(event, now = new Date()) {
  return getNextRecurringOccurrence(event, now) === null;
}

function formatIsoDate(dateValue) {
  const year = dateValue.getFullYear();
  const month = String(dateValue.getMonth() + 1).padStart(2, "0");
  const day = String(dateValue.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function appendOneTimeOccurrence(list, event) {
  if (isPublicRecurringEvent(event)) {
    const next = getNextRecurringOccurrence(event);
    console.log("recurring visibility check", {
      eventId: event?.id,
      recurrence_type: event?.recurrence_type,
      nextOccurrence: next ? next.toISOString() : null,
      treatedAs: next ? "active" : "archive",
      context: "public-expand"
    });
    return;
  }
  if (isHiddenFromPublicListing(event)) return;
  list.push({
    ...event,
    parent_event_id: event.parent_event_id || event.id,
    occurrence_date: event.event_date,
    occurrence_index: Number(event.occurrence_index || 0),
    is_recurring_occurrence: Boolean(event.is_recurring_occurrence)
  });
}

function resolveWeeklyOccurrenceDate(cursorDate, targetWeekday) {
  const occurrence = new Date(cursorDate);
  const delta = (targetWeekday - occurrence.getDay() + 7) % 7;
  occurrence.setDate(occurrence.getDate() + delta);
  occurrence.setHours(0, 0, 0, 0);
  return occurrence;
}

function resolveMonthlyOccurrenceDate(cursorDate, dayOfMonth) {
  const year = cursorDate.getFullYear();
  const month = cursorDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  if (dayOfMonth > daysInMonth) return null;
  const occurrence = new Date(year, month, dayOfMonth);
  occurrence.setHours(0, 0, 0, 0);
  return occurrence;
}

function buildRecurringOccurrences(event) {
  const type = normalizeRecurrenceType(event.recurrence_type);
  if (type === RECURRENCE_TYPE_NONE) {
    const list = [];
    appendOneTimeOccurrence(list, event);
    return list;
  }

  if (isRecurringSeriesPast(event)) {
    console.log("recurring visibility check", {
      eventId: event?.id,
      recurrence_type: event?.recurrence_type,
      nextOccurrence: null,
      treatedAs: "archive",
      context: "public-buildRecurringOccurrences"
    });
    return [];
  }

  const startDate = parseIsoDate(event.recurrence_start_date || event.event_date);
  if (!startDate) return [];
  const endDate = parseIsoDate(event.recurrence_end_date);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const horizon = new Date(now);
  horizon.setDate(horizon.getDate() + RECURRENCE_OCCURRENCE_HORIZON_DAYS);
  const cursorStart = startDate > now ? startDate : now;
  const upperBound = endDate && endDate < horizon ? endDate : horizon;
  if (cursorStart > upperBound) return [];

  const occurrences = [];
  const maxOccurrences = RECURRENCE_MAX_OCCURRENCES_PER_EVENT;
  let occurrenceIndex = 0;
  let cursor = new Date(cursorStart);
  cursor.setHours(0, 0, 0, 0);

  if (type === RECURRENCE_TYPE_WEEKLY) {
    const targetWeekday = normalizeWeekdayValue(event.recurrence_weekday);
    if (targetWeekday === null) return [];
    let next = resolveWeeklyOccurrenceDate(cursor, targetWeekday);
    while (next <= upperBound && occurrences.length < maxOccurrences) {
      if (next >= startDate) {
        const occurrenceDate = formatIsoDate(next);
        const nextEvent = {
          ...event,
          id: `${event.id}::${occurrenceDate}`,
          parent_event_id: event.id,
          event_date: occurrenceDate,
          occurrence_date: occurrenceDate,
          occurrence_index: occurrenceIndex,
          is_recurring_occurrence: true
        };
        if (!isHiddenFromPublicListing(nextEvent)) occurrences.push(nextEvent);
        occurrenceIndex += 1;
      }
      next.setDate(next.getDate() + 7);
      next.setHours(0, 0, 0, 0);
    }
    return occurrences;
  }

  if (type === RECURRENCE_TYPE_MONTHLY) {
    const dayOfMonth = normalizeDayOfMonthValue(event.recurrence_day_of_month);
    if (dayOfMonth === null) return [];
    cursor = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    cursor.setHours(0, 0, 0, 0);
    while (cursor <= upperBound && occurrences.length < maxOccurrences) {
      const occurrenceDateObj = resolveMonthlyOccurrenceDate(cursor, dayOfMonth);
      if (occurrenceDateObj && occurrenceDateObj >= startDate && occurrenceDateObj <= upperBound) {
        const occurrenceDate = formatIsoDate(occurrenceDateObj);
        const nextEvent = {
          ...event,
          id: `${event.id}::${occurrenceDate}`,
          parent_event_id: event.id,
          event_date: occurrenceDate,
          occurrence_date: occurrenceDate,
          occurrence_index: occurrenceIndex,
          is_recurring_occurrence: true
        };
        if (!isHiddenFromPublicListing(nextEvent)) occurrences.push(nextEvent);
        occurrenceIndex += 1;
      }
      cursor.setMonth(cursor.getMonth() + 1, 1);
      cursor.setHours(0, 0, 0, 0);
    }
    return occurrences;
  }

  return [];
}

function expandRecurringEvents(rawEvents) {
  const expanded = [];
  rawEvents.forEach((event) => {
    const occurrences = buildRecurringOccurrences(event);
    if (!occurrences.length) return;
    occurrences.forEach((occurrence) => expanded.push(occurrence));
  });
  return expanded;
}

function pickFeaturedEvents() {
  const searchQuery = currentSearchQuery();
  let source = state.filteredEvents.length ? state.filteredEvents : state.allEvents;
  if (searchQuery) {
    const searchMatches = state.allEvents.filter((event) => eventSearchText(event).includes(searchQuery));
    source = searchMatches.length ? searchMatches : source;
  }
  if (!source.length && state.allEvents.length) source = state.allEvents;
  return [...source]
    .sort((a, b) => {
      const imageWeightA = a.image_url ? 0 : 1;
      const imageWeightB = b.image_url ? 0 : 1;
      if (imageWeightA !== imageWeightB) return imageWeightA - imageWeightB;
      return eventTimestamp(a) - eventTimestamp(b);
    })
    .slice(0, 6);
}

function getEventVibeBadges(event) {
  const badges = [];
  const eventDate = parseIsoDate(event?.event_date);
  if (eventDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (eventDate.getTime() === today.getTime()) {
      badges.push(t("badge_tonight"));
    }
  }

  const timestamp = eventTimestamp(event);
  if (Number.isFinite(timestamp)) {
    const timeDistanceMs = Math.abs(timestamp - Date.now());
    if (timeDistanceMs <= 2 * 60 * 60 * 1000) {
      badges.unshift(t("badge_now"));
    }
  }

  const popularitySignal = Boolean(event?.image_url) || splitGenres(event?.genre).length > 1;
  if (popularitySignal) {
    badges.push(t("badge_popular"));
  }

  return [...new Set(badges)].slice(0, 2);
}

function renderEventVibeBadges(event, className) {
  const badges = getEventVibeBadges(event);
  if (!badges.length) return "";
  return badges.map((badge) => `<span class="${className}">${badge}</span>`).join("");
}

function formatHeroTodayCountLabel(count) {
  const safeCount = Number.isFinite(Number(count)) ? Math.max(0, Number(count)) : 0;
  const title = t("featured_title");
  if (state.lang === "en") {
    return `${title} ${safeCount} events`;
  }
  if (state.lang === "es") {
    return `${title} ${safeCount} eventos`;
  }
  return `${title} ${safeCount} Events`;
}

function createFeaturedCard(event) {
  const card = document.createElement("article");
  card.className = "featured-card";
  const navigationUrl = buildNavigationUrl(event);
  const eventTitle = getEventTitle(event);
  const eventArtist = getEventArtist(event);
  const eventVenue = getEventVenue(event);
  const eventCategory = getEventCategory(event);
  const genre = splitGenres(eventCategory)[0] || eventCategory || "-";
  const locationLine = [eventVenue, event.city]
    .map((value) => String(value || "").trim())
    .filter(Boolean)
    .join(" · ");
  const dateTimeLine = [formatDate(event.event_date, true), event.event_time || t("details_time_fallback")]
    .filter(Boolean)
    .join(" • ");
  const featuredArtistLine = eventArtist
    ? `<p class="featured-card__artist">🎤 ${eventArtist}</p>`
    : "";
  const vibeBadges = renderEventVibeBadges(event, "featured-card__micro-tag");
  card.innerHTML = `
    <div class="featured-card__media">
      ${
        event.image_url
          ? `<img class="featured-card__image" src="${event.image_url}" alt="${eventTitle}" loading="lazy">`
          : `<div class="featured-card__image-fallback" aria-hidden="true"><span>${iconForGenre(genre)}</span></div>`
      }
      <div class="featured-card__shade"></div>
      ${vibeBadges ? `<div class="featured-card__micro-tags">${vibeBadges}</div>` : ""}
      <div class="featured-card__content">
        <span class="featured-card__badge">${genre}</span>
        <h3>${eventTitle}</h3>
        ${featuredArtistLine}
        <p class="featured-card__meta">📍 ${locationLine || "-"}</p>
        <p class="featured-card__meta">${dateTimeLine}</p>
        <div class="featured-card__actions">
          <button type="button" class="button-secondary button-secondary--primary" data-action="featured-open">${t("featured_open")}</button>
          <button type="button" class="button-secondary" data-action="featured-navigate" ${navigationUrl ? "" : "disabled"}>${t("details_navigate")}</button>
        </div>
      </div>
    </div>
  `;

  card.addEventListener("click", (clickEvent) => {
    const target = clickEvent.target instanceof Element ? clickEvent.target : null;
    const navigateButton = target?.closest("button[data-action='featured-navigate']");
    const openButton = target?.closest("button[data-action='featured-open']");
    if (navigateButton) {
      clickEvent.preventDefault();
      clickEvent.stopPropagation();
      openNavigationForEvent(event);
      return;
    }

    selectEvent(event, "featured");
    if (openButton) {
      setViewMode("list", { scroll: true });
      return;
    }
    setViewMode("map", { scroll: true });
  });

  return card;
}

function renderFeaturedEvents() {
  if (!dom.heroTodayCountLabel) return;
  const featuredEvents = pickFeaturedEvents();
  dom.heroTodayCountLabel.textContent = formatHeroTodayCountLabel(featuredEvents.length);
}

function mapSheetIsAvailable() {
  return Boolean(dom.mapBottomSheet && dom.mapSection);
}

function mapSheetIsMobileViewport() {
  return window.matchMedia("(max-width: 780px)").matches;
}

function updateMapSheetEnabledFlag() {
  state.mapSheet.enabled = mapSheetIsAvailable() && state.viewMode === "map" && mapSheetIsMobileViewport();
}

function clampNumber(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function mapSheetStateIndex(sheetState) {
  return Math.max(0, MAP_SHEET_STATE_ORDER.indexOf(sheetState));
}

function mapSheetOffsetYByState(sheetState) {
  if (sheetState === "peek") return -96;
  if (sheetState === "full") return 0;
  return -140;
}

function flyToEventWithMapSheetOffset(event, zoom = 13) {
  if (!map || !event || !Number.isFinite(event.lat) || !Number.isFinite(event.lng)) return;
  if (!(state.viewMode === "map" && mapSheetIsAvailable() && mapSheetIsMobileViewport())) {
    map.flyTo([event.lat, event.lng], zoom, { duration: 0.6 });
    return;
  }

  const offsetY = mapSheetOffsetYByState(state.mapSheet.state);
  const targetPoint = map.project([event.lat, event.lng], map.getZoom()).add([0, offsetY]);
  const targetLatLng = map.unproject(targetPoint, map.getZoom());
  map.flyTo(targetLatLng, zoom, { duration: 0.6 });
}

function getNextMapSheetState(sheetState, direction) {
  const index = mapSheetStateIndex(sheetState);
  const nextIndex = clampNumber(index + direction, 0, MAP_SHEET_STATE_ORDER.length - 1);
  return MAP_SHEET_STATE_ORDER[nextIndex];
}

function getNearestMapSheetStateFromTop(currentTop) {
  const entries = Object.entries(state.mapSheet.snapPx);
  const [closestState] = entries.reduce(
    (best, [sheetState, top]) => {
      const distance = Math.abs(currentTop - top);
      if (distance < best.distance) return { state: sheetState, distance };
      return best;
    },
    { state: MAP_SHEET_DEFAULT_STATE, distance: Number.POSITIVE_INFINITY }
  );
  return closestState || MAP_SHEET_DEFAULT_STATE;
}

function computeMapBottomSheetSnapHeights() {
  if (!mapSheetIsAvailable()) return;
  const viewportHeight = window.innerHeight || 844;
  const mapHeight = dom.mapSection.clientHeight || 430;
  const mobileViewport = mapSheetIsMobileViewport();
  const safeTop = mobileViewport ? 47 : 0;
  const safeBottom = mobileViewport ? 34 : 0;
  const mobileBottomNavHeight = mobileViewport ? 66 : 0;
  const shellBottomOffset = mobileViewport ? mobileBottomNavHeight + safeBottom + 10 : 10;
  const fullTop = mobileViewport ? Math.max(safeTop + 6, Math.round(viewportHeight * 0.11)) : safeTop + 8;
  const halfTop = mobileViewport ? Math.round(viewportHeight * 0.34) : Math.round(viewportHeight * 0.46);
  const peekHeightTarget = mobileViewport ? 248 : 156;
  const peekTop = Math.max(fullTop + 96, viewportHeight - (peekHeightTarget + shellBottomOffset));

  state.mapSheet.snapPx = {
    full: fullTop,
    half: halfTop,
    peek: peekTop
  };

  const topToSheetHeight = (topPx) =>
    clampNumber(viewportHeight - topPx, mobileViewport ? 180 : 120, Math.max(150, mapHeight - 8));
  const fullHeight = topToSheetHeight(fullTop);
  const halfHeight = topToSheetHeight(halfTop);
  const peekHeight = topToSheetHeight(peekTop);

  dom.mapBottomSheet.style.setProperty("--sheet-max-h-full", `${fullHeight}px`);
  dom.mapBottomSheet.style.setProperty("--sheet-max-h-half", `${halfHeight}px`);
  dom.mapBottomSheet.style.setProperty("--sheet-max-h-peek", `${peekHeight}px`);
}

function setMapBottomSheetState(nextState, { animate = true } = {}) {
  if (!mapSheetIsAvailable()) return;
  const normalizedState = MAP_SHEET_STATE_ORDER.includes(nextState) ? nextState : MAP_SHEET_DEFAULT_STATE;
  const previousState = state.mapSheet.state;
  state.mapSheet.state = normalizedState;
  if (!animate) dom.mapBottomSheet.classList.add("is-dragging");
  dom.mapBottomSheet.dataset.sheetState = normalizedState;
  dom.mapBottomSheet.setAttribute("aria-expanded", normalizedState === "full" ? "true" : "false");
  dom.mapBottomSheet.style.transform = "translateY(0)";
  dom.mapBottomSheet.classList.toggle("is-detail-view", normalizedState === "full" && Boolean(state.selectedEventId));
  state.mapSheet.currentTop = state.mapSheet.snapPx[normalizedState] || state.mapSheet.snapPx.half || 0;
  if (previousState !== normalizedState && animate) {
    pulseHaptic(8);
    dom.mapBottomSheet.classList.add("is-snapping");
    if (state.mapSheet.snapVisualTimer) window.clearTimeout(state.mapSheet.snapVisualTimer);
    state.mapSheet.snapVisualTimer = window.setTimeout(() => {
      dom.mapBottomSheet.classList.remove("is-snapping");
      state.mapSheet.snapVisualTimer = null;
    }, SHEET_SNAP_VISUAL_MS);
  }
  if (!animate) {
    window.requestAnimationFrame(() => dom.mapBottomSheet.classList.remove("is-dragging"));
  }
  if (state.viewMode === "map") {
    window.setTimeout(() => map?.invalidateSize(), animate ? 140 : 40);
  }
}

function formatMapBottomSheetCountLabel() {
  const total = Math.max(0, Number(state.filteredEvents.length) || 0);
  const selected = state.selectedEventId ? 1 : 0;
  if (selected) return t("sheet_count_selected", { count: selected });
  if (total === 0) return t("sheet_count_total_zero");
  return t("sheet_count_total", { count: total });
}

function updateMapBottomSheetMeta() {
  if (!dom.mapBottomSheetCount) return;
  dom.mapBottomSheetCount.classList.remove("is-updated");
  window.requestAnimationFrame(() => dom.mapBottomSheetCount.classList.add("is-updated"));
  dom.mapBottomSheetCount.textContent = formatMapBottomSheetCountLabel();
  dom.mapBottomSheetCount.dataset.scope = state.selectedEventId ? "selected" : "total";
}

function setMapSearchAreaCtaLoading(isLoading) {
  if (!dom.mapSearchAreaCta) return;
  state.mapSearchArea.loading = Boolean(isLoading);
  dom.mapSearchAreaCta.disabled = state.mapSearchArea.loading;
  dom.mapSearchAreaCta.classList.toggle("is-loading", state.mapSearchArea.loading);
  dom.mapSearchAreaCta.textContent = state.mapSearchArea.loading
    ? t("map_search_loading")
    : t("map_search_area");
}

function showMapSearchAreaCta(visible) {
  if (!dom.mapSearchAreaCta) return;
  state.mapSearchArea.visible = Boolean(visible);
  const cta = dom.mapSearchAreaCta;
  if (state.mapSearchArea.hideTimer) {
    window.clearTimeout(state.mapSearchArea.hideTimer);
    state.mapSearchArea.hideTimer = null;
  }

  if (state.mapSearchArea.visible) {
    cta.hidden = false;
    window.requestAnimationFrame(() => cta.classList.add("is-visible"));
    return;
  }

  cta.classList.remove("is-visible");
  state.mapSearchArea.hideTimer = window.setTimeout(() => {
    if (!state.mapSearchArea.visible) cta.hidden = true;
    state.mapSearchArea.hideTimer = null;
  }, 180);
}

function clearMapSearchAreaPendingState() {
  state.mapSearchArea.pendingViewportChange = false;
  showMapSearchAreaCta(false);
}

function shouldShowMapSearchAreaCta(nextCenter, nextZoom) {
  if (!nextCenter || !Number.isFinite(nextCenter.lat) || !Number.isFinite(nextCenter.lng)) return false;
  const previousCenter = state.mapSearchArea.lastCenter;
  const previousZoom = state.mapSearchArea.lastZoom;
  if (!previousCenter || !Number.isFinite(previousCenter.lat) || !Number.isFinite(previousCenter.lng)) return false;
  if (!Number.isFinite(previousZoom)) return false;

  const zoomChanged = Math.abs(nextZoom - previousZoom) >= 1;
  if (zoomChanged) return true;

  const bounds = map?.getBounds?.();
  const latSpan = Math.abs((bounds?.getNorth?.() || nextCenter.lat) - (bounds?.getSouth?.() || nextCenter.lat));
  const lngSpan = Math.abs((bounds?.getEast?.() || nextCenter.lng) - (bounds?.getWest?.() || nextCenter.lng));
  const latThreshold = Math.max(0.004, latSpan * MAP_SEARCH_AREA_MOVE_THRESHOLD_RATIO);
  const lngThreshold = Math.max(0.004, lngSpan * MAP_SEARCH_AREA_MOVE_THRESHOLD_RATIO);
  const latDelta = Math.abs(nextCenter.lat - previousCenter.lat);
  const lngDelta = Math.abs(nextCenter.lng - previousCenter.lng);
  return latDelta > latThreshold || lngDelta > lngThreshold;
}

function refreshMapSearchAreaBaseline() {
  if (!map) return;
  const center = map.getCenter();
  state.mapSearchArea.lastCenter = { lat: center.lat, lng: center.lng };
  state.mapSearchArea.lastZoom = map.getZoom();
}

function rememberCurrentMapViewport() {
  refreshMapSearchAreaBaseline();
}

function refreshEventsForVisibleMapBounds() {
  if (!map) return;
  state.mapSearchArea.pendingViewportChange = false;
  setMapSearchAreaCtaLoading(true);
  window.setTimeout(() => {
    try {
      applyFilters();
      refreshMapSearchAreaBaseline();
      showMapSearchAreaCta(false);
    } finally {
      setMapSearchAreaCtaLoading(false);
    }
  }, 80);
}

function handleMapViewportChanged() {
  if (!map || state.viewMode !== "map") return;
  if (state.mapSearchArea.loading) return;
  const nextCenter = map.getCenter();
  const nextZoom = map.getZoom();
  const shouldShow = shouldShowMapSearchAreaCta(nextCenter, nextZoom);
  state.mapSearchArea.pendingViewportChange = shouldShow;
  showMapSearchAreaCta(shouldShow);
}

function updateMapBottomSheetLayout() {
  if (!mapSheetIsAvailable()) return;
  updateMapSheetEnabledFlag();
  computeMapBottomSheetSnapHeights();
  setMapBottomSheetState(state.viewMode === "map" ? state.mapSheet.state : "peek", { animate: false });
}

function bindMapBottomSheetDrag() {
  if (!dom.mapBottomSheetHandle || !dom.mapBottomSheet) return;

  let dragActive = false;
  let startY = 0;
  let startTime = 0;
  let totalDeltaY = 0;

  const onPointerMove = (event) => {
    if (!dragActive || !state.mapSheet.enabled) return;
    const deltaY = event.clientY - startY;
    totalDeltaY = deltaY;
    const damped = clampNumber(deltaY, -90, 180);
    dom.mapBottomSheet.style.transform = `translateY(${damped}px)`;
  };

  const onPointerUp = (event) => {
    if (!dragActive) return;
    dragActive = false;
    dom.mapBottomSheet.classList.remove("is-dragging");

    const elapsedMs = Math.max(1, performance.now() - startTime);
    const velocityY = totalDeltaY / elapsedMs;
    const absoluteDelta = Math.abs(totalDeltaY);
    const absoluteVelocity = Math.abs(velocityY);
    const currentState = state.mapSheet.state;
    const direction = totalDeltaY > 0 ? 1 : -1;
    let nextState = currentState;

    if (absoluteVelocity > MAP_SHEET_VELOCITY_THRESHOLD) {
      nextState = getNextMapSheetState(currentState, direction);
    } else if (absoluteDelta > MAP_SHEET_DRAG_THRESHOLD) {
      nextState = getNextMapSheetState(currentState, direction);
    } else {
      const baseTop = state.mapSheet.snapPx[currentState] || state.mapSheet.snapPx.half;
      nextState = getNearestMapSheetStateFromTop(baseTop + totalDeltaY);
    }

    setMapBottomSheetState(nextState);
    totalDeltaY = 0;
    dom.mapBottomSheet.style.transform = "translateY(0)";
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
    window.removeEventListener("pointercancel", onPointerUp);
    if (event.pointerId !== undefined && dom.mapBottomSheetHandle.hasPointerCapture?.(event.pointerId)) {
      dom.mapBottomSheetHandle.releasePointerCapture(event.pointerId);
    }
  };

  dom.mapBottomSheetHandle.addEventListener("pointerdown", (event) => {
    if (!state.mapSheet.enabled) return;
    dragActive = true;
    startY = event.clientY;
    totalDeltaY = 0;
    startTime = performance.now();
    dom.mapBottomSheet.classList.add("is-dragging");
    dom.mapBottomSheetHandle.setPointerCapture?.(event.pointerId);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
  });
}

function setViewMode(nextMode, { scroll = false } = {}) {
  const resolvedMode = nextMode === "map" ? "map" : "list";
  const previousMode = state.viewMode;
  state.viewMode = resolvedMode;
  document.body.dataset.viewMode = resolvedMode;
  if (previousMode !== resolvedMode) {
    setDocumentTransitionState(resolvedMode);
  }
  if (previousMode !== resolvedMode) {
    triggerViewModeFeedback();
  }
  updateMapSheetEnabledFlag();
  if (resolvedMode !== "map") {
    clearMapSearchAreaPendingState();
  } else {
    showMapSearchAreaCta(Boolean(state.mapSearchArea.pendingViewportChange));
    setMapSearchAreaCtaLoading(false);
  }
  if (dom.viewToggleList) dom.viewToggleList.classList.toggle("is-active", resolvedMode === "list");
  if (dom.viewToggleMap) dom.viewToggleMap.classList.toggle("is-active", resolvedMode === "map");
  if (dom.bottomNavDiscover) dom.bottomNavDiscover.classList.toggle("is-active", resolvedMode === "list" && !state.savedOnly);
  if (dom.bottomNavMap) dom.bottomNavMap.classList.toggle("is-active", resolvedMode === "map");
  document.getElementById("bottomNavSaved")?.classList.toggle("is-active", resolvedMode === "list" && state.savedOnly);
  if (mapSheetIsAvailable()) {
    // Karte zuerst frei zeigen (Handy und Computer), das Event-Fenster ist eingeklappt.
    const nextSheetState = "peek";
    setMapBottomSheetState(resolvedMode === "map" ? nextSheetState : "peek");
  }

  if (resolvedMode === "map") {
    window.setTimeout(() => {
      if (map) map.invalidateSize();
      computeMapBottomSheetSnapHeights();
      setMapBottomSheetState(state.mapSheet.state, { animate: false });
      renderMapMarkers();
    }, 220);
    if (scroll && dom.mapSection) dom.mapSection.scrollIntoView({ behavior: "smooth", block: "start" });
  } else if (scroll && dom.listSection) {
    dom.listSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function escapeCardText(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Kalender-Block auf der Karte (Computer): Wochentag, Tag, Monat.
function getCardDateParts(event) {
  const iso = String(event?.event_date || "").slice(0, 10);
  const date = iso ? new Date(`${iso}T12:00:00`) : null;
  if (!date || Number.isNaN(date.getTime())) return null;
  const clean = (value) => String(value || "").replace(/\./g, "").trim().toUpperCase();
  const locale = getLocale();
  return {
    weekday: clean(new Intl.DateTimeFormat(locale, { weekday: "short" }).format(date)).slice(0, 3),
    day: String(date.getDate()),
    month: clean(new Intl.DateTimeFormat(locale, { month: "short" }).format(date)).slice(0, 4)
  };
}

function formatCardWhen(event) {
  const timePart = String(event.event_time || "").trim().slice(0, 5);
  const iso = String(event.event_date || "").slice(0, 10);
  const date = iso ? new Date(`${iso}T12:00:00`) : null;
  if (!date || Number.isNaN(date.getTime())) return timePart || t("details_time_fallback");
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const dayDiff = Math.round((date.getTime() - today.getTime()) / 86400000);
  let dayLabel;
  if (dayDiff === 0) dayLabel = t("filter_time_today");
  else if (dayDiff === 1) dayLabel = t("filter_time_tomorrow");
  else {
    dayLabel = new Intl.DateTimeFormat(getLocale(), { weekday: "short", day: "numeric", month: "short" }).format(date);
  }
  return timePart ? `${dayLabel} · ${timePart}` : dayLabel;
}

function isFreePrice(priceText) {
  const normalized = String(priceText || "").trim().toLowerCase();
  // Kein Preis angegeben = gratis (Entscheidung Frank, 3.12.2026).
  if (!normalized) return true;
  return ["free", "0", "0 eur", "0 €", "0€", "gratis", "eintritt frei", "free entry", "entrada gratuita", "entrada libre"].includes(normalized);
}

// Handy: Event-Details als Vollbild über der Liste; Desktop: wie bisher im Panel neben der Karte.
let eventDetailOverlayHome = null;

function openEventFromCard(event) {
  const overlay = document.getElementById("eventDetailOverlay");
  // Details immer als eigenes Fenster (Handy: Vollbild, Computer: Fenster über Liste/Karte).
  if (!overlay || !dom.eventDetails) {
    selectEvent(event, "list");
    return;
  }
  const resolvedEvent = resolveSelectEventData(event);
  if (!resolvedEvent) return;
  state.activeEventId = resolvedEvent.id;
  state.activeEvent = resolvedEvent;
  state.selectedEventId = resolvedEvent.id;
  renderActiveCard({ scrollIntoView: false });
  renderEventDetails(resolvedEvent);
  if (!eventDetailOverlayHome) {
    eventDetailOverlayHome = { parent: dom.eventDetails.parentNode, next: dom.eventDetails.nextSibling };
  }
  overlay.append(dom.eventDetails);
  overlay.hidden = false;
  overlay.scrollTop = 0;
  document.body.classList.add("body--detail-open");
  try {
    window.history.pushState({ marchaDetail: true }, "", window.location.href);
  } catch (error) {
    // Verlauf nicht verfügbar: Zurück-Knopf im Vollbild reicht.
  }
  overlay.querySelector("button[data-action='details-collapse']")?.focus({ preventScroll: true });
  trackEventAnalyticsViewOncePerSession(resolvedEvent.id);
}

function closeEventDetailOverlay(options = { fromHistory: false }) {
  const overlay = document.getElementById("eventDetailOverlay");
  if (!overlay || overlay.hidden) return;
  overlay.hidden = true;
  document.body.classList.remove("body--detail-open");
  if (eventDetailOverlayHome && dom.eventDetails) {
    eventDetailOverlayHome.parent.insertBefore(dom.eventDetails, eventDetailOverlayHome.next);
  }
  if (state.viewMode === "map" && mapSheetIsAvailable()) setMapBottomSheetState("peek");
  const activeCard = document.querySelector(`.event-card[data-event-id="${CSS.escape(String(state.activeEventId || ""))}"]`);
  activeCard?.focus({ preventScroll: true });
  if (!options.fromHistory && window.history.state?.marchaDetail) {
    window.history.back();
  }
}

function bindEventDetailOverlay() {
  const overlay = document.getElementById("eventDetailOverlay");
  if (!overlay) return;
  // Handy-Karte: Tipp auf das Event unten öffnet dieselbe Vollbild-Ansicht wie in der Liste.
  dom.mapBottomSheet?.addEventListener(
    "click",
    (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target?.closest("button[data-action='details-preview']")) return;
      if (!state.activeEvent) return;
      event.preventDefault();
      event.stopPropagation();
      openEventFromCard(state.activeEvent);
    },
    true
  );
  // Computer: Klick auf den abgedunkelten Rand schließt das Fenster.
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay && !mapSheetIsMobileViewport()) closeEventDetailOverlay();
  });
  overlay.addEventListener(
    "click",
    (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest("button[data-action='details-collapse']")) {
        event.preventDefault();
        event.stopPropagation();
        closeEventDetailOverlay();
      }
    },
    true
  );
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !isFlyerViewerOpen()) closeEventDetailOverlay();
  });
  window.addEventListener("popstate", () => {
    // Zurück-Taste: zuerst die Flyer-Großansicht schließen, sonst das Detail-Fenster.
    if (ignoreNextFlyerPopstate) {
      ignoreNextFlyerPopstate = false;
      return;
    }
    if (isFlyerViewerOpen()) {
      closeFlyerViewer({ fromHistory: true });
      return;
    }
    closeEventDetailOverlay({ fromHistory: true });
  });
  window.matchMedia("(max-width: 780px)").addEventListener?.("change", (query) => {
    if (!query.matches) closeEventDetailOverlay();
  });
}

// ---- Flyer-Großansicht: Vollbild auf Schwarz, Antippen = vergrößern, ✕ / Esc / Wischen / Zurück = schließen ----
let flyerViewer = null;
let ignoreNextFlyerPopstate = false;

function ensureFlyerViewer() {
  if (flyerViewer) return flyerViewer;
  const node = document.createElement("div");
  node.className = "flyer-viewer";
  node.hidden = true;
  node.setAttribute("role", "dialog");
  node.setAttribute("aria-modal", "true");
  node.innerHTML = `
    <button type="button" class="flyer-viewer__close" data-flyer-close aria-label="${t("details_close_short")}">✕</button>
    <div class="flyer-viewer__stage"><img class="flyer-viewer__image" alt=""></div>
  `;
  document.body.append(node);
  const stage = node.querySelector(".flyer-viewer__stage");
  const image = node.querySelector(".flyer-viewer__image");
  node.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest("[data-flyer-close]")) {
      closeFlyerViewer();
      return;
    }
    if (target === image) {
      node.classList.toggle("is-zoomed");
      return;
    }
    if (!node.classList.contains("is-zoomed")) closeFlyerViewer();
  });
  let touchStartY = null;
  stage.addEventListener("touchstart", (event) => {
    touchStartY = event.touches.length === 1 && !node.classList.contains("is-zoomed") ? event.touches[0].clientY : null;
  }, { passive: true });
  stage.addEventListener("touchend", (event) => {
    if (touchStartY === null) return;
    const deltaY = (event.changedTouches[0]?.clientY ?? touchStartY) - touchStartY;
    touchStartY = null;
    if (deltaY > 90) closeFlyerViewer();
  });
  node.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      closeFlyerViewer();
    }
  });
  flyerViewer = node;
  return node;
}

function isFlyerViewerOpen() {
  return Boolean(flyerViewer && !flyerViewer.hidden);
}

function openFlyerViewer(src, alt = "") {
  if (!src) return;
  const node = ensureFlyerViewer();
  const image = node.querySelector(".flyer-viewer__image");
  image.src = src;
  image.alt = alt;
  node.classList.remove("is-zoomed");
  node.querySelector("[data-flyer-close]")?.setAttribute("aria-label", t("details_close_short"));
  node.hidden = false;
  try {
    window.history.pushState({ marchaFlyer: true }, "", window.location.href);
  } catch (error) {
    // Ohne Verlauf reicht ✕ zum Schließen.
  }
  node.querySelector("[data-flyer-close]")?.focus({ preventScroll: true });
}

function closeFlyerViewer(options = { fromHistory: false }) {
  if (!isFlyerViewerOpen()) return;
  flyerViewer.hidden = true;
  flyerViewer.classList.remove("is-zoomed");
  if (!options.fromHistory && window.history.state?.marchaFlyer) {
    // Eigenen Verlaufseintrag entfernen, ohne dabei das Detail-Fenster zu schließen.
    ignoreNextFlyerPopstate = true;
    window.history.back();
  }
}

function createEventCard(event, index = 0) {
  const card = document.createElement("article");
  card.className = "event-card";
  card.dataset.eventId = event.id;
  card.style.setProperty("--card-index", String(index));
  const eventTitle = getEventTitle(event);
  const eventArtist = getEventArtist(event);
  const eventCategory = getEventCategory(event);
  const primaryGenre = splitGenres(eventCategory)[0] || eventCategory || "";
  const favoriteActive = isFavoriteEvent(event.id);
  const recurrenceLineText = getRecurringText(event, state.lang);
  const venue = getEventVenue(event);
  const placeLine = [venue, event.city].map((value) => String(value || "").trim()).filter(Boolean).join(" · ");
  const isFree = isFreePrice(event.price_text);
  const priceLabel = isFree ? t("price_free_short") : formatPrice(event.price_text);
  const distanceText = Number.isFinite(event.distance_km) ? formatDistanceLabel(event.distance_km) : "";
  card.setAttribute("role", "link");
  card.setAttribute("tabindex", "0");
  card.setAttribute("aria-label", [eventTitle, formatCardWhen(event), placeLine].filter(Boolean).join(", "));
  const dateParts = getCardDateParts(event);
  const timePart = String(event.event_time || "").trim().slice(0, 5);
  const metaLine = [placeLine, distanceText].filter(Boolean).join(" · ");
  // Flyer wird ganz gezeigt; dahinter füllt dasselbe Bild weichgezeichnet die Kachel.
  const backdropUrl = String(event.image_url || "").replace(/['()\\\s]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase().padStart(2, "0")}`);
  card.innerHTML = `
    <div class="event-card__media"${backdropUrl ? ` style="--card-img: url('${escapeCardText(backdropUrl)}')"` : ""}>
      ${
        event.image_url
          ? `<img class="event-card__image" src="${escapeCardText(event.image_url)}" alt="" loading="${index < 4 ? "eager" : "lazy"}" decoding="async">`
          : `<div class="event-card__image-fallback" aria-hidden="true"><span class="event-card__fallback-genre">${escapeCardText(primaryGenre || "Live")}</span></div>`
      }
      ${
        dateParts
          ? `<div class="event-card__date" aria-hidden="true"><small>${escapeCardText(dateParts.weekday)}</small><b>${escapeCardText(dateParts.day)}</b><i>${escapeCardText(dateParts.month)}</i></div>`
          : ""
      }
      <button
        type="button"
        class="event-card__favorite ${favoriteActive ? "is-active" : ""}"
        data-action="favorite-toggle"
        aria-label="${escapeCardText(t("card_favorite"))}"
        aria-pressed="${favoriteActive ? "true" : "false"}"
      >
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/></svg>
      </button>
      <div class="event-card__tags">
        ${recurrenceLineText ? `<span class="event-card__tag event-card__tag--repeat">↻ ${escapeCardText(recurrenceLineText)}</span>` : ""}
        <span class="event-card__tag event-card__tag--price ${isFree ? "is-free" : ""}">${escapeCardText(priceLabel)}</span>
      </div>
    </div>
    <div class="event-card__body">
      <p class="event-card__when">${escapeCardText([formatCardWhen(event), priceLabel].filter(Boolean).join(" · "))}</p>
      <h4 class="event-card__title">${escapeCardText(eventTitle)}</h4>
      <p class="event-card__place">${timePart ? `<span class="event-card__time">${escapeCardText(timePart)}</span>` : ""}${escapeCardText(metaLine || "-")}</p>
    </div>
  `;
  card.addEventListener("click", (clickEvent) => {
    const target = clickEvent.target instanceof Element ? clickEvent.target : null;
    const favoriteButton = target?.closest("button[data-action='favorite-toggle']");
    if (favoriteButton) {
      clickEvent.preventDefault();
      clickEvent.stopPropagation();
      const isFavorite = toggleFavoriteEvent(event.id);
      favoriteButton.classList.toggle("is-active", isFavorite);
      favoriteButton.setAttribute("aria-pressed", String(isFavorite));
      favoriteButton.classList.remove("is-burst");
      window.requestAnimationFrame(() => favoriteButton.classList.add("is-burst"));
      return;
    }

    openEventFromCard(event);
  });
  card.addEventListener("keydown", (keyEvent) => {
    if (keyEvent.target !== card) return;
    if (keyEvent.key === "Enter" || keyEvent.key === " ") {
      keyEvent.preventDefault();
      openEventFromCard(event);
    }
  });
  return card;
}

// „Gemerkt“: zeigt nur Events mit Herz (gespeichert im Browser, wie bisher).
// Hinweis „Du veranstaltest Livemusik?“: nach der 6. Karte in der Liste, sonst unter der Liste.
const SUBMIT_TEASER_AFTER_CARDS = 6;
let submitTeaserHome = null;

function placeSubmitTeaser(listElement) {
  const teaser = document.getElementById("submitTeaser");
  if (!teaser) return;
  if (!submitTeaserHome) submitTeaserHome = { parent: teaser.parentNode, next: teaser.nextSibling };
  if (listElement) {
    teaser.classList.add("submit-teaser--in-list");
    listElement.append(teaser);
  } else {
    teaser.classList.remove("submit-teaser--in-list");
    submitTeaserHome.parent.insertBefore(teaser, submitTeaserHome.next);
  }
}

function renderSavedModeChrome() {
  const heading = document.querySelector("#listSection .panel__heading h3");
  if (heading) heading.textContent = state.savedOnly ? t("list_title_saved") : t("list_title");
  document.body.classList.toggle("is-saved-mode", state.savedOnly);
  const savedButton = document.getElementById("bottomNavSaved");
  if (savedButton) {
    savedButton.classList.toggle("is-active", state.savedOnly);
    savedButton.setAttribute("aria-pressed", String(state.savedOnly));
  }
  if (dom.bottomNavDiscover) dom.bottomNavDiscover.classList.toggle("is-active", !state.savedOnly && state.viewMode === "list");
}

function setSavedOnly(nextValue) {
  state.savedOnly = Boolean(nextValue);
  if (state.viewMode !== "list") setViewMode("list");
  applyFilters();
  dom.listSection?.scrollIntoView({ behavior: "smooth", block: "start" });
}

// Wiederkehrende Events in der Liste nur einmal zeigen: pro Serie der nächste
// passende Termin, an der Stelle, an der die Serie zuerst auftaucht.
// Karte und Detailansicht bleiben unverändert (state.filteredEvents).
function collapseRecurringForList(events) {
  const earliestByParent = new Map();
  events.forEach((event) => {
    if (!event?.is_recurring_occurrence || !event.parent_event_id) return;
    const key = String(event.parent_event_id);
    const current = earliestByParent.get(key);
    if (!current || String(event.event_date || "") < String(current.event_date || "")) {
      earliestByParent.set(key, event);
    }
  });
  if (!earliestByParent.size) return events;
  const emitted = new Set();
  const result = [];
  events.forEach((event) => {
    if (!event?.is_recurring_occurrence || !event.parent_event_id) {
      result.push(event);
      return;
    }
    const key = String(event.parent_event_id);
    if (emitted.has(key)) return;
    emitted.add(key);
    result.push(earliestByParent.get(key));
  });
  return result;
}

function renderEventList() {
  placeSubmitTeaser(null);
  dom.eventList.innerHTML = "";
  const listEvents = collapseRecurringForList(state.filteredEvents);
  setResultCount(listEvents.length);
  renderSavedModeChrome();

  if (!listEvents.length && state.savedOnly) {
    dom.eventList.innerHTML = `
      <div class="event-list__empty event-list__empty-state">
        <p>${t("saved_empty")}</p>
        <div class="event-list__empty-actions">
          <button type="button" class="button-secondary button-secondary--primary" data-action="saved-show-all">${t("saved_show_all")}</button>
        </div>
      </div>
    `;
    return;
  }

  if (!listEvents.length) {
    dom.eventList.innerHTML = `
      <div class="event-list__empty event-list__empty-state">
        <p>${t("no_events_found")}</p>
        <div class="event-list__empty-actions">
          <button type="button" class="button-secondary" data-action="empty-reset">${t("filter_reset")}</button>
          <button type="button" class="button-secondary button-secondary--primary" data-action="empty-open-submit">${t("submit_cta")}</button>
        </div>
      </div>
    `;
    dom.eventDetails.className = "event-details event-details--empty";
    dom.eventDetails.innerHTML = `
      <p>${t("details_empty")}</p>
      <div class="event-details__actions">
        <button type="button" class="button-secondary" data-action="empty-switch-list">${t("view_list")}</button>
      </div>
    `;
    return;
  }

  renderHeroBackdrop(listEvents);
  // Liste in Tagesgruppen ("Heute · Samstag, 5. Dezember") und in Portionen ("Mehr Events anzeigen").
  const sortedByDay = listEvents.every((event, index) =>
    index === 0 || String(listEvents[index - 1].event_date || "") <= String(event.event_date || ""));
  listRenderState = { events: listEvents, shown: 0, lastDay: null, groups: 0, grouped: sortedByDay && !state.savedOnly, teaserPlaced: false };
  appendEventListPage();
}

// Kopfbereich: Flyer der nächsten Events als abgedunkeltes Bühnenbild und Zahl der Events von heute.
function renderHeroBackdrop(listEvents) {
  const countLabel = document.getElementById("heroCountToday");
  if (countLabel) {
    const now = new Date();
    const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const todayIds = new Set(
      (state.allEvents || [])
        .filter((event) => String(event.event_date || "").slice(0, 10) === todayIso)
        .map((event) => String(event.parent_event_id || event.id))
    );
    countLabel.textContent = todayIds.size ? t("hero_count_today", { count: todayIds.size }) : "";
  }
  const strip = document.getElementById("heroFlyers");
  if (!strip || strip.childElementCount) return;
  const sources = [...new Set(listEvents.map((event) => String(event.image_url || "").trim()).filter((url) => /^https:\/\//i.test(url)))].slice(0, 7);
  if (sources.length < 4) return;
  sources.forEach((src) => {
    const image = new Image();
    image.alt = "";
    image.decoding = "async";
    image.src = src;
    strip.append(image);
  });
}

const LIST_PAGE_SIZE = 24;
let listRenderState = null;

function formatListDayHeading(isoDay) {
  const date = isoDay ? new Date(`${isoDay}T12:00:00`) : null;
  if (!date || Number.isNaN(date.getTime())) return "";
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const dayDiff = Math.round((date.getTime() - today.getTime()) / 86400000);
  const longDate = new Intl.DateTimeFormat(getLocale(), { weekday: "long", day: "numeric", month: "long" }).format(date);
  if (dayDiff === 0) return `${t("filter_time_today")} · ${longDate}`;
  if (dayDiff === 1) return `${t("filter_time_tomorrow")} · ${longDate}`;
  return longDate.charAt(0).toUpperCase() + longDate.slice(1);
}

function appendEventListPage() {
  const list = listRenderState;
  if (!list || !dom.eventList) return;
  dom.eventList.querySelector(".event-list__more")?.remove();
  const end = Math.min(list.events.length, list.shown + LIST_PAGE_SIZE);
  for (let index = list.shown; index < end; index += 1) {
    const event = list.events[index];
    const dayKey = String(event.event_date || "").slice(0, 10);
    if (list.grouped && dayKey !== list.lastDay) {
      // Hinweis für Veranstalter zwischen zwei Tagen, nie mitten in einem Tag.
      if (list.groups === 1 && !list.teaserPlaced) {
        placeSubmitTeaser(dom.eventList);
        list.teaserPlaced = true;
      }
      const heading = document.createElement("h4");
      heading.className = "event-list__day";
      heading.textContent = formatListDayHeading(dayKey);
      dom.eventList.append(heading);
      list.lastDay = dayKey;
      list.groups += 1;
    } else if (!list.grouped && index === SUBMIT_TEASER_AFTER_CARDS) {
      placeSubmitTeaser(dom.eventList);
    }
    const card = createEventCard(event, index);
    card.classList.add("event-card--enter");
    card.style.setProperty("--card-index", String(index - list.shown));
    if (event.id === state.selectedEventId) card.classList.add("event-card--active");
    dom.eventList.append(card);
    window.requestAnimationFrame(() => card.classList.add("is-ready"));
  }
  list.shown = end;
  if (end < list.events.length) {
    const more = document.createElement("button");
    more.type = "button";
    more.className = "event-list__more";
    more.textContent = `${t("list_more")} (${list.events.length - end})`;
    more.addEventListener("click", appendEventListPage);
    dom.eventList.append(more);
  }
}

function renderMapSheetEmptyState() {
  if (!dom.eventDetails || state.filteredEvents.length) return;
  dom.eventDetails.className = "event-details event-details--empty";
  dom.eventDetails.innerHTML = `
    <p>${t("no_events_found")}</p>
    <div class="event-details__actions sheet-empty-actions">
      <button type="button" class="button-secondary" data-action="sheet-clear-filters">${t("filter_reset")}</button>
      <button type="button" class="button-secondary button-secondary--primary" data-action="sheet-expand-search">${t("sheet_filter")}</button>
    </div>
  `;
  updateMapBottomSheetMeta();
}

function createMarkerIcon(event, active = false) {
  const eventCategory = getEventCategory(event);
  const primaryGenre = splitGenres(eventCategory)[0] || "";
  return L.divIcon({
    className: "marker-pin-wrap",
    html: `<div class="marker-pin ${active ? "marker-pin--active" : ""}"><span>${iconForGenre(primaryGenre)}</span></div>`,
    iconSize: [44, 44],
    iconAnchor: [22, 44],
    popupAnchor: [0, -36]
  });
}

function createMarker(event, active = false) {
  const markerLat = parseCoordinateValue(event?.lat);
  const markerLng = parseCoordinateValue(event?.lng);
  if (!Number.isFinite(markerLat) || !Number.isFinite(markerLng)) return null;
  const markerOptions = {
    title: event?.name || "",
    keyboard: true,
    riseOnHover: true,
    riseOffset: 280
  };
  try {
    markerOptions.icon = createMarkerIcon(event, active);
    return L.marker([markerLat, markerLng], markerOptions);
  } catch (error) {
    mapDebugLog("[Marcha Debug] Custom marker icon failed, using default marker.", {
      eventId: event?.id,
      name: event?.name,
      reason: String(error?.message || error || "unknown")
    });
    return L.marker([markerLat, markerLng], markerOptions);
  }
}

function syncActiveMarker(eventId) {
  if (activeMarkerId === eventId) return;
  if (activeMarkerId && markersByEventId.has(activeMarkerId)) {
    const previousMarker = markersByEventId.get(activeMarkerId);
    const previousEvent = markerEventsById.get(activeMarkerId);
    if (previousMarker && previousEvent) {
      try {
        previousMarker.setIcon(createMarkerIcon(previousEvent, false));
      } catch (error) {
        mapDebugLog("[Marcha Debug] Failed to reset previous marker icon.", {
          eventId: activeMarkerId,
          reason: String(error?.message || error || "unknown")
        });
      }
    }
  }
  if (eventId && markersByEventId.has(eventId)) {
    const nextMarker = markersByEventId.get(eventId);
    const nextEvent = markerEventsById.get(eventId);
    if (nextMarker && nextEvent) {
      try {
        nextMarker.setIcon(createMarkerIcon(nextEvent, true));
      } catch (error) {
        mapDebugLog("[Marcha Debug] Failed to set active marker icon.", {
          eventId,
          reason: String(error?.message || error || "unknown")
        });
        nextMarker.setZIndexOffset(900);
      }
    }
  }
  activeMarkerId = eventId || null;
}

function initMap() {
  map = L.map("map", { zoomControl: true }).setView(DEFAULT_CENTER, DEFAULT_ZOOM);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  markersLayer = L.layerGroup().addTo(map);
  map.on("moveend", debouncedHandleMapViewportChanged);
  refreshMapSearchAreaBaseline();
  window.setTimeout(() => map.invalidateSize(), 250);
}

function markerPopupHtml(event) {
  const eventTitle = getEventTitle(event);
  const eventVenue = getEventVenue(event);
  const eventAddress = getEventAddress(event);
  const locationLine = [eventVenue, eventAddress, event.city].filter(Boolean).join(", ");
  const navigationUrl = buildNavigationUrl(event);
  const recurringText = getRecurringText(event, state.lang);
  const recurringLine = recurringText ? `<span>📅 ${recurringText}</span><br>` : "";
  const navigationLink = navigationUrl
    ? `<a class="popup__route-link" href="${navigationUrl}" target="_blank" rel="noopener noreferrer">${t("details_navigate")}</a>`
    : "";
  return `
    <div class="popup">
      <strong>${eventTitle}</strong><br>
      <span>${locationLine || "-"}</span><br>
      <span>${formatDateTime(event)}</span><br>
      ${recurringLine}
      <span>${getEventCategory(event) || "-"} - ${formatPrice(event.price_text)}</span>
      ${navigationLink}
    </div>
  `;
}

function renderMapMarkers() {
  if (!map || !markersLayer) return;
  if (!state.eventsLoaded && !state.allEvents.length) return;

  markersLayer.clearLayers();
  markersByEventId.clear();
  markerEventsById.clear();
  activeMarkerId = null;
  const bounds = [];
  const boundsLatLng = [];

  const enrichmentCandidates = state.filteredEvents.length ? state.filteredEvents : state.allEvents;
  enqueueMapCoordinateEnrichment(enrichmentCandidates);

  const filteredMappableEvents = getMappableEvents(state.filteredEvents);
  const allMappableEvents = getMappableEvents(state.allEvents);
  // Wie in der Liste: pro wiederkehrender Serie nur der nächste Termin als Markierung.
  const markerSource = collapseRecurringForList(filteredMappableEvents.length ? filteredMappableEvents : allMappableEvents);

  mapDebugLog("[Marcha Debug] Map marker render:", {
    mapReady: Boolean(map && markersLayer),
    eventsLoaded: state.eventsLoaded,
    filteredEvents: state.filteredEvents.length,
    filteredMappableEvents: filteredMappableEvents.length,
    allEvents: state.allEvents.length,
    allMappableEvents: allMappableEvents.length,
    markerSource: filteredMappableEvents.length ? "filtered" : "all-fallback"
  });

  if (!filteredMappableEvents.length && allMappableEvents.length) {
    mapDebugLog("[Marcha Debug] Map marker fallback active (using all events).", {
      filteredEvents: state.filteredEvents.length,
      filteredMappableEvents: filteredMappableEvents.length,
      allEvents: state.allEvents.length,
      allMappableEvents: allMappableEvents.length
    });
  }

  markerSource.forEach((event) => {
    const normalizedEvent = normalizeEventMapCoordinates(event);
    const marker = createMarker(normalizedEvent, false);
    if (!marker) return;
    marker.bindPopup(markerPopupHtml(normalizedEvent)).on("click", () => selectEvent(normalizedEvent, "marker"));

    markersLayer.addLayer(marker);
    markersByEventId.set(normalizedEvent.id, marker);
    markerEventsById.set(normalizedEvent.id, normalizedEvent);
    bounds.push([normalizedEvent.lat, normalizedEvent.lng]);
    boundsLatLng.push(L.latLng(normalizedEvent.lat, normalizedEvent.lng));
    mapDebugLog("[Marcha Debug] Marker coordinates:", {
      id: normalizedEvent.id,
      lat: normalizedEvent.lat,
      lng: normalizedEvent.lng,
      name: normalizedEvent.name
    });
  });

  mapDebugLog("[Marcha Debug] Map event summary:", {
    loadedEvents: state.allEvents.length,
    validCoordinateEvents: markerSource.length,
    hasRenderableCards: hasAnyRenderableEventCard()
  });

  if (!bounds.length) {
    if (state.eventsLoaded) {
      map.setView(DEFAULT_CENTER, DEFAULT_ZOOM, { animate: false });
      clampMapCenterToFallbackIfInvalid();
      mapDebugLog("[Marcha Debug] No valid marker coordinates, fallback applied.", {
        center: map.getCenter(),
        zoom: map.getZoom()
      });
    }
  } else if (bounds.length === 1) {
    const [singleLat, singleLng] = bounds[0];
    map.setView([singleLat, singleLng], DEFAULT_SINGLE_MARKER_ZOOM, { animate: true });
  } else {
    const padding = computeMapFitPadding();
    map.fitBounds(L.latLngBounds(boundsLatLng), {
      paddingTopLeft: padding.topLeft,
      paddingBottomRight: padding.bottomRight,
      maxZoom: 14,
      animate: true
    });
  }

  syncActiveMarker(state.selectedEventId);
  if (!state.selectedEventId && markerSource.length) {
    state.selectedEventId = markerSource[0].id;
    state.activeEventId = markerSource[0].id;
    state.activeEvent = markerSource[0];
    renderEventDetails(markerSource[0]);
    updateMapBottomSheetMeta();
  } else {
    updateMapBottomSheetMeta();
  }

  if (!bounds.length) clampMapCenterToFallbackIfInvalid();
  mapDebugLog("[Marcha Debug] Map viewport after marker render:", {
    center: map.getCenter(),
    zoom: map.getZoom()
  });
  if (state.viewMode === "map" && mapSheetIsAvailable()) {
    computeMapBottomSheetSnapHeights();
  }
}

function renderEventDetails(event) {
  if (!event) {
    dom.eventDetails.className = "event-details event-details--empty";
    dom.eventDetails.textContent = t("details_empty");
    if (state.viewMode === "map" && mapSheetIsAvailable()) {
      setMapBottomSheetState("peek");
    }
    return;
  }

  dom.eventDetails.className = "event-details event-details--filled";
  const eventTitle = getEventTitle(event);
  const eventDescription = getEventDescription(event);
  const eventVenue = getEventVenue(event);
  const eventAddress = getEventAddress(event);
  const eventArtist = getEventArtist(event);
  const eventCategory = getEventCategory(event) || "-";
  const locationName = String(eventVenue || "").trim();
  const venueCategory = String(event.venue_category || event.location_category || "").trim();
  const fallbackLocationLine = [locationName, eventAddress, event.city].filter(Boolean).join(", ");
  const navigationUrl = buildNavigationUrl(event);
  const mainArtist = String(eventArtist || "").trim();
  const additionalArtists = String(event.additional_artists || "").trim();
  const artistLine = mainArtist
    ? `<p class="event-details__artist">${t("details_artist")}: ${mainArtist}</p>`
    : "";
  const additionalArtistsLine = additionalArtists
    ? `<p class="event-details__subtitle">${additionalArtists}</p>`
    : "";
  const recurringText = getRecurringText(event, state.lang);
  const detailSubtitle = [mainArtist, additionalArtists, getEventCategory(event)]
    .map((value) => String(value || "").trim())
    .filter(Boolean)
    .join(" · ");
  const recurringLine = recurringText
    ? `<p class="event-details__recurrence">📅 ${recurringText}</p>`
    : "";
  const dateText = formatDate(event.event_date, true);
  const timeText = event.event_time || t("details_time_fallback");
  const dateTimeText = [dateText, timeText].filter(Boolean).join(" · ");
  const genreText = eventCategory;
  const priceText = formatPrice(event.price_text);
  const topGenreBadge = genreText && genreText !== "-"
    ? `<span class="event-details__badge event-details__badge--genre">${genreText}</span>`
    : "";
  const topPriceBadge = priceText
    ? `<span class="event-details__badge">${priceText}</span>`
    : "";
  const topBadgesMarkup = (topGenreBadge || topPriceBadge)
    ? `<div class="event-details__badges">${topGenreBadge}${topPriceBadge}</div>`
    : "";
  const locationLead = locationName || event.city || fallbackLocationLine || "-";
  const addressOnlyLine = [eventAddress, event.postal_code]
    .map((value) => String(value || "").trim())
    .filter(Boolean)
    .join(", ");
  const cityCountryLine = [event.city, event.country]
    .map((value) => String(value || "").trim())
    .filter(Boolean)
    .join(", ");
  const addressDetail = addressOnlyLine || cityCountryLine || "-";
  const cityCountryMarkup = addressOnlyLine && cityCountryLine
    ? `<p class="event-details__venue-detail">${cityCountryLine}</p>`
    : "";
  const locationExtraMarkup = venueCategory
    ? `<p class="event-details__venue-detail event-details__location-extra">${venueCategory}</p>`
    : "";
  const hasCoordinates = Number.isFinite(event.lat) && Number.isFinite(event.lng);
  const distancePlaceholder = hasCoordinates
    ? `<p class="event-details__distance-slot" data-distance-slot data-lat="${event.lat}" data-lng="${event.lng}"></p>`
    : "";
  const descriptionText = String(eventDescription || t("details_no_description")).trim();
  const descriptionMarkup = descriptionText
    ? `<article class="event-details__section event-details__section--description">
          <h5>${t("details_description")}</h5>
          <p>${descriptionText}</p>
       </article>`
    : "";
  const previewArtistLine = mainArtist || additionalArtists || "";
  const previewLocationLine = [locationLead, addressDetail].filter(Boolean).join(" · ");
  const galleryImageUrls = collectEventImageUrls(event);
  const galleryMarkup = renderEventGalleryMarkup(galleryImageUrls, eventTitle, event.id);
  const previewImageMarkup = event.image_url
    ? `<img class="event-details__preview-image" src="${event.image_url}" alt="${eventTitle}" loading="lazy">`
    : `<span class="event-details__preview-image-fallback" aria-hidden="true">🎵</span>`;
  const previewArtistMarkup = previewArtistLine
    ? `<span class="event-details__preview-artist">${previewArtistLine}</span>`
    : "";
  const routeButtonMarkup = navigationUrl
    ? `
      <button
        type="button"
        class="button-secondary button-secondary--navigate event-details__action event-details__action--primary"
        data-action="details-navigate"
        data-event-id="${event.id}"
      >
        ${t("details_navigate")}
      </button>
      `
    : `
      <button
        type="button"
        class="button-secondary button-secondary--navigate event-details__action event-details__action--primary"
        data-action="details-navigate"
        data-event-id="${event.id}"
        disabled
      >
        ${t("details_navigate")}
      </button>
      `;
  const shareButtonMarkup = typeof navigator.share === "function"
    ? `
    <button
      type="button"
      class="button-secondary event-details__action event-details__action--share-primary"
      data-action="details-share"
      data-event-id="${event.id}"
    >
      ${t("details_share")}
    </button>
  `
    : "";
  const copyLinkButtonMarkup = `
    <button
      type="button"
      class="button-secondary event-details__action event-details__action--copy-compact"
      data-action="details-copy-link"
      data-event-id="${event.id}"
    >
      ${t("details_copy_link")}
    </button>
  `;
  const quickShareButtonsMarkup = `
    <div class="event-details__share-quick-social" aria-label="Social quick share">
      <button
        type="button"
        class="button-secondary event-details__share-chip event-details__share-chip--whatsapp"
        data-action="details-share-quick"
        data-platform="whatsapp"
        data-event-id="${event.id}"
      >
        ${t("details_share_whatsapp")}
      </button>
      <button
        type="button"
        class="button-secondary event-details__share-chip event-details__share-chip--telegram"
        data-action="details-share-quick"
        data-platform="telegram"
        data-event-id="${event.id}"
      >
        ${t("details_share_telegram")}
      </button>
      <button
        type="button"
        class="button-secondary event-details__share-chip event-details__share-chip--facebook"
        data-action="details-share-quick"
        data-platform="facebook"
        data-event-id="${event.id}"
      >
        ${t("details_share_facebook")}
      </button>
      <button
        type="button"
        class="button-secondary event-details__share-chip event-details__share-chip--instagram"
        data-action="details-share-quick"
        data-platform="instagram"
        data-event-id="${event.id}"
      >
        ${t("details_share_instagram")}
      </button>
    </div>
  `;
  const calendarButtonMarkup = `
    <button
      type="button"
      class="button-secondary event-details__action"
      data-action="details-calendar"
      data-event-id="${event.id}"
    >
      ${t("details_calendar_add")}
    </button>
  `;
  dom.eventDetails.innerHTML = `
    <div class="event-details__preview">
      <button
        type="button"
        class="event-details__preview-card"
        data-action="details-preview"
        data-event-id="${event.id}"
      >
        <span class="event-details__preview-media">
          ${previewImageMarkup}
        </span>
        <span class="event-details__preview-main">
          <span class="event-details__preview-title">${eventTitle}</span>
          ${previewArtistMarkup}
          <span class="event-details__preview-meta">${previewLocationLine || "-"}</span>
          <span class="event-details__preview-meta">${dateTimeText}</span>
        </span>
        <span class="event-details__preview-cta">
          <span>${t("details_view")}</span>
          <span class="event-details__preview-cta-icon" aria-hidden="true">→</span>
        </span>
      </button>
    </div>
    <div class="event-details__full">
      <div class="event-details__sheet-actions">
        <button type="button" class="button-secondary event-details__back" data-action="details-collapse">
          <span class="event-details__back-icon" aria-hidden="true">←</span>
          <span>${t("details_close_short")}</span>
        </button>
      </div>
      <div class="event-details__layout event-details__layout--v2">
        <div class="event-details__hero">
          ${event.image_url ? `<img class="event-details__hero-bg" src="${escapeCardText(event.image_url)}" alt="" aria-hidden="true">` : ""}
          <div class="event-details__media">
            ${galleryMarkup}
          </div>
        </div>
        <div class="event-details__content">
          <div class="event-details__header">
            <h4>${eventTitle}</h4>
            ${detailSubtitle ? `<p class="event-details__artist">${detailSubtitle}</p>` : ""}
          </div>
          <div class="event-details__facts">
            <div class="event-details__fact">
              <small>${t("details_when")}</small>
              <b>${dateTimeText || "-"}</b>
            </div>
            <div class="event-details__fact">
              <small>${t("details_entry")}</small>
              <b>${priceText || "-"}</b>
            </div>
            <div class="event-details__fact event-details__fact--wide">
              <small>${t("details_where")}</small>
              <b>${locationLead}</b>
              <span>${[addressDetail !== "-" ? addressDetail : "", addressOnlyLine ? cityCountryLine : ""].filter(Boolean).join(" · ")}</span>
              ${distancePlaceholder}
            </div>
            ${
              recurringText
                ? `<div class="event-details__fact event-details__fact--wide event-details__fact--repeat"><small>${t("details_repeat")}</small><b>↻ ${recurringText}</b></div>`
                : ""
            }
          </div>
          ${descriptionMarkup}
          <div class="event-details__more-actions">
            ${calendarButtonMarkup}
            ${copyLinkButtonMarkup}
          </div>
        </div>
      </div>
      <div class="event-details__actionbar">
        <div class="event-details__share-menu" hidden>
          ${shareButtonMarkup}
          ${quickShareButtonsMarkup}
        </div>
        ${routeButtonMarkup}
        <button
          type="button"
          class="button-secondary event-details__action event-details__action--fav ${isFavoriteEvent(event.id) ? "is-active" : ""}"
          data-action="details-favorite"
          data-event-id="${event.id}"
          aria-pressed="${isFavoriteEvent(event.id) ? "true" : "false"}"
        >♥ ${t("card_favorite")}</button>
        <button
          type="button"
          class="button-secondary event-details__action"
          data-action="details-share-menu"
          aria-expanded="false"
        >${t("details_share")}</button>
      </div>
    </div>
  `;
  dom.eventDetails.classList.remove("event-details--animate-in");
  window.requestAnimationFrame(() => {
    dom.eventDetails.classList.add("event-details--animate-in");
  });
  bindEventDetailsGalleryInteractions();
  if (state.viewMode === "map" && mapSheetIsAvailable() && !document.body.classList.contains("body--detail-open")) {
    setMapBottomSheetState("peek");
  }
}

function findEventById(eventId) {
  const normalizedId = String(eventId || "").trim();
  if (!normalizedId) return null;
  return state.filteredEvents.find((item) => item.id === normalizedId) || state.allEvents.find((item) => item.id === normalizedId) || null;
}

function findNextOccurrenceOfSeries(seriesId) {
  const normalizedId = String(seriesId || "").trim();
  if (!normalizedId) return null;
  const occurrences = state.allEvents
    .filter((item) => item.is_recurring_occurrence && String(item.parent_event_id) === normalizedId)
    .sort((a, b) => String(a.event_date || "").localeCompare(String(b.event_date || "")));
  return occurrences[0] || null;
}

function resolveSelectEventData(eventData) {
  if (!eventData) return null;
  if (typeof eventData === "object") {
    const resolved = findEventById(eventData.id);
    return resolved || eventData;
  }
  return findEventById(eventData);
}

function resolveSelectEventOptions(source) {
  if (source && typeof source === "object") {
    return {
      flyTo: Boolean(source.flyTo),
      openPopup: Boolean(source.openPopup),
      scrollIntoView: Boolean(source.scrollIntoView),
      preferMapOnMobile: Boolean(source.preferMapOnMobile),
      expandSheet: Boolean(source.expandSheet)
    };
  }

  const sourceKey = String(source || "list").toLowerCase();
  if (sourceKey === "featured") {
    return { flyTo: true, openPopup: true, scrollIntoView: true, preferMapOnMobile: false, expandSheet: true };
  }
  if (sourceKey === "marker") {
    return { flyTo: false, openPopup: false, scrollIntoView: true, preferMapOnMobile: false, expandSheet: true };
  }
  if (sourceKey === "list") {
    return { flyTo: true, openPopup: true, scrollIntoView: false, preferMapOnMobile: true, expandSheet: true };
  }
  return { flyTo: false, openPopup: false, scrollIntoView: false, preferMapOnMobile: false, expandSheet: false };
}

function renderActiveCard(options = { scrollIntoView: false }) {
  const activeEventId = String(state.activeEventId || state.selectedEventId || "");
  document.querySelectorAll(".event-card").forEach((card) => {
    const isActive = card.dataset.eventId === activeEventId;
    card.classList.toggle("event-card--active", isActive);
    if (isActive && options.scrollIntoView) {
      card.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  });
  syncActiveMarker(activeEventId);
}

function focusMapOnEvent(eventData, options = { flyTo: false, openPopup: false }) {
  if (!eventData) return;
  if (!Number.isFinite(eventData.lat) || !Number.isFinite(eventData.lng)) return;
  const marker = markersByEventId.get(eventData.id);
  if (options.flyTo) throttledSelectEventMapFocus(eventData, 13);
  if (options.openPopup && marker) marker.openPopup();
}

function openMapDetails(options = {}) {
  if (!mapSheetIsAvailable()) return;
  // Unten nur die kleine Vorschau zeigen; die ganze Detailseite öffnet ein Tipp darauf (eigenes Fenster).
  setMapBottomSheetState("peek");
}

function selectEvent(eventData, source = "list") {
  const resolvedEvent = resolveSelectEventData(eventData);
  if (!resolvedEvent) return;

  // Keep every click-entry path (list/featured/marker/auto) in one state flow.
  const options = resolveSelectEventOptions(source);
  if (options.preferMapOnMobile && mapSheetIsMobileViewport() && state.viewMode !== "map") {
    setViewMode("map", { scroll: true });
  }
  state.activeEventId = resolvedEvent.id;
  state.activeEvent = resolvedEvent;
  state.selectedEventId = resolvedEvent.id;
  updateMapBottomSheetMeta();

  renderActiveCard({ scrollIntoView: options.scrollIntoView });
  renderEventDetails(resolvedEvent);
  focusMapOnEvent(resolvedEvent, options);
  openMapDetails(options);
  trackEventAnalyticsViewOncePerSession(resolvedEvent.id);
}

function clearGenreSelection() {
  state.activeGenres.clear();
  renderGenreFilter();
  applyFilters();
}

function resetFilters() {
  dom.searchInput.value = "";
  dom.cityFilter.value = "";
  setDateRangeState({ start: null, end: null }, "");
  setNearbyFilterState({ nearbyOnly: false, radiusKm: DEFAULT_NEARBY_RADIUS_KM, showHint: false });
  syncHeroControlsFromSidebar();
  state.activeGenres.clear();
  renderGenreFilter();
  state.selectedEventId = null;
  applyFilters();
  renderEventDetails(null);
}

function openSubmitModal() {
  if (!dom.submitModal) return;
  dom.submitModal.hidden = false;
  dom.submitModal.setAttribute("aria-hidden", "false");
  dom.submitModal.classList.add("is-open");
  document.body.classList.add("body--modal-open");
  window.setTimeout(() => {
    dom.formName?.focus({ preventScroll: true });
  }, 0);
}

function closeSubmitModal() {
  if (!dom.submitModal) return;
  dom.submitModal.hidden = true;
  dom.submitModal.setAttribute("aria-hidden", "true");
  dom.submitModal.classList.remove("is-open");
  document.body.classList.remove("body--modal-open");
}

async function reloadEventsAndRender() {
  await checkAdminSession();
  await loadEvents();
  updateFilterOptions();
  applyFiltersFromQuery();
  applyFilters();
  renderModerationPanel();
}

async function applyMissingTranslationsBeforeSave(client, payload, feedbackTarget = "form") {
  let workingPayload = payload;
  let translationWarning = false;
  if (feedbackTarget === "form") {
    setFormFeedback(t("form_translation_loading"), "info");
  } else {
    setModerationFeedback(t("form_translation_loading"), "info");
  }
  try {
    const translationResult = await generateMissingEventTranslations(payload);
    workingPayload = preserveManualTitleFields(payload, translationResult.payload);
    if (translationResult.warning) {
      translationWarning = true;
      console.warn(
        `[Marcha Debug] Auto-translation partial fallback used for fields: ${translationResult.failedTargets.join(", ")}`
      );
      if (feedbackTarget === "form") {
        setFormFeedback(t("form_translation_warning"), "info");
      } else {
        setModerationFeedback(t("form_translation_warning"), "info");
      }
    }
  } catch (translationError) {
    console.warn(
      `[Marcha Debug] Auto-translation failed. Saving original payload. ${translationError?.message || translationError}`
    );
    // Absolute fallback: keep multilingual columns non-empty even when translation service is unavailable.
    workingPayload = preserveManualTitleFields(payload, fillMissingLocalizedFieldsWithSource(payload));
    translationWarning = true;
    if (feedbackTarget === "form") {
      setFormFeedback(t("form_translation_warning"), "info");
    } else {
      setModerationFeedback(t("form_translation_warning"), "info");
    }
  }
  return {
    payload: workingPayload,
    warning: translationWarning
  };
}

async function handleCreateEventSubmit(submitEvent) {
  submitEvent.preventDefault();
  setFormFeedback("");

  const payload = readFormPayload();
  const validation = validateFormPayload(payload);
  if (!validation.valid) {
    setFormFeedback(validation.message, "error");
    return;
  }

  setFormSubmitting(true);
  try {
    const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    const recurrenceType = normalizeRecurrenceType(payload.recurrence_type);
    const requiresRecurrenceSchema = recurrenceType !== RECURRENCE_TYPE_NONE;
    if (requiresRecurrenceSchema) {
      const recurrenceColumnsReady = await hasRecurrenceColumns(client);
      if (!recurrenceColumnsReady) {
        setFormFeedback(t("form_error_recurrence_schema_missing"), "error");
        return;
      }
    }
    let payloadWithCoordinates;
    let uploadedImagePath = null;
    try {
      payloadWithCoordinates = await resolveCoordinatesForPayload(payload);
    } catch (geocodingError) {
      setFormFeedback(t("form_error_geocoding_failed"), "error");
      return;
    }
    if (payload.main_image) {
      try {
        const uploadResult = await uploadEventImage(client, payload.main_image);
        uploadedImagePath = uploadResult.path;
        payloadWithCoordinates = {
          ...payloadWithCoordinates,
          image_url: uploadResult.publicUrl
        };
      } catch (uploadError) {
        console.error("Image upload failed:", uploadError);
        setFormFeedback(uploadError?.isUserFacing ? uploadError.message : t("form_error_image_upload"), "error");
        return;
      }
    }
    const insertPayload = buildInsertPayload(payloadWithCoordinates);
    const translationResult = await applyMissingTranslationsBeforeSave(client, insertPayload, "form");
    console.log("FINAL EVENT PAYLOAD TRANSLATIONS", {
      description_de: translationResult.payload.description_de,
      description_en: translationResult.payload.description_en,
      description_es: translationResult.payload.description_es,
      artist_bio_de: translationResult.payload.artist_bio_de,
      artist_bio_en: translationResult.payload.artist_bio_en,
      artist_bio_es: translationResult.payload.artist_bio_es
    });
    console.log("[Marcha Debug] FINAL DESCRIPTION TRANSLATIONS BEFORE SAVE", {
      description_de: translationResult.payload.description_de,
      description_en: translationResult.payload.description_en,
      description_es: translationResult.payload.description_es
    });
    const { data, error } = await insertEventWithSchemaFallback(client, translationResult.payload);

    console.log("[Marcha Debug] Event insert data:", data);
    console.log("[Marcha Debug] Event insert error:", error);

    if (error) {
      if (uploadedImagePath) {
        // Aufräumen klappt nur noch für Admins (Bilder löschen ist geschützt).
        // Für Besucher bleibt das Bild einfach liegen – kein Fehler für den Besucher.
        try {
          await deleteUploadedEventImage(client, uploadedImagePath);
        } catch (cleanupError) {
          console.warn("[Marcha Debug] Image cleanup skipped:", cleanupError);
        }
      }
      throw new Error(error.message);
    }

    clearEventForm();
    persistSubmitterProfile(payload);
    setFormFeedback(
      translationResult.warning
        ? `${t("form_success")} ${t("form_translation_warning")}`
        : t("form_success"),
      translationResult.warning ? "info" : "success"
    );
    await reloadEventsAndRender();
    window.setTimeout(closeSubmitModal, 1800);
  } catch (error) {
    console.error("Event speichern fehlgeschlagen:", error);
    if (isRlsInsertError(error)) {
      setFormFeedback(`${t("form_error_generic")} ${t("form_error_rls_submit")}`.trim(), "error");
      return;
    }
    setFormFeedback(`${t("form_error_generic")} ${error.message || ""}`.trim(), "error");
  } finally {
    setFormSubmitting(false);
  }
}

function socialStageLabel(stageValue) {
  const stage = String(stageValue || "").trim();
  const keyByStage = {
    approval: "admin_social_stage_approval",
    two_days_before: "admin_social_stage_two_days_before",
    one_day_before: "admin_social_stage_one_day_before",
    same_day: "admin_social_stage_same_day",
    last_call: "admin_social_stage_last_call"
  };
  return t(keyByStage[stage] || keyByStage.approval);
}

function ensureAdminSocialEventId() {
  const raw = String(dom.socialQueueEventIdInput?.value || "").trim();
  if (!raw) {
    setModerationFeedback(t("admin_social_action_error"), "error");
    return "";
  }
  return raw;
}

function renderSocialQueueJobs(jobs = []) {
  if (!dom.socialQueueJobs) return;
  const rows = Array.isArray(jobs) ? jobs : [];
  if (!rows.length) {
    dom.socialQueueJobs.innerHTML = `<p class="admin-empty">${t("admin_social_jobs_empty")}</p>`;
    return;
  }
  dom.socialQueueJobs.innerHTML = `
    <p class="admin-social-jobs__title">${t("admin_social_jobs_title")}</p>
    <ul class="admin-social-jobs__list">
      ${rows.map((job) => {
        const scheduled = String(job.scheduled_for || "").trim();
        let dateLabel = "-";
        if (scheduled) {
          const parsedDate = new Date(scheduled);
          dateLabel = Number.isNaN(parsedDate.getTime())
            ? scheduled
            : parsedDate.toLocaleString(getLocale(), { dateStyle: "short", timeStyle: "short" });
        }
        const line = t("admin_social_job_line", {
          stage: socialStageLabel(job.post_stage),
          status: job.status || "-",
          date: dateLabel
        });
        return `<li class="admin-social-jobs__item">${line}</li>`;
      }).join("")}
    </ul>
  `;
}

async function fetchSocialQueueJobsByEvent(eventId) {
  const client = supabaseClient();
  const { data, error } = await client
    .from("social_queue")
    .select("*")
    .eq("event_id", eventId)
    .order("scheduled_for", { ascending: true });
  if (error) throw new Error(error.message || "Unable to load social queue.");
  return data || [];
}

async function loadSocialQueueForEvent(eventId) {
  const jobs = await fetchSocialQueueJobsByEvent(eventId);
  renderSocialQueueJobs(jobs);
}

async function generateSocialQueueForEvent(eventId) {
  const client = supabaseClient();
  const { data, error } = await client.rpc("enqueue_social_jobs_for_event", {
    p_event_id: eventId,
    p_force: false
  });
  if (error) throw new Error(error.message || "Unable to generate social queue jobs.");
  const count = Number(data || 0);
  setModerationFeedback(t("admin_social_generate_success", { count }), "success");
  return count;
}

async function retryFailedSocialQueueForEvent(eventId) {
  const client = supabaseClient();
  const { data, error } = await client
    .from("social_queue")
    .update({
      status: "pending",
      scheduled_for: new Date().toISOString(),
      error_message: null
    })
    .eq("event_id", eventId)
    .eq("status", "failed")
    .lt("attempts", 3)
    .select("id");
  if (error) throw new Error(error.message || "Unable to retry failed jobs.");
  const count = Array.isArray(data) ? data.length : 0;
  setModerationFeedback(t("admin_social_retry_success", { count }), "success");
  return count;
}

async function markSocialQueueSkippedForEvent(eventId) {
  const client = supabaseClient();
  const { data, error } = await client
    .from("social_queue")
    .update({
      status: "skipped",
      error_message: null
    })
    .eq("event_id", eventId)
    .in("status", ["pending", "failed"])
    .select("id");
  if (error) throw new Error(error.message || "Unable to skip social jobs.");
  const count = Array.isArray(data) ? data.length : 0;
  setModerationFeedback(t("admin_social_skip_success", { count }), "success");
  return count;
}

async function updateModerationStatus(eventId, nextStatus, verificationNotes) {
  const session = await checkAdminSession();
  if (!isSessionAdmin(session)) {
    throw new Error(session ? t("admin_role_required") : t("admin_auth_required"));
  }
  const client = supabaseClient();
  const payload = {
    status: nextStatus,
    verification_notes: verificationNotes || null
  };

  if (USE_MODERATION_EDGE_FUNCTION) {
    const { data, error } = await client.functions.invoke(MODERATION_EDGE_FUNCTION_NAME, {
      body: {
        event_id: eventId,
        status: payload.status,
        verification_notes: payload.verification_notes
      }
    });
    console.log("[Marcha Debug] Moderation edge data:", data);
    console.log("[Marcha Debug] Moderation edge error:", error);
    if (error) throw new Error(error.message);
    return;
  }

  const { data, error } = await client
    .from(state.debug.tableName || "events")
    .update(payload)
    .eq("id", eventId)
    .select("id,status")
    .single();

  console.log("[Marcha Debug] Moderation update data:", data);
  console.log("[Marcha Debug] Moderation update error:", error);
  if (error) throw new Error(error.message);
}

function bindEvents() {
  bindPriceFreeToggle();
  attachTapFeedback();
  attachRecurrenceFieldListeners();
  updateInstallUiVisibility();
  dom.filtersForm.addEventListener("submit", (event) => event.preventDefault());
  if (dom.heroSearchForm) {
    // Fußzeile: Schnellwahl nutzt die vorhandenen Knöpfe (Zeit-Chips, Karte, Einreichen).
    document.querySelector(".site-footer")?.addEventListener("click", (event) => {
      const action = event.target.closest("[data-footer-action]")?.dataset.footerAction;
      if (!action) return;
      if (action === "submit") {
        (document.querySelector(".hero-submit-top") || dom.openSubmitModalHero)?.click();
        return;
      }
      if (action === "map") {
        (window.matchMedia("(max-width: 760px)").matches ? document.getElementById("bottomNavMap") : document.getElementById("viewToggleMap"))?.click();
      } else {
        const chip = document.querySelector(`#heroTimeRail [data-date-preset="${action}"]`);
        if (chip && !chip.classList.contains("is-active")) chip.click();
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    // „Suchen“: gefiltert wird schon beim Tippen, der Knopf führt zur Liste.
    dom.heroSearchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      dom.heroSearchInput?.blur();
      document.getElementById("discoverSection")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPromptEvent = event;
    logInstallUiState("event:beforeinstallprompt");
    updateInstallUiVisibility();
  });
  window.addEventListener("appinstalled", () => {
    deferredInstallPromptEvent = null;
    persistInstallBannerTimestamp(INSTALL_BANNER_INSTALLED_STORAGE_KEY, INSTALL_BANNER_INSTALLED_DAYS);
    logInstallUiState("event:appinstalled");
    updateInstallUiVisibility();
  });
  const standaloneDisplayQuery = window.matchMedia?.("(display-mode: standalone)");
  standaloneDisplayQuery?.addEventListener?.("change", () => {
    logInstallUiState("event:display-mode-change");
    updateInstallUiVisibility();
  });
  window.addEventListener("pageshow", () => {
    logInstallUiState("event:pageshow");
    updateInstallUiVisibility();
  });
  dom.searchInput.addEventListener("input", () => {
    syncHeroControlsFromSidebar();
    syncMapSheetControlsFromSidebar();
    debouncedApplyFilters();
  });
  dom.cityFilter.addEventListener("change", () => {
    syncHeroControlsFromSidebar();
    syncMapSheetControlsFromSidebar();
    debouncedApplyFilters();
  });
  dom.dateFilter.addEventListener("change", handleLegacyDateFilterChange);
  if (dom.timePresetGroup) {
    dom.timePresetGroup.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      const button = target?.closest("button[data-date-preset]");
      if (!button) return;
      applyDatePreset(button.dataset.datePreset || "");
    });
  }
  const mapBackToList = document.getElementById("mapBackToList");
  if (mapBackToList) {
    mapBackToList.addEventListener("click", () => setViewMode("list", { scroll: true }));
  }
  const heroTimeRail = document.getElementById("heroTimeRail");
  if (heroTimeRail) {
    heroTimeRail.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      const button = target?.closest("button[data-date-preset]");
      if (!button) return;
      const preset = normalizeDatePresetId(button.dataset.datePreset || "");
      if (preset && preset === normalizeDatePresetId(state.activeDatePreset)) {
        setDateRangeState({ start: null, end: null }, "");
        applyFilters();
        return;
      }
      applyDatePreset(button.dataset.datePreset || "");
    });
  }
  if (dom.dateRangeStart) {
    dom.dateRangeStart.addEventListener("change", handleCustomDateRangeInputChange);
  }
  if (dom.dateRangeEnd) {
    dom.dateRangeEnd.addEventListener("change", handleCustomDateRangeInputChange);
  }
  if (dom.nearbyToggle) {
    dom.nearbyToggle.addEventListener("click", async () => {
      if (state.nearbyOnly) {
        setNearbyFilterState({ nearbyOnly: false, showHint: false });
        applyFilters();
        return;
      }
      const locationReady = await ensureUserLocation();
      if (!locationReady) {
        setNearbyFilterState({ nearbyOnly: false, showHint: true });
        applyFilters();
        return;
      }
      setNearbyFilterState({ nearbyOnly: true, showHint: false });
      applyFilters();
    });
  }
  if (dom.nearbyRadiusGroup) {
    dom.nearbyRadiusGroup.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      const button = target?.closest("button[data-radius-km]");
      if (!button) return;
      setNearbyFilterState({
        nearbyOnly: state.nearbyOnly,
        radiusKm: button.dataset.radiusKm || state.radiusKm,
        showHint: state.nearbyHintVisible
      });
      if (state.nearbyOnly) applyFilters();
    });
  }
  if (dom.heroSearchInput) {
    dom.heroSearchInput.addEventListener("input", () => {
      syncSidebarFromHeroControls();
      syncMapSheetControlsFromSidebar();
      if (currentSearchQuery() && state.activeQuickCategoryId !== "all") {
        state.activeQuickCategoryId = "all";
        renderQuickCategories();
      }
      applyFilters();
    });
  }
  if (dom.mapSheetSearchInput) {
    dom.mapSheetSearchInput.addEventListener("input", () => {
      syncSidebarFromMapSheetControls();
      syncHeroControlsFromSidebar();
      debouncedApplyFilters();
    });
  }
  if (dom.mapSheetCityFilter) {
    dom.mapSheetCityFilter.addEventListener("change", () => {
      syncSidebarFromMapSheetControls();
      syncHeroControlsFromSidebar();
      debouncedApplyFilters();
    });
  }
  if (dom.mapSheetDateFilter) {
    dom.mapSheetDateFilter.addEventListener("change", () => {
      syncSidebarFromMapSheetControls();
      syncHeroControlsFromSidebar();
      handleLegacyDateFilterChange();
    });
  }
  if (dom.languageSwitch) {
    dom.languageSwitch.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-lang-switch]");
      if (!button) return;
      switchLanguage(button.dataset.langSwitch);
    });
  }
  if (dom.locationChip) {
    dom.locationChip.addEventListener("click", () => {
      setViewMode("list", { scroll: true });
      dom.heroSearchInput?.focus();
    });
  }
  if (dom.openSubmitModalHero) {
    dom.openSubmitModalHero.addEventListener("click", () => {
      setFormFeedback("");
      openSubmitModal();
    });
  }
  if (dom.heroFeedbackCta) {
    dom.heroFeedbackCta.addEventListener("click", () => {
      openBetaFeedback();
    });
  }
  if (dom.installBannerPrimary) {
    dom.installBannerPrimary.addEventListener("click", () => {
      handleInstallBannerPrimaryAction();
    });
  }
  if (dom.installBannerDismiss) {
    dom.installBannerDismiss.addEventListener("click", () => {
      persistInstallBannerTimestamp(INSTALL_BANNER_DISMISS_STORAGE_KEY, INSTALL_BANNER_DISMISS_DAYS);
      updateInstallUiVisibility();
    });
  }
  if (dom.mobileInstallEntryCta) {
    dom.mobileInstallEntryCta.addEventListener("click", () => {
      handleMobileInstallEntryAction();
    });
  }
  if (dom.mobileInstallEntryDismiss) {
    dom.mobileInstallEntryDismiss.addEventListener("click", () => {
      persistInstallBannerTimestamp(MOBILE_INSTALL_CTA_DISMISS_STORAGE_KEY, MOBILE_INSTALL_CTA_DISMISS_DAYS);
      updateInstallUiVisibility();
    });
  }
  ["openSubmitModalTop", "openSubmitModalTeaser"].forEach((buttonId) => {
    document.getElementById(buttonId)?.addEventListener("click", () => {
      setFormFeedback("");
      openSubmitModal();
    });
  });
  document.getElementById("bottomNavSaved")?.addEventListener("click", () => setSavedOnly(true));
  if (dom.bottomNavDiscover) {
    dom.bottomNavDiscover.addEventListener("click", (event) => {
      event.preventDefault();
      const wasSavedOnly = state.savedOnly;
      state.savedOnly = false;
      setViewMode("list", { scroll: true });
      if (wasSavedOnly) applyFilters();
    });
  }
  if (dom.bottomNavMap) {
    dom.bottomNavMap.addEventListener("click", (event) => {
      event.preventDefault();
      setViewMode("map", { scroll: true });
    });
  }
  if (dom.viewToggleList) {
    dom.viewToggleList.addEventListener("click", () => setViewMode("list", { scroll: true }));
  }
  if (dom.viewToggleMap) {
    dom.viewToggleMap.addEventListener("click", () => setViewMode("map", { scroll: true }));
  }
  if (dom.quickCategoryRail) {
    dom.quickCategoryRail.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-quick-category]");
      if (!button) return;
      const categoryId = String(button.dataset.quickCategory || "all");
      state.activeQuickCategoryId = categoryId;
      renderQuickCategories();
      applyFilters();
    });
  }
  if (dom.eventList) {
    dom.eventList.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      const resetButton = target.closest("button[data-action='empty-reset']");
      if (resetButton) {
        resetFilters();
        return;
      }
      if (target.closest("button[data-action='saved-show-all']")) {
        setSavedOnly(false);
        return;
      }
      const submitButton = target.closest("button[data-action='empty-open-submit']");
      if (submitButton) {
        setFormFeedback("");
        openSubmitModal();
      }
    });
  }
  if (dom.mapSearchAreaCta) {
    dom.mapSearchAreaCta.addEventListener("click", () => {
      refreshEventsForVisibleMapBounds();
    });
  }
  if (dom.mapSheetSortNearby) {
    dom.mapSheetSortNearby.addEventListener("click", () => {
      state.discoverySort = "nearby";
      applyFilters();
      if (state.selectedEventId) {
        const selectedEvent = state.filteredEvents.find((event) => event.id === state.selectedEventId);
        if (selectedEvent) {
          flyToEventWithMapSheetOffset(selectedEvent, map?.getZoom?.() || 13);
        }
      }
    });
  }
  if (dom.mapSheetSortSoonest) {
    dom.mapSheetSortSoonest.addEventListener("click", () => {
      state.discoverySort = "soonest";
      applyFilters();
    });
  }
  if (dom.mapSheetFilter) {
    dom.mapSheetFilter.addEventListener("click", () => {
      setViewMode("list", { scroll: true });
      dom.heroSearchInput?.focus();
    });
  }
  if (dom.mapBottomSheet) {
    dom.mapBottomSheet.addEventListener("focusin", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      if (target.closest(".map-sheet-search__input") || target.closest(".map-sheet-search__select")) {
        if (state.viewMode === "map") {
          pulseHaptic(8);
          setMapBottomSheetState("full");
          window.setTimeout(() => map?.invalidateSize(), 120);
        }
      }
    });
    dom.mapBottomSheet.addEventListener("focusout", () => {
      window.setTimeout(() => {
        const activeElement = document.activeElement;
        if (activeElement instanceof Element && dom.mapBottomSheet.contains(activeElement)) return;
        if (state.viewMode === "map" && state.mapSheet.state === "full") {
          setMapBottomSheetState("half");
        }
      }, 120);
    });
  }
  if (dom.eventDetails) {
    dom.eventDetails.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      const detailsPreviewButton = target.closest("button[data-action='details-preview']");
      if (detailsPreviewButton) {
        setMapBottomSheetState("full");
        window.setTimeout(() => map?.invalidateSize(), 100);
        return;
      }
      const detailsCollapseButton = target.closest("button[data-action='details-collapse']");
      if (detailsCollapseButton) {
        setMapBottomSheetState("peek");
        window.setTimeout(() => map?.invalidateSize(), 100);
        return;
      }
      const flyerHit = target.closest(".event-details__hero [data-gallery-item], .event-details__hero .event-details__image");
      const flyerImage = flyerHit?.matches("img") ? flyerHit : flyerHit?.querySelector("img");
      if (flyerImage) {
        openFlyerViewer(flyerImage.currentSrc || flyerImage.src, flyerImage.alt || "");
        return;
      }
      const favoriteDetailButton = target.closest("button[data-action='details-favorite']");
      if (favoriteDetailButton) {
        const eventId = favoriteDetailButton.dataset.eventId || state.selectedEventId;
        const isFavorite = toggleFavoriteEvent(eventId);
        favoriteDetailButton.classList.toggle("is-active", isFavorite);
        favoriteDetailButton.setAttribute("aria-pressed", String(isFavorite));
        document
          .querySelectorAll(`.event-card[data-event-id="${CSS.escape(String(eventId))}"] button[data-action='favorite-toggle']`)
          .forEach((button) => {
            button.classList.toggle("is-active", isFavorite);
            button.setAttribute("aria-pressed", String(isFavorite));
          });
        return;
      }
      const shareMenuButton = target.closest("button[data-action='details-share-menu']");
      if (shareMenuButton) {
        const menu = dom.eventDetails.querySelector(".event-details__share-menu");
        if (menu) {
          menu.hidden = !menu.hidden;
          shareMenuButton.setAttribute("aria-expanded", String(!menu.hidden));
        }
        return;
      }
      const shareButton = target.closest("button[data-action='details-share']");
      if (shareButton) {
        const eventId = shareButton.dataset.eventId || state.selectedEventId;
        const selectedEvent = findEventById(eventId) || state.activeEvent;
        if (selectedEvent) {
          shareEventFromDetails(selectedEvent);
        } else {
          setStatus(t("details_share_error"), "warning");
        }
        return;
      }
      const copyLinkButton = target.closest("button[data-action='details-copy-link']");
      if (copyLinkButton) {
        const eventId = copyLinkButton.dataset.eventId || state.selectedEventId;
        const selectedEvent = findEventById(eventId) || state.activeEvent;
        if (selectedEvent) {
          copyEventLinkFromDetails(selectedEvent);
        } else {
          setStatus(t("details_share_error"), "warning");
        }
        return;
      }
      const quickShareButton = target.closest("button[data-action='details-share-quick']");
      if (quickShareButton) {
        const eventId = quickShareButton.dataset.eventId || state.selectedEventId;
        const selectedEvent = findEventById(eventId) || state.activeEvent;
        if (selectedEvent) {
          const platform = quickShareButton.dataset.platform || "";
          shareEventViaQuickPlatform(selectedEvent, platform).then((success) => {
            if (!success) setStatus(t("details_share_error"), "warning");
          });
        } else {
          setStatus(t("details_share_error"), "warning");
        }
        return;
      }
      const addCalendarButton = target.closest("button[data-action='details-calendar']");
      if (addCalendarButton) {
        const eventId = addCalendarButton.dataset.eventId || state.selectedEventId;
        const selectedEvent = findEventById(eventId) || state.activeEvent;
        if (selectedEvent) {
          addEventToCalendar(selectedEvent);
        } else {
          setStatus(t("details_calendar_error"), "warning");
        }
        return;
      }
      const navigateButton = target.closest("button[data-action='details-navigate']");
      if (navigateButton) {
        const eventId = navigateButton.dataset.eventId || state.selectedEventId;
        const selectedEvent = findEventById(eventId) || state.activeEvent;
        if (selectedEvent) {
          openNavigationForEvent(selectedEvent);
        }
        return;
      }
      const listButton = target.closest("button[data-action='empty-switch-list']");
      if (listButton) {
        setViewMode("list", { scroll: true });
        return;
      }
      const sheetResetButton = target.closest("button[data-action='sheet-clear-filters']");
      if (sheetResetButton) {
        resetFilters();
        return;
      }
      const sheetExpandButton = target.closest("button[data-action='sheet-expand-search']");
      if (sheetExpandButton) {
        setMapBottomSheetState("full");
        dom.mapSheetSearchInput?.focus();
      }
    });
  }

  const mapSheetInlineFilterButton = document.getElementById("mapSheetInlineFilter");
  if (mapSheetInlineFilterButton) {
    mapSheetInlineFilterButton.addEventListener("click", () => {
      setViewMode("list", { scroll: true });
      dom.heroSearchInput?.focus();
    });
  }

  window.addEventListener("resize", () => {
    updateMapBottomSheetLayout();
    updateInstallUiVisibility();
    if (state.viewMode === "map") {
      window.setTimeout(() => map?.invalidateSize(), 140);
    }
  });

  if (dom.closeSubmitModal) {
    dom.closeSubmitModal.addEventListener("click", (event) => {
      event.preventDefault();
      closeSubmitModal();
    });
  }
  if (dom.submitModal) {
    dom.submitModal.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      const clickedBackdrop = target?.classList.contains("modal");
      if (clickedBackdrop || (target && target.closest("[data-modal-close]"))) {
        closeSubmitModal();
      }
    });
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && dom.submitModal && !dom.submitModal.hidden) {
      closeSubmitModal();
    }
  });
  dom.resetFilters.addEventListener("click", resetFilters);
  if (dom.mapSheetSearchInput || dom.mapSheetCityFilter || dom.mapSheetDateFilter) {
    dom.resetFilters.addEventListener("click", () => {
      syncMapSheetControlsFromSidebar();
    });
  }
  dom.clearGenresButton.addEventListener("click", clearGenreSelection);

  dom.genreFilterGroup.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-genre]");
    if (!button) return;
    const { genre } = button.dataset;
    if (!genre) return;

    if (state.activeGenres.has(genre)) state.activeGenres.delete(genre);
    else state.activeGenres.add(genre);

    renderGenreFilter();
    applyFilters();
  });

  if (dom.formRecurrenceType) {
    dom.formRecurrenceType.addEventListener("change", updateRecurrenceFormState);
  }
  if (dom.formDate) {
    dom.formDate.addEventListener("change", () => {
      if (!dom.formRecurrenceStartDate || dom.formRecurrenceStartDate.value) return;
      dom.formRecurrenceStartDate.value = dom.formDate.value || "";
    });
  }
  updateRecurrenceFormState();
  if (dom.eventForm) {
    dom.eventForm.addEventListener("submit", handleCreateEventSubmit);
  }
  if (dom.adminAuthForm) {
    dom.adminAuthForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!dom.adminAuthEmail || !dom.adminAuthPassword) return;
      const email = dom.adminAuthEmail.value.trim().toLowerCase();
      const password = dom.adminAuthPassword.value;
      if (!email || !password) return;
      setAdminAuthFeedback("");
      try {
        const client = supabaseClient();
        const { error } = await client.auth.signInWithPassword({
          email,
          password
        });
        if (error) throw error;
        setAdminAuthFeedback(t("admin_login_success"), "success");
        await checkAdminSession();
        await reloadEventsAndRender();
      } catch (error) {
        console.error("Admin login failed:", error);
        setAdminAuthFeedback(
          `${t("admin_login_error")} ${error?.message || ""}`.trim(),
          "error"
        );
      }
    });
  }
  if (dom.adminSignOut) {
    dom.adminSignOut.addEventListener("click", async () => {
      try {
        const client = supabaseClient();
        await client.auth.signOut();
        state.adminSession = null;
        setAdminAuthFeedback("");
        setModerationFeedback("");
        renderAdminAuthState(null);
        renderModerationPanel();
      } catch (error) {
        console.error("Admin logout failed:", error);
      }
    });
  }
  if (dom.moderationList) {
    dom.moderationList.addEventListener("click", async (event) => {
      const actionButton = event.target.closest("button[data-action]");
      if (!actionButton) return;
      const action = actionButton.dataset.action;
      const card = actionButton.closest(".admin-card");
      if (!card) return;
      const eventId = card.dataset.eventId;
      if (!eventId) return;

      if (action === "replace-image") {
        const input = card.querySelector("input[data-admin-replace-input]");
        if (input && !actionButton.disabled) {
          input.click();
        }
        return;
      }

      const notesInput = card.querySelector("textarea[data-notes]");
      const verificationNotes = notesInput ? notesInput.value.trim() : "";
      const nextStatus = action === "approve" ? "approved" : "rejected";

      actionButton.disabled = true;
      setModerationFeedback("");
      try {
        await updateModerationStatus(eventId, nextStatus, verificationNotes);
        setModerationFeedback(
          nextStatus === "approved" ? t("admin_update_success_approved") : t("admin_update_success_rejected"),
          "success"
        );
        await reloadEventsAndRender();
      } catch (error) {
        console.error("Moderation fehlgeschlagen:", error);
        setModerationFeedback(`${t("admin_update_error")} ${error.message || ""}`.trim(), "error");
      } finally {
        actionButton.disabled = false;
      }
    });

    dom.moderationList.addEventListener("change", async (event) => {
      const input = event.target.closest("input[data-admin-replace-input]");
      if (!input) return;
      const file = input.files && input.files[0];
      input.value = "";
      if (!file) return;

      const card = input.closest(".admin-card");
      const replaceBtn = card?.querySelector("button[data-action='replace-image']");
      const thumb = card?.querySelector(".admin-card__thumb");
      const eventId = card?.dataset.eventId;
      if (!eventId) return;

      if (replaceBtn) {
        replaceBtn.disabled = true;
        replaceBtn.textContent = t("admin_replace_image_loading");
      }
      setModerationFeedback("");
      try {
        const { publicUrl } = await replaceAdminEventMainImage(eventId, file);
        if (thumb) {
          thumb.removeAttribute("hidden");
          const sep = publicUrl.includes("?") ? "&" : "?";
          thumb.src = `${publicUrl}${sep}t=${Date.now()}`;
        }
        const ph = card?.querySelector(".admin-card__thumb-placeholder");
        if (ph) ph.remove();
        setModerationFeedback(t("admin_replace_image_success"), "success");
        await reloadEventsAndRender();
      } catch (error) {
        console.error("Admin image replace failed:", error);
        setModerationFeedback(`${t("admin_replace_image_error")} ${error.message || ""}`.trim(), "error");
      } finally {
        if (replaceBtn) {
          replaceBtn.disabled = false;
          replaceBtn.textContent = t("admin_replace_image");
        }
      }
    });
  }
  const bindAdminSocialAction = (button, handler) => {
    if (!button) return;
    button.addEventListener("click", async () => {
      const eventId = ensureAdminSocialEventId();
      if (!eventId) return;
      const session = await checkAdminSession();
      if (!isSessionAdmin(session)) {
        setModerationFeedback(t("admin_role_required"), "error");
        return;
      }
      button.disabled = true;
      try {
        await handler(eventId);
        await loadSocialQueueForEvent(eventId);
      } catch (error) {
        console.error("Admin social action failed:", error);
        setModerationFeedback(`${t("admin_social_action_error")} ${error.message || ""}`.trim(), "error");
      } finally {
        button.disabled = false;
      }
    });
  };
  bindAdminSocialAction(dom.socialQueueLoadButton, loadSocialQueueForEvent);
  bindAdminSocialAction(dom.socialQueueGenerateButton, generateSocialQueueForEvent);
  bindAdminSocialAction(dom.socialQueueRetryButton, retryFailedSocialQueueForEvent);
  bindAdminSocialAction(dom.socialQueueSkipButton, markSocialQueueSkippedForEvent);
}

// Einreicher-Daten (nur für Admins) über die geschützte Datenbank-Funktion ergänzen.
async function mergeAdminEventPrivateFields(client, rows) {
  const list = Array.isArray(rows) ? rows.filter(Boolean) : [];
  const ids = [...new Set(list.map((row) => Number(row.id)).filter((id) => Number.isFinite(id)))];
  if (!ids.length) return rows;
  const { data, error } = await client.rpc("marcha_admin_event_private", { p_ids: ids });
  if (error) {
    console.warn("[Marcha Debug] Admin private fields not loaded:", error.message);
    return rows;
  }
  const byId = new Map((data || []).map((item) => [Number(item.id), item]));
  for (const row of list) {
    const extra = byId.get(Number(row.id));
    if (!extra) continue;
    row.contact_email = extra.contact_email ?? null;
    row.submitted_by = extra.submitted_by ?? null;
    row.verification_notes = extra.verification_notes ?? null;
  }
  return rows;
}

async function fetchEventsFromSupabase() {
  if (!SUPABASE_URL || !SUPABASE_URL.includes("supabase.co")) {
    throw new Error("Supabase-URL ist ungültig.");
  }
  if (!SUPABASE_ANON_KEY || SUPABASE_ANON_KEY.includes("[hier deinen anon key einsetzen]")) {
    throw new Error("Supabase-Anon-Key fehlt. Bitte in app.js eintragen.");
  }

  const client = supabaseClient();
  const tableName = state.debug.tableName || "events";
  const isAdmin = isSessionAdmin(state.adminSession);
  const columns = isAdmin ? EVENT_ADMIN_COLUMNS : EVENT_PUBLIC_COLUMNS;
  const { data, error } = await client.from(tableName).select(columns).order("event_date", { ascending: true });
  if (isAdmin && !error) await mergeAdminEventPrivateFields(client, data);

  console.log("[Marcha Debug] Supabase table:", tableName);
  console.log("[Marcha Debug] Supabase data:", data);
  console.log("[Marcha Debug] Supabase error:", error);

  if (error) throw new Error(error.message);
  return (data || []).map(normalizeEvent);
}

async function loadEvents() {
  setStatus(t("status_loading"), "loading");
  state.eventsLoaded = false;
  state.debug.hasError = false;
  state.debug.errorMessage = "";
  state.debug.fallbackReason = t("debug_note_pending");
  state.debug.supabaseLoadedCount = 0;
  updateDebugPanel();

  try {
    const data = await fetchEventsFromSupabase();
    state.debug.supabaseLoadedCount = data.length;

    if (!data.length) {
      state.allEvents = [];
      state.moderationEvents = [];
      state.eventsLoaded = true;
      state.sourceType = "supabase-empty";
      state.debug.fallbackReason = t("debug_note_no_data");
      setStatus(t("status_no_data"), "warning");
      updateDebugPanel();
      return;
    }

    state.moderationEvents = isSessionAdmin(state.adminSession) ? data : [];
    const approvedExpanded = expandRecurringEvents(data.filter(isApprovedEvent)).filter((e) => !isHiddenFromPublicListing(e));
    state.allEvents = applyDistanceData(approvedExpanded);
    state.eventsLoaded = true;
    state.sourceType = "supabase";
    state.debug.fallbackReason = t("debug_note_supabase");
    if (state.isAdminMode && isSessionAdmin(state.adminSession)) {
      setStatus(t("admin_mode_active"), "ok");
    } else {
      setStatus(t("status_connected", { count: state.allEvents.length }), "ok");
    }
    updateDebugPanel();
  } catch (error) {
    console.error("Supabase Fehler:", error);
    state.allEvents = [];
    state.moderationEvents = [];
    state.eventsLoaded = true;
    state.sourceType = "supabase-error";
    state.debug.hasError = true;
    state.debug.errorMessage = error.message;
    state.debug.fallbackReason = t("debug_note_error");
    setStatus(t("status_error"), "warning");
    updateDebugPanel();
  }
}

async function startApp() {
  state.favoriteEventIds = loadFavoriteEventIds();
  applyRuntimeEnvironmentState();
  suppressInstallUiOnAppLoad();
  registerServiceWorker();
  const query = readQueryParams();
  const urlLang = String(query.lang || "").trim().toLowerCase();
  if (isSupportedLanguageCode(urlLang)) {
    state.lang = urlLang;
    persistLanguagePreference(urlLang);
  } else {
    const savedLang = readSavedLanguagePreference();
    state.lang = savedLang || resolveLanguageFromBrowser(languageFallbackForHost());
  }
  void trackLandingSource(query.source);
  state.isAdminMode = resolveAdminMode(query.admin);
  applyStaticTranslations();
  applyLegacyUiCleanupOverrides();
  renderQuickCategories();
  renderAdminAuthState(null);
  renderEventDetails(null);
  bindMapBottomSheetDrag();
  updateMapBottomSheetLayout();
  initMap();
  setViewMode("list");
  bindEvents();
  bindEventDetailOverlay();
  // Direktlink ?submit=1 (z. B. von veranstalter.html) öffnet das Eintrage-Formular.
  if (new URLSearchParams(window.location.search).get("submit") === "1") {
    openSubmitModal();
  }
  setupEventLocationAutocomplete();
  renderNearbyFilterControls();
  countVisitOnce();
  setupInstallBanner();
  setupMobileInstallEntry();
  await primeUserLocationOnAppLoad();
  await checkAdminSession();
  await loadEvents();
  updateFilterOptions();
  applyFiltersFromQuery();
  syncHeroControlsFromSidebar();
  applyFilters();
  if (query.eventId) {
    // Event-Link (?event_id=…, z. B. Knopf „Ver en Marcha“ auf /e/<id>): Detailansicht öffnen wie beim Tippen auf die Karte.
    // Serien stehen in der Liste nur als Termine (<id>::<YYYY-MM-DD>) → nächsten Termin der Serie nehmen.
    const sharedEvent = findEventById(query.eventId) || findNextOccurrenceOfSeries(query.eventId);
    if (sharedEvent) {
      openEventFromCard(sharedEvent);
    }
  }
  updateMapBottomSheetLayout();
  renderModerationPanel();
}

startApp();
