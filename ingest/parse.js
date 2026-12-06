"use strict";

function cleanText(html) {
  return String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", "\"")
    .replaceAll("&#39;", "'")
    .replaceAll("&nbsp;", " ")
    .replace(/&UpArrowDownArrow;|⇅/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function extractFirstHref(html, baseOrigin = "https://www.isro.gov.in") {
  const m = /href=["']([^"']+)["']/i.exec(String(html || ""));
  if (!m || !m[1] || m[1] === "#") return null;
  if (/^https?:\/\//i.test(m[1])) return m[1];
  return `${baseOrigin}/${m[1].replace(/^\//, "")}`;
}

function slugify(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function extractYear(dateStr) {
  const m = /\b(19\d{2}|20\d{2})\b/.exec(String(dateStr || ""));
  return m ? Number(m[1]) : null;
}

function extractCells(trHtml) {
  return [...trHtml.matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((m) => m[1]);
}

/** Launcher family for a label such as "PSLV-C40", "GSLV Mk III D1" or "Ariane5-V160"; null when it names none. */
function vehicleFamily(label) {
  const s = String(label || "").toUpperCase();
  if (/LVM-?\s?3|GSLV[\s-]*MK[\s-]*III/.test(s)) return "LVM3";
  const own = /\b(PSLV|GSLV|SSLV|ASLV|SLV-3)/.exec(s);
  if (own) return own[1];
  const other = /^(ARIANE|DELTA|FALCON|VOSTOK|MOLNIYA|SHUTTLE|C-1 ?INTERCOSMOS)/.exec(s);
  return other
    ? { ARIANE: "Ariane", DELTA: "Delta", FALCON: "Falcon 9", VOSTOK: "Vostok", MOLNIYA: "Molniya", SHUTTLE: "Space Shuttle" }[other[1]] || "C-1 Intercosmos"
    : null;
}

function parseLaunchHtml(html) {
  const out = [];
  for (const m of String(html || "").matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const rawCells = extractCells(m[1]);
    if (rawCells.length < 4) continue;
    const slText = cleanText(rawCells[0]);
    if (!/^\d+$/.test(slText)) continue;
    const title = cleanText(rawCells[1]);
    const launchDate = cleanText(rawCells[2]);
    const vehicle = cleanText(rawCells[3]);
    const payload = rawCells[4] !== undefined ? cleanText(rawCells[4]) : null;
    const remarks = rawCells[5] !== undefined ? cleanText(rawCells[5]) : null;
    const detailUrl = extractFirstHref(rawCells[1]) || "https://www.isro.gov.in/LaunchMissions.html";
    out.push({
      id: `${slText}-${slugify(title)}`,
      serial_no: Number(slText),
      title,
      launch_date: launchDate || null,
      year: extractYear(launchDate),
      // ISRO leaves the vehicle blank on early launches whose title names it.
      vehicle: vehicle || vehicleFamily(title),
      vehicle_family: vehicleFamily(vehicle || title),
      payload: payload || null,
      remarks: remarks || null,
      source_url: detailUrl,
      attribution: "Data: Indian Space Research Organisation (ISRO), DOS, Government of India (isro.gov.in).",
    });
  }
  return out;
}

function parseSpacecraftHtml(html) {
  const out = [];
  let currentCategory = null;
  for (const m of String(html || "").matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const rawCells = extractCells(m[1]);
    if (rawCells.length === 1) {
      const cat = cleanText(rawCells[0]);
      if (cat && !/sl no/i.test(cat)) currentCategory = cat;
      continue;
    }
    if (rawCells.length < 4) continue;
    const slText = cleanText(rawCells[0]);
    if (!/^\d+$/.test(slText)) continue;
    const name = cleanText(rawCells[1]);
    const launchDate = cleanText(rawCells[2]);
    const vehicle = cleanText(rawCells[3]);
    const status = rawCells[4] !== undefined ? cleanText(rawCells[4]) : null;
    const detailUrl = extractFirstHref(rawCells[1]) || "https://www.isro.gov.in/SpacecraftMissions.html";
    out.push({
      id: `${slText}-${slugify(name)}`,
      serial_no: Number(slText),
      name,
      category: currentCategory,
      launch_date: launchDate || null,
      year: extractYear(launchDate),
      launch_vehicle: vehicle || null,
      vehicle_family: vehicleFamily(vehicle),
      status: status || null,
      source_url: detailUrl,
      attribution: "Data: Indian Space Research Organisation (ISRO), DOS, Government of India (isro.gov.in).",
    });
  }
  return out;
}

module.exports = { vehicleFamily, parseLaunchHtml, parseSpacecraftHtml };
