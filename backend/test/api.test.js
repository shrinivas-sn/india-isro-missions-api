'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { createApp } = require('../src/app');
const { ATTRIBUTION } = require('../src/isro-service');

function listen(app) {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}` }));
  });
}

async function getJson(baseUrl, path) {
  const res = await fetch(`${baseUrl}${path}`);
  return { status: res.status, headers: res.headers, body: await res.json() };
}

test('known-truth ISRO missions: NISAR, PSLV-C59/Proba-3, and ANVESHA', async () => {
  const { app } = createApp({ rateLimit: false, quiet: true });
  const { server, url } = await listen(app);
  try {
    const nisar = await getJson(url, '/v1/spacecraft/49-nisar');
    assert.equal(nisar.status, 200);
    assert.equal(nisar.body.success, true);
    assert.equal(nisar.body.data.name, 'NISAR');
    assert.equal(nisar.body.data.year, 2025);
    assert.equal(nisar.body.data.launch_vehicle, 'GSLV-F16');
    assert.equal(nisar.body.meta.attribution, ATTRIBUTION);

    const anvesha = await getJson(url, '/v1/spacecraft/50-anvesha-eos-n1');
    assert.equal(anvesha.status, 200);
    assert.equal(anvesha.body.data.name, 'ANVESHA (EOS-N1)');
    assert.equal(anvesha.body.data.year, 2026);
    assert.equal(anvesha.body.data.launch_vehicle, 'PSLV-C62');

    const proba = await getJson(url, '/v1/launches/98-pslv-c59-proba-3-mission');
    assert.equal(proba.status, 200);
    assert.equal(proba.body.data.title, 'PSLV-C59/Proba-3 Mission');
    assert.equal(proba.body.data.year, 2024);
    assert.equal(proba.body.data.payload, 'Proba-3');
  } finally {
    await new Promise((r) => server.close(r));
  }
});

test('endpoints return valid envelopes, limit defaults/caps, filters, and CORS *', async () => {
  const { app } = createApp({ rateLimit: false, quiet: true });
  const { server, url } = await listen(app);
  try {
    const health = await getJson(url, '/health');
    assert.equal(health.status, 200);
    assert.equal(health.headers.get('access-control-allow-origin'), '*');
    assert.equal(health.body.data.status, 'operational');
    assert.ok(health.body.data.counts.launches >= 100);
    assert.ok(health.body.data.counts.spacecraft >= 130);

    const sc = await getJson(url, '/v1/spacecraft');
    assert.equal(sc.status, 200);
    assert.equal(sc.body.data.length, 20);
    assert.equal(sc.body.meta.limit, 20);

    const scFiltered = await getJson(url, '/v1/spacecraft?q=Chandrayaan&limit=100');
    assert.equal(scFiltered.status, 200);
    assert.ok(scFiltered.body.data.length >= 2);
    assert.ok(scFiltered.body.data.every((x) => /chandrayaan/i.test(x.name)));

    const launches = await getJson(url, '/v1/launches?vehicle=LVM3&outcome=successful');
    assert.equal(launches.status, 200);
    assert.ok(launches.body.data.length >= 1);

    // ISRO's launch table leaves remarks blank for these, but its spacecraft table says "Launch unsuccessful".
    for (const id of ['105-pslv-c62-eos-n1-mission', '85-sslv-d1-eos-d2-mission', '14-gslv-d1-gsat-1', '3-slv-3-d1-rs-d1']) {
      const failed = await getJson(url, `/v1/launches/${id}`);
      assert.equal(failed.body.data.outcome, 'unsuccessful', id);
    }
    const proba = await getJson(url, '/v1/launches/98-pslv-c59-proba-3-mission');
    assert.equal(proba.body.data.outcome, 'successful');
    const listed = await getJson(url, '/v1/launches?outcome=successful&q=PSLV-C62');
    assert.equal(listed.body.meta.total_matched, 0);

    const vehicles = await getJson(url, '/v1/vehicles');
    assert.equal(vehicles.status, 200);
    const names = vehicles.body.data.map((v) => v.vehicle);
    for (const family of ['PSLV', 'GSLV', 'LVM3', 'SSLV', 'ASLV', 'SLV-3', 'Ariane']) assert.ok(names.includes(family), family);
    assert.ok(names.length < 20 && !names.includes('Unknown'), names.join());
    assert.equal(vehicles.body.data.find((v) => v.vehicle === 'ASLV').launches, 4);
    assert.equal(vehicles.body.data.find((v) => v.vehicle === 'SLV-3').launches, 4);

    const badCategory = await getJson(url, '/v1/spacecraft?category=nope');
    assert.equal(badCategory.status, 404);
    assert.equal(badCategory.body.error.code, 'UNKNOWN_CATEGORY');

    const meta = await getJson(url, '/v1/meta');
    assert.equal(meta.status, 200);
    assert.equal(meta.body.data.first_year, 1975);
    assert.equal(meta.body.data.latest_spacecraft.year >= 2026, true);
  } finally {
    await new Promise((r) => server.close(r));
  }
});

test('validation returns 400 on bad year/limit/hostile params, 404 on unknown id/outcome, and 429 on rate limit', async () => {
  const { app } = createApp({ rateLimit: false, quiet: true });
  const { server, url } = await listen(app);
  try {
    for (const bad of [
      '/v1/launches?limit=101',
      '/v1/launches?limit=0',
      '/v1/spacecraft?year=notayear',
      '/v1/spacecraft?offset=-1',
      '/v1/launches?year=2024&year=2025',
      '/v1/spacecraft?vehicle[name]=PSLV',
      '/v1/spacecraft/%',
    ]) {
      const res = await getJson(url, bad);
      assert.equal(res.status, 400, bad);
      assert.equal(res.body.success, false);
      assert.equal(res.body.error.code, 'INVALID_PARAM');
    }

    const notFoundSc = await getJson(url, '/v1/spacecraft/does-not-exist');
    assert.equal(notFoundSc.status, 404);
    assert.equal(notFoundSc.body.error.code, 'NOT_FOUND');

    const notFoundLaunch = await getJson(url, '/v1/launches/does-not-exist');
    assert.equal(notFoundLaunch.status, 404);
    assert.equal(notFoundLaunch.body.error.code, 'NOT_FOUND');

    const badOutcome = await getJson(url, '/v1/launches?outcome=aborted');
    assert.equal(badOutcome.status, 404);
    assert.equal(badOutcome.body.error.code, 'UNKNOWN_OUTCOME');
  } finally {
    await new Promise((r) => server.close(r));
  }

  const rlApp = createApp({ rateLimitMax: 1, quiet: true }).app;
  const rl = await listen(rlApp);
  try {
    const first = await getJson(rl.url, '/v1/vehicles');
    assert.equal(first.status, 200);
    const second = await getJson(rl.url, '/v1/vehicles');
    assert.equal(second.status, 429);
    assert.equal(second.body.error.code, 'RATE_LIMITED');
  } finally {
    await new Promise((r) => rl.server.close(r));
  }
});
