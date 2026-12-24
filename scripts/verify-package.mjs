// Cek paket hasil build bisa diimpor sebagai ESM dan CJS.
import { provinces, regencies, getProvince, getRegency, isValidCode } from '../dist/index.js';
import { districts, getDistrict } from '../dist/districts.js';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const cjs = require('../dist/index.cjs');
const cjsDistricts = require('../dist/districts.cjs');

const checks = [
  ['ESM provinces', provinces.length === 38],
  ['ESM regencies', regencies.length === 514],
  ['ESM getProvince', getProvince('32')?.name === 'Jawa Barat'],
  ['ESM getRegency', getRegency('3273')?.name === 'Kota Bandung'],
  ['ESM isValidCode', isValidCode('3273', 4) === true],
  ['ESM districts', districts.length === 7285],
  ['ESM getDistrict', getDistrict('32.73.01')?.regencyCode === '3273'],
  ['CJS provinces', cjs.provinces.length === 38],
  ['CJS regencies', cjs.regencies.length === 514],
  ['CJS districts', cjsDistricts.districts.length === 7285],
];
for (const [name, ok] of checks) console.log(`${ok ? 'LULUS' : 'GAGAL'} ${name}`);
if (checks.some(([, ok]) => !ok)) process.exit(1);
