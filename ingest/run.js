"use strict";

const https = require("node:https");
const fs = require("node:fs");
const path = require("node:path");
const { parseLaunchHtml, parseSpacecraftHtml } = require("./parse.js");

const LAUNCH_URL = "https://www.isro.gov.in/LaunchMissions.html";
const SPACECRAFT_URL = "https://www.isro.gov.in/SpacecraftMissions.html";
const REPO_URL = "https://github.com/shrinivas-sn/india-isro-missions-api";
const DATA_DIR = path.join(__dirname, "..", "data");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function fetchText(url, retries = 3, gapMs = 15000) {
  return new Promise((resolve, reject) => {
    const attempt = (n) => {
      const req = https.get(
        url,
        { family: 4, timeout: 30000, headers: { "User-Agent": `india-isro-missions-api/0.1 (+${REPO_URL})` } },
        (res) => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            const chunks = [];
            res.on("data", (c) => chunks.push(c));
            res.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
          } else if (n < retries && [429, 500, 502, 503, 504].includes(res.statusCode)) {
            sleep(gapMs).then(() => attempt(n + 1));
          } else {
            reject(new Error(`HTTP ${res.statusCode} fetching ${url}`));
          }
        }
      );
      req.on("timeout", () => req.destroy(new Error(`Timeout fetching ${url}`)));
      req.on("error", (err) => {
        if (n < retries) sleep(gapMs).then(() => attempt(n + 1));
        else reject(err);
      });
    };
    attempt(1);
  });
}

function assertCountWithinDropLimit(prevCount, nextCount, label) {
  if (prevCount > 0 && nextCount < prevCount * 0.9) {
    throw new Error(`${label} count drop > 10% (${prevCount} -> ${nextCount}); refusing write`);
  }
}

function buildDatasets(launchHtml, spaceHtml, fetchedAt = new Date().toISOString()) {
  const launches = parseLaunchHtml(launchHtml);
  const spacecraft = parseSpacecraftHtml(spaceHtml);
  const vehicleCounts = new Map();
  for (const l of launches) {
    const v = l.vehicle || "Unknown";
    if (!vehicleCounts.has(v)) vehicleCounts.set(v, { vehicle: v, launches: 0, spacecraft: 0 });
    vehicleCounts.get(v).launches += 1;
  }
  for (const s of spacecraft) {
    const v = s.launch_vehicle || "Unknown";
    if (!vehicleCounts.has(v)) vehicleCounts.set(v, { vehicle: v, launches: 0, spacecraft: 0 });
    vehicleCounts.get(v).spacecraft += 1;
  }
  const vehicles = [...vehicleCounts.values()].sort((a, b) => (b.launches + b.spacecraft) - (a.launches + a.spacecraft));
  const years = [...new Set([...launches, ...spacecraft].map((x) => x.year).filter(Boolean))].sort((a, b) => a - b);
  return {
    launches,
    spacecraft,
    vehicles,
    meta: {
      source: "Indian Space Research Organisation (ISRO)",
      attribution: "Data: Indian Space Research Organisation (ISRO), DOS, Government of India (isro.gov.in).",
      source_urls: [LAUNCH_URL, SPACECRAFT_URL],
      fetched_at: fetchedAt,
      counts: { launches: launches.length, spacecraft: spacecraft.length, vehicles: vehicles.length },
      first_year: years[0] || null,
      last_year: years[years.length - 1] || null,
    },
  };
}

async function run({ outDir = DATA_DIR } = {}) {
  const launchHtml = await fetchText(LAUNCH_URL);
  const spaceHtml = await fetchText(SPACECRAFT_URL);
  const next = buildDatasets(launchHtml, spaceHtml);

  const metaPath = path.join(outDir, "meta.json");
  if (fs.existsSync(metaPath)) {
    const prev = JSON.parse(fs.readFileSync(metaPath, "utf8"));
    assertCountWithinDropLimit(prev.counts?.launches || 0, next.launches.length, "launches");
    assertCountWithinDropLimit(prev.counts?.spacecraft || 0, next.spacecraft.length, "spacecraft");
  }

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "launches.json"), `${JSON.stringify(next.launches, null, 2)}\n`);
  fs.writeFileSync(path.join(outDir, "spacecraft.json"), `${JSON.stringify(next.spacecraft, null, 2)}\n`);
  fs.writeFileSync(path.join(outDir, "vehicles.json"), `${JSON.stringify(next.vehicles, null, 2)}\n`);
  fs.writeFileSync(metaPath, `${JSON.stringify(next.meta, null, 2)}\n`);
  console.log(`launches=${next.launches.length} spacecraft=${next.spacecraft.length}`);
  return next;
}

if (require.main === module) {
  run().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { run, buildDatasets, assertCountWithinDropLimit };
