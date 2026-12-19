// Test der Planungslogik ohne Datenbank: node --experimental-strip-types supabase/functions/social-week-planner/plan.test.ts
import { planWeek, wallToUtcMs, isoWeekKey, mondayOf, occurrencesForWeek, MAX_COLLECTION_EVENTS, IG_TOP_EVENTS } from "./plan.ts";

let failed = 0;
const eq = (name: string, got: unknown, want: unknown) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : ` → got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`}`);
};
const TZ = "Europe/Madrid";
const img = "https://example.com/a.jpg";

// Zeitzone: Winter UTC+1, Sommer UTC+2, Umstellung 29.03.2026
eq("Winterzeit 13:30", new Date(wallToUtcMs("2026-11-19", "13:30", TZ)).toISOString(), "2026-11-19T12:30:00.000Z");
eq("Sommerzeit 13:30", new Date(wallToUtcMs("2026-07-02", "13:30", TZ)).toISOString(), "2026-07-02T11:30:00.000Z");
eq("Umstellungstag 12:00", new Date(wallToUtcMs("2026-03-29", "12:00", TZ)).toISOString(), "2026-03-29T10:00:00.000Z");
eq("ISO-Woche 16.11.2026", isoWeekKey("2026-11-16"), "2026-W47");
eq("ISO-Woche 28.12.2026", isoWeekKey("2026-12-28"), "2026-W53");
eq("ISO-Woche 04.01.2027", isoWeekKey("2027-01-04"), "2027-W01");
eq("ISO-Woche 01.01.2027 (gehört zu 2026)", isoWeekKey("2027-01-01"), "2026-W53");
eq("ISO-Woche 29.12.2025", isoWeekKey("2025-12-29"), "2026-W01");
eq("Montag von So 22.11.", mondayOf("2026-11-22"), "2026-11-16");

const events = [
  { id: "a", name: "Salsa Night", genre: "salsa", event_date: "2026-11-27", event_time: "21:00", city: "Marbella", location_name: "Bar Uno", image_url: img, status: "approved" },
  { id: "b", name: "Rock Band", genre: "rock", event_date: "2026-11-28", event_time: "22:00", city: "Fuengirola", location_name: "Rock Bar", image_url: "", status: "approved" },
  { id: "c", name: "Jazz Tuesday", genre: "jazz", event_date: "2026-11-24", event_time: "20:00", city: "Málaga", location_name: "Jazz Club", image_url: img, status: "approved" },
  { id: "d", name: "Weekly DJ", genre: "dj", is_recurring: true, recurrence_type: "weekly", recurrence_weekday: 5, recurrence_start_date: "2026-10-01", event_time: "23:00", city: "Mijas", image_url: img, status: "approved" },
  { id: "e", name: "Pending", genre: "salsa", event_date: "2026-11-27", event_time: "21:00", status: "pending", image_url: img },
  { id: "f", name: "Featured Sunday", genre: "pop", event_date: "2026-11-29", event_time: "18:00", city: "Nerja", image_url: img, featured: true, status: "approved" },
];

// Planung am Sonntag 22.11. 10:00 für die Woche ab 23.11.
const now = wallToUtcMs("2026-11-22", "10:00", TZ);
const { slots, occurrences } = planWeek(events, "2026-11-23", { tz: TZ, nowMs: now, fallbackImage: "https://fallback" });
eq("Termine (pending raus, Serie Fr dabei)", occurrences.map((o) => o.ref), ["c", "a", "d::2026-11-27", "b", "f"]);
eq("Plätze (Di/Sa-Highlight entfallen: kein freies Event mit Bild; Fr-Reel + So-Sammelpost neu)", slots.map((s) => s.slot_key), ["2026-W48:mon_collection", "2026-W48:wed_highlight", "2026-W48:thu_collection", "2026-W48:fri_reel", "2026-W48:sun_collection"]);
const mon = slots[0];
eq("Mo-Sammelpost mit nur 1 Event", [mon.main.id, mon.members.length], ["c", 0]);
eq("Mo-Post 13:30 Ortszeit", mon.scheduled_at, "2026-11-23T12:30:00.000Z");
const thu = slots[2];
eq("Do-Sammelpost: 3 Fr–So-Events (auch ohne Bild), DJ-Serie nicht im Text", [thu.main.id, ...thu.members.map((m) => m.ref)].sort(), ["a", "b", "f"].sort());
eq("Do-Sammelpost: Intro nennt Gesamtzahl 4, „+ 1 plan más“", [thu.caption.includes("4 planes de música en directo"), thu.caption.includes("+ 1 plan más en gomarcha.com"), thu.caption.includes("Weekly DJ")], [true, true, false]);
eq("Do-Hauptevent = Featured mit Bild", thu.main.id, "f");
eq("Text listet Rock Band (ohne Bild)", thu.caption.includes("Rock Band"), true);
eq("Mi-Highlight = Featured", slots[1].main.id, "f");
const withSat = planWeek([...events, { id: "g", name: "Sat Gig", genre: "jazz", event_date: "2026-11-28", event_time: "20:00", image_url: img, status: "approved" }], "2026-11-23", { tz: TZ, nowMs: now });
eq("Sa-Highlight: anderes Event als Mi, mit Bild", withSat.slots.map((s) => `${s.slot_id}=${s.main.id}`), ["mon_collection=c", "wed_highlight=f", "thu_collection=f", "fri_reel=f", "sat_highlight=g", "sun_collection=f"]);
eq("Hashtags max 5, beginnt mit #gomarcha", [thu.hashtags.split(" ").length <= 5, thu.hashtags.startsWith("#gomarcha")], [true, true]);
const pref = planWeek(events, "2026-11-23", { tz: TZ, nowMs: now, preferMain: { "2026-W48:wed_highlight": "a" } });
eq("Bevorzugtes Highlight bleibt", pref.slots[1].main.id, "a");

// Am Donnerstag 21:00 sind Mo + Mi + Do (20:00) vorbei → nur noch Fr/Sa/So
const late = planWeek(events, "2026-11-23", { tz: TZ, nowMs: wallToUtcMs("2026-11-26", "21:00", TZ) });
eq("Vergangene Plätze fallen weg", late.slots.map((s) => s.slot_id), ["fri_reel", "sat_highlight", "sun_collection"]);

// ── Neue Plätze (2.12.2026): Di-Highlight, Fr-Reel, So-Sammelpost, Do-Bilderstrecke ──
const wk = planWeek([
  ...events,
  { id: "w", name: "Wed Gig", genre: "blues", event_date: "2026-11-25", event_time: "21:00", image_url: img, status: "approved" },
  { id: "s", name: "Sunday Jam", genre: "jazz", event_date: "2026-11-29", event_time: "15:00", image_url: img, status: "approved" },
], "2026-11-23", { tz: TZ, nowMs: now });
const slot = (id: string) => wk.slots.find((x) => x.slot_id === id)!;
eq("Di-Highlight: Event von Mi/Do, Di 20:00", [slot("tue_highlight").main.id, slot("tue_highlight").scheduled_at], ["w", "2026-11-24T19:00:00.000Z"]);
eq("Mi-Highlight nimmt nicht dasselbe Event wie Di", slot("wed_highlight").main.id !== "w", true);
eq("Fr-Reel: Typ reel, Fr 17:00, Medien-Daten", [slot("fri_reel").type, slot("fri_reel").scheduled_at, slot("fri_reel").media?.kind, slot("fri_reel").media?.title], ["reel", "2026-11-27T16:00:00.000Z", "reel", "Este finde en la Costa"]);
eq("Fr-Reel-Text: eigener Titel", slot("fri_reel").caption.startsWith("Este finde en la Costa · "), true);
eq("Do: Reel angefordert (19.12.2026), Gesamtzahl + Zeitraum", [slot("thu_collection").type, slot("thu_collection").media?.kind, slot("thu_collection").media?.total, slot("thu_collection").media?.range], ["reel", "reel", 5, "27–29 nov"]);
eq("Mo: Reel „La semana“ (19.12.2026)", [slot("mon_collection").type, slot("mon_collection").media?.kind, slot("mon_collection").media?.scope], ["reel", "reel", "weekdays"]);
const sun = slot("sun_collection");
eq("So-Sammelpost: nur Sonntags-Events, So 13:00", [[sun.main.id, ...sun.members.map((m) => m.id)].sort(), sun.scheduled_at], [["f", "s"], "2026-11-29T12:00:00.000Z"]);
eq("So-Text: Domingo-Titel + CTA", [sun.caption.startsWith("Domingo en la Costa · 29 nov"), sun.caption.includes("¿Plan para el domingo?"), sun.caption_fb.includes("This Sunday")], [true, true, true]);

// Begonnene Termine fallen weg
eq("Begonnene Termine raus", occurrencesForWeek(events, "2026-11-23", wallToUtcMs("2026-11-27", "21:30", TZ), TZ).map((o) => o.ref), ["d::2026-11-27", "b", "f"]);

const multi = planWeek([{ id: "m", name: "M", genre: "pop, rock, latin hits", event_date: "2026-11-28", event_time: "20:00", city: "Fuengirola", image_url: img, status: "approved" }], "2026-11-23", { tz: TZ, nowMs: now });
eq("Hashtag nur erstes Genre", multi.slots[0].hashtags, "#gomarcha #Fuengirola #pop #CostaDelSol");
const mixed = planWeek([{ ...events[3] }, { id: "x", name: "X", genre: "dj", event_date: "2026-11-27", event_time: "22:00", image_url: img, status: "approved" }], "2026-11-23", { tz: TZ, nowMs: now });
eq("Sammelpost-Hauptevent lieber kein Serientermin", mixed.slots.find((s) => s.slot_id === "thu_collection")!.main.id, "x");

// ── Sammelpost-Grenze (1.12.2026): 40 Events Fr–So ──────────────────────────────
const GENRES = ["salsa", "rock", "jazz", "pop", "blues", "flamenco", "soul", "funk"];
const big: Record<string, unknown>[] = [];
for (let i = 0; i < 40; i++) {
  const day = ["2026-11-27", "2026-11-28", "2026-11-29"][i % 3];
  const kind = i % 10;
  big.push({
    id: `n${i}`, name: `Band Nummer ${i} mit einem etwas längeren Namen`, artist_name: `Band Nummer ${i} mit einem etwas längeren Namen`,
    genre: kind === 0 ? "dj set" : GENRES[i % GENRES.length],
    ...(kind === 1
      ? { is_recurring: true, recurrence_type: "weekly", recurrence_weekday: 6, recurrence_start_date: "2026-10-01" }
      : { event_date: day }),
    event_time: `${String(18 + (i % 5)).padStart(2, "0")}:00`,
    city: ["Marbella", "Fuengirola", "Málaga", "Benalmádena"][i % 4],
    location_name: `Lokal ${i % 6}`, // nur 6 Lokale → viele Events pro Lokal
    image_url: i % 4 === 3 ? "" : img, featured: i === 37, status: "approved",
  });
}
const bigPlan = planWeek(big, "2026-11-23", { tz: TZ, nowMs: now });
const bigThu = bigPlan.slots.find((s) => s.slot_id === "thu_collection")!;
const listed = [bigThu.main, ...bigThu.members];
const evLines = bigThu.caption.split("\n").filter((l) => l.includes(" — "));
const total = bigPlan.occurrences.filter((o) => [5, 6, 0].includes(new Date(`${o.ymd}T12:00:00Z`).getUTCDay())).length;
eq("40 Events: Instagram nennt nur die Top 3", evLines.length, IG_TOP_EVENTS);
eq("40 Events: Facebook listet alle 10", bigThu.caption_fb.split("\n").filter((l) => l.includes(" — ")).length <= MAX_COLLECTION_EVENTS, true);
eq("40 Events: Reel ohne „Desliza“-Hinweis (19.12.2026)", bigThu.caption.includes("Desliza"), false);
eq("40 Events: Top 3 = Hauptevent zuerst ausgewählt", bigThu.caption.includes(bigThu.main.ev.name), true);
eq("40 Events: genau 10 genannt", listed.length, 10);
const perVenue = new Map<string, number>();
listed.forEach((o) => perVenue.set(o.ev.location_name, (perVenue.get(o.ev.location_name) || 0) + 1));
eq("40 Events: max. 2 pro Lokal", Math.max(...perVenue.values()) <= 2, true);
eq("40 Events: keine DJ-Sets/Serien", listed.some((o) => o.recurring || String(o.ev.genre).includes("dj")), false);
eq("40 Events: Featured dabei und Hauptevent", bigThu.main.id, "n37");
eq("40 Events: Instagram inkl. Hashtags < 2.000 Zeichen", `${bigThu.caption}\n\n${bigThu.hashtags}`.length < 2000, true);
eq("40 Events: Intro nennt Gesamtzahl", bigThu.caption.includes(`${total} planes de música en directo del viernes al domingo. Nuestros 3 favoritos:`), true);
eq("40 Events: „+ N“ korrekt (IG)", bigThu.caption.includes(`+ ${total - 3} planes más en gomarcha.com`), true);
eq("40 Events: „+ N“ korrekt (FB, auch englisch)", [bigThu.caption_fb.includes(`+ ${total - 10} planes más en gomarcha.com`), bigThu.caption_fb.includes(`+ ${total - 10} more on gomarcha.com`)], [true, true]);
eq("40 Events: Genre-Vielfalt (max. 2 je Genre)", Math.max(...[...listed.reduce((m, o) => m.set(o.ev.genre, (m.get(o.ev.genre) || 0) + 1), new Map<string, number>()).values()]) <= 2, true);
eq("40 Events: collection_event_ids = im FB-Text genannte Events", bigThu.members.every((m) => bigThu.caption_fb.includes(m.ev.name)), true);
eq("40 Events: Bild von einem genannten Event", bigThu.image_url === img, true);

// Sicherheitsnetz: sehr lange Namen → so lange kürzen, bis < 2.000 Zeichen
const longNames = big.map((e) => ({ ...e, artist_name: `${e.artist_name} `.repeat(4) }));
const longThu = planWeek(longNames, "2026-11-23", { tz: TZ, nowMs: now }).slots.find((s) => s.slot_id === "thu_collection")!;
eq("Lange Namen: Instagram ≤ 2.000 Zeichen, Auswahl bleibt bei 10", `${longThu.caption}\n\n${longThu.hashtags}`.length <= 2000 && longThu.members.length === 9, true);
eq("Lange Namen: „+ N“ passt (Top 3)", longThu.caption.includes(`+ ${total - 3} planes más`), true);

// Nur DJ-Sets/Serien → dürfen auffüllen (bis 3)
const onlyDj = planWeek([
  { id: "x1", name: "DJ Uno", genre: "dj", event_date: "2026-11-27", event_time: "22:00", location_name: "A", image_url: img, status: "approved" },
  { id: "x2", name: "DJ Dos", genre: "dj set", event_date: "2026-11-28", event_time: "22:00", location_name: "B", image_url: img, status: "approved" },
  { ...events[3] },
  { id: "x3", name: "DJ Tres", genre: "dj", event_date: "2026-11-29", event_time: "22:00", location_name: "C", image_url: img, status: "approved" },
  { id: "x4", name: "Band", genre: "rock", event_date: "2026-11-29", event_time: "20:00", location_name: "D", image_url: img, status: "approved" },
], "2026-11-23", { tz: TZ, nowMs: now }).slots.find((s) => s.slot_id === "thu_collection")!;
eq("Wenig Events: DJ/Serie füllen auf 3 auf", [1 + onlyDj.members.length, onlyDj.caption.includes("Band"), onlyDj.caption.includes("+ 2 planes más")], [3, true, true]);

console.log(`\n${failed ? `${failed} FEHLER` : "Alle Tests ok"}`);
if (failed) process.exit(1);
