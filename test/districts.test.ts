import { describe, expect, it } from 'vitest';
import { districts, districtsOf, findDistrictsByName, getDistrict } from '../src/districts.js';
import { regencies } from '../src/index.js';

describe('kecamatan', () => {
  it('berisi 7.285 kecamatan dengan kode 6 digit yang unik', () => {
    expect(districts).toHaveLength(7285);
    expect(new Set(districts.map((d) => d.code)).size).toBe(7285);
    expect(districts.every((d) => /^\d{6}$/.test(d.code) && d.code.startsWith(d.regencyCode))).toBe(true);
  });

  it('setiap kabupaten/kota punya kecamatan, dan tidak ada kecamatan tanpa induk', () => {
    const total = regencies.reduce((sum, r) => {
      const list = districtsOf(r.code);
      expect(list.length, r.name).toBeGreaterThan(0);
      return sum + list.length;
    }, 0);
    expect(total).toBe(7285);
  });

  it('nama bersih dari spasi berlebih dan sisa tanda kutip SQL', () => {
    for (const { code, name } of districts) {
      expect(name, code).toBe(name.replace(/\s+/g, ' ').trim());
      expect(name, code).not.toMatch(/''|\\/);
    }
    expect(getDistrict('352922')?.name).toBe("Ra'as");
  });

  it('menerima kode dengan atau tanpa titik', () => {
    expect(getDistrict('110101')?.name).toBe('Bakongan');
    expect(getDistrict('11.01.01')?.name).toBe('Bakongan');
    expect(getDistrict('1101.01')).toBeUndefined();
    expect(getDistrict('999999')).toBeUndefined();
    expect(districtsOf('11.01')).toEqual(districtsOf('1101'));
    expect(districtsOf('9999')).toEqual([]);
  });

  it('mencari nama tanpa mengubah data bersama', () => {
    const found = findDistrictsByName('Kec. Bakongan');
    expect(found.map((d) => d.code)).toContain('110101');
    found.pop();
    expect(findDistrictsByName('kecamatan bakongan').map((d) => d.code)).toContain('110101');
    expect(findDistrictsByName('')).toEqual([]);
  });
});
