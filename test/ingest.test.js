"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { isUnchanged, buildDatasets, assertCountWithinDropLimit } = require("../ingest/run.js");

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

  it("recognises a refresh that changed nothing", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "same-"));
    try {
      fs.writeFileSync(path.join(dir, "a.json"), "[1]\n");
      assert.equal(isUnchanged(dir, { "a.json": "[1]\n" }), true);
      assert.equal(isUnchanged(dir, { "a.json": "[2]\n" }), false);
      assert.equal(isUnchanged(dir, { "a.json": "[1]\n", "b.json": "[]\n" }), false);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
