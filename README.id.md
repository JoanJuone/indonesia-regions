# indonesia-regions

Kode wilayah resmi Indonesia dalam satu sumber, siap dipakai untuk banyak bahasa.

Sumber data: **Kepmendagri No 300.2.2-2138 Tahun 2025** (Kode Wilayah), didistribusikan
lewat [cahyadsn/wilayah](https://github.com/cahyadsn/wilayah) (MIT).

## Isi

| Data | Jumlah |
|---|---|
| Provinsi | **38** |
| Kabupaten/kota | **514** |

Setiap baris memuat kode resmi, nama resmi, provinsi induk, dan jenis wilayah
(`kabupaten` atau `kota`).

## Kenapa perlu

Setiap aplikasi yang menyimpan alamat Indonesia punya salinan daftar provinsi sendiri,
dan hampir semuanya salah di titik yang sama: empat provinsi hasil pemekaran Papua tahun
2022 belum ada, dan nama lama masih dipakai. Repo ini menyimpan satu sumber kebenaran,
lalu membangkitkan berkas siap pakai untuk tiap bahasa. Perbaikan sekali, benar di
banyak tempat.

## Pasang

```bash
npm install @joanjuone/indonesia-regions
```

## Pakai (TypeScript / JavaScript)

```ts
import { getProvince, getRegency, regenciesOf, isValidCode } from '@joanjuone/indonesia-regions';

getProvince('32')?.name;      // "Jawa Barat"
getRegency('3273')?.name;     // "Kota Bandung"
regenciesOf('11').length;     // 23
isValidCode('3273', 4);       // true
```

## Pakai di bahasa lain

Folder `output/` dibangkitkan dari `data/regions.json` lewat `npm run generate`.

| Berkas | Bahasa |
|---|---|
| `output/regions.min.json` | bahasa apa pun |
| `output/regions.php` | PHP (mengembalikan array) |
| `output/regions.py` | Python (`PROVINCES`, `REGENCIES`) |
| `output/regions.rb` | Ruby (`PROVINCES`, `REGENCIES`) |
| `output/regions.go` | Go (`Provinces`, `Regencies`) |
| `output/Regions.java` | Java (`Regions.PROVINCES`, `Regions.REGENCIES`) |
| `output/regions.dart` | Dart (`provinces`, `regencies`) |
| `output/regions.sql` | SQL (tabel `provinces`, `regencies`) |

```php
$r = require 'regions.php';
echo $r['provinces']['32'];            // Jawa Barat
echo $r['regencies']['3273']['name'];  // Kota Bandung
```

```python
from regions import PROVINCES, REGENCIES
print(PROVINCES['32'])   # Jawa Barat
print(REGENCIES['3273']) # ('Kota Bandung', '32', 'kota')
```

## Bangkitkan ulang

```bash
npm run generate   # menulis ulang output/ dari data/regions.json
npm run check      # typecheck + tes + build
```

Untuk memperbarui data: unduh ulang `db/wilayah.sql` dari upstream, jalankan
`node scripts/extract.mjs .`, lalu `npm run generate`.

## Tes

```bash
npm test
```

Tes memastikan: 38 provinsi, 514 kabupaten/kota, kode unik, setiap kabupaten/kota
menunjuk provinsi yang ada, dan empat provinsi Papua 2022 tersedia.

## Status

Rilis pertama. Data lengkap sampai kabupaten/kota. Kecamatan dan desa belum
disertakan karena ukurannya besar dan jarang dibutuhkan aplikasi.

## Lisensi

MIT. Data berasal dari dokumen pemerintah yang dipublikasikan untuk umum; kode
generator dan pembungkusnya berlisensi MIT.

Keterangan sumber data: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
