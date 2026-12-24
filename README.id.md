# indonesia-regions

[English](README.md)

Kode wilayah resmi Indonesia (provinsi, kabupaten/kota, dan kecamatan) dalam satu tempat,
lengkap dengan fungsi pencarian untuk TypeScript dan JavaScript serta berkas siap pakai untuk
bahasa lain.

| Data | Jumlah |
|---|---|
| Provinsi | **38** |
| Kabupaten/kota | **514** |
| Kecamatan | **7.285** |

## Kenapa perlu

Aplikasi yang menyimpan alamat Indonesia sering punya salinan daftar provinsi sendiri, dan
salinan lama belum memuat empat provinsi hasil pemekaran Papua tahun 2022. Repo ini menyimpan
satu sumber, lalu membuat berkas untuk tiap bahasa dari sumber itu. Perbaikan cukup sekali.

## Pasang

```bash
npm install @joanjuone/indonesia-regions
```

Tanpa dependensi tambahan. Bisa dipakai dengan `import` maupun `require`, Node.js 18 ke atas.

## Pakai

```ts
import {
  getProvince,
  getRegency,
  regenciesOf,
  findProvinceByName,
  findRegenciesByName,
  isValidCode,
} from '@joanjuone/indonesia-regions';

getProvince('32')?.name;            // "Jawa Barat"
getRegency('32.73')?.name;          // "Kota Bandung" ("3273" juga bisa)
regenciesOf('11').length;           // 23
isValidCode('3273', 4);             // true

findProvinceByName('DKI Jakarta')?.code;  // "31"
findProvinceByName('NTB')?.name;          // "Nusa Tenggara Barat"
findRegenciesByName('Bandung');           // Kabupaten Bandung dan Kota Bandung
findRegenciesByName('Kab. Bandung');      // hanya Kabupaten Bandung
```

Nama di dalam data selalu nama resmi. Sebutan sehari-hari hanya berlaku untuk pencarian.

### Kecamatan

Kecamatan punya jalur impor sendiri, jadi hanya dimuat bila dibutuhkan:

```ts
import { getDistrict, districtsOf, findDistrictsByName } from '@joanjuone/indonesia-regions/districts';

getDistrict('11.01.01')?.name;      // "Bakongan"
districtsOf('3273').length;         // 30
findDistrictsByName('Sukajadi');    // berupa daftar: nama ini dipakai di dua daerah
```

### Data mentah

```ts
import regions from '@joanjuone/indonesia-regions/data' with { type: 'json' };
import districts from '@joanjuone/indonesia-regions/data/districts' with { type: 'json' };
```

## Bahasa lain

Salin berkas yang dibutuhkan dari [`output/`](output):

| Berkas | Isi |
|---|---|
| `regions.min.json` | provinsi dan kabupaten/kota, bahasa apa pun |
| `regions.php` | PHP, mengembalikan array |
| `regions.py` | Python, `PROVINCES` dan `REGENCIES` |
| `regions.rb` | Ruby, `PROVINCES` dan `REGENCIES` |
| `regions.go` | Go, `Provinces` dan `Regencies` |
| `Regions.java` | Java, `Regions.PROVINCES` dan `Regions.REGENCIES` |
| `regions.dart` | Dart, `provinces` dan `regencies` |
| `regions.sql` | tabel SQL `provinces` dan `regencies` |
| `districts.min.json`, `districts.csv` | kecamatan, bahasa apa pun |
| `districts.sql` | tabel SQL `districts`, muat setelah `regions.sql` |

```php
$r = require 'regions.php';
echo $r['regencies']['3273']['name'];  // Kota Bandung
```

```python
from regions import PROVINCES, REGENCIES
print(REGENCIES['3273'])  # ('Kota Bandung', '32', 'kota')
```

## Sumber dan batasan

- Data mengikuti [Kepmendagri 300.2.2-2138 Tahun 2025](https://peraturan.bpk.go.id/Details/322942/keputusan-mendagri-no-nomor-30022-2138-tahun),
  diambil dari [cahyadsn/wilayah](https://github.com/cahyadsn/wilayah) (MIT), yaitu salinan
  komunitas dari dokumen resminya.
- Perubahannya, [Kepmendagri 300.2.2-2430 Tahun 2025](https://peraturan.bpk.go.id/Details/322912/keputusan-mendagri-no-30022-2430-tahun-2025),
  hanya memindahkan empat pulau dari Sumatera Utara ke Aceh. Kode di repo ini tidak berubah.
- Ini kode Kemendagri. BPS memakai kode sendiri yang tidak selalu sama.
- Desa dan kelurahan tidak disertakan.

## Kontribusi

Menemukan nama atau kode yang salah? [Buka issue](https://github.com/JoanJuone/indonesia-regions/issues/new/choose)
dengan tautan ke sumber resmi. Cara memperbarui data dan menjalankan pemeriksaan ada di
[CONTRIBUTING.md](CONTRIBUTING.md). Daftar perubahan ada di [CHANGELOG.md](CHANGELOG.md).

## Lisensi

[MIT](LICENSE). Keterangan sumber data: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
