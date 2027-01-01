# Traps & Jebakan Diam-Diam (Remotion / Playwright / FFmpeg / Whisper)

Baca sebelum menulis atau memodifikasi kode animasi agar tidak buang waktu di bug yang tidak memunculkan *error*.

## 1. Animasi & Remotion
- **`interpolate()` tanpa clamp:** Jika lupa `extrapolateLeft: "clamp"` dan `extrapolateRight: "clamp"`, nilai *counter* atau *progress* akan terus melaju melewati target (misal target `12.400` malah berhenti di `30.793`).
- **`scaleX` pada container berisi teks:** Untuk animasi *kinetic pill highlight*, **jangan** animasikan `scaleX` pada `<div>` pembungkus teks karena huruf ikut gepeng. Pisahkan *pill* menjadi layer `position: absolute` di belakang teks, lalu animasikan `scaleX` pada layer latar itu saja.
- **Angka bergoyang saat counter:** Selalu pasang `font-variant-numeric: tabular-nums;` pada elemen *counter*, *number slider*, dan *data table*.
- **Animasi `box-shadow` atau `<feTurbulence>` per frame:** Memperlambat render Playwright/Chromium secara ekstrem. Gunakan bayangan statis + animasikan hanya `transform`, `opacity`, `clip-path`, dan `stroke-dashoffset`. Untuk *grain*, geser posisi `grain.png` statis per frame.
- **Alpha channel hilang saat export overlay transparan:** `backgroundColor` pada root `<AbsoluteFill>` dan format frame default JPEG di `remotion.config.ts` otomatis menghapus alpha channel. Pakai PNG/ProRes 4444 bila butuh layer transparan.
- **React hook di dalam `.map()`:** Bisa lolos saat render headless, tapi memicu crash ketika diedit interaktif di Remotion Studio. Ekstrak item menjadi komponen tersendiri.

## 2. Tipografi & B-Roll Editorial
- **Duplikasi teks voiceover di kartu UI:** Jangan memasukkan satu kalimat penuh ucapan pembicara ke dalam kartu *Glassmorphism* atau *Data Table*. Penonton sudah punya subtitle; kartu UI harus bisa dipahami `< 2 detik` (angka, label `1–4 kata`, badge hasil).
- **Lupa *clean hold*:** Langsung memotong adegan begitu animasi mendarat membuat data tidak terbaca. Beri `15–20 frame` (`0.50s – 0.67s`) dengan *idle micro-motion* sebelum *cut*.
- **Lebih dari 1 warna *glow* kuat per frame:** Mengacaukan hierarki fokus mata. Pakai maksimal 1 elemen *glow* aktif per frame.

## 3. Transkripsi Bahasa Indonesia (`faster-whisper`)
- **Jebakan model `.en`:** Model seperti `base.en` atau `medium.en` hanya untuk Bahasa Inggris dan akan merusak timestamp Bahasa Indonesia. Wajib gunakan model multilingual (`small`, `medium`, atau `large-v3` tanpa akhiran `.en`) dengan `language="id"` dan `word_timestamps=True`.
- **SFX whoosh terlambat:** Memulai *whoosh* tepat di frame mendarat terasa telat oleh telinga. Majukan **`2–3 frame` sebelum** visual B-roll mendarat.

## 4. Export & Guardrail TikTok
- **Watermarking AI (`image_gen`):** Sekecil apa pun aset hasil AI image generator berisiko memicu label *"Berisi media yang dihasilkan AI"* di TikTok. Tetap 0% AI image untuk B-roll.
- **Melompati inspeksi frame (`check_*.png`):** Selalu ekstrak dan cek minimal 4 frame kunci (hook, B-roll + PiP, foto Ken Burns, akhir video) sebelum menyerahkan `final_output.mp4`.
- **Lupa `-movflags +faststart`:** Membuat video lambat diputar/di-buffer saat diunggah atau dibuka dari HP. Selalu sertakan flag ini di tahap encoding akhir.
