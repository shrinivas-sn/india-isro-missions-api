'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ATTRIBUTION = 'Data: Indian Space Research Organisation (ISRO), DOS, Government of India (isro.gov.in).';
const SOURCE_NAME = 'Indian Space Research Organisation (ISRO)';
const SOURCE_URL = 'https://www.isro.gov.in/LaunchMissions.html';
const DEFAULT_DATA_DIR = path.resolve(__dirname, '..', '..', 'data');
const MAX_QUERY_LEN = 120;

class ApiError extends Error {
  constructor(status, code, message, extra = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}

function readJson(dir, name) {
  return JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
}

function cleanStringParam(raw, name) {
  if (raw === undefined || raw === null) return undefined;
  if (typeof raw !== 'string') {
    throw new ApiError(400, 'INVALID_PARAM', `'${name}' must be a string.`);
  }
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.length > MAX_QUERY_LEN) {
    throw new ApiError(400, 'INVALID_PARAM', `'${name}' exceeds ${MAX_QUERY_LEN} characters.`);
  }
  return trimmed;
}

function parseNonNegInt(raw, name, defaultVal, maxVal = Infinity) {
  if (raw === undefined || raw === '') return defaultVal;
  if (typeof raw !== 'string' || !/^\d+$/.test(raw.trim())) {
    throw new ApiError(400, 'INVALID_PARAM', `'${name}' must be a non-negative integer.`);
  }
  const n = Number(raw.trim());
  if (!Number.isInteger(n) || n < 0 || n > maxVal) {
    throw new ApiError(400, 'INVALID_PARAM', `'${name}' must be between 0 and ${maxVal}.`);
  }
  return n;
}

function parseLimit(raw, defaultVal = 20, maxVal = 100) {
  if (raw === undefined || raw === '') return defaultVal;
  if (typeof raw !== 'string' || !/^\d+$/.test(raw.trim())) {
    throw new ApiError(400, 'INVALID_PARAM', `'limit' must be an integer between 1 and ${maxVal}.`);
  }
  const n = Number(raw.trim());
  if (!Number.isInteger(n) || n < 1 || n > maxVal) {
    throw new ApiError(400, 'INVALID_PARAM', `'limit' must be between 1 and ${maxVal}.`);
  }
  return n;
}

function parseYear(raw) {
  if (raw === undefined || raw === '') return undefined;
  if (typeof raw !== 'string' || !/^\d{4}$/.test(raw.trim())) {
    throw new ApiError(400, 'INVALID_PARAM', `'year' must be a four-digit year (e.g. 2025).`);
  }
  const y = Number(raw.trim());
  if (y < 1960 || y > 2100) {
    throw new ApiError(400, 'INVALID_PARAM', `'year' must be between 1960 and 2100.`);
  }
  return y;
}

function rejectBracketedKeys(query) {
  for (const key of Object.keys(query || {})) {
    if (key.includes('[') || key.includes(']')) {
      throw new ApiError(400, 'INVALID_PARAM', 'Nested or array query parameters are not supported.');
    }
  }
}

function missionKey(text) {
  return String(text || '').split('/')[0].toUpperCase().replace(/\bMISSION\b/g, '').replace(/[^A-Z0-9]/g, '');
}

/** ISRO often leaves launch remarks blank, so a failure recorded only in its spacecraft table also counts. */
function deriveOutcome(launch, failedVehicles) {
  const r = String(launch.remarks || '').toLowerCase();
  if (!r) return failedVehicles.has(missionKey(launch.title)) ? 'unsuccessful' : 'successful';
  if (r.includes('unsuccessful') || r.includes('not accomplished') || r.includes('fail')) return 'unsuccessful';
  return 'other';
}

/** CONVENTIONS: an unknown enum-like value is a 404 that lists the valid values. */
function unknownValue(name, value, valid) {
  return new ApiError(404, `UNKNOWN_${name.toUpperCase()}`, `Unknown ${name} '${String(value).slice(0, 64)}'. Valid values: ${valid.join(', ')}.`, {
    valid_values: valid,
  });
}

function createIsroService({ dataDir = DEFAULT_DATA_DIR } = {}) {
  const spacecraft = readJson(dataDir, 'spacecraft.json');
  const failedVehicles = new Set(
    spacecraft.filter((s) => /launch unsuccessful/i.test(s.status || '')).map((s) => missionKey(s.launch_vehicle)),
  );
  const launches = readJson(dataDir, 'launches.json').map((l) => ({ ...l, outcome: deriveOutcome(l, failedVehicles) }));
  const vehicles = readJson(dataDir, 'vehicles.json');
  const meta = readJson(dataDir, 'meta.json');

  const spacecraftById = new Map(spacecraft.map((s) => [s.id.toLowerCase(), s]));
  const launchesById = new Map(launches.map((l) => [l.id.toLowerCase(), l]));
  const categories = [...new Set(spacecraft.map((s) => s.category).filter(Boolean))].sort();
  const statuses = [...new Set(spacecraft.map((s) => s.status).filter(Boolean))].sort();

  function getSpacecraft(query = {}) {
    rejectBracketedKeys(query);
    const q = cleanStringParam(query.q, 'q');
    const vehicle = cleanStringParam(query.vehicle, 'vehicle');
    const category = cleanStringParam(query.category || query.orbit, 'category');
    const status = cleanStringParam(query.status, 'status');
    const year = parseYear(query.year);
    const limit = parseLimit(query.limit, 20, 100);
    const offset = parseNonNegInt(query.offset, 'offset', 0, 10000);

    const qLow = q ? q.toLowerCase() : null;
    const vLow = vehicle ? vehicle.toLowerCase() : null;
    const cLow = category ? category.toLowerCase() : null;
    const sLow = status ? status.toLowerCase() : null;
    if (cLow && !categories.some((c) => c.toLowerCase().includes(cLow))) throw unknownValue('category', category, categories);
    if (sLow && !statuses.some((s) => s.toLowerCase().includes(sLow))) throw unknownValue('status', status, statuses);

    const filtered = spacecraft.filter((item) => {
      if (qLow) {
        const hay = `${item.name} ${item.category || ''} ${item.launch_vehicle || ''} ${item.status || ''}`.toLowerCase();
        if (!hay.includes(qLow)) return false;
      }
      if (vLow && !String(item.launch_vehicle || '').toLowerCase().includes(vLow)) return false;
      if (cLow && !String(item.category || '').toLowerCase().includes(cLow)) return false;
      if (sLow && !String(item.status || '').toLowerCase().includes(sLow)) return false;
      if (year !== undefined && item.year !== year) return false;
      return true;
    });

    const items = filtered.slice(offset, offset + limit);
    return {
      items,
      totalMatched: filtered.length,
      filters: {
        q: q ?? null,
        vehicle: vehicle ?? null,
        category: category ?? null,
        status: status ?? null,
        year: year ?? null,
        limit,
        offset,
      },
    };
  }

  function getSpacecraftById(id) {
    const key = String(id || '').trim().toLowerCase();
    const hit = spacecraftById.get(key);
    if (!hit) {
      throw new ApiError(404, 'NOT_FOUND', `Spacecraft '${String(id).slice(0, 64)}' not found.`);
    }
    return hit;
  }

  function getLaunches(query = {}) {
    rejectBracketedKeys(query);
    const q = cleanStringParam(query.q, 'q');
    const vehicle = cleanStringParam(query.vehicle, 'vehicle');
    const outcome = cleanStringParam(query.outcome, 'outcome');
    const year = parseYear(query.year);
    const limit = parseLimit(query.limit, 20, 100);
    const offset = parseNonNegInt(query.offset, 'offset', 0, 10000);

    if (outcome && !['successful', 'unsuccessful', 'other'].includes(outcome.toLowerCase())) {
      throw new ApiError(404, 'UNKNOWN_OUTCOME', `Unknown outcome '${outcome}'. Valid values: successful, unsuccessful, other.`, {
        valid_values: ['successful', 'unsuccessful', 'other'],
      });
    }

    const qLow = q ? q.toLowerCase() : null;
    const vLow = vehicle ? vehicle.toLowerCase() : null;
    const oLow = outcome ? outcome.toLowerCase() : null;

    const filtered = launches.filter((item) => {
      if (qLow) {
        const hay = `${item.title} ${item.payload || ''} ${item.vehicle || ''} ${item.remarks || ''}`.toLowerCase();
        if (!hay.includes(qLow)) return false;
      }
      if (vLow && !String(item.vehicle || '').toLowerCase().includes(vLow)) return false;
      if (oLow && item.outcome !== oLow) return false;
      if (year !== undefined && item.year !== year) return false;
      return true;
    });

    const items = filtered.slice(offset, offset + limit);
    return {
      items,
      totalMatched: filtered.length,
      filters: {
        q: q ?? null,
        vehicle: vehicle ?? null,
        outcome: outcome ?? null,
        year: year ?? null,
        limit,
        offset,
      },
    };
  }

  function getLaunchById(id) {
    const key = String(id || '').trim().toLowerCase();
    const hit = launchesById.get(key);
    if (!hit) {
      throw new ApiError(404, 'NOT_FOUND', `Launch mission '${String(id).slice(0, 64)}' not found.`);
    }
    return hit;
  }

const MONTHS_NUM = {
  jan: '01',
  feb: '02',
  mar: '03',
  apr: '04',
  may: '05',
  jun: '06',
  jul: '07',
  aug: '08',
  sep: '09',
  oct: '10',
  nov: '11',
  dec: '12',
};

function dateSortKey(item) {
  const y = String(item?.year || 0).padStart(4, '0');
  const raw = String(item?.launch_date || '').trim();
  const dmy = raw.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (dmy) return `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
  const mon = raw.match(/^([A-Za-z]{3})\s+(\d{1,2}),\s*(\d{4})$/);
  if (mon && MONTHS_NUM[mon[1].toLowerCase()]) {
    return `${mon[3]}-${MONTHS_NUM[mon[1].toLowerCase()]}-${mon[2].padStart(2, '0')}`;
  }
  return `${y}-00-00`;
}

function newestByDate(list) {
  let best = null;
  let bestKey = '';
  for (const item of list) {
    const key = dateSortKey(item);
    if (!best || key > bestKey) {
      best = item;
      bestKey = key;
    }
  }
  return best;
}

  function getVehicles() {
    return vehicles;
  }

  function getMeta() {
    return {
      ...meta,
      categories,
      statuses,
      latest_launch: newestByDate(launches),
      latest_spacecraft: newestByDate(spacecraft),
    };
  }

  return {
    getSpacecraft,
    getSpacecraftById,
    getLaunches,
    getLaunchById,
    getVehicles,
    getMeta,
    attribution: ATTRIBUTION,
    sourceName: SOURCE_NAME,
    sourceUrl: SOURCE_URL,
  };
}

module.exports = {
  ApiError,
  ATTRIBUTION,
  SOURCE_NAME,
  SOURCE_URL,
  createIsroService,
};
