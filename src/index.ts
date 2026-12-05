import data from '../data/regions.json' with { type: 'json' };

export interface Province {
  /** Kode wilayah provinsi, 2 digit, mis. "11" untuk Aceh. */
  code: string;
  /** Nama resmi sesuai Kepmendagri. */
  name: string;
}

export interface Regency {
  /** Kode wilayah kabupaten/kota, 4 digit, mis. "1101". */
  code: string;
  /** Kode provinsi induk. */
  provinceCode: string;
  /** Nama resmi, termasuk awalan "Kabupaten" atau "Kota". */
  name: string;
  /** Jenis wilayah. */
  type: 'kabupaten' | 'kota';
}

export interface RegionDataset {
  source: {
    name: string;
    upstream: string;
    license: string;
    retrievedAt: string;
  };
  counts: { provinces: number; regencies: number };
  provinces: Province[];
  regencies: Regency[];
}

export const dataset = data as RegionDataset;
export const provinces: readonly Province[] = dataset.provinces;
export const regencies: readonly Regency[] = dataset.regencies;

const provinceByCode = new Map(provinces.map((p) => [p.code, p]));
const regencyByCode = new Map(regencies.map((r) => [r.code, r]));
const regenciesByProvince = new Map<string, Regency[]>();
for (const r of regencies) {
  const list = regenciesByProvince.get(r.provinceCode);
  if (list) list.push(r);
  else regenciesByProvince.set(r.provinceCode, [r]);
}

/** Ambil provinsi berdasarkan kode 2 digit. */
export function getProvince(code: string): Province | undefined {
  return provinceByCode.get(String(code).trim().padStart(2, '0'));
}

/** Ambil kabupaten/kota berdasarkan kode 4 digit. */
export function getRegency(code: string): Regency | undefined {
  return regencyByCode.get(String(code).trim().padStart(4, '0'));
}

/** Daftar kabupaten/kota dalam satu provinsi. */
export function regenciesOf(provinceCode: string): Regency[] {
  return regenciesByProvince.get(String(provinceCode).padStart(2, '0')) ?? [];
}

/** Cari provinsi berdasarkan nama, tidak peka huruf besar/kecil. */
export function findProvinceByName(name: string): Province | undefined {
  const needle = name.trim().toLowerCase();
  return provinces.find((p) => p.name.toLowerCase() === needle);
}

/** Cari kabupaten/kota berdasarkan nama, tidak peka huruf besar/kecil. */
export function findRegenciesByName(name: string): Regency[] {
  const needle = name.trim().toLowerCase();
  return regencies.filter((r) => r.name.toLowerCase() === needle);
}

/**
 * Cek apakah kode wilayah valid pada tingkat tertentu.
 * Kedalaman 2 = provinsi, 4 = kabupaten/kota.
 */
export function isValidCode(code: string, depth: 2 | 4 = 2): boolean {
  const digits = String(code).replace(/\D/g, '');
  if (digits.length !== depth) return false;
  return depth === 2 ? provinceByCode.has(digits) : regencyByCode.has(digits);
}
