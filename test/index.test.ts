import { describe, expect, it } from 'vitest';
import {
  dataset,
  findProvinceByName,
  findRegenciesByName,
  getProvince,
  getRegency,
  isValidCode,
  provinces,
  regencies,
  regenciesOf,
} from '../src/index.js';

describe('dataset', () => {
  it('berisi 38 provinsi', () => {
    expect(provinces).toHaveLength(38);
    expect(dataset.counts.provinces).toBe(38);
  });

  it('berisi 514 kabupaten/kota', () => {
    expect(regencies).toHaveLength(514);
    expect(dataset.counts.regencies).toBe(514);
  });

  it('kode provinsi unik dan terdiri dari 2 digit', () => {
    const codes = provinces.map((p) => p.code);
    expect(new Set(codes).size).toBe(codes.length);
    expect(codes.every((c) => /^\d{2}$/.test(c))).toBe(true);
  });

  it('kode kabupaten/kota unik dan terdiri dari 4 digit', () => {
    const codes = regencies.map((r) => r.code);
    expect(new Set(codes).size).toBe(codes.length);
    expect(codes.every((c) => /^\d{4}$/.test(c))).toBe(true);
  });

  it('setiap kabupaten/kota menunjuk provinsi yang ada', () => {
    const provinceCodes = new Set(provinces.map((p) => p.code));
    for (const r of regencies) {
      expect(provinceCodes.has(r.provinceCode), `${r.code} -> ${r.provinceCode}`).toBe(true);
      expect(r.code.startsWith(r.provinceCode)).toBe(true);
    }
  });

  it('memuat provinsi hasil pemekaran Papua 2022', () => {
    const names = provinces.map((p) => p.name);
    expect(names).toContain('Papua Selatan');
    expect(names).toContain('Papua Tengah');
    expect(names).toContain('Papua Pegunungan');
    expect(names).toContain('Papua Barat Daya');
  });

  it('memuat Kalimantan Utara', () => {
    expect(findProvinceByName('Kalimantan Utara')).toBeDefined();
  });
});

describe('pencarian', () => {
  it('getProvince menerima kode 2 digit dan menormalkan angka', () => {
    expect(getProvince('11')?.name).toBe('Aceh');
    expect(getProvince(' 11 ')?.name).toBe('Aceh');
    expect(getProvince('99')).toBeUndefined();
  });

  it('getRegency menerima kode 4 digit', () => {
    expect(getRegency('1101')?.name).toBe('Kabupaten Aceh Selatan');
    expect(getRegency('9999')).toBeUndefined();
  });

  it('regenciesOf mengembalikan semua kabupaten/kota provinsi', () => {
    const aceh = regenciesOf('11');
    expect(aceh.length).toBeGreaterThan(0);
    expect(aceh.every((r) => r.provinceCode === '11')).toBe(true);
    expect(regenciesOf('99')).toEqual([]);
  });

  it('pencarian nama tidak peka huruf besar/kecil', () => {
    expect(findProvinceByName('jawa barat')?.code).toBe('32');
    expect(findRegenciesByName('KOTA BANDUNG')[0]?.code).toBe('3273');
  });
});

describe('validasi kode', () => {
  it('isValidCode menolak kode dengan panjang salah', () => {
    expect(isValidCode('11')).toBe(true);
    expect(isValidCode('1')).toBe(false);
    expect(isValidCode('1101', 2)).toBe(false);
    expect(isValidCode('1101', 4)).toBe(true);
    expect(isValidCode('9999', 4)).toBe(false);
  });
});
