# Kontribusi

Terima kasih sudah mau membantu.

## Melaporkan data yang salah

Buka issue dengan templat **Data is out of date**. Sertakan tautan resmi
(Kemendagri, BPS, atau SKB). Tanpa sumber resmi, perubahan data tidak akan diterima.

## Mengubah kode

1. Fork, lalu buat cabang: `git checkout -b fix/nama-perubahan`
2. Jalankan `npm ci`
3. Jalankan `npm run check` — harus lulus semua
4. Bila mengubah data: `npm run generate`, lalu pastikan `output/` ikut berubah
5. Buka pull request dengan penjelasan singkat

## Aturan data

- Nama wilayah ditulis sesuai dokumen resmi, termasuk awalan `Kabupaten` dan `Kota`.
- Kode provinsi 2 digit, kabupaten/kota 4 digit.
- Jangan menambahkan wilayah yang tidak ada di dokumen resmi.

## Gaya kode

- TypeScript ketat (`strict: true`), tanpa dependensi runtime.
- Tes baru untuk setiap perilaku baru.
- Komentar ditulis dalam bahasa Indonesia.
