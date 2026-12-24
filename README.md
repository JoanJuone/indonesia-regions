# indonesia-regions

Official Indonesian province and regency codes, in one place, generated for many
languages.

Kode wilayah resmi Indonesia (provinsi dan kabupaten/kota) dalam satu sumber, siap
dipakai untuk banyak bahasa pemrograman.

## What is inside

| Dataset | Count |
|---|---|
| Provinces (provinsi) | **38** |
| Regencies and cities (kabupaten/kota) | **514** |

Source: **Kepmendagri No 300.2.2-2138 Tahun 2025** (Kode Wilayah), redistributed via
[cahyadsn/wilayah](https://github.com/cahyadsn/wilayah) (MIT).

Setiap baris memuat kode resmi, nama resmi, provinsi induk, dan jenis wilayah
(`kabupaten` atau `kota`).

## Why this exists

Every project that stores Indonesian addresses keeps its own copy of the province
list, and most of those copies are wrong in the same way: the four provinces created
in Papua in 2022 are missing, and older names are still in use. This repository holds
one source of truth and generates ready-to-use files for each language, so a fix
happens once and lands everywhere.

## Install

```bash
npm install @joanjuone/indonesia-regions
```

## Use (TypeScript / JavaScript)

```ts
import {
  provinces,
  regencies,
  getProvince,
  getRegency,
  regenciesOf,
  findProvinceByName,
  isValidCode,
} from '@joanjuone/indonesia-regions';

provinces.length;              // 38
regencies.length;              // 514
getProvince('32')?.name;       // "Jawa Barat"
getRegency('3273')?.name;      // "Kota Bandung"
regenciesOf('11').length;      // 23
findProvinceByName('aceh')?.code; // "11"
isValidCode('3273', 4);        // true
```

## Use in other languages

The `output/` folder is regenerated from `data/regions.json` by
`npm run generate`. Every file contains the same 38 provinces and 514 regencies.

| File | Language |
|---|---|
| `output/regions.min.json` | any language |
| `output/regions.php` | PHP (returns an array) |
| `output/regions.py` | Python (`PROVINCES`, `REGENCIES`) |
| `output/regions.rb` | Ruby (`PROVINCES`, `REGENCIES`) |
| `output/regions.go` | Go (`Provinces`, `Regencies`) |
| `output/Regions.java` | Java (`Regions.PROVINCES`, `Regions.REGENCIES`) |
| `output/regions.dart` | Dart (`provinces`, `regencies`) |
| `output/regions.sql` | SQL (tables `provinces`, `regencies`) |

Contoh PHP:

```php
$r = require 'regions.php';
echo $r['provinces']['32'];   // Jawa Barat
echo $r['regencies']['3273']['name']; // Kota Bandung
```

Contoh Python:

```python
from regions import PROVINCES, REGENCIES
print(PROVINCES['32'])        # Jawa Barat
print(REGENCIES['3273'])      # ('Kota Bandung', '32', 'kota')
```

## Regenerate

```bash
npm run generate   # menulis ulang output/ dari data/regions.json
npm run check      # typecheck + tes + build
```

Untuk memperbarui data: unduh ulang `db/wilayah.sql` dari upstream, jalankan
`node scripts/extract.mjs .`, lalu `npm run generate`.

## Tests

```bash
npm test
```

Tes memastikan: 38 provinsi, 514 kabupaten/kota, kode unik, setiap kabupaten/kota
menunjuk provinsi yang ada, dan empat provinsi Papua 2022 tersedia.

## Status

Rilis pertama. Data sudah lengkap sampai tingkat kabupaten/kota. Kecamatan dan desa
belum disertakan karena ukurannya besar dan jarang dibutuhkan aplikasi.

## License

MIT. Data berasal dari dokumen pemerintah yang dipublikasikan untuk umum; kode
generator dan pembungkusnya berlisensi MIT.

Data source notice: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
