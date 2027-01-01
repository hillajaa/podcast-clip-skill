---
name: podcast-clip-editing-style
description: Merancang dan mengeksekusi otomatis klip podcast talking-head (1920x1080, 30fps) sampai final_output.mp4 dengan motion graphics kode murni (3D Glassmorphism + Light Sweep, Editorial UI Cards, Search Bar, Number Slider, Checklist Depth-Blur, Data Table Highlight + Stamp 3D, SVG Chart, Beat-Synced Counter, Split/PiP pembicara), teks satu kata demi satu kata (faster-whisper language="id"), rotoscoping mediapipe + fallback lower-third, dan seluruh foto asli pengguna + gerak Ken Burns dengan 0% generate gambar AI. Gunakan setiap kali pengguna melampirkan SKILL.md ini bersama video mentah, menulis "Eksekusi SKILL.md", meminta editing klip edukasi/bisnis otomatis, blueprint visual podcast modern, atau render motion graphics berbasis kode.
---
# Podcast Clip Editing Style (v3 — Editorial UI & Modular)

Skill ini mengubah video podcast *talking-head* menjadi klip pendek sinematik berkontras tinggi (`1920x1080`, `30fps`) dengan memadukan A-roll tajam, *rotoscoping* tipografi di belakang subjek, seluruh foto asli pilihan pengguna, B-roll UI editorial kode murni, serta *sound design* berlapis yang terkunci pada *beat* bicara.

**File pendamping (baca saat implementasi):**
- `assets/theme.ts` — satu sumber token warna (gelap & *light contrast*), font pairing, *spring*, dan *easing*.
- `references/patterns.md` — snippet kode siap pakai untuk seluruh komponen UI editorial, grafik, dan transisi.
- `references/traps.md` — daftar bug diam-diam & jebakan performa Remotion/Playwright/FFmpeg.

## 1. Perintah Eksekusi Otomatis & Guardrails Anti-Halusinasi

- **Eksekusi Otomatis Penuh:** Saat skill ini dipanggil bersama video mentah (meski pengguna hanya menulis `"Eksekusi SKILL.md"`), dilarang berhenti pada rencana, *storyboard*, atau kode saja. Wajib jalankan seluruh pipeline di sandbox sampai `final_output.mp4` selesai dan terverifikasi.
- **0% Generate Gambar AI (Anti-Label TikTok):** Dilarang keras memanggil `image_gen` atau model pembuat gambar apa pun untuk B-roll, karakter, atau latar. Watermark *SynthID/C2PA* memicu label *"Berisi media yang dihasilkan AI"* di TikTok.
- **Foto Asli User = Wajib Semua & Hidup:** Seluruh foto asli lampiran pengguna wajib tampil dalam panel/kartu UI gelap (`border-radius: 16px`, `border: 1px solid rgba(255,255,255,0.15)`) yang masuk bergantian (*staggered slide/pop*) dengan gerak *Ken Burns* aktif — dilarang menampilkan foto diam polos atau melewatkan satu foto pun.
- **Uang & Angka = Kode Murni:** Jangan menempel foto pecahan uang Rupiah asli. Visualisasikan angka finansial (`Rp...`, persen, pertumbuhan, data *on-chain*) memakai kartu data kode murni, tabel mini, SVG chart, atau *beat-synced counter*.
- **Single-Source Theme & Timing Nyata:** Import seluruh warna, font, preset *spring*, dan kurva *easing* dari `assets/theme.ts`. Seluruh timestamp kata, durasi grafik, dan SFX wajib dihitung dari `words.json` dan `fps`, bukan angka tebakan.
- **Anti-Duplikasi Teks (Prinsip <2 Detik):** Saat B-roll UI editorial tampil, **jangan menyalin ulang kalimat panjang ucapan pembicara ke dalam kartu**. Kartu UI hanya menampilkan data, angka, label `1–4 kata`, atau kesimpulan singkat — sementara subtitle tetap menjadi pendamping tipis di bawah.
- **Minimal 2–3 Segmen B-Roll Kode Murni:** Sertakan minimal 2–3 segmen B-roll buatan kode murni (Remotion / Playwright / Puppeteer / SVG / CSS 3D) dengan perubahan visual baru setiap 2–4 detik (60–120 frame pada `30fps`).
- **Arketipe Visual Konsisten:** Pilih **satu** arketipe dominan per klip:
  - *Kolase Motion Graphic:* argumen cepat, daftar poin, dan kontras data (kartu UI, foto asli beranimasi, *paper grain*).
  - *Visual 3D Sinematik / CSS 3D:* metafora tunggal dan *storytelling* emosional (`perspective`, `rotateX/Y`, bayangan dalam).
  - *Explainer Vektor & Editorial UI:* penjelasan analogi/statistik/multi-cam (*flat-vector*, UI mockup, SVG chart, Split/PiP).

## 2. Pipeline Teknis Berurutan

1. **Preflight & Probe Media:**
   - Periksa ketersediaan `ffmpeg`, `faster-whisper`, `mediapipe`, `cv2`, dan *headless browser* (Playwright/Chromium/Remotion).
   - Cek durasi, resolusi, dan *frame rate* video sumber:
     `ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate -of json input.mp4`
2. **Ekstraksi Audio & Timestamp Per Kata (`words.json`):**
   - Ekstrak audio ke `.wav` 16kHz mono:
     `ffmpeg -y -i input.mp4 -ac 1 -ar 16000 audio.wav`
   - Wajib gunakan `faster-whisper` dengan **model multilingual** (tanpa akhiran `.en`) dan `language="id"`, `word_timestamps=True` untuk menghasilkan `words.json` berisi `{ "word": string, "start": float, "end": float }` presisi milidetik.
3. **Color Grade Tipis & Rotoscoping Subjek:**
   - Beri *grade* halus pada A-roll (kontras hangat + vignette lembut) agar kulit natural dan overlay/kartu UI di depannya langsung menonjol.
   - Jalankan Python `mediapipe` (`SelfieSegmentation`) per frame; haluskan tepi alpha mask dengan `cv2.GaussianBlur((15, 15), 0)` agar potongan rambut dan bahu tidak berkedip.
   - **Aturan Fallback:** Jika deteksi subjek tidak stabil, pencahayaan terlalu gelap, atau tepi rambut bergerigi parah, otomatis nonaktifkan teks di belakang kepala dan pindahkan ke area depan bawah (*lower-third* dengan `drop-shadow` `0 6px 24px rgba(0,0,0,0.85)`).
4. **Engine Render Grafis Stabil (`1920x1080`, `30fps` Pasti):**
   - Render seluruh kartu 3D, UI editorial, SVG chart, *Ken Burns*, *kinetic typography*, dan transisi secara deterministik *frame-by-frame* memakai **Remotion atau Headless Browser (Playwright/Puppeteer)**. Hindari *screen recording* real-time.
5. **Loop QA Visual Wajib (`render → inspect → fix → re-render`):**
   - Ekstrak minimal 4 frame kunci (hook, B-roll editorial/data + PiP, foto Ken Burns, akhir video):
     `ffmpeg -v error -ss <detik> -i final_output.mp4 -frames:v 1 check_<n>.png`
   - Perbaiki *framing*, kontras, *masking*, tabrakan teks, atau posisi watermark jika ada cacat sebelum render ulang final.

## 3. Aturan Gerak, Timing & Easing Baku

- **Kurva Easing Sigap (0% Linear Kaku):**
  - CSS/Playwright: `cubic-bezier(0.22, 1, 0.36, 1)` (atau *out* ekspresif `cubic-bezier(0.16, 1, 0.3, 1)`).
  - Remotion: `spring({ frame, fps, config: { damping: 200 } })` untuk *smooth push* tanpa memantul liar, atau `interpolate()` dengan *clamp* kiri & kanan wajib aktif (`extrapolateLeft: "clamp"`, `extrapolateRight: "clamp"`).
- **Anti-Delay (`0.25s – 0.45s` / `8 – 14 frame`):**
  - Seluruh animasi masuk kartu, jalur grafik SVG, *counter* angka, *pill highlight*, dan *badge* wajib tuntas dalam `0.25s – 0.45s` tepat pada kata penekanan.
- **Entrance Multi-Properti + Stagger:**
  - Wajib menganimasikan 2–3 properti sekaligus (`opacity` + `translateY` + `scale`). Dilarang *fade opacity* sendirian.
  - Gunakan *stagger* `3–6 frame` (`0.10s – 0.20s`): kata `3f`, item daftar/kartu `4–5f`, blok besar `6f`.
- **Clean Hold Wajib (`15 – 20 frame` / `0.50s – 0.67s`):**
  - Setelah data, checklist, tabel, atau grafik selesai masuk, tahan dalam posisi terbaca minimal `15–20 frame` (tetap dengan *idle micro-motion*) sebelum *cut* atau transisi ke adegan berikutnya.
- **Exit Lebih Cepat dari Entrance:**
  - Animasi keluar (*exit*) tuntas dalam `~10 frame` (`0.33s`) atau `hard cut` tepat di *beat* suara.
- **Aturan Anti-Patung (Idle Micro-Motion Wajib):**
  - *Floating* vertikal sinus `translateY(${Math.sin(t * 2.2) * 4}px)` (`±4px`), **atau**
  - *Slow zoom* kontinyu `scale(1.0) → scale(1.04)` selama durasi tampil.
- **Rumus Ken Burns Foto Asli:**
  - Bingkai kartu `overflow: hidden`, animasikan `<img>` dari `scale(1.0) translate(0px, 0px)` menuju `scale(1.12) translate(-16px, -10px)` sepanjang durasi kartu tampil.

## 4. Sistem Visual, Kontras Tema & Kamus Komponen Editorial

### A. Palette 60/30/10, Rhythm Flip & Tumpukan 5 Layer
- **Disiplin Warna:** **60%** permukaan dasar, **30%** permukaan kartu/UI, **10%** satu warna hero aktif (`#FFD60A`, `#FF3B30`, `#FF9500`, `#22D3EE`, atau `#2563EB`). Maksimal **1 elemen *glow* kuat per frame**.
- **Rhythm Flip (Dark ↔ Light Editorial):** Default B-roll memakai latar gelap `#0B0D12` berpola *dot matrix*/grid halus + *radial-gradient glow*. Untuk mencegah kejenuhan mata pada klip >30 detik, sisipkan **1–2 beat kontras terang** (`#F4F7FB` bersih dengan kartu putih, teks navy gelap, dan *floating soft circles* transparan) terutama saat membedah konsep/grafik positif.
- **Tumpukan 5 Layer:** (1) Background grid/dot matrix + *floating soft circles* + *glow*, (2) A-roll / foto asli (*Ken Burns*), (3) Kartu UI editorial, SVG chart & tipografi kinetik, (4) *Color grade* tipis, (5) Tekstur *grain* (`grain.png` statis yang digeser per frame) + *vignette* lembut.

### B. Kamus Komponen UI Editorial (Kode Murni — Lihat `references/patterns.md`)
Pilih sesuai isi kalimat pembicara agar tiap *beat* punya visual yang tepat:
1. **3D Glassmorphism Card + Light Sweep:** kartu poin utama, perbandingan, atau ringkasan miring (`perspective(1000px) rotateY(-8deg) rotateX(4deg)`) + kilatan cahaya diagonal `0.40s` saat mendarat.
2. **Search Bar / Pill Mockup:** animasi ketik cepat + badge hasil (`0 RESULTS`, `TERBUKTI`, dll.) — sangat kuat untuk *hook*, mitos, atau bantahan.
3. **Number Slider / Timeline Scrubber:** deret angka/umur/tahun (`16 17 18 [19] 20 21 22`) yang menggeser dan mengunci *pill* aktif di angka kunci.
4. **Checklist Card + Depth Blur:** kartu daftar `2/3` dengan efek `filter: blur(2.5px)` pada item yang belum/sudah dibahas agar fokus mata terkunci pada 1 baris aktif.
5. **Mini Data Table + Highlight Row + 3D Stamp Badge:** tabel laporan keuangan / data *on-chain* / statistik ringkas dengan satu baris disorot warna hero dan stempel miring 3D (`LU GILA?!`, `NGGAK!`, `FACT`) yang mendarat cepat dengan *pop/overshoot* halus.
6. **Animated SVG Chart & Beat-Synced Counter:** garis digambar dengan `stroke-dashoffset` (`0.35s – 0.45s`) + *glow tip dot* mengikuti ujung garis + angka `tabular-nums` terkunci tepat di *beat* vokal.
7. **Panel Foto Asli User (Triptych / Multi-Card):** 2–4 foto asli user dalam kartu gelap (`border-radius: 16px`, *stagger* `0.12s`) + *Ken Burns* + label `1–3 kata`.

### C. Mode Split / PiP Pembicara
- Saat B-roll data, grafik, atau kartu UI tampil, **jangan menghilangkan pembicara total**.
- Perkecil pembicara ke frame **PiP** (default kanan bawah `bottom: 56px; right: 56px; width: 280px; height: 280px;`, bulat `50%` atau kotak `20px`) dengan border tipis warna hero (`border: 2px solid var(--hero)`).
- **Pengecualian Tunggal:** Pembicara hanya disembunyikan sementara pada segmen **Full-Screen Photo Triptych** atau transisi *wipe* singkat.

### D. Tipografi Editorial Mix & Word-by-Word
- **Font Pairing Konkret:** Pasangkan *sans-serif bold* (`Plus Jakarta Sans` atau `Inter`, bobot `700–800`, `letter-spacing: -0.03em`) dengan *serif italic* (`Instrument Serif` atau `Playfair Display`, rasio ukuran `~1.08x`) untuk menonjolkan kata aksen emosional.
- **Satu Kata Demi Satu Kata (0 Frame Lead-In):** Tampilkan tiap kata tepat pada timestamp `start` di `words.json`. Sembunyikan teks A-roll saat *full-screen photo triptych* aktif.
- **Kinetic Highlight / Pill Slide:** Pada kata kunci utama, luncurkan kotak/*pill* warna hero di belakang teks dari kiri ke kanan (`scaleX(0) → scaleX(1)` **hanya pada background pill, bukan teks** — lihat `references/traps.md`).

## 5. Kamera, Transisi & Sound Design Layering

- **Kamera A-Roll Dinamis:** *Slow push-in* (`scale 1.0 → 1.05`) atau *punch-in* tipis (`1.0 → 1.12`) pada kata penekanan; pastikan *scale margin* aman tanpa tepi hitam.
- **Transisi Cepat & Bermotivasi:** *Vertical wipe* / *slide reveal* (khusus pergantian gelap ↔ terang), *motion blur zoom/whip*, *blur dissolve* (`0.20s`), atau *hard cut* tepat pada *beat* vokal.
- **SFX Layering (`-18dB` s/d `-12dB` di bawah vokal utama):**
  - **Whoosh / Whip:** Mulai **`2–3 frame` sebelum** visual B-roll mendarat.
  - **Pop / Click:** Tepat saat kartu UI, *pill*, *search result*, atau *stamp badge 3D* mendarat.
  - **Tick Counter (soft loop):** Mengiringi *number slider* / *beat-synced counter*, berhenti tegas di angka terkunci.
  - **Sub-Bass Impact:** Tepat pada frame *cut* klimaks atau *headline* utama.
- **Watermark Permanen:** Tempelkan `@cresthill_` (`opacity: 0.45`, putih bersih pada latar gelap / navy gelap pada latar terang) di posisi **bawah-tengah** sepanjang video.

## 6. Normalisasi Audio Two-Pass & Ekspor Final `1920x1080`

1. **Normalisasi Loudness Platform (`-14 LUFS`, True Peak `≤ -1 dBTP`):**
   - Pass 1 (ukur):
     `ffmpeg -i mix.wav -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null -`
   - Pass 2 (terapkan linear):
     `ffmpeg -y -i mix.wav -af loudnorm=I=-14:TP=-1:LRA=11:measured_I=<I>:measured_TP=<TP>:measured_LRA=<LRA>:measured_thresh=<TH>:offset=<OFF>:linear=true mix_14lufs.wav`
2. **Encoding Final (`final_output.mp4`):**
   - `ffmpeg -y -i video_composited.mp4 -i mix_14lufs.wav -c:v libx264 -pix_fmt yuv420p -r 30 -s 1920x1080 -crf 25 -maxrate 1900k -bufsize 3800k -c:a aac -ar 48000 -b:a 128k -movflags +faststart final_output.mp4`
   - Target ukuran ideal **~10–13 MB**, tajam di `1920x1080`, ringan untuk HP.

## 7. Checklist Verifikasi Mandiri

- [ ] `final_output.mp4`: `1920x1080`, `30fps`, `yuv420p`, `-crf 25 -maxrate 1900k -bufsize 3800k`, `-movflags +faststart`, audio `48kHz` (`-14 LUFS`).
- [ ] **0%** aset `image_gen`; seluruh angka/uang/data memakai kode murni.
- [ ] **100%** foto asli lampiran user tampil dengan gerak *Ken Burns* aktif.
- [ ] Tidak ada duplikasi kalimat panjang ucapan di dalam kartu UI B-roll; *clean hold* `15–20f` terjaga.
- [ ] Background B-roll memakai dot matrix/grid + *glow* (dan opsional 1–2 *beat* kontras terang dengan *vertical wipe*).
- [ ] Komponen editorial aktif sesuai konteks (3D Glassmorphism + Light Sweep, Search Bar, Number Slider, Checklist Blur, Data Table + Stamp 3D, SVG Chart, Beat Counter).
- [ ] Pembicara tampil dalam **PiP** saat B-roll data/grafik (hilang hanya saat *full-screen photo triptych*).
- [ ] Teks *word-by-word* sinkron `words.json` (`language="id"`, 0 frame *lead-in*); *sans bold + serif italic* terpasang.
- [ ] SFX berlapis (`-18dB` s/d `-12dB`); watermark `@cresthill_` rapi di bawah-tengah.
- [ ] Minimal 4 frame kunci (`check_*.png`) diekstrak dan lolos inspeksi visual.
