"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { parseLaunchHtml, parseSpacecraftHtml } = require("../ingest/parse.js");

const FIXTURES_DIR = path.join(__dirname, "fixtures");

describe("india-isro-missions HTML fixture parser", () => {
  it("parses launch missions and spacecraft missions including 2024–2026 rows", () => {
    const launchHtml = fs.readFileSync(path.join(FIXTURES_DIR, "LaunchMissions.sample.html"), "utf8");
    const spaceHtml = fs.readFileSync(path.join(FIXTURES_DIR, "SpacecraftMissions.sample.html"), "utf8");
    const launches = parseLaunchHtml(launchHtml);
    const spacecraft = parseSpacecraftHtml(spaceHtml);

    assert.ok(launches.length >= 3, "expected at least 3 launch fixtures");
    assert.ok(spacecraft.length >= 3, "expected at least 3 spacecraft fixtures");

    const proba = launches.find((l) => /PSLV-C59/i.test(l.title));
    assert.ok(proba, "PSLV-C59 launch fixture missing");
    assert.ok(proba.source_url.includes("isro.gov.in"));

    const nisar = spacecraft.find((s) => /NISAR/i.test(s.name));
    assert.ok(nisar, "NISAR spacecraft fixture missing");
    assert.ok(nisar.launch_date);
  });
});
