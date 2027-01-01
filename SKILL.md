---
name: podcast-clip-editing-style
description: Merancang dan mengeksekusi otomatis klip podcast talking-head (1920x1080, 30fps) sampai final_output.mp4 dengan motion graphics kode murni (3D Glassmorphism + Light Sweep, SVG Chart, Beat-Synced Counter, Split/PiP pembicara), teks satu kata demi satu kata (faster-whisper), rotoscoping mediapipe + fallback lower-third, dan seluruh foto asli pengguna + gerak Ken Burns dengan 0% generate gambar AI. Gunakan setiap kali pengguna melampirkan SKILL.md ini bersama video mentah, menulis "Eksekusi SKILL.md", meminta editing klip edukasi/bisnis otomatis, blueprint visual podcast modern, atau render motion graphics berbasis kode.
---
# Podcast Clip Editing Style (v2 — Motion & Guardrails Upgraded)

Skill ini mengubah video podcast *talking-head* menjadi klip pendek sinematik berkontras tinggi dengan memadukan A-roll gelap, *rotoscoping* tipografi di belakang subjek, seluruh foto asli pilihan pengguna, B-roll kode murni berpola grid gelap, serta *sound design* berlapis yang terkunci pada *beat* bicara.

## 1. Perintah Eksekusi Otomatis & Guardrails Anti-Halusinasi

- **Eksekusi Otomatis Penuh:** Saat skill ini dipanggil bersama video mentah (meski pengguna hanya menulis `"Eksekusi SKILL.md"`), dilarang berhenti pada rencana, *storyboard*, atau kode saja. Wajib jalankan seluruh pipeline di sandbox sampai file `final_output.mp4` selesai dan terverifikasi.
- **0% Generate Gambar AI (Anti-Label TikTok):** Dilarang keras memanggil `image_gen` atau model pembuat gambar apa pun untuk B-roll, karakter, atau latar. Watermark *SynthID/C2PA* memicu label *"Berisi media yang dihasilkan AI"* di TikTok.
- **Foto Asli User = Wajib Semua & Hidup:** Seluruh foto asli lampiran pengguna (CapCut/Pinterest/galeri) wajib tampil dalam panel/kartu UI gelap (`border-radius: 16px`, `border: 1px solid rgba(255,255,255,0.15)`) yang masuk bergantian (*staggered slide/pop*) dan diberi gerak *Ken Burns* aktif — dilarang menampilkan foto diam polos atau melewatkan satu foto pun.
- **Uang & Angka = Kode Murni:** Jangan menempel foto pecahan uang Rupiah asli. Visualisasikan angka finansial (`Rp...`, persen, pertumbuhan) memakai kartu data kode murni, SVG chart, atau *beat-synced counter*.
- **Single-Source Theme & Anti-Hallucination Timing:** Definisikan seluruh warna, font, preset *spring*, dan kurva *easing* pada satu objek tema (`theme.ts` atau `:root` CSS) — dilarang menulis nilai acak berulang di komponen. Seluruh timestamp kata, durasi grafik, dan SFX wajib dihitung dari `words.json` dan `fps`, bukan angka tebakan.
- **Minimal 2–3 Segmen B-Roll Kode Murni:** Sertakan minimal 2–3 segmen B-roll buatan kode murni (Playwright / Puppeteer / Remotion / SVG / CSS 3D) dengan perubahan visual baru setiap 2–4 detik (60–120 frame pada `30fps`).
- **Arketipe Visual Konsisten:** Pilih **satu** arketipe dominan per klip agar gaya tidak bertabrakan:
  - *Kolase Motion Graphic:* argumen cepat, daftar poin, dan kontras data (kartu UI gelap, foto asli beranimasi, *paper grain*).
  - *Visual 3D Sinematik / CSS 3D:* metafora tunggal dan *storytelling* emosional (`perspective`, `rotateX/Y`, bayangan dalam).
  - *Explainer Vektor & B-Roll Data:* penjelasan analogi/statistik/multi-cam (*flat-vector*, SVG chart, Split/PiP).

## 2. Pipeline Teknis Berurutan (Anti-Improvisasi)

Jalankan tahapan berikut secara berurutan tanpa melewati langkah verifikasi:

1. **Preflight & Probe Media:**
   - Periksa ketersediaan `ffmpeg`, `faster-whisper`, `mediapipe`, `cv2`, dan *headless browser* (Playwright/Chromium/Remotion).
   - Cek durasi, resolusi, dan *frame rate* video sumber dengan `ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate -of json input.mp4`.
2. **Ekstraksi Audio & Timestamp Per Kata (`words.json`):**
   - Ekstrak audio ke `.wav` 16kHz mono:
     `ffmpeg -y -i input.mp4 -ac 1 -ar 16000 audio.wav`
   - Wajib gunakan `faster-whisper` (atau `whisper` dengan `word_timestamps=True`) untuk menghasilkan `words.json` berisi array `{ "word": string, "start": float, "end": float }` presisi milidetik.
3. **Rotoscoping Subjek & Fallback Otomatis:**
   - Jalankan Python `mediapipe` (`SelfieSegmentation`) per frame; haluskan tepi alpha mask dengan `cv2.GaussianBlur((15, 15), 0)` agar potongan rambut dan bahu tidak berkedip.
   - **Aturan Fallback:** Jika deteksi subjek tidak stabil, pencahayaan terlalu gelap, atau tepi rambut terlihat bergerigi parah, otomatis nonaktifkan *layer* teks di belakang kepala dan pindahkan teks ke area depan bawah (*lower-third* dengan *drop-shadow* tebal `0 6px 24px rgba(0,0,0,0.85)`).
4. **Engine Render Grafis Stabil (`30fps` Pasti):**
   - Render seluruh kartu 3D, SVG chart, *Ken Burns*, *kinetic typography*, dan B-roll secara deterministik *frame-by-frame* menggunakan **Headless Browser (Playwright/Puppeteer) atau Remotion** pada kanvas `1920x1080` (`30fps`) sebelum digabung dengan FFmpeg. Hindari *screen recording* real-time yang memicu *frame drop*.
5. **Loop QA Visual Wajib (`render → inspect → fix → re-render`):**
   - Jangan pernah menyerahkan video tanpa memeriksa frame hasil render. Ekstrak minimal 4 frame kunci (hook, B-roll data + PiP, foto Ken Burns, akhir video):
     `ffmpeg -v error -ss <detik> -i final_output.mp4 -frames:v 1 check_<n>.png`
   - Perbaiki *framing*, kontras, *masking*, tabrakan teks, atau posisi watermark jika ditemukan cacat sebelum render ulang final.

## 3. Aturan Gerak, Timing & Easing Baku (Anti-Delay & Anti-Patung)

- **Kurva Easing Sigap (0% Linear Kaku):**
  - CSS/Playwright: `cubic-bezier(0.22, 1, 0.36, 1)` (atau *out* ekspresif `cubic-bezier(0.16, 1, 0.3, 1)`).
  - Remotion: `spring({ frame, fps, config: { damping: 200 } })` untuk *smooth push* tanpa memantul liar, atau `interpolate(frame, [start, end], [from, to], { easing: Easing.bezier(0.22, 1, 0.36, 1), extrapolateLeft: "clamp", extrapolateRight: "clamp" })`.
  - Selalu aktifkan *clamp* kiri & kanan pada setiap `interpolate()` dan gunakan `output: "perceptual-scale"` bila menganimasikan `scale` di Remotion.
- **Anti-Delay (`0.25s – 0.45s` / `8 – 14 frame`):**
  - Seluruh animasi masuk kartu, gambar jalur grafik SVG, *counter* angka, dan *pill highlight* wajib tuntas dalam **`0.25s – 0.45s`** tepat di kata penekanan — dilarang animasi lambat 2–3 detik yang terasa *delay* tertinggal dari suara.
- **Entrance Multi-Properti + Stagger:**
  - Setiap elemen yang masuk wajib menganimasikan 2–3 properti sekaligus (`opacity` + `translateY` + `scale`). Dilarang *fade opacity* sendirian.
  - Gunakan *stagger* berurutan `3–6 frame` (`0.10s – 0.20s`): kata `3f`, kartu/item daftar `4–5f`, blok besar `6f`. Jangan munculkan banyak elemen serentak.
- **Exit Lebih Cepat dari Entrance:**
  - Animasi keluar (*exit*) wajib tuntas dalam `~10 frame` (`0.33s`) atau `hard cut` tepat di *beat* suara.
- **Aturan Anti-Patung (Idle Micro-Motion Wajib):**
  - Setiap kartu, ikon, atau grafik yang sudah selesai animasi masuknya **wajib terus bergerak halus** sampai *cut* berikutnya:
    - *Floating* vertikal sinus: `translateY(${Math.sin(t * 2.2) * 4}px)` (naik-turun `±4px`), **atau**
    - *Slow zoom* kontinyu: `scale(1.0) → scale(1.04)` selama durasi tampil.
- **Rumus Ken Burns Foto Asli:**
  - Terapkan `overflow: hidden` pada bingkai kartu, lalu animasikan `<img>` di dalamnya dari:
    `transform: scale(1.0) translate(0px, 0px)` menuju `transform: scale(1.12) translate(-16px, -10px)` sepanjang durasi kartu tampil.

## 4. Sistem Visual & 6 Bumbu Motion Graphics Wajib

### A. Palette 60/30/10 & Tumpukan 5 Layer
- Disiplin warna: **60% dasar gelap**, **30% permukaan kartu/UI**, **10% satu warna hero aktif** (`#FFD60A` kuning, `#FF3B30` merah, `#FF9500` oranye, atau `#22D3EE` cyan).
- **Aturan Satu Glow:** Maksimal **1 elemen bercahaya (*glow*) kuat per frame** agar mata langsung mengunci titik fokus.
- Tumpukan 5 layer per scene (bawah → atas):
  1. Background grid + *radial-gradient glow*
  2. Aset / A-roll / foto asli (*Ken Burns*)
  3. Kartu UI, SVG chart & tipografi kinetik
  4. *Color grade* tipis (kontras/saturasi terkontrol)
  5. Tekstur *grain* (`grain.png` statis yang digeser per frame, bukan filter SVG berat) + *vignette* gelap halus.

### B. Background Khusus B-Roll (Dilarang Hitam Polos)
- Setiap segmen B-roll data, grafik, atau kartu wajib memakai latar gelap `#0B0D12` berpola:
  - **Dot Matrix / CSS Grid Halus:**
    `background-color: #0B0D12;`
    `background-image: radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px);`
    `background-size: 28px 28px;`
    (Alternatif garis grid: `linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)` dengan `background-size: 48px 48px`).
  - **Radial-Gradient Glow Tengah Layar:**
    `radial-gradient(circle at 50% 45%, rgba(255,214,10,0.12) 0%, rgba(11,13,18,0) 62%)` (ganti nilai RGB sesuai warna hero aktif).

### C. 3D Glassmorphism Card + Light Sweep
- Terapkan pada kartu poin kunci, checklist, tabel perbandingan, dan sorotan angka:
  - `transform: perspective(1000px) rotateY(-8deg) rotateX(4deg);`
  - `background: rgba(17, 20, 28, 0.72);`
  - `backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);`
  - `border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 16px;`
  - `box-shadow: 0 24px 64px rgba(0, 0, 0, 0.55);`
- **Efek Light Sweep Saat Masuk:** Pasang *overlay* diagonal (`position: absolute; inset: 0; pointer-events: none; overflow: hidden;`) berisi kilatan `linear-gradient(115deg, transparent 20%, rgba(255,255,255,0.22) 50%, transparent 80%)` yang meluncur dari `translateX(-120%)` ke `translateX(140%)` dalam `0.40s` begitu kartu mendarat.

### D. Animated SVG Chart & Beat-Synced Counter
- **SVG Line / Bar Chart:** Animasikan garis dengan `stroke-dasharray: var(--len)` dan `stroke-dashoffset: var(--len) → 0` selama **`0.35s – 0.45s`** (`cubic-bezier(0.22, 1, 0.36, 1)`). Untuk grafik batang, animasikan `scaleY(0) → scaleY(1)` dengan `transform-origin: bottom`.
- **Glow Tip Dot:** Tempelkan `<circle r="6" fill="var(--hero)" />` dengan `filter: drop-shadow(0 0 10px var(--hero))` tepat di koordinat ujung garis aktif (`path.getPointAtLength(progress * len)`).
- **Beat-Synced Counter:** Animasikan nilai (`0 → target` atau `72 → 100`) memakai `font-variant-numeric: tabular-nums;` agar digit tidak bergoyang horizontal. Selesaikan hitungan tepat pada *beat* vokal penekanan (`0.35s – 0.45s`).

### E. Mode Split / PiP Pembicara
- Saat B-roll data, grafik SVG, atau kartu Glassmorphism 3D tampil, **dilarang menghilangkan pembicara total**.
- Geser/perkecil video pembicara ke frame **Picture-in-Picture (PiP)** di sudut layar (default kanan bawah, `bottom: 56px; right: 56px; width: 280px; height: 280px;` bulat `border-radius: 50%` atau kotak `border-radius: 20px` rasio `1:1`/`4:3`).
- Beri border menyala tipis: `border: 2px solid var(--hero); box-shadow: 0 0 24px rgba(var(--hero-rgb), 0.35), 0 16px 40px rgba(0,0,0,0.6);`
- **Pengecualian Tunggal:** Pembicara hanya disembunyikan sementara pada segmen **Full-Screen Photo Triptych** (kolase 2–4 foto asli user layar penuh).

### F. Tipografi Word-by-Word, Kinetic Highlight & Panel Foto Asli
- **Framing & Safe Zone:** A-roll *medium close-up* di tengah atau *rule of thirds* dengan jarak aman atas (`top >= 60px`) agar tipografi di belakang subjek tidak kepotong.
- **Teks Satu Kata Demi Satu Kata (0 Frame Lead-In):** Pasangkan *sans-serif bold/condensed* (`Inter`, `Anton`, `Helvetica Neue`, bobot `700–800`, `letter-spacing: -0.03em`, `line-height: 1.05`) dengan *serif italic* tipis sebagai pendamping. Tampilkan setiap kata **tepat pada timestamp `start`** di `words.json` (dilarang munculkan 1 kalimat penuh sekaligus atau mendahului suara). Sembunyikan teks A-roll saat *full-screen photo triptych* aktif.
- **Kinetic Highlight / Pill Slide:** Pada kata kunci utama, luncurkan kotak/*pill* warna hero di belakang teks dari kiri ke kanan (`transform: scaleX(0) → scaleX(1)`, `transform-origin: left center`, `0.25s – 0.30s`), atau pakai coret (*strikethrough*) / lingkaran SVG.
- **Panel Foto Asli User (Triptych / Multi-Card):** Susun 2–4 foto asli user dalam panel vertikal/kartu gelap (`border-radius: 16px`, *stagger* `0.12s`) + *Ken Burns* + label `1–3 kata` tanpa menutupi fokus foto.

## 5. Pergerakan Kamera, Transisi & Sound Design Layering

- **Kamera A-Roll Dinamis:** Pertahankan sudut *eye-level* dengan *slow push-in* (`scale 1.0 → 1.05`) atau *punch-in* tipis (`1.0 → 1.12`) pada kata penekanan; pastikan *scale margin* aman agar tepi hitam tidak pernah muncul.
- **Transisi Cepat & Bermotivasi:** Gunakan *motion blur zoom/whip*, *blur dissolve* singkat (`0.20s`), *slide reveal*, atau *hard cut* tepat pada *beat* vokal. Batasi *RGB glitch* atau *fade to black* hanya sebagai pemisah sub-poin besar.
- **SFX Layering Berlapis (`-18dB` s/d `-12dB` di bawah vokal utama):**
  - **Whoosh / Whip:** Mulai **`2–3 frame` sebelum** visual B-roll mendarat (terasa lebih sinkron daripada terlambat).
  - **Pop / Click:** Tepat pada masuknya kartu 3D, *pill highlight*, atau pergantian panel foto.
  - **Tick Counter (soft loop):** Mengiringi animasi angka (`0.35s – 0.45s`), berhenti tegas di frame angka terkunci.
  - **Sub-Bass Impact:** Tepat pada frame *cut* klimaks atau kemunculan *headline* utama.
- **Watermark Permanen:** Tempelkan `@cresthill_` (putih transparan `opacity: 0.45`, ukuran kecil bersih, *drop-shadow* tipis pada latar terang) di posisi **bawah-tengah** sepanjang durasi video.

## 6. Normalisasi Audio Two-Pass & Ekspor Final `1920x1080`

1. **Normalisasi Loudness Platform (`-14 LUFS`, True Peak `≤ -1 dBTP`):**
   - Ukur terlebih dulu:
     `ffmpeg -i mix.wav -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null -`
   - Terapkan hasil ukur (`measured_I`, `measured_TP`, `measured_LRA`, `measured_thresh`, `offset`) secara *linear two-pass*:
     `ffmpeg -y -i mix.wav -af loudnorm=I=-14:TP=-1:LRA=11:measured_I=<I>:measured_TP=<TP>:measured_LRA=<LRA>:measured_thresh=<TH>:offset=<OFF>:linear=true mix_14lufs.wav`
2. **Encoding Final (`final_output.mp4`):**
   - `ffmpeg -y -i video_composited.mp4 -i mix_14lufs.wav -c:v libx264 -pix_fmt yuv420p -r 30 -s 1920x1080 -crf 25 -maxrate 1900k -bufsize 3800k -c:a aac -ar 48000 -b:a 128k -movflags +faststart final_output.mp4`
   - Target ukuran ideal **~10–13 MB** agar tetap tajam di `1920x1080` dan lancar diunduh/diunggah lewat HP. Jangan membuat versi `720p` buram kecuali diminta eksplisit.

## 7. Checklist Verifikasi Mandiri (Wajib Sebelum Selesai)

- [ ] File `final_output.mp4` tersedia: `1920x1080`, `30fps`, `yuv420p`, `-crf 25 -maxrate 1900k -bufsize 3800k`, `-movflags +faststart`, audio `48kHz` (`-14 LUFS`).
- [ ] **0%** aset dari `image_gen` atau generator gambar AI; seluruh angka/uang memakai kode murni.
- [ ] **100%** foto asli lampiran user terpakai dengan gerak *Ken Burns* aktif (nol foto diam polos).
- [ ] Background B-roll memakai `#0B0D12` + **CSS Grid / Dot Matrix** + *radial-gradient glow* (nol latar hitam polos).
- [ ] Fitur motion graphics aktif: **3D Glassmorphism + Light Sweep**, **SVG Chart** (`stroke-dashoffset` + *glow tip dot*), dan **Beat-Synced Counter** (`tabular-nums`).
- [ ] Pembicara tetap tampil dalam **Split/PiP** berborder menyala selama B-roll data/grafik (hilang hanya saat *full-screen photo triptych*).
- [ ] Seluruh elemen pasca-masuk menjalankan *idle micro-motion* (`±4px` *float* atau `1.0 → 1.04` *slow zoom*).
- [ ] Teks tampil **satu kata demi satu kata** sinkron `words.json` (0 frame *lead-in*); *rotoscoping* `mediapipe` halus atau *fallback lower-third* aktif.
- [ ] SFX berlapis (`whoosh`, `pop`, `tick`, `sub-bass`) di `-18dB` s/d `-12dB` di bawah vokal; watermark `@cresthill_` rapi di bawah-tengah.
- [ ] Minimal 4 frame kunci sudah diekstrak (`check_*.png`) dan lolos inspeksi visual.

## 8. Gotchas (Pencegahan Kesalahan Fatal)

- **Jangan generate gambar AI:** Sekecil apa pun aset `image_gen` memicu label AI di TikTok.
- **Jangan biarkan kartu diam mematung >1 detik:** Tanpa *idle micro-motion*, grafis terasa seperti slide statis.
- **Jangan hilangkan wajah pembicara saat grafik muncul:** Hilangnya ekspresi pembicara menurunkan retensi — selalu pakai mode PiP kecuali *photo triptych* penuh.
- **Jangan campur banyak warna *glow*:** Lebih dari 1 elemen *glow* kuat per frame merusak hierarki fokus.
- **Jangan animasikan `box-shadow` atau `feTurbulence` SVG per frame:** Memperlambat render Playwright drastis; animasikan hanya `transform`, `opacity`, `stroke-dashoffset`, dan geser `grain.png` statis.
- **Jangan animasi masuk lambat (>0.45s):** Selesaikan kartu, grafik SVG, *pill*, dan counter dalam `0.25s – 0.45s` agar sinkron dengan ritme bicara cepat.
- **Jangan menumpuk teks A-roll di atas B-roll penuh:** Matikan teks A-roll saat *full-screen photo triptych* berlangsung.
