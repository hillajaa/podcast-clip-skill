---
name: podcast-clip-editing-style
description: Merancang dan mengeksekusi otomatis klip pendek bergaya podcast talking-head (1920x1080, 30fps) dengan motion graphics kode murni yang smooth, teks satu kata demi satu kata, rotoscoping teks di belakang subjek, foto asli pilihan pengguna (CapCut/Pinterest) sebagai panel hidup, B-roll 3D/vektor, dan pacing cepat tanpa generate gambar AI. Gunakan saat pengguna melampirkan SKILL.md ini bersama video mentah, meminta editing klip pendek otomatis, blueprint gaya visual video edukasi/bisnis, atau render aset animasi bergaya podcast modern.
---
# Podcast Clip Editing Style

Skill ini mengubah materi podcast *talking-head* menjadi klip pendek yang dinamis, berdimensi, dan rapi secara visual dengan memadukan A-roll gelap berkontras tinggi, *rotoscoping* tipografi di belakang subjek, foto asli pilihan pengguna (tanpa gambar AI), serta B-roll grafis kode murni yang sinkron dengan ritme bicara.

## Perintah Eksekusi Otomatis & Anti-Label AI (Wajib)

- **Eksekusi Otomatis Penuh:** Begitu skill ini dipanggil bersama video mentah (meski pengguna hanya menulis `"Eksekusi SKILL.md"`), dilarang berhenti di tahap rencana/skrip. Wajib langsung tulis kode, jalankan pipeline di environment/sandbox, dan hasilkan `final_output.mp4`.
- **0% Generate Gambar AI:** Dilarang memanggil `image_gen` atau model pembuat gambar untuk B-roll, karakter, atau latar. Watermark *SynthID/C2PA* memicu label *"Berisi media yang dihasilkan AI"* di TikTok.
- **Foto Asli User = Wajib Hidup:** Jika pengguna melampirkan foto asli (CapCut/Pinterest/galeri), **wajib pakai semua foto tersebut** dalam panel/kartu UI berbingkai gelap (sudut melengkung `16px`, border tipis `1px solid rgba(255,255,255,0.15)`) yang masuk bergantian (*staggered slide/pop*) dan diberi gerak *Ken Burns* zoom/pan pelan di dalam bingkai — **jangan** tampilkan sebagai foto diam polos.
- **Minimal 2–3 Motion Graphics Kode Murni:** Selalu sertakan minimal 2–3 segmen B-roll buatan kode murni (HTML5 Canvas / Headless Chromium / Remotion / SVG / CSS 3D).
- **Uang & Angka Pakai Kode Murni:** Jangan menempel foto pecahan uang Rupiah asli — gunakan grafik angka (`Rp...`), ikon vektor abstrak, atau kartu data kode murni.

## Pipeline Teknis Wajib (Anti-Improvisasi)

Gunakan jalur eksekusi berurutan ini agar hasil render tidak patah-patah atau meleset dari suara:

1. **Ekstraksi Timestamp Per Kata (`words.json`):**
   - Ekstrak audio ke `.wav` 16kHz mono menggunakan `ffmpeg`.
   - Wajib gunakan `faster-whisper` (atau `whisper` dengan parameter `word_timestamps=True`) untuk menghasilkan JSON berisi `word`, `start`, dan `end` presisi milidetik.
2. **Rotoscoping & Fallback Otomatis:**
   - Gunakan Python `mediapipe` (`SelfieSegmentation`) dan haluskan tepi alpha mask dengan `cv2.GaussianBlur((15, 15), 0)` agar potongan rambut tidak berkedip.
   - **Aturan Fallback:** Jika deteksi subjek tidak stabil, pencahayaan terlalu gelap, atau tepi rambut terlihat bergerigi parah, otomatis nonaktifkan *layer* teks di belakang kepala dan pindahkan teks ke area depan bawah (*lower-third* dengan *drop-shadow* tebal) agar visual tetap bersih.
3. **Engine Render Grafis (30fps Stabil):**
   - Render seluruh kartu UI, *Ken Burns*, tipografi kinetik, dan B-roll menggunakan **Headless Browser (Playwright/Puppeteer) frame-by-frame** pada kanvas `1920x1080` (`30fps` pasti) sebelum digabung dengan FFmpeg, agar animasi CSS mulus tanpa *frame drop*.
4. **Template Gerak & Easing Baku (Wajib Pakai):**
   - **Kurva Easing Sigap (Anti-Delay):** Gunakan `cubic-bezier(0.22, 1, 0.36, 1)` dengan durasi masuk `0.25s – 0.45s`.
   - **Rumus Ken Burns Foto Asli:** Animasikan gambar di dalam bingkai dari `transform: scale(1.0) translate(0px, 0px)` menuju `transform: scale(1.12) translate(-16px, -10px)` secara linear selama kartu tampil.

## When to Use

- Pengguna meminta eksekusi otomatis, blueprint, atau arahan editing untuk klip podcast pendek.
- Pengguna ingin menerapkan gaya tipografi kinetik di belakang pembicara (*depth layering*).
- Pengguna meminta pemilihan arketipe visual untuk B-roll (kolase *motion graphic*, 3D sinematik/CSS, atau *explainer* vektor/UI modern).
- Pengguna perlu menstandarkan ritme *cut*, transisi, pencahayaan, dan *easing* animasi sebelum produksi/ekspor.

## Steps

### 1. Pilih Arketipe Visual Utama

Tentukan satu pendekatan utama agar gaya visual konsisten sepanjang video (selaraskan dengan video referensi yang diunggah):

- **Kolase Motion Graphic:** Cocok untuk argumen cepat, daftar poin, dan kontras data. Gunakan tekstur kertas (*paper grain*), *halftone*, kartu UI gelap, dan potongan foto asli/monokrom yang dianimasikan.
- **Visual 3D Sinematik / CSS 3D:** Cocok untuk metafora tunggal, *storytelling* emosional, dan kesan premium. Gunakan objek/kartu 3D minimalis (ikon, kartu `perspective` + `rotateX/Y`, teks 3D), *depth of field* dangkal, dan bayangan realistis.
- **Explainer Vektor & B-Roll Modern:** Cocok untuk penjelasan analogi, statistik, atau percakapan dua arah (*multi-cam*). Gunakan ilustrasi *isometric flat-vector*, transisi siang-ke-malam, dan *insert* B-roll UI/stok gelap yang bersih.

### 2. Siapkan A-Roll, Background, dan Pencahayaan

1. Atur **framing** *medium close-up* di tengah atau sedikit ke kiri/kanan (*rule of thirds*) untuk menyisakan ruang aman bagi teks dan kartu UI. Pada wawancara dua orang, selingi *tight single shot* dengan *wide shot*.
2. Gunakan **background studio** gelap dan rapi dengan *bokeh* lembut (rak buku, bingkai, tanaman) serta *practical light* hangat di belakang subjek.
3. Terapkan **pencahayaan** *soft key light* frontal/45 derajat yang merata, *rim light* tipis di bahu/rambut, dan kontras menengah-tinggi agar subjek tetap terpisah tegas dari latar.
4. Pastikan jarak aman atas (`top >= 60px`) agar teks raksasa di belakang subjek tidak kepotong tepi bingkai.

### 3. Bangun Tipografi, Objek, Motion Graphics & Efek Visual (VFX)

1. Pasangkan **font sans-serif bold/condensed** raksasa (kuning `#FFD60A`, merah `#FF3B30`, oranye `#FF9500`, atau putih `#FFFFFF` — misalnya `Inter`, `Helvetica Neue`, atau `Anton`) dengan *caption* tipis atau *serif italic* sebagai pendamping. **Tampilkan teks satu kata demi satu kata (*word-by-word*)** mengikuti timestamp `words.json`, jangan munculkan 1 kalimat penuh sekaligus di awal.
2. Beri aksen pada kata penting menggunakan kotak/*pill* warna kontras, efek coret (*strikethrough*), atau warna *tint* sementara pada latar A-roll (merah, hijau, atau monokrom).
3. **Komponen B-Roll Kode Murni Smooth (Pilih 2–3 Sesuai Topik):**
   - **Panel Foto Hidup (*Triptych / Multi-Card*):** 2–4 foto asli user dalam panel vertikal/kartu sudut melengkung yang masuk bergantian (`stagger: 0.12s`) + *Ken Burns* zoom/pan + label singkat.
   - **Kartu Data Berubah Status:** 3–4 kartu grafik/ikon sejajar yang berubah warna/kondisi serempak saat kalimat klimaks diucapkan (mis. seluruh grafik berubah merah & turun bareng).
   - **Ring Counter / Timeline UI:** Lingkaran progres angka (`72 → 100`), grafik garis (*stroke-dashoffset*), atau *timeline* tahun/tahapan.
   - **Kartu Miring CSS 3D:** `perspective(1000px)` + `rotateX/Y` ringan untuk daftar poin, *checklist*, atau tabel perbandingan.
4. Terapkan **parallax dan layering** pada objek (elemen depan bergerak lebih cepat dari latar dengan ukuran dan *blur* bervariasi) untuk menciptakan kedalaman.
5. Tambahkan *finishing* secukupnya: *paper grain* pada gaya kolase (pakai tekstur `grain.png` statis yang digeser per frame, bukan filter SVG berat per frame), *chromatic aberration* tipis saat aksen *glitch*, *soft glow/bloom* pada cahaya jendela/teks, dan *vignette* gelap halus.

### 4. Atur Pergerakan Kamera, Transisi, Anti-Delay dan Ritme

1. Pertahankan **angle kamera** *eye-level* pada A-roll dengan *slow push-in* (`scale 1.0 -> 1.05`) atau *punch-in* tipis pada kata penekanan. Pada B-roll, variasikan antara *low-angle*, *top-down/isometric*, dan *frame-within-a-frame*.
2. Gunakan **transisi cepat dan mulus**: *motion blur zoom/whip*, *blur dissolve* singkat (`0.2s`), *scale-out*, atau *hard cut* tepat pada *beat*/penekanan kata. Pakai *RGB glitch block* atau *fade to black* hanya sebagai pemisah sub-poin.
3. **Anti-Delay (Cepat & Sigap):** Semua animasi masuk kartu, grafik garis, *counter* angka, dan efek ketik wajib selesai cepat (**0.25–0.5 detik**) tepat pada kata penekanannya — **dilarang** animasi lambat 2–3 detik yang terasa *delay*/*ngelag* tertinggal dari suara.
4. Jaga **pacing rapat**: munculkan perubahan visual setiap 2 sampai 4 detik (teks baru, kartu UI, pergantian warna, atau *cut* ke B-roll) dan kunci seluruh transisi ke intonasi suara pembicara.

### 5. Eksekusi Render, Watermark & Audio Final

1. **Sinkronisasi Per Kata (0 Frame Lead-In):** Kemunculan setiap kata wajib tepat saat `start` timestamp audio dimulai (tidak boleh mendahului suara). Matikan teks A-roll saat B-roll layar penuh tampil.
2. **Watermark & Sound Effects:** Tempelkan watermark kecil `@cresthill_` (putih transparan `opacity: 0.45`) di bagian bawah-tengah layar sepanjang video, serta tambahkan efek suara (*whoosh*, *pop*, *sub-bass impact* ringan) pada transisi B-roll yang di-mix seimbang (`-18dB` sampai `-12dB` di bawah vokal utama).
3. **Ekspor Final 1080p Tajam & Aman Download HP:** Render menjadi `final_output.mp4` (`1920x1080`, 30fps, H.264 `yuv420p`, AAC `48kHz`, `-crf 25 -maxrate 1900k -bufsize 3800k -movflags +faststart`, target ~10–13 MB agar tetap tajam di 1080p dan lancar diunduh di HP). Jangan membuat versi `720p` buram kecuali diminta.

## Quality Self-Check (Wajib Verifikasi Sebelum Selesai)

Sebelum menyerahkan `final_output.mp4`, pastikan seluruh poin ini terpenuhi:

1. Resolusi tepat `1920x1080`, frame rate `30fps`, dan ukuran file wajar (~10–13 MB).
2. Tidak ada satu pun aset hasil `image_gen`.
3. Semua foto yang dilampirkan user sudah masuk dengan animasi *Ken Burns* (tidak ada foto diam).
4. Teks muncul per kata sinkron dengan audio tanpa mendahului suara, serta tidak bertabrakan dengan B-roll penuh.
5. Watermark `@cresthill_` terpasang rapi di bawah-tengah tanpa terpotong.

## Gotchas

- **Jangan generate gambar AI:** Sekecil apa pun aset dari `image_gen` akan memicu label AI di TikTok.
- **Jangan pajang foto diam polos:** Foto pengguna wajib dibungkus panel/kartu beranimasi + *Ken Burns*.
- **Jangan munculkan 1 kalimat penuh sekaligus:** Pecah jadi **satu kata demi satu kata** tepat sesuai ucapan pembicara.
- **Jangan bikin animasi B-roll lambat/delay:** Selesaikan *counter*, grafik, dan ketikan dalam `0.25–0.5 detik`.
- **Terlalu banyak efek bersamaan:** Mencampur *glitch*, *glow* tebal, dan kolase ramai dalam satu layar mengaburkan fokus. Pertahankan satu arketipe dominan per klip.
- **Masking kasar:** Tepi potongan rambut/bahu yang berkedip merusak ilusi kedalaman teks di belakang subjek — gunakan *fallback lower-third* jika mask gagal.
- **Teks terlalu lama diam:** Membiarkan layar statis lebih dari 4 detik menurunkan retensi penonton pada klip pendek. Gunakan *micro-movement* atau *punch-in* halus.
- **Animasi linear kaku:** Gerakan tanpa *ease-out* / *spring* membuat aset terlihat murah. Selalu gunakan `cubic-bezier(0.22, 1, 0.36, 1)`.
