# Changelog

Semua perubahan penting pada proyek ini dicatat di file ini.

## [0.1.0] - 2026-07-19
### Added
- Scroll-driven fly-through: scroll menggerakkan kamera menyusuri jalur (Catmull-Rom), bukan animasi waktu.
- Kamera pointer-parallax: bisa menoleh kiri/kanan mengikuti mouse/sentuhan tanpa lepas dari jalur.
- Hutan birch bergaya Minecraft, sepenuhnya prosedural (nol aset eksternal): batang, kanopi, lantai blok, pundukan grass, rumput, bunga, awan.
- Tekstur pixel-art di-generate runtime via CanvasTexture (NearestFilter) — birch, daun, rumput, tanah, batu, emas, kaca, bulu rusa, sayap kupu-kupu.
- Masjid agung voxel sebagai finale di ujung jalur: kubah utama + 6 kubah sekunder, 4 menara, aksen emas, kaca teal, gerbang lengkung. Instanced per material.
- Fauna beranimasi: 7 spesies kupu-kupu (warna & ukuran beragam, sayap mengepak bentuk V) + rusa blocky yang berjalan dan merumput.
- Pencahayaan siang hari: hemisphere light + matahari hangat, fog terbuka.
- Konfigurasi HOST/PORT via env (.env), default localhost:5173.

### Notes
- Aset .mp4/.webp tidak dipakai; seluruh dunia digenerate dari kode.
