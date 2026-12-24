// Ekstrak data wilayah dari SQL Kepmendagri menjadi regions.json dan districts.json
// Kode: 2 digit provinsi, 4 digit kab/kota, 6 digit kecamatan, 10 digit desa/kelurahan.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2];
if (!root) throw new Error('pakai: node scripts/extract.mjs <folder-repo> [tanggal-unduh YYYY-MM-DD]');
const sql = readFileSync(join(root, 'data/raw/wilayah-kemendagri.sql'), 'utf8');

const decree = /Kepmendagri No ([\d.-]+) Tahun (\d{4})/.exec(sql);
if (!decree) throw new Error('nomor Kepmendagri tidak ditemukan di kepala berkas SQL');

// baris: ('11','Aceh') atau ('11.01','Kabupaten ...'); kutip di dalam nama ditulis '' atau \'
const re = /\('(\d{2}(?:\.\d{2}){0,2})','((?:[^'\\]|\\.|'')*)'\)/g;
const provinces = [];
const regencies = [];
const districts = [];
for (const [, dotted, raw] of sql.matchAll(re)) {
  const code = dotted.replaceAll('.', '');
  const name = raw.replace(/\\(.)|''/g, (_, c) => c ?? "'").replace(/\s+/g, ' ').trim();
  if (code.length === 2) provinces.push({ code, name });
  else if (code.length === 4) {
    regencies.push({
      code,
      provinceCode: code.slice(0, 2),
      name,
      type: /^kota /i.test(name) ? 'kota' : 'kabupaten',
    });
  } else districts.push({ code, regencyCode: code.slice(0, 4), name });
}
const byCode = (a, b) => (a.code < b.code ? -1 : 1);
for (const rows of [provinces, regencies, districts]) rows.sort(byCode);

// Tanpa tanggal baru, tanggal lama dipertahankan supaya hasilnya sama setiap kali dijalankan.
const target = join(root, 'data/regions.json');
const previous = existsSync(target) ? JSON.parse(readFileSync(target, 'utf8')).source.retrievedAt : undefined;
const retrievedAt = process.argv[3] ?? previous;
if (!/^\d{4}-\d{2}-\d{2}$/.test(retrievedAt ?? '')) throw new Error('sebutkan tanggal unduh, mis. 2026-12-24');

const out = {
  source: {
    name: `Kepmendagri No ${decree[1]} Tahun ${decree[2]} (Kode Wilayah)`,
    upstream: 'https://github.com/cahyadsn/wilayah',
    license: 'MIT',
    retrievedAt,
  },
  counts: { provinces: provinces.length, regencies: regencies.length },
  provinces,
  regencies,
};
writeFileSync(target, JSON.stringify(out, null, 2) + '\n');
// Satu baris per kecamatan: tetap ringkas, tetapi perubahan data mudah dibaca.
writeFileSync(join(root, 'data/districts.json'), `[\n${districts.map((d) => JSON.stringify(d)).join(',\n')}\n]\n`);
console.log(`provinsi=${provinces.length} kabupaten/kota=${regencies.length} kecamatan=${districts.length}`);
