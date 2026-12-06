import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DATA_DIR = join(ROOT, 'data');
const OUT_FILE = join(ROOT, 'frontend', 'src', 'generated', 'snapshot.json');

function loadJson(name) {
  return JSON.parse(readFileSync(join(DATA_DIR, name), 'utf8'));
}

const meta = loadJson('meta.json');
const spacecraft = loadJson('spacecraft.json');
const vehicles = loadJson('vehicles.json');

function dateKey(item) {
  const m = String(item?.launch_date || '').match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (m) return `${m[3]}-${m[2]}-${m[1]}`;
  return `${String(item?.year || 0).padStart(4, '0')}-00-00`;
}

const categories = [...new Set(spacecraft.map((s) => s.category).filter(Boolean))].sort();
const recentSpacecraft = [...spacecraft]
  .sort((a, b) => dateKey(b).localeCompare(dateKey(a)) || (b.serial_no || 0) - (a.serial_no || 0))
  .slice(0, 20);

const snapshot = {
  meta,
  categories,
  spacecraft: recentSpacecraft,
  vehicles: vehicles.slice(0, 12),
};

mkdirSync(dirname(OUT_FILE), { recursive: true });
writeFileSync(OUT_FILE, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
console.log(`Wrote ${OUT_FILE} (${recentSpacecraft.length} spacecraft, ${categories.length} categories).`);
