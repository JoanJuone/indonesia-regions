# indonesia-regions

[Bahasa Indonesia](README.id.md)

Official Indonesian province, regency and district codes in one place, with lookup helpers for
TypeScript and JavaScript and ready-made files for other languages.

| Dataset | Count |
|---|---|
| Provinces (provinsi) | **38** |
| Regencies and cities (kabupaten/kota) | **514** |
| Districts (kecamatan) | **7,285** |

## Why this exists

Projects that store Indonesian addresses often keep their own copy of the province list, and
old copies miss the four Papua provinces created in 2022. This repository keeps one source and
generates the files for each language from it, so a fix happens once.

## Install

```bash
npm install @joanjuone/indonesia-regions
```

No runtime dependencies. Works with `import` and `require`, Node.js 18 or newer.

## Use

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
getRegency('32.73')?.name;          // "Kota Bandung" ("3273" works too)
regenciesOf('11').length;           // 23
isValidCode('3273', 4);             // true

findProvinceByName('DKI Jakarta')?.code;  // "31"
findProvinceByName('NTB')?.name;          // "Nusa Tenggara Barat"
findRegenciesByName('Bandung');           // Kabupaten Bandung and Kota Bandung
findRegenciesByName('Kab. Bandung');      // Kabupaten Bandung only
```

Names in the data are always the official ones. Everyday names only work as search terms.

### Districts

Districts have their own entry point, so you only load them when you need them:

```ts
import { getDistrict, districtsOf, findDistrictsByName } from '@joanjuone/indonesia-regions/districts';

getDistrict('11.01.01')?.name;      // "Bakongan"
districtsOf('3273').length;         // 30
findDistrictsByName('Sukajadi');    // a list: this name is used in two regencies
```

### Raw data

```ts
import regions from '@joanjuone/indonesia-regions/data' with { type: 'json' };
import districts from '@joanjuone/indonesia-regions/data/districts' with { type: 'json' };
```

## Other languages

Copy the file you need from [`output/`](output):

| File | Contents |
|---|---|
| `regions.min.json` | provinces and regencies, any language |
| `regions.php` | PHP, returns an array |
| `regions.py` | Python, `PROVINCES` and `REGENCIES` |
| `regions.rb` | Ruby, `PROVINCES` and `REGENCIES` |
| `regions.go` | Go, `Provinces` and `Regencies` |
| `Regions.java` | Java, `Regions.PROVINCES` and `Regions.REGENCIES` |
| `regions.dart` | Dart, `provinces` and `regencies` |
| `regions.sql` | SQL tables `provinces` and `regencies` |
| `districts.min.json`, `districts.csv` | districts, any language |
| `districts.sql` | SQL table `districts`, load after `regions.sql` |

```php
$r = require 'regions.php';
echo $r['regencies']['3273']['name']; // Kota Bandung
```

```python
from regions import PROVINCES, REGENCIES
print(REGENCIES['3273'])  # ('Kota Bandung', '32', 'kota')
```

## Source and limits

- The data follows [Kepmendagri 300.2.2-2138 of 2025](https://peraturan.bpk.go.id/Details/322942/keputusan-mendagri-no-nomor-30022-2138-tahun),
  taken from [cahyadsn/wilayah](https://github.com/cahyadsn/wilayah) (MIT), a community
  transcription of the official document.
- The amendment, [Kepmendagri 300.2.2-2430 of 2025](https://peraturan.bpk.go.id/Details/322912/keputusan-mendagri-no-30022-2430-tahun-2025),
  only moves four islands from North Sumatra to Aceh. It does not change the codes used here.
- These are Kemendagri codes. BPS (Statistics Indonesia) uses its own codes, and they are not
  always the same.
- Villages (desa/kelurahan) are not included.

## Contributing

Found a wrong name or code? [Open an issue](https://github.com/JoanJuone/indonesia-regions/issues/new/choose)
with a link to the official source. See [CONTRIBUTING.md](CONTRIBUTING.md) for how to update the
data and run the checks, and [CHANGELOG.md](CHANGELOG.md) for what changed.

## License

[MIT](LICENSE). Data source notice: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
