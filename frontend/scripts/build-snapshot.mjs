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

const categories = [...new Set(spacecraft.map((s) => s.category).filter(Boolean))].sort();
const recentSpacecraft = [...spacecraft]
  .sort((a, b) => (b.year || 0) - (a.year || 0) || String(b.launch_date || '').localeCompare(String(a.launch_date || '')))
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
