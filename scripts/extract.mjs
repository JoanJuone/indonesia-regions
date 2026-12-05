// Ekstrak data wilayah dari SQL Kepmendagri menjadi regions.json
// Kode: 2 digit provinsi, 4 digit kab/kota, 7 digit kecamatan, 10 digit desa.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = process.argv[2];
if (!root) throw new Error('pakai: node extract.mjs <folder-repo>');
const sql = readFileSync(join(root, 'data/raw/wilayah-kemendagri.sql'), 'utf8');

// baris: ('11','ACEH'), atau ('11.01','KABUPATEN ...')
const re = /\('(\d{2}(?:\.\d{2})?(?:\.\d{2})?(?:\.\d{3})?)','((?:[^'\\]|\\.)*)'\)/g;
const rows = [];
let m;
while ((m = re.exec(sql)) !== null) {
  rows.push({ code: m[1], name: m[2].replace(/\\'/g, "'").replace(/\\\\/g, '\\') });
}

const provinces = new Map();
const regencies = [];
for (const r of rows) {
  const parts = r.code.split('.');
  if (parts.length === 1) provinces.set(parts[0], { code: parts[0], name: r.name });
  else if (parts.length === 2) {
    regencies.push({
      code: parts[0] + parts[1],
      provinceCode: parts[0],
      name: r.name,
      type: /^KOTA/i.test(r.name) ? 'kota' : 'kabupaten',
    });
  }
}

const out = {
  source: {
    name: 'Kepmendagri No 300.2.2-2138 Tahun 2025 (Kode Wilayah)',
    upstream: 'https://github.com/cahyadsn/wilayah',
    license: 'MIT',
    retrievedAt: new Date().toISOString().slice(0, 10),
  },
  counts: { provinces: provinces.size, regencies: regencies.length },
  provinces: [...provinces.values()].sort((a, b) => a.code.localeCompare(b.code)),
  regencies: regencies.sort((a, b) => a.code.localeCompare(b.code)),
};

mkdirSync(join(root, 'data'), { recursive: true });
writeFileSync(join(root, 'data/regions.json'), JSON.stringify(out, null, 2) + '\n', 'utf8');
console.log(`provinsi=${out.counts.provinces} kabupaten/kota=${out.counts.regencies}`);
