# Changelog

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versions follow
[Semantic Versioning](https://semver.org/).

## [0.2.0] - 2026-12-24

### Added

- All 7,285 districts (kecamatan) under `@joanjuone/indonesia-regions/districts`:
  `districts`, `getDistrict`, `districtsOf`, `findDistrictsByName`. They live in their own
  entry point, so the main import does not load them.
- `output/districts.min.json`, `output/districts.csv` and `output/districts.sql`.
- `findProvinceByName` understands everyday names and abbreviations such as "DKI Jakarta",
  "DI Yogyakarta", "Kep. Riau", "Jabar" and "NTB".
- `findRegenciesByName` no longer needs the "Kabupaten"/"Kota" prefix. "Bandung" returns both
  Kabupaten Bandung and Kota Bandung, and "Palangka Raya" finds Kota Palangkaraya.
- A weekly job that reports when the upstream data changes.

### Changed

- `isValidCode` only accepts plain or dotted codes. It used to drop every non-digit, so
  "abc32" and "3-2" counted as valid.
- Rows are frozen and typed `readonly`, and lookups return a new array. Before, changing the
  result of `regenciesOf` changed the shared data for the whole program.
- Source maps are no longer part of the package.

### Fixed

- "Kota Administrasi Jakarta Utara" (3172) had a trailing space, so searching for its name
  found nothing.
- `getRegency('32.73')` returned nothing although `isValidCode('32.73', 4)` was true.
- `regenciesOf(' 11 ')` returned an empty list.
- CommonJS projects using TypeScript now get the right type declarations.
- The npm page links to this repository.

## [0.1.0] - 2026-12-06

- First release: 38 provinces and 514 regencies and cities, with files for JSON, PHP, Python,
  Ruby, Go, Java, Dart and SQL.

[0.2.0]: https://github.com/JoanJuone/indonesia-regions/compare/293397f...v0.2.0
[0.1.0]: https://www.npmjs.com/package/@joanjuone/indonesia-regions/v/0.1.0
