/** Buang pemisah titik dari kode wilayah. "32.73" dan "3273" dianggap sama; bentuk lain ditolak. */
export function normalizeCode(code: string, digits: 2 | 4 | 6): string | undefined {
  const value = String(code).trim();
  const plain = value.replaceAll('.', '');
  if (plain.length !== digits || !/^\d+$/.test(plain)) return undefined;
  const dotted = plain.match(/\d{2}/g)!.join('.');
  return value === plain || value === dotted ? plain : undefined;
}

/** Bentuk nama untuk dibandingkan: huruf kecil, singkatan dibuka, tanpa spasi dan tanda baca. */
export function nameKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/\bkep\b/g, 'kepulauan')
    .replace(/\bkab\b/g, 'kabupaten')
    .replace(/\bprov\b/g, 'provinsi')
    .replace(/\bkec\b/g, 'kecamatan')
    .replace(/\badm\b/g, 'administrasi')
    .replace(/[^a-z0-9]/g, '');
}

/** Kelompokkan baris menurut kunci, dengan urutan asli dipertahankan. */
export function groupBy<T>(rows: readonly T[], key: (row: T) => string): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const row of rows) {
    const k = key(row);
    const list = groups.get(k);
    if (list) list.push(row);
    else groups.set(k, [row]);
  }
  return groups;
}

/** Kunci data bersama supaya tidak bisa berubah tanpa sengaja. */
export function freezeRows<T extends object>(rows: T[]): readonly T[] {
  rows.forEach((row) => Object.freeze(row));
  return Object.freeze(rows);
}
