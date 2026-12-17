# Deployment Netlify + Railway

Netlify menyajikan halaman statis, sedangkan Railway menjalankan Express API dan PostgreSQL. Aturan proxy Netlify menjaga API dan cookie login tetap berada pada domain Netlify.

## 1. Deploy backend ke Railway

1. Buat service PostgreSQL dan service aplikasi Node.js dari repositori GitHub.
2. Atur Root Directory service aplikasi ke folder yang berisi `package.json` jika proyek bukan di root repositori.
3. Gunakan Build Command `npm ci` dan Start Command `npm start`.
4. Atur variables pada service aplikasi:
   - `NODE_ENV` = `production`
   - `DATABASE_URL` = reference `DATABASE_URL` dari service PostgreSQL Railway
   - `SESSION_SECRET` = nilai acak rahasia minimal 32 karakter
5. Setelah schema utama dibuat, jalankan `npm run migrate:quiz-translations` pada service aplikasi untuk menyiapkan cache terjemahan soal.
6. URL backend tersedia pada menu **Networking**; health check ada di `/api/health`.

## 2. Buat akun mentor awal

Database baru tidak otomatis berisi akun demo atau akun mentor. Setelah schema database dibuat, jalankan perintah `npm run create:mentor` pada environment yang terhubung ke database Railway, dengan environment variables berikut:

- `INITIAL_MENTOR_USERNAME`
- `INITIAL_MENTOR_NAME`
- `INITIAL_MENTOR_PASSWORD` (minimal 6 karakter)

Hapus ketiga environment variables tersebut setelah akun berhasil dibuat. Masuk sebagai mentor untuk membuat akun petani dan mengisi pertanyaan kuis.

## 3. Deploy frontend ke Netlify

1. Atur Base directory Netlify ke folder yang berisi `netlify.toml` dan `package.json`.
2. Atur environment variable build Netlify `RAILWAY_API_URL` ke URL dasar service aplikasi Railway, tanpa `/api` atau slash di akhir.
3. Deploy ulang. `netlify.toml` menjalankan build statis dan membuat proxy `/api/*` menuju backend Railway.

File build statis hanya berisi halaman HTML, CSS, JavaScript, dan aset frontend; source backend serta file database tidak dipublikasikan.

## Terjemahan otomatis soal kuis

Soal dan pilihan jawaban yang ditulis dalam Bahasa Indonesia diterjemahkan ke Bahasa Inggris saat pertama kali kuis dibuka dalam Bahasa Inggris. Hasilnya disimpan di PostgreSQL dan digunakan kembali, sehingga soal lama maupun soal baru mengikuti alur yang sama.

Terjemahan memakai API publik MyMemory tanpa API key dan tanpa konfigurasi billing. Saat terjemahan belum tersimpan, teks soal dan pilihan jawaban dikirim ke MyMemory untuk diproses. Penggunaan gratis anonim dibatasi hingga 5.000 karakter per hari dan maksimal 500 byte per segmen. Terjemahan yang berhasil disimpan di PostgreSQL; jika layanan atau kuota tidak tersedia, soal yang belum diterjemahkan tetap tampil dalam Bahasa Indonesia dengan peringatan.

Jika service PostgreSQL yang sudah ada belum memiliki tabel cache terjemahan, jalankan `npm run migrate:quiz-translations` sekali dari service aplikasi Railway.

## Deploy ke Vercel

Vercel dapat menjalankan Express sebagai satu serverless function dan menyajikan file di `public/` melalui CDN.

1. Import repositori GitHub ke Vercel. Jika proyek berada di subfolder, atur **Root Directory** ke folder yang berisi `package.json`.
2. Pilih framework **Express** jika tidak terdeteksi otomatis. Biarkan Build Command dan Output Directory menggunakan pengaturan otomatis.
3. Tambahkan environment variables:
   - `DATABASE_URL` = connection string PostgreSQL eksternal yang mendukung koneksi serverless (gunakan pooled connection string bila tersedia).
   - `SESSION_SECRET` = nilai rahasia stabil minimal 32 karakter.
4. Deploy. Uji URL deployment dengan membuka `/api/health`.
5. Inisialisasi database dan buat akun mentor awal seperti langkah di atas.
6. Di Vercel Firewall, buat rate-limit untuk `/api/auth/login` guna mengurangi percobaan login otomatis. Rate limit pada memori fungsi tidak andal karena Vercel dapat menjalankan beberapa instance.

Static pages dan aset berada di `public/`; Express app diekspor dari `server.js` untuk Vercel, tetapi tetap dapat dijalankan lokal dengan `npm start`. Simpan kredensial database hanya di Vercel Environment Variables, jangan commit ke GitHub.
