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

describe('nama di data', () => {
  it('tidak punya spasi berlebih', () => {
    for (const { code, name } of [...provinces, ...regencies]) {
      expect(name, code).toBe(name.replace(/\s+/g, ' ').trim());
    }
  });

  it('setiap nama resmi bisa dicari dan mengembalikan kodenya sendiri', () => {
    for (const p of provinces) expect(findProvinceByName(p.name)?.code, p.name).toBe(p.code);
    for (const r of regencies) expect(findRegenciesByName(r.name).map((x) => x.code), r.name).toEqual([r.code]);
  });
});

describe('penulisan kode', () => {
  it('menerima titik pemisah resmi di semua fungsi', () => {
    expect(getRegency('32.73')?.name).toBe('Kota Bandung');
    expect(isValidCode('32.73', 4)).toBe(true);
    expect(regenciesOf(' 11 ')).toHaveLength(23);
  });

  it('menolak kode yang bentuknya salah', () => {
    for (const code of ['abc32', '3-2', '3.2', '.32', '32.', '']) {
      expect(isValidCode(code), code).toBe(false);
      expect(getProvince(code), code).toBeUndefined();
    }
    for (const code of ['3.273', '327.3', '32-73', '3 273', '32..73']) {
      expect(isValidCode(code, 4), code).toBe(false);
      expect(getRegency(code), code).toBeUndefined();
    }
  });
});

describe('data bersama tidak bisa rusak', () => {
  it('mengubah hasil regenciesOf dan findRegenciesByName tidak mengubah data', () => {
    regenciesOf('11').pop();
    expect(regenciesOf('11')).toHaveLength(23);
    findRegenciesByName('Bandung').pop();
    expect(findRegenciesByName('Bandung')).toHaveLength(2);
  });

  it('baris data dikunci', () => {
    expect(Object.isFrozen(provinces)).toBe(true);
    expect(Object.isFrozen(getRegency('3273'))).toBe(true);
  });
});

describe('nama sehari-hari', () => {
  it.each([
    ['DKI Jakarta', '31'],
    ['Jakarta', '31'],
    ['Daerah Khusus Jakarta', '31'],
    ['DI Yogyakarta', '34'],
    ['D.I. Yogyakarta', '34'],
    ['Yogyakarta', '34'],
    ['Kep. Riau', '21'],
    ['Bangka Belitung', '19'],
    ['NTB', '52'],
    ['Prov. Jabar', '32'],
    ['Provinsi  Jawa   Barat', '32'],
    ['Papua', '91'],
  ])('provinsi %s', (name, code) => {
    expect(findProvinceByName(name)?.code).toBe(code);
  });

  it.each([
    ['Bandung', ['3204', '3273']],
    ['Kab. Bandung', ['3204']],
    ['Kota Bandung', ['3273']],
    ['Jakarta Utara', ['3172']],
    ['Kota Jakarta Selatan', ['3174']],
    ['Palangka Raya', ['6271']],
    ['Kabupaten Kepulauan Siau Tagulandang Biaro', ['7109']],
    ['Kab. Kep. Seribu', ['3101']],
    ['Kotabaru', ['6302']],
    ['Kota Baru', ['6302']],
    ['Kab. Lima Puluh Kota', ['1307']],
  ])('kabupaten/kota %s', (name, codes) => {
    expect(findRegenciesByName(name).map((r) => r.code)).toEqual(codes);
  });

  it('nama kosong atau tidak dikenal tidak menghasilkan apa pun', () => {
    for (const name of ['', ' ', 'Provinsi', 'Kota', 'Kabupaten', 'Atlantis']) {
      expect(findProvinceByName(name), name).toBeUndefined();
      expect(findRegenciesByName(name), name).toEqual([]);
    }
  });
});
