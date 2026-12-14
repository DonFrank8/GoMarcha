#!/usr/bin/env node
/**
 * Marcha-Flyer rendern: HTML (feste Pixelmaße) → JPG mit Playwright/Chromium.
 *
 *   node .claude/skills/marcha-flyer/render.mjs <flyer.html> <ausgabe.jpg> <breite> <höhe> [qualität=92]
 *
 * Beispiel:
 *   node .claude/skills/marcha-flyer/render.mjs /tmp/…/lolas-post.html /tmp/…/lolas-post.jpg 1080 1350
 *
 * - Wartet, bis alle Schriften geladen sind (document.fonts.ready) und alle Bilder fertig sind.
 * - Meldet Texte, die über ihren Kasten hinauslaufen (Überlauf), und Schriften, die nicht geladen wurden.
 * - Schriften im HTML immer lokal einbinden, z. B.
 *     <link rel="stylesheet" href="file:///…/.claude/skills/marcha-flyer/node_modules/@fontsource/montserrat/800.css">
 *   (vorher einmal `npm install` im Skill-Ordner). Nie über fonts.googleapis.com laden.
 */
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

// Playwright ist global vorinstalliert (require findet es von überall, import nicht).
const { chromium } = createRequire(import.meta.url)("playwright");

const [, , htmlArg, outArg, wArg, hArg, qArg] = process.argv;
if (!htmlArg || !outArg || !wArg || !hArg) {
  console.error("Aufruf: node render.mjs <flyer.html> <ausgabe.jpg> <breite> <höhe> [qualität]");
  process.exit(2);
}
const width = Number(wArg);
const height = Number(hArg);
const quality = Number(qArg || 92);

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("requestfailed", (r) => errors.push(`Nicht geladen: ${r.url()}`));
  await page.goto(pathToFileURL(path.resolve(htmlArg)).href, { waitUntil: "networkidle" });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((img) => (img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; }))));
  });
  const report = await page.evaluate(() => {
    const over = [];
    for (const el of document.querySelectorAll("body *")) {
      const cs = getComputedStyle(el);
      if (cs.display === "none" || !el.textContent.trim() || el.children.length) continue;
      if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 2) {
        over.push(`${el.tagName.toLowerCase()}${el.className ? "." + String(el.className).split(" ")[0] : ""}: „${el.textContent.trim().slice(0, 40)}“`);
      }
    }
    const fonts = [...document.fonts].filter((f) => f.status !== "loaded" && f.status !== "unloaded").map((f) => `${f.family} ${f.weight} (${f.status})`);
    const used = [...new Set([...document.querySelectorAll("body *")].map((e) => getComputedStyle(e).fontFamily.split(",")[0].replace(/["']/g, "").trim()))];
    const missing = used.filter((fam) => fam && !document.fonts.check(`16px "${fam}"`));
    return { over, fonts, missing };
  });
  await page.screenshot({ path: outArg, type: "jpeg", quality, clip: { x: 0, y: 0, width, height } });
  console.log(`✅ ${outArg} (${width}×${height}, Qualität ${quality})`);
  if (report.over.length) console.log(`⚠️  Text läuft über (prüfen!):\n  - ${report.over.join("\n  - ")}`);
  if (report.missing.length) console.log(`⚠️  Schrift nicht geladen: ${report.missing.join(", ")}`);
  if (errors.length) console.log(`⚠️  Fehler beim Laden:\n  - ${errors.join("\n  - ")}`);
} finally {
  await browser.close();
}
