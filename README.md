# Wordpath

Platform belajar bahasa multi-bahasa (Jepang & Inggris) dengan spaced repetition (SRS), gamifikasi, dan personalisasi belajar.

## Fitur

- **Belajar dengan SRS** — flashcard pakai algoritma SM-2 (`again`/`hard`/`good`/`easy`), jadwal review otomatis
- **4 mode kuis** — listening, menulis, bicara (speech recognition), pilihan ganda
- **Gamifikasi** — XP, level, streak harian, 11 achievement
- **Personalisasi** — favorit, deck kustom, pencarian kosakata, pengingat belajar, rekomendasi kartu berdasarkan riwayat belajar
- **Multi-bahasa** — Jepang (JLPT N5–N1) & Inggris (CEFR A1–C2), 104 kartu kosakata siap pakai

## Tech Stack

Next.js 16 (App Router, TypeScript) · Prisma 7 · PostgreSQL · NextAuth.js v5 · Tailwind CSS

## Menjalankan Secara Lokal

1. Siapkan database PostgreSQL, lalu isi `DATABASE_URL` dan `AUTH_SECRET` di `.env` (lihat `prisma.config.ts` dan `src/auth.ts` untuk variabel yang dibutuhkan)
2. Install dependency dan migrasikan database:

   ```bash
   npm install
   npx prisma migrate deploy
   npx prisma db seed
   ```

3. Jalankan dev server:

   ```bash
   npm run dev
   ```

4. Buka [http://localhost:3000](http://localhost:3000)

## Struktur Proyek

```
src/app/(app)/    halaman yang butuh login (dashboard, kuis, dsb.) — satu layout, satu auth check
src/app/login/    halaman login & register, di luar route group (app)
src/app/actions.ts  Server Actions (reviewCard, toggleFavorite, dst.)
src/components/  komponen client (sesi kuis, sidebar, dst.)
src/lib/         logika inti: SRS, XP/streak, achievement, rekomendasi — tiap file punya self-check test
prisma/          schema, migration, seed data
```

## Dokumentasi Proses

Catatan lengkap proses pengerjaan (desain database, urutan pengerjaan fitur, bug yang ditemukan saat testing) ada di [`STATUS.md`](STATUS.md) dan [`PRD.md`](PRD.md).
