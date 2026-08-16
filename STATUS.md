# Status Progress — Lingo App (folder: bahasa)

> File ini dipakai sebagai checkpoint. Kalau context window sesi chat sudah hampir habis, update bagian "Progress Terakhir" & "Langkah Selanjutnya" di sini, lalu lanjutkan di sesi chat baru — cukup minta Claude baca file ini dulu.

## Kesepakatan

- **Tujuan**: platform belajar bahasa (multi-bahasa: Jepang + Inggris), pengganti `flashcard/` yang lama
- **Tech stack**: Next.js (App Router, TS) + Prisma + PostgreSQL + NextAuth.js + Tailwind CSS, deploy ke Vercel
- **PRD**: sudah final di [`PRD.md`](PRD.md) — fitur dibagi 5 fase (Fase 0 fondasi multi-bahasa, Fase 1 inti belajar, Fase 2 motivasi, Fase 3 ragam kuis, Fase 4 personalisasi)
- **Referensi desain**: folder [`bahsa-referensi/`](bahsa-referensi) (React+Vite, bukan buat dipakai langsung, cuma acuan UI/struktur data/logic)

## Progress Terakhir

- [x] PRD ditulis & disepakati
- [x] Folder di-rename ke `bahasa/`
- [x] Review referensi (`bahsa-referensi/src/lib/types.ts`, `srs.ts`, `data.ts`) — ketemu:
  - Model data lengkap (`VocabCard`, `CardProgress`, `UserProfile`, `Achievement`, `CustomDeck`, dst.)
  - Algoritma SRS gaya SM-2 sudah jadi & siap diporting (`srs.ts`: `rateCard()`, `isDue()`, `getDueCards()`)
  - ~40 kartu kosakata+kanji JLPT N5–N1 (bahasa Jepang saja, **belum ada data bahasa Inggris**)
  - ⚠️ Catatan: beberapa entri N3–N1 di `data.ts` punya bug data (`word: ' quant'`), sudah ada patch-nya di object `VOCAB_FIXES` — pas migrasi ke Postgres, pakai hasil `getVocabulary()` (yang sudah di-fix), jangan array `VOCABULARY` mentah
- [x] Scaffold Next.js (App Router, TS, Tailwind, ESLint) — sudah jalan di `bahasa/` (file lama dipindah sementara lalu dikembalikan biar `create-next-app` bisa jalan di folder kosong)
- [x] Prisma + schema Postgres — schema `prisma/schema.prisma` sudah cover Fase 0 + Fase 1 (`Language`, `User`, `VocabCard`, `Deck`, `DeckCard`, `CardProgress`, `ReviewLog`, `Favorite`, `Achievement`, `UserAchievement`). Migration `init` sudah diapply ke DB Postgres lokal `Bahasa` (`DATABASE_URL` di `.env`, sudah di-gitignore)
  - Catatan desain: `examples` (kalimat contoh) disimpan sebagai `Json` per kartu, bukan tabel terpisah — cukup buat kebutuhan sekarang, upgrade ke tabel relasional kalau nanti perlu query per-kalimat
  - Catatan desain: `level` (JLPT/CEFR) & `type` (vocab/kanji) disimpan sebagai `String` polos, bukan Prisma enum — biar fleksibel nambah bahasa baru tanpa migration schema enum

- [x] NextAuth.js (v5 beta / Auth.js) — Credentials provider (email+password, hash bcrypt), Prisma adapter, session JWT. Sudah dites end-to-end (register → login → session) lewat browser preview lalu di-cleanup
  - Model tambahan di schema: `Account`, `Session`, `VerificationToken` (standar Auth.js) + field `emailVerified`, `passwordHash` di `User`
  - Route: `POST /api/register` (bikin akun), `/api/auth/[...nextauth]` (login/logout/session)
  - Config: `src/auth.ts`, `src/lib/prisma.ts` (Prisma Client pakai driver adapter `@prisma/adapter-pg`, wajib di Prisma 7 — bukan lagi connection string langsung)
  - `AUTH_SECRET` sudah di `.env` (gitignored)
  - Belum ada halaman UI login/register (`/login`), baru API-nya — nanti dibikin bareng UI Fase 1
  - Dev server terdaftar di `.claude/launch.json` sebagai `bahasa-dev` (port 3000)

- [x] Port algoritma SRS (SM-2 style) — [`src/lib/srs.ts`](src/lib/srs.ts): `createDefaultSRSState()`, `isDue()`, `rateCard()`. Self-check di [`src/lib/srs.test.ts`](src/lib/srs.test.ts) (`npx tsx src/lib/srs.test.ts`), lolos
  - `mistakeHistory` dari referensi **tidak diporting** — tidak ada di schema Prisma, tidak dipakai fitur Fase 0/1 manapun
  - `getDueCards()`/`getMasteryStats()` dari referensi **tidak diporting** — itu filter/agregasi in-memory yang lebih pas jadi query Prisma langsung (`where: nextReview lte now`, `groupBy`) pas kartu sudah ada di DB, bukan array di memory
  - `nextReview`/`lastReview` di versi baru pakai `Date` (cocok sama kolom `DateTime` Prisma), bukan epoch `number` kaya referensi

- [x] Seed data bahasa Jepang — [`prisma/seed.ts`](prisma/seed.ts), jalankan dengan `npx prisma db seed`
  - Row `Language` `ja` (Jepang/JLPT/ja-JP) & `en` (Inggris/CEFR/en-US) sudah dibuat — `en` masih tanpa kartu, disiapkan buat langkah berikutnya
  - 56 `VocabCard` (30 N5, 10 N4, 6 N3, 5 N2, 5 N1) dari `getVocabulary()` di referensi — pakai versi yang sudah kena patch `VOCAB_FIXES`, sudah diverifikasi 0 entri dengan bug `' quant'`
  - `id` kartu dipertahankan sama dengan referensi (`v-n5-001`, dst.) + `upsert` di seed, jadi aman dijalankan ulang tanpa duplikat
  - `examples` disimpan apa adanya sebagai JSON `{jp, reading, en}[]`
  - `ACHIEVEMENTS` dari referensi **belum diseed** — Fase 2 (motivasi), belum waktunya

- [x] Seed data bahasa Inggris — referensi lama tidak punya data Inggris sama sekali, jadi disusun manual di [`prisma/seed-data/english.ts`](prisma/seed-data/english.ts), diimpor `seed.ts`
  - 48 kata, 8 per level CEFR (A1–C2), campuran verb/noun/adjective, tiap kata: IPA (`reading`), gloss Inggris (`meaning`), terjemahan Indonesia (`meaningId`), 2 contoh kalimat en+id, tags
  - `examples` pakai key `{en, id}` (beda dari kartu Jepang yang pakai `{jp, reading, en}`) — bebas karena kolom `examples` cuma `Json`, tidak ada schema Prisma yang mengunci bentuknya
  - Total sekarang: 56 kartu Jepang + 48 kartu Inggris = 104 kartu, `npx prisma db seed` aman dijalankan ulang (upsert by id)

- [x] UI halaman inti (Fase 1) — MVP fungsional, jauh lebih ramping dari referensi (referensi penuh gamifikasi/animasi Fase 2, sengaja tidak diporting dulu)
  - [`/login`](src/app/login/page.tsx), [`/register`](src/app/register/page.tsx) — form client component, `signIn()`/`fetch("/api/register")` dari `next-auth/react`
  - [`/`](src/app/page.tsx) Dashboard — server component: pemilih bahasa aktif (form + server action `setActiveLanguage`), jumlah kartu due, breakdown per level
  - [`/study`](src/app/study/page.tsx) + [`StudySession`](src/components/StudySession.tsx) — server component ambil pool kartu due (atau semua kartu kalau tidak ada yang due) via Prisma langsung, client component urus reveal/rating, submit ke server action `reviewCard`
  - [`src/app/actions.ts`](src/app/actions.ts) — Server Actions `setActiveLanguage` & `reviewCard` (panggil `rateCard()` dari `srs.ts`, upsert `CardProgress`, tulis `ReviewLog`). **Tidak pakai API route terpisah** untuk ini — Server Actions cukup, lebih sedikit boilerplate
  - [`src/components/Header.tsx`](src/components/Header.tsx) — nav minimal, status login + tombol keluar
  - Tidak ada dependency baru (no framer-motion/lucide-react) — ikon/animasi referensi sengaja dilepas, Tailwind polos
  - **Diverifikasi end-to-end di browser** (bukan cuma type-check): register → auto-login → dashboard tampil benar → switch bahasa (en↔ja) via server action → mulai sesi belajar → reveal kartu → rating "Ingat" → `CardProgress` & `ReviewLog` tersimpan benar di DB dengan nilai SRS yang tepat (interval, easeFactor, nextReview)
  - **Bug ditemukan & diperbaiki saat testing**: kalau sesi JWT merujuk user yang sudah terhapus dari DB, Dashboard/Study crash 500 mentah (`findUniqueOrThrow`) dan bikin seluruh client React nge-freeze (tombol/link berhenti merespons sampai hard reload). Diperbaiki jadi `findUnique` + `redirect("/login")` kalau user tidak ketemu
  - Dev server terdaftar sebagai `bahasa-dev` di `.claude/launch.json` (port 3000)

- [x] Fase 2 (bagian 1): XP & Streak
  - [`src/lib/xp.ts`](src/lib/xp.ts) — `xpForLevel()`, `levelFromXp()` (diporting dari `data.ts` referensi, logika sama), `XP_REWARD` (again 2/hard 5/good 10/easy 15, sama seperti referensi), `nextStreakState()` (streak harian: sama hari = tidak berubah, hari kemarin = +1, lebih dari itu = reset ke 1). Self-check di [`src/lib/xp.test.ts`](src/lib/xp.test.ts) (`npx tsx src/lib/xp.test.ts`), lolos
  - `ponytail:` batas hari buat streak pakai UTC, bukan timezone lokal user — belum ada field timezone di `User`. Upgrade kalau nanti perlu presisi per-user
  - `reviewCard()` di [`src/app/actions.ts`](src/app/actions.ts) sekarang sekalian nambah `totalXp` & update streak tiap kartu direview (bukan per-sesi kaya referensi — lebih sederhana, tetap idempotent kalau dipanggil berkali-kali di hari yang sama)
  - Dashboard tampilkan Level + progress bar XP + streak (current & rekor terpanjang)
  - Ringkasan sesi belajar (`StudySession`) tampilkan total XP didapat dari sesi itu, angka dari return value server action (bukan tabel reward yang diduplikasi di client)
  - **Diverifikasi end-to-end di browser**: user baru → Lv.1/0 XP/streak 0 → 2x rating "Mudah" → 30 XP tersimpan di DB, streak jadi 1, `levelFromXp` & progress bar tampil benar
  - **Bug ditemukan & diperbaiki saat testing**: Dashboard dan halaman Study punya fallback bahasa aktif yang beda untuk user baru (`activeLanguageId` masih `null`) — Dashboard jatuh ke bahasa pertama alfabetis ("Inggris"), Study selalu jatuh ke "ja". User baru bisa lihat "Inggris" di Dashboard tapi malah dikasih kartu Jepang pas mulai belajar. Diperbaiki: registrasi sekarang set `activeLanguageId: "ja"` eksplisit, dan fallback Dashboard disamakan jadi `"ja"` juga
  - Belum dibikin: UI Achievements (skema `Achievement`/`UserAchievement` sudah ada dari Fase 0, logic unlock-nya belum)

- [x] Fase 2 (bagian 2): Achievements
  - [`src/lib/achievements.ts`](src/lib/achievements.ts) — daftar 11 achievement (subset dari referensi, cuma yang kondisinya bisa dicek dari fitur yang sudah ada: review kartu/streak/XP; listening/writing/speaking/deck/favorite dilewati karena fiturnya sendiri belum ada) + `checkNewlyUnlocked()` (pure function, cek kondisi vs stats user, exclude yang sudah unlock). Self-check di [`src/lib/achievements.test.ts`](src/lib/achievements.test.ts), lolos
  - Icon pakai emoji langsung (bukan URL gambar dari CDN kaya referensi) — sederhana, tidak butuh network fetch tiap render
  - `prisma/seed.ts` upsert 11 baris `Achievement` dari `ACHIEVEMENTS` di `achievements.ts` — satu sumber data, tidak diduplikasi antara seed dan app logic
  - `reviewCard()` sekarang cek achievement tiap kali kartu direview: hitung stats terbaru (kartu dipelajari, kartu mastery penuh, streak, level), unlock yang baru memenuhi syarat, kasih bonus XP-nya, `xpEarned` yang dikembalikan ke client sudah termasuk bonus ini
  - [`/achievements`](src/app/achievements/page.tsx) — grid semua achievement, status terbuka/terkunci, tanggal unlock. Dashboard ada ringkasan "X/11 terbuka" + link ke halaman ini
  - Ringkasan sesi belajar (`StudySession`) tampilkan achievement baru yang kebuka selama sesi itu (ikon + judul + deskripsi)
  - **Diverifikasi end-to-end di browser**: user baru (0/11 achievement) → review 1 kartu → achievement "Langkah Pertama" otomatis terbuka (+50 XP bonus), halaman `/achievements` tampilkan 1/11 dengan tanggal unlock benar, Dashboard total XP = 10 (rating) + 50 (bonus) = 60, cocok

- [x] Fase 3 (bagian 1): Kuis Listening
  - [`src/lib/speech.ts`](src/lib/speech.ts) — `speak(text, lang, rate)` pakai Web Speech API bawaan browser (`SpeechSynthesisUtterance`), bukan library eksternal atau file audio. Digeneralisasi buat multi-bahasa (referensi hardcode `ja-JP`; kita pakai `Language.locale` dari DB — `ja-JP` untuk Jepang, `en-US` untuk Inggris)
  - [`src/lib/shuffle.ts`](src/lib/shuffle.ts) — Fisher-Yates diekstrak jadi util bersama, sebelumnya duplikat inline di `study/page.tsx`
  - [`/listening`](src/app/listening/page.tsx) — server component susun 8 soal pilihan-ganda (kartu + 3 pengecoh dari `meaning` kartu lain di bahasa yang sama, kalau pool <4 kartu tampilkan pesan "belum cukup kartu")
  - [`ListeningQuiz`](src/components/ListeningQuiz.tsx) — client component: tombol putar suara (opsi terkunci sampai diputar), 4 pilihan jawaban, feedback warna benar/salah
  - **Tidak ada logic XP/achievement terpisah** — listening quiz manggil `reviewCard()` yang sama dengan flashcard (jawaban benar → rating `good`, salah → rating `again`), jadi SRS/XP/streak/achievement semuanya otomatis konsisten lintas mode kuis, tanpa kode baru
  - Dashboard ada tombol "Kuis Listening" di samping "Mulai Belajar"
  - **Diverifikasi end-to-end di browser**: user baru jawab 3 soal (semua salah karena asal klik buat testing) → `ReviewLog` tercatat 3x rating `again`, `totalXp` = 3×2 (rating) + 50 (bonus achievement "Langkah Pertama") = 56, cocok dengan yang ditampilkan UI
  - Achievement `listening_5` dari referensi **belum diporting** — butuh cara nge-track "berapa sesi kuis listening yang sudah diselesaikan" dan kita belum punya field/model buat itu (`ReviewLog` cuma nyatet per-kartu, bukan per-sesi). Ditunda sampai ada kebutuhan nyata, jangan bikin model baru cuma buat satu achievement

- [x] Fase 3 (bagian 2): Kuis Menulis
  - [`src/lib/answer-check.ts`](src/lib/answer-check.ts) — `checkWrittenAnswer()`: cocokkan ketikan user vs `word` ATAU varian `reading` (dipisah `/`, `、`, `,`), case-insensitive, tanpa spasi. Bahasa-agnostik dengan sengaja: Jepang biasanya diisi reading (hiragana), Inggris diisi word (ejaan) — keduanya jalan lewat pengecekan yang sama tanpa cabang khusus per bahasa
  - **Beda dari referensi**: referensi juga menerima ketikan yang sama dengan `card.meaning` sebagai jawaban benar (jadi bisa lolos cuma ngetik artinya) — sengaja **tidak** diikuti karena melemahkan latihan menulis/membaca. Self-check di [`src/lib/answer-check.test.ts`](src/lib/answer-check.test.ts), lolos
  - [`/writing`](src/app/writing/page.tsx) + [`WritingQuiz`](src/components/WritingQuiz.tsx) — tampilkan kata+arti, user ketik reading/ejaan, feedback benar/salah, kalau salah tampilkan jawaban yang benar
  - Reuse `reviewCard()` yang sama lagi (persis pola listening quiz) — SRS/XP/streak/achievement otomatis konsisten
  - Dashboard ada tombol "Kuis Menulis"
  - **Diverifikasi end-to-end di browser**: jawaban benar ("きく" untuk 聞く) → +60 XP (10 rating + 50 bonus achievement pertama kali review), jawaban salah berikutnya → +2 XP (62 total). `ReviewLog` tercatat `['good', 'again']`, cocok persis

- [x] Fase 3 (bagian 3): Kuis Bicara (Speaking)
  - [`src/lib/similarity.ts`](src/lib/similarity.ts) — `similarity()` (0..1: identik=1, substring=0.85, sisanya overlap huruf) & `scorePronunciation()` (gabung kemiripan + confidence dari speech recognition, sama formulanya dengan referensi). Self-check di [`src/lib/similarity.test.ts`](src/lib/similarity.test.ts), lolos
  - `startSpeechRecognition()` & `isSpeechRecognitionSupported()` ditambah ke [`src/lib/speech.ts`](src/lib/speech.ts) — Web Speech API bawaan browser, digeneralisasi pakai `locale` (bukan hardcode `ja-JP` kaya referensi), lengkap dengan tipe TS minimal (belum ada di `lib.dom.d.ts` standar)
  - [`/speaking`](src/app/speaking/page.tsx) + [`SpeakingQuiz`](src/components/SpeakingQuiz.tsx) — tombol dengar contoh (TTS), tombol mic (speech recognition), skor kemiripan 0-100%, retry kalau di bawah 55%, reuse `reviewCard()` yang sama seperti mode kuis lain
  - Fallback rapi kalau browser tidak dukung `SpeechRecognition` (pesan + link balik ke Dashboard), dicek pakai `isSpeechRecognitionSupported()`
  - **Keterbatasan verifikasi**: jalur mic/rekam suara **tidak bisa dites end-to-end** lewat automation browser sandbox ini (butuh izin mikrofon interaktif yang tidak bisa diberikan otomatis) — sudah dicoba, klik mic tidak error tapi juga tidak lanjut ke state "listening" (browser diam-diam block permintaan izin). Yang sudah diverifikasi: UI render benar, tidak ada JS error, `tsc`/build bersih, dan jalur `reviewCard`/XP/achievement adalah kode yang **sama persis** dengan listening & writing quiz yang sudah diverifikasi penuh — jadi cukup yakin secara struktural, tapi belum ada bukti visual skor pelafalan asli. Kalau mau tes manual sungguhan, jalankan `npm run dev` dan buka `/speaking` di Chrome/Edge desktop dengan mic asli

- [x] Fase 3 (bagian 4): Kuis Pilihan Ganda generik
  - [`src/lib/quiz.ts`](src/lib/quiz.ts) — `buildMultipleChoiceQuestions()` diekstrak dari logic yang tadinya inline di `listening/page.tsx` (kartu + 3 pengecoh dari kartu lain di bahasa yang sama). Sekarang dipakai bareng oleh `/listening` dan `/quiz` — tidak ada duplikasi logic bikin soal antara dua mode
  - [`/quiz`](src/app/quiz/page.tsx) + [`MultipleChoiceQuiz`](src/components/MultipleChoiceQuiz.tsx) — sama persis dengan listening quiz tapi kata ditampilkan langsung sebagai teks (bukan lewat audio), jadi tidak perlu tombol putar/tunggu diputar dulu
  - Reuse `reviewCard()` yang sama lagi — pola yang sama dipakai di keempat mode kuis sekarang (Study/Listening/Writing/Speaking/Quiz)
  - **Diverifikasi end-to-end di browser**: jawab benar untuk kartu 古い ("old") → +60 XP (10 rating + 50 bonus achievement pertama kali review), `ReviewLog` tercatat `['good']`, `totalXp` di DB = 60, cocok persis

- [x] Fase 4 (bagian 1): Favorites
  - Model `Favorite` sudah ada dari Fase 0, tinggal wiring: server action `toggleFavorite()` di [`src/app/actions.ts`](src/app/actions.ts) — toggle create/delete, `revalidatePath("/")` & `revalidatePath("/favorites")`
  - Tombol ☆/⭐ di kartu [`StudySession`](src/components/StudySession.tsx) (satu-satunya tempat toggle saat belajar, sesuai referensi — mode kuis lain belum punya tombol favorit)
  - [`/favorites`](src/app/favorites/page.tsx) + [`FavoriteCard`](src/components/FavoriteCard.tsx) — daftar kartu favorit di bahasa aktif, tombol hapus per-kartu (optimistic: kartu langsung hilang dari list di klik)
  - Tombol "Pelajari Favorit" → `/study?favorites=1` — `study/page.tsx` baca `searchParams` (Promise, sesuai Next 16) dan kalau `favorites=1` filter pool ke kartu favorit user saja, skip logic "due" (semua favorit dianggap layak direview manual, sesuai maksud fitur)
  - Dashboard ada ringkasan "Favorit: N kartu" + link ke halaman
  - **Bug arsitektur ditemukan & diperbaiki (dampak luas, bukan cuma Favorites)**: Server Action apa pun yang dipanggil dari halaman kuis (`reviewCard`, `toggleFavorite`) otomatis memicu Next.js me-refresh Server Component halaman yang sedang dibuka — dan karena `study/listening/writing/speaking/quiz` semua nge-`shuffle()` ulang tiap render, ini diam-diam **mengganti isi sesi kuis di tengah jalan** tanpa disadari (index kartu tetap jalan, tapi kartu yang ditampilkan berubah jadi kartu lain). Ketauan pas nge-tes toggle favorit (kartu yang lagi ditampilkan berubah sendiri dari 説明 ke 確 setelah toggle). **Diperbaiki di kelima komponen kuis** (`StudySession`, `ListeningQuiz`, `WritingQuiz`, `SpeakingQuiz`, `MultipleChoiceQuiz`): kartu/soal dibekukan ke `useState` sekali di mount pertama, tidak lagi baca ulang dari prop tiap render
  - **Diverifikasi end-to-end di browser** (setelah fix di atas): toggle favorit saat belajar → kartu yang sama tetap tampil, ikon berubah ⭐, tidak reshuffle. Halaman `/favorites` tampil benar, `/study?favorites=1` cuma kasih 2 kartu (bukan 20). Unfavorite dari `/favorites` → count & list update, `Favorite` row terhapus dari DB, cocok persis

- [x] Fase 4 (bagian 2): Custom Deck
  - Server actions di [`src/app/actions.ts`](src/app/actions.ts): `createDeck(formData)` (form biasa, bukan args langsung — beda pola dari action lain karena ada input teks), `deleteDeck(deckId)`, `toggleCardInDeck(deckId, cardId)`. Semua cek `deck.userId === userId` sebelum ubah/hapus — user cuma bisa kelola deck miliknya sendiri
  - [`/decks`](src/app/decks/page.tsx) — daftar deck user di bahasa aktif + form bikin deck baru
  - [`/decks/[id]`](src/app/decks/[id]/page.tsx) + [`DeckCardRow`](src/components/DeckCardRow.tsx) — detail deck: kartu yang sudah masuk (tombol hapus), daftar semua kartu lain di bahasa itu buat ditambahkan (tombol tambah). Belum ada search/filter di daftar "tambah kartu" — nunggu fitur Vocabulary Search, untuk 56/48 kartu masih wajar di-scroll
  - Tombol "Pelajari Deck" → `/study?deck=<id>` — `study/page.tsx` diperluas lagi (pola sama dengan `favorites=1`) buat filter pool ke kartu-kartu di deck itu
  - Dashboard ada ringkasan "Deck Saya: N deck" + link
  - **Perbaikan UX ditemukan saat testing**: awalnya `deleteDeck()` cuma `revalidatePath("/decks")` tanpa redirect — kalau dipanggil dari halaman detail deck itu sendiri (satu-satunya tempat tombol hapus ada), setelah deck-nya hilang halaman itu langsung `notFound()` dan user lihat 404 mentah. Diperbaiki: `deleteDeck()` sekarang `redirect("/decks")` eksplisit setelah hapus
  - **Diverifikasi end-to-end di browser**: bikin deck "Kosakata Harian" → tambah 2 kartu (人, 充実) dari daftar 56 kartu → keduanya pindah ke seksi "di deck ini", hilang dari daftar "tambah kartu" → `/study?deck=<id>` cuma kasih 2 kartu ("Kartu 1 dari 2") → hapus deck → redirect otomatis ke `/decks`, tidak ada 404

- [x] Fase 4 (bagian 3): Vocabulary Search
  - [`/vocabulary`](src/app/vocabulary/page.tsx) + [`VocabResultRow`](src/components/VocabResultRow.tsx) — form GET biasa (`?q=&level=`), **tanpa JS/API route/debounce** — submit form reload halaman dengan query string baru, Next.js render ulang server component dengan hasil baru. Paling sederhana yang cocok buat kebutuhan (bukan search-as-you-type real-time, tapi cari-lalu-lihat-hasil)
  - Cari di `word`, `reading`, `meaning`, **dan** `meaningId` sekaligus (`OR` + `contains` case-insensitive) — jadi bisa cari pakai arti Indonesia juga (misal ketik "makan" nemu 食べる), bukan cuma kata aslinya
  - Filter level (dropdown, opsi diambil dinamis dari `distinct` level yang ada di bahasa aktif — bukan hardcode N5-N1/A1-C2, otomatis benar buat kedua bahasa)
  - Kosong kalau belum ada query/filter (bukan nampilin semua kartu by default) — sesuai semantik "search", dan menghindari fetch percuma
  - Tiap hasil ada toggle favorit ⭐, reuse `toggleFavorite()` yang sama
  - Dashboard ada link "Cari Kosakata" (tanpa angka ringkasan, beda dari card lain yang nunjukkin count)
  - **Diverifikasi end-to-end di browser**: cari "makan" → nemu 食べる (arti Indonesianya "makan") → toggle favorit dari hasil pencarian berhasil, `Favorite` row tersimpan di DB. Filter level N1 → tampil tepat 5 kartu, cocok dengan jumlah kartu N1 di seed data

- [x] Fase 4 (bagian 4): Study Reminder
  - Schema: `User.reminderEnabled` (Boolean, default false) & `User.reminderTime` (String "HH:mm", default "19:00") — migration `reminder`
  - Server actions: `updateReminderSettings(enabled, time)` (validasi format `HH:mm` pakai regex) & `getReminderStatus()` (baca enabled/time + hitung `studiedToday` dari `lastStudyDate`, dipanggil berkala dari client)
  - [`/settings`](src/app/settings/page.tsx) + [`ReminderSettingsForm`](src/components/ReminderSettingsForm.tsx) — checkbox aktifkan + `<input type="time">` native (bukan time-picker custom), minta izin `Notification` browser pas submit form (user gesture, sesuai syarat browser modern) kalau baru diaktifkan
  - [`ReminderChecker`](src/components/ReminderChecker.tsx) — client component di root layout, jalan buat semua user yang login. Polling tiap 30 detik: bandingkan jam lokal browser (`HH:mm`) vs `reminderTime`, kalau cocok DAN belum belajar hari ini DAN izin notifikasi granted → `new Notification(...)`, dedupe pakai `localStorage` (sekali per hari)
  - **Batasan disengaja & dicatat jujur di UI-nya sendiri**: cuma pakai Notification API polling client, **bukan** Web Push + Service Worker — jadi pengingat cuma jalan selama tab aplikasi ini terbuka di browser, tidak benar-benar "background". Push notification sungguhan butuh VAPID keys + push service worker + (idealnya) job scheduler server-side, infrastruktur besar untuk MVP yang belum ada kebutuhan nyatanya. Pesan ini ditulis eksplisit di halaman Settings biar user tidak salah ekspektasi
  - Opsi email **tidak diimplementasi** — butuh layanan email (Resend/SendGrid/dst) + cron job, di luar cakupan lazy MVP; browser notification sudah mewakili maksud fitur ini tanpa dependency baru
  - **Diverifikasi end-to-end di browser**: toggle checkbox (native click, bukan lewat tool `form_input` yang ternyata tidak memicu event `change` React untuk checkbox — dicatat sebagai catatan testing, bukan bug aplikasi) + set waktu → `updateReminderSettings` tersimpan benar ke DB (`reminderEnabled: true`, `reminderTime` sesuai input). Izin notifikasi otomatis "denied" di sandbox browser (wajar, tidak ada interaksi user asli) — UI menangani state itu dengan pesan yang jelas, tidak crash

- [x] Fase 4 (bagian 5, terakhir): Personalized Learning
  - [`src/lib/recommendations.ts`](src/lib/recommendations.ts) — bukan ML, cuma scoring tertimbang dari data yang sudah ada: `scoreCard()` (kartu due/baru +40, mastery rendah +(5-mastery)*8, riwayat salah>benar +20, kartu belum pernah dipelajari +15), `recommendCards()` (urutkan & ambil top-N), `weakTags()` (tag pada kartu yang sering salah, diranking by jumlah `incorrectCount`). Self-check di [`recommendations.test.ts`](src/lib/recommendations.test.ts), lolos
  - **Beda dari referensi**: referensi nge-skor pakai `profile.jlptGoal`/`profile.preferredMode` (preferensi user yang di-set manual) — kita **tidak** nambah field preferensi baru ke `User`, cuma pakai data objektif yang sudah ada (`CardProgress`, `ReviewLog` via tags kartu). Lebih sedikit state buat di-maintain, dan rekomendasi otomatis masuk akal tanpa user harus setting apa-apa dulu
  - [`/personalized`](src/app/personalized/page.tsx) — ringkasan "Perlu Direview" & "Area Lemah" (tag), daftar 10 kartu rekomendasi teratas dengan badge "lemah" kalau riwayat salahnya lebih banyak dari benar
  - `study/page.tsx` diperluas lagi (`?recommended=1`, pola sama dengan `favorites=1`/`deck=<id>`) — bedanya urutan kartu **tidak** di-shuffle (urutan prioritas dari scoring dipertahankan, bukan acak)
  - Reuse `StudySession`/`reviewCard()` yang sama — sesi personalisasi cuma beda cara milih & urutan kartu, bukan komponen kuis baru
  - Tombol "Belajar Personalisasi" di Dashboard (grup sama dengan tombol mode kuis lain)
  - **Diverifikasi end-to-end di browser**: user baru → semua kartu skor sama (belum pernah dipelajari) → 10 kartu pertama (urutan DB) direkomendasikan, "Area Lemah" kosong. Jawab 食べる dengan "Lupa" → balik ke `/personalized` → 食べる naik jadi #1 dengan badge "lemah", "Area Lemah" menampilkan tag-nya (`verb, food, daily`) — scoring bereaksi benar terhadap data baru

- [x] Redesain visual — porting sistem desain dari `bahsa-referensi/` (dulu UI cuma Tailwind polos slate/blue tanpa acuan visual)
  - **Warna & style dasar**: [`globals.css`](src/app/globals.css) sekarang define palet `primary-*` (rose/pink, sama persis kode hex-nya dengan referensi), `ink-*` (pengganti slate untuk teks/border), util class `gradient-hero`, `card-shadow`, `card-shadow-lg` — di-porting langsung dari `bahsa-referensi/src/index.css`. Dark-mode leftover dari scaffold `create-next-app` juga sudah dibuang duluan (lihat entri sebelumnya)
  - **lucide-react** ditambah (dependency baru) buat ikon — dipakai luas di semua halaman (sidebar, tombol, kartu), ganti emoji polos yang dipakai sementara sebelumnya
  - **framer-motion sengaja tidak diporting** — animasi entrance/transition di referensi itu polish, bukan inti tampilan; Tailwind `transition` util udah cukup buat hover/focus state tanpa nambah dependency & kompleksitas render
  - **Struktur ulang jadi Sidebar + Topbar** (bukan lagi topbar tipis doang): [`src/components/Sidebar.tsx`](src/components/Sidebar.tsx) (nav nested per fitur + mini profile card level/XP/streak, collapsible di mobile), [`src/components/Topbar.tsx`](src/components/Topbar.tsx) (XP/streak badge + tombol keluar), [`src/components/AppShell.tsx`](src/components/AppShell.tsx) (client wrapper nyimpen state buka/tutup sidebar mobile)
  - **Route group `(app)`**: semua halaman yang butuh login (`page.tsx` dashboard, `study`, `listening`, `writing`, `speaking`, `quiz`, `personalized`, `favorites`, `decks`, `vocabulary`, `achievements`, `settings`) dipindah ke `src/app/(app)/` dengan [`(app)/layout.tsx`](src/app/(app)/layout.tsx) sendiri yang fetch data user sekali (nama/XP/streak) terus oper ke `AppShell`. `/login` & `/register` tetap di luar grup (tanpa sidebar, layout `AuthCard` terpusat) — route group tidak mengubah URL, cuma pengelompokan struktur file
  - **Bonus dari restrukturisasi ini**: `(app)/layout.tsx` sekarang jadi satu titik `auth()` check yang jalan buat semua halaman terproteksi — jawab sebagian catatan "belum ada middleware/route protection terpusat" yang dicatat sejak Fase 1 (masing-masing page masih punya `auth()` check sendiri juga, jadi sedikit redundan tapi tidak masalah, aman didiamkan)
  - Semua halaman & komponen (Dashboard, StudySession, ListeningQuiz, WritingQuiz, SpeakingQuiz, MultipleChoiceQuiz, Achievements, Favorites, Decks, Vocabulary, Settings, Personalized) direcolor konsisten: `slate-*`→`ink-*`, `blue-*`→`primary-*`, `rounded-2xl`→`rounded-3xl`+`card-shadow` buat kartu besar, ditambah ikon lucide yang relevan per konteks (Heart buat favorit, Volume2 buat audio, Mic buat speaking, dst.)
  - **Diverifikasi di browser**: hero gradient dan sidebar render dengan warna yang benar (dicek lewat computed style, bukan cuma baca kode), nav aktif ke-highlight sesuai halaman, `/login`&`/register` terkonfirmasi TIDAK menampilkan sidebar (di luar route group), build+type-check bersih di semua 18 route

## Keterbatasan/hal yang belum ditangani (dicatat, bukan blocker)

- `CardProgress`/`ReviewLog`/`UserAchievement` belum punya `onDelete: Cascade` ke `User` (beda dengan `Account`/`Session`/`Deck` — `Deck` baru saja dikonfirmasi bisa dihapus lewat `deleteMany` scoped `userId` tanpa masalah FK karena belum ada child row lain yang bergantung selain `DeckCard`, yang punya `onDelete: Cascade` sendiri ke `Deck`) — kalau nanti ada fitur hapus akun, masih perlu hapus manual baris `CardProgress`/`ReviewLog`/`UserAchievement`/`Favorite` dulu
- Belum ada middleware/route protection terpusat — tiap page cek `auth()` sendiri-sendiri (cukup untuk 12 halaman protected saat ini)
- Halaman kuis (Study/Listening/Writing/Speaking/Quiz) belum ada pilihan filter level (langsung semua level bahasa aktif) — referensi punya dropdown JLPT level, belum diporting
- Jalur speech recognition (Speaking) belum pernah dites manual dengan mic asli, cuma diverifikasi lewat build+type-check+code review (lihat catatan verifikasi Speaking di atas)
- Toggle favorit cuma ada di flashcard & Vocabulary Search, belum di mode kuis lain — bisa ditambah gampang kalau perlu, pola & server action-nya sudah ada
- Hasil Vocabulary Search dibatasi 50 kartu (`take: 50`), belum ada pagination — cukup buat ukuran data sekarang (56/48 kartu total), perlu direvisit kalau data nambah banyak
- Study Reminder cuma jalan selama tab terbuka (bukan push notification sungguhan) — lihat catatan lengkap di atas
- Dev server Turbopack pernah nge-serve kode Prisma Client yang basi setelah `prisma generate` (schema `User` baru belum ke-pick-up sampai server di-restart) — kalau nemu error "Unknown field" padahal schema sudah benar, coba restart dev server dulu sebelum debug lebih jauh
- Skor personalisasi belum mempertimbangkan level (semua level bahasa aktif dicampur) — cukup buat ukuran data sekarang, bisa ditambah bobot per-level kalau perlu

## Langkah Selanjutnya (urutan rencana)

**Fase 0–4 dari PRD sudah semuanya selesai.** Kandidat lanjutan (di luar PRD awal, opsional):
1. Dropdown filter level per mode kuis (Study/Listening/Writing/Speaking/Quiz)
2. Achievement `listening_5`/`writing_5`/`speaking_5`/`perfect_quiz`/`kanji_10`/`create_deck`/`favorite_10` dari referensi yang belum diporting (sebagian butuh cara nge-track sesi per-mode dulu, sebagian — `create_deck`/`favorite_10` — sudah bisa langsung dibikin dari data yang ada)
3. Tes manual Speaking quiz dengan mic asli di Chrome/Edge desktop (belum pernah dites end-to-end, cuma lewat code review)
4. `onDelete: Cascade` buat relasi `User` yang tersisa, kalau nanti ada fitur hapus akun
5. Deploy ke Vercel (sesuai rencana awal di `STATUS.md`/PRD)

## Keputusan/Catatan Penting Lain

- Folder project lama `flashcard/` **tidak dihapus**, tetap ada sebagai sumber data awal
- UI aplikasi tetap bahasa Indonesia; yang multi-bahasa adalah **materi yang dipelajari**, bukan antarmukanya
