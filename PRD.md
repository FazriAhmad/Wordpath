# PRD — Lingo App (Multi-Language Learning Platform)

## 1. Latar Belakang

Project "Japanese Flash Card" lama (`flashcard/`) adalah kuis pilihan-ganda sederhana: vanilla JS, tanpa akun, tanpa penyimpanan progress, dan hardcoded cuma untuk bahasa Jepang. Cukup untuk mini-game, tapi tidak bisa berkembang jadi platform belajar sungguhan — baik dari sisi fitur (mastery per kartu, XP, streak, dashboard butuh data yang bertahan lintas sesi) maupun dari sisi cakupan (mau nambah bahasa Inggris berarti nulis ulang struktur data dari nol).

**Lingo App** adalah pembangunan ulang dari nol dengan dua perubahan mendasar: (1) arsitektur yang mendukung fitur-fitur di atas, dan (2) **bahasa yang dipelajari jadi data, bukan hardcode** — supaya bisa mulai dari Jepang + Inggris, dan gampang ditambah bahasa lain nanti tanpa ubah struktur.

## 2. Tujuan

Membangun platform belajar bahasa (multi-bahasa) yang:
- Mendukung lebih dari satu bahasa target sejak awal: **Jepang** dan **Inggris**, dengan arsitektur yang bisa ditambah bahasa lain ke depannya
- Melacak penguasaan (mastery) tiap kata per pengguna per bahasa, bukan cuma skor sesi
- Menjadwalkan pengulangan pakai spaced repetition, bukan kuis acak
- Memberi insight lewat dashboard & statistik, dipisah per bahasa yang sedang dipelajari
- Memotivasi lewat gamifikasi (streak, XP, achievement) supaya belajar konsisten

## 3. Tech Stack

| Layer | Pilihan | Alasan |
|---|---|---|
| Framework | **Next.js** (App Router, TypeScript) | Satu codebase frontend+backend, konsisten dengan project lain (hotel_2, invitation, sambung kata) |
| Database | **PostgreSQL** | Konsisten dengan semua project lain di portfolio |
| ORM | **Prisma** | Type-safe, pasangan standar untuk Next.js + TypeScript |
| Auth | **NextAuth.js** | Perlu akun karena progress belajar melekat ke user |
| Styling | **Tailwind CSS** | Konsisten dengan project React/Next.js lain |
| Audio (Speaking) | **Web Speech API** (browser) | Gratis, bawaan browser, mendukung banyak locale (ja-JP, en-US, dst) tanpa layanan pihak ketiga |
| Deploy | **Vercel** | Konsisten dengan portfolio_deploy & sambung kata |

## 4. Model Data (garis besar)

Perbedaan utama dari versi sebelumnya: `Language` jadi entitas sendiri, dan sistem level (JLPT vs CEFR) mengikuti bahasanya, bukan digabung jadi satu skala.

- **User** — akun, total XP, streak saat ini, streak terpanjang, bahasa aktif yang sedang dipelajari
- **Language** — daftar bahasa yang didukung (`ja` Jepang, `en` Inggris, ...), termasuk sistem level yang dipakai (`JLPT` untuk Jepang, `CEFR` untuk Inggris) dan locale untuk Web Speech API
- **VocabCard** — kata/frasa, terikat ke satu `Language`: display, reading/fonetik (kanji+furigana untuk Jepang, IPA untuk Inggris), meaning, contoh kalimat, audio, level (N5–N1 atau A1–C2 tergantung bahasa), tipe (kosakata/kanji — field `type` cuma relevan untuk Jepang)
- **Deck** — kumpulan kartu, terikat ke satu `Language` (bawaan per-level, atau custom bikinan user)
- **CardProgress** — relasi User↔VocabCard: skor mastery, interval SRS berikutnya, tanggal review terakhir/berikutnya, jumlah benar/salah
- **ReviewLog** — riwayat tiap sesi review, termasuk `Language` mana yang direview (untuk statistik per bahasa)
- **Achievement** — daftar pencapaian + status unlock per user (ada yang global, ada yang per-bahasa)
- **Favorite** — relasi User↔VocabCard yang ditandai favorit

## 5. Fitur — dikelompokkan per fase

### Fase 0 — Fondasi multi-bahasa
Dikerjakan sebelum Fase 1, karena semua fitur lain bergantung ke struktur ini.
- Pemilih bahasa aktif (Jepang / Inggris) di UI, semua progress & statistik terpisah per bahasa
- Skema level fleksibel per bahasa: JLPT N5–N1 untuk Jepang, CEFR A1–C2 untuk Inggris

### Fase 1 — Inti belajar (MVP)
- 🧠 **Spaced Repetition** — algoritma penjadwalan ulang kartu (mis. SM-2/Leitner sederhana), sama untuk semua bahasa
- 🧠 **Mastery per kartu** — level penguasaan tiap kartu, naik/turun sesuai jawaban
- 🔄 **Review Mistakes** — antrean kartu yang pernah salah, diprioritaskan untuk direview
- 🈶 **Kanji Learning** — mode belajar khusus kanji (**khusus bahasa Jepang**, tidak muncul saat belajar Inggris)
- 🎯 **Level bertingkat** — JLPT N5–N1 (Jepang) / CEFR A1–C2 (Inggris), user pilih level sesuai bahasa aktif
- 📚 **Example Sentence** — tiap kartu punya contoh kalimat pemakaian

### Fase 2 — Motivasi & insight
- 🔥 **Streak** — hitung hari belajar berturut-turut (global, lintas bahasa)
- ⭐ **XP / Level** — dapat XP tiap review, naik level (akumulasi dari semua bahasa)
- 🏆 **Achievement** — badge untuk pencapaian tertentu, termasuk badge per-bahasa (mis. "Tuntas N5", "Tuntas A1")
- 📊 **Learning Dashboard** — ringkasan progress harian/mingguan, dengan filter per bahasa
- 📈 **Statistik Belajar** — grafik akurasi, jumlah kartu dikuasai per level, dipisah per bahasa

### Fase 3 — Ragam mode kuis
- 🎧 **Listening Quiz** — dengar audio, pilih/ketik jawaban (locale audio ikut bahasa aktif)
- ✍️ **Writing Quiz** — user mengetik jawaban (bukan pilihan ganda)
- 🗣️ **Speaking / Pronunciation** — rekam suara, dibandingkan pakai Web Speech API (locale `ja-JP` / `en-US`)

### Fase 4 — Personalisasi & utilitas
- 📦 **Custom Deck** — user bikin kumpulan kartu sendiri, per bahasa
- ⭐ **Favorites** — tandai kartu favorit untuk direview manual
- 🔍 **Vocabulary Search** — cari kata langsung dari database kartu, dengan filter bahasa
- 🔔 **Study Reminder** — notifikasi pengingat belajar (browser notification / email)
- 🧠 **Personalized Learning** — rekomendasi kartu/mode berdasarkan pola belajar user, per bahasa

## 6. Di Luar Cakupan (v1)

- Aplikasi mobile native (fokus web dulu)
- Multiplayer / kompetisi antar user
- Bahasa selain Jepang & Inggris (arsitektur mendukung, tapi konten/seed data cuma dua ini dulu)
- Terjemahan UI aplikasi itu sendiri ke banyak bahasa (UI tetap bahasa Indonesia; yang multi-bahasa adalah **materi yang dipelajari**, bukan antarmukanya)

## 7. Struktur Project

Folder baru: `bahasa/` — terpisah dari `flashcard/` (project lama tetap ada sebagai referensi/sumber data awal, tidak dihapus).

## 8. Langkah Selanjutnya

1. Scaffold Next.js + Prisma + NextAuth
2. Desain schema database mulai dari Fase 0 + Fase 1 (`Language`, `User`, `VocabCard`, `Deck`, `CardProgress`)
3. Bangun algoritma spaced repetition (bahasa-agnostik, jadi langsung bisa dipakai kedua bahasa)
4. Migrasi data kosakata Jepang dari `flashcard/src/data/flashcards.js` sebagai seed awal bahasa Jepang
5. Susun/cari seed data awal untuk bahasa Inggris (kosakata + contoh kalimat + audio)
