"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { buildDatasets, assertCountWithinDropLimit } = require("../ingest/run.js");

const FIXTURES_DIR = path.join(__dirname, "fixtures");

describe("india-isro-missions ingest pipeline", () => {
  it("builds normalised spacecraft, launches, and vehicles datasets from HTML", () => {
    const launchHtml = fs.readFileSync(path.join(FIXTURES_DIR, "LaunchMissions.sample.html"), "utf8");
    const spaceHtml = fs.readFileSync(path.join(FIXTURES_DIR, "SpacecraftMissions.sample.html"), "utf8");
    const result = buildDatasets(launchHtml, spaceHtml);
    assert.ok(result.launches.length >= 4);
    assert.ok(result.spacecraft.length >= 4);
    assert.ok(result.vehicles.length >= 2);
    assert.ok(result.meta.fetched_at);
  });

  it("throws and refuses write on >10% accidental record drop", () => {
    assert.throws(() => assertCountWithinDropLimit(100, 85, "launches"), /drop/i);
    assert.doesNotThrow(() => assertCountWithinDropLimit(100, 95, "launches"));
  });
});
