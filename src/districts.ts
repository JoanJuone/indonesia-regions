import data from '../data/districts.json' with { type: 'json' };
import { freezeRows, groupBy, nameKey, normalizeCode } from './text.js';

export interface District {
  /** Kode wilayah kecamatan, 6 digit, mis. "327301". */
  readonly code: string;
  /** Kode kabupaten/kota induk, 4 digit. */
  readonly regencyCode: string;
  /** Nama resmi, tanpa awalan "Kecamatan" atau "Distrik". */
  readonly name: string;
}

/** Semua kecamatan (di Papua disebut distrik). */
export const districts: readonly District[] = freezeRows(data as District[]);

const districtByCode = new Map(districts.map((d) => [d.code, d]));
const districtsByRegency = groupBy(districts, (d) => d.regencyCode);
const districtsByKey = groupBy(districts, (d) => nameKey(d.name));

/** Ambil kecamatan berdasarkan kode 6 digit, dengan atau tanpa titik ("327301" atau "32.73.01"). */
export function getDistrict(code: string): District | undefined {
  return districtByCode.get(normalizeCode(code, 6) ?? '');
}

/** Daftar kecamatan dalam satu kabupaten/kota. */
export function districtsOf(regencyCode: string): District[] {
  return [...(districtsByRegency.get(normalizeCode(regencyCode, 4) ?? '') ?? [])];
}

/** Cari kecamatan berdasarkan nama. Banyak nama dipakai di beberapa daerah, jadi hasilnya daftar. */
export function findDistrictsByName(name: string): District[] {
  const key = nameKey(name);
  const found = districtsByKey.get(key) ?? districtsByKey.get(key.replace(/^(kecamatan|distrik)/, ''));
  return [...(found ?? [])];
}
