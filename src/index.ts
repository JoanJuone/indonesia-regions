import data from '../data/regions.json' with { type: 'json' };
import { freezeRows, groupBy, nameKey, normalizeCode } from './text.js';

export interface Province {
  /** Kode wilayah provinsi, 2 digit, mis. "11" untuk Aceh. */
  readonly code: string;
  /** Nama resmi sesuai Kepmendagri. */
  readonly name: string;
}

export interface Regency {
  /** Kode wilayah kabupaten/kota, 4 digit, mis. "1101". */
  readonly code: string;
  /** Kode provinsi induk. */
  readonly provinceCode: string;
  /** Nama resmi, termasuk awalan "Kabupaten" atau "Kota". */
  readonly name: string;
  /** Jenis wilayah. */
  readonly type: 'kabupaten' | 'kota';
}

export interface RegionDataset {
  source: {
    name: string;
    upstream: string;
    license: string;
    retrievedAt: string;
  };
  counts: { provinces: number; regencies: number };
  provinces: readonly Province[];
  regencies: readonly Regency[];
}

export const provinces: readonly Province[] = freezeRows(data.provinces as Province[]);
export const regencies: readonly Regency[] = freezeRows(data.regencies as Regency[]);
export const dataset: RegionDataset = { ...data, provinces, regencies };

const provinceByCode = new Map(provinces.map((p) => [p.code, p]));
const regencyByCode = new Map(regencies.map((r) => [r.code, r]));
const regenciesByProvince = groupBy(regencies, (r) => r.provinceCode);

/** Sebutan sehari-hari dan nama lama provinsi. Nama resmi di data tidak berubah. */
const provinceAliases: Record<string, readonly string[]> = {
  '11': ['Nanggroe Aceh Darussalam', 'NAD'],
  '12': ['Sumut'],
  '13': ['Sumbar'],
  '16': ['Sumsel'],
  '19': ['Bangka Belitung', 'Babel'],
  '21': ['Kepri'],
  '31': ['DKI Jakarta', 'Jakarta', 'DKI', 'Daerah Khusus Jakarta', 'DKJ'],
  '32': ['Jabar'],
  '33': ['Jateng'],
  '34': ['DI Yogyakarta', 'Yogyakarta', 'DIY', 'Jogja', 'Jogjakarta'],
  '35': ['Jatim'],
  '52': ['NTB'],
  '53': ['NTT'],
  '61': ['Kalbar'],
  '62': ['Kalteng'],
  '63': ['Kalsel'],
  '64': ['Kaltim'],
  '65': ['Kaltara'],
  '71': ['Sulut'],
  '72': ['Sulteng'],
  '73': ['Sulsel'],
  '74': ['Sultra'],
  '76': ['Sulbar'],
  '82': ['Malut'],
};

const provinceByName = new Map<string, Province>();
for (const p of provinces) {
  for (const name of [p.name, ...(provinceAliases[p.code] ?? [])]) provinceByName.set(nameKey(name), p);
}

/** Pisahkan jenis wilayah dari nama: "Kota Administrasi Jakarta Utara" menjadi kota + "jakartautara". */
function splitRegencyName(name: string): { type?: string; key: string } {
  const key = nameKey(name);
  const match = /^(kabupaten|kota)(?:administrasi)?(.+)$/.exec(key);
  // Tanpa spasi, "Kotabaru" juga berawalan "kota", jadi awalan hanya dihitung bila berdiri sendiri.
  if (!match || !/^\s*(kabupaten|kab|kota)\b/i.test(name)) return { key };
  return { type: match[1], key: match[2]! };
}

const regenciesByKey = groupBy(regencies, (r) => splitRegencyName(r.name).key);

/** Ambil provinsi berdasarkan kode 2 digit. */
export function getProvince(code: string): Province | undefined {
  return provinceByCode.get(normalizeCode(code, 2) ?? '');
}

/** Ambil kabupaten/kota berdasarkan kode 4 digit, dengan atau tanpa titik ("3273" atau "32.73"). */
export function getRegency(code: string): Regency | undefined {
  return regencyByCode.get(normalizeCode(code, 4) ?? '');
}

/** Daftar kabupaten/kota dalam satu provinsi. */
export function regenciesOf(provinceCode: string): Regency[] {
  return [...(regenciesByProvince.get(normalizeCode(provinceCode, 2) ?? '') ?? [])];
}

/**
 * Cari provinsi berdasarkan nama resmi, singkatan, atau sebutan sehari-hari,
 * mis. "Jawa Barat", "Jabar", "DKI Jakarta", "NTB". Tidak peka huruf besar/kecil.
 */
export function findProvinceByName(name: string): Province | undefined {
  const key = nameKey(name);
  return provinceByName.get(key) ?? provinceByName.get(key.replace(/^provinsi/, ''));
}

/**
 * Cari kabupaten/kota berdasarkan nama. Awalan "Kabupaten"/"Kab."/"Kota" boleh tidak ditulis;
 * tanpa awalan, "Bandung" mengembalikan Kabupaten Bandung dan Kota Bandung.
 */
export function findRegenciesByName(name: string): Regency[] {
  const { type, key } = splitRegencyName(name);
  const found = (regenciesByKey.get(key) ?? []).filter((r) => !type || r.type === type);
  // "Kota Baru" bisa berarti Kabupaten Kotabaru.
  return found.length > 0 || !type ? found : [...(regenciesByKey.get(nameKey(name)) ?? [])];
}

/**
 * Cek apakah kode wilayah valid pada tingkat tertentu.
 * Kedalaman 2 = provinsi, 4 = kabupaten/kota. Titik pemisah resmi ("32.73") diterima.
 */
export function isValidCode(code: string, depth: 2 | 4 = 2): boolean {
  return (depth === 2 ? getProvince(code) : getRegency(code)) !== undefined;
}
