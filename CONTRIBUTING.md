# Kontribusi

Terima kasih sudah mau membantu.

## Melaporkan data yang salah

Buka issue dengan templat **Data is out of date**. Sertakan tautan resmi
(mis. Kepmendagri atau undang-undang pembentukan daerah). Tanpa sumber resmi, perubahan data tidak akan diterima.

## Mengubah kode

1. Fork, lalu buat cabang: `git checkout -b fix/nama-perubahan`
2. Jalankan `npm ci`
3. Jalankan `npm run check`, harus lulus semua. Bahasa yang tidak terpasang di komputermu
   dilewati; CI tetap mengeceknya
4. Catat perubahannya di `CHANGELOG.md`
5. Buka pull request dengan penjelasan singkat

## Memperbarui data

Berkas di `data/*.json` dan `output/` dibuat otomatis, jangan diubah dengan tangan.

1. Unduh `db/wilayah.sql` dari [cahyadsn/wilayah](https://github.com/cahyadsn/wilayah) ke
   `data/raw/wilayah-kemendagri.sql`
2. `node scripts/extract.mjs . 2026-12-24` (isi dengan tanggal unduh)
3. `npm run generate`
4. `npm run check`, lalu periksa `git diff data/` sebelum membuka pull request

## Aturan data

- Nama wilayah ditulis sesuai dokumen resmi, termasuk awalan `Kabupaten` dan `Kota`.
- Kode provinsi 2 digit, kabupaten/kota 4 digit, kecamatan 6 digit.
- Sebutan sehari-hari dan nama lama hanya untuk pencarian, tidak masuk ke data.
- Jangan menambahkan wilayah yang tidak ada di dokumen resmi.

## Gaya kode

- TypeScript ketat (`strict: true`), tanpa dependensi runtime.
- Tes baru untuk setiap perilaku baru.
- Komentar ditulis dalam bahasa Indonesia.
