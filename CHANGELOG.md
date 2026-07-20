# Changelog

Semua perubahan penting pada proyek ini dicatat di file ini.

## [0.2.1] - 2026-07-20
### Fixed
- Langit hitam: kamera `far` dinaikkan (200→600), skydome dikecilkan (240), fog end < radius, + background solid fallback.
- Objek melayang (pohon/rumput/path): hentikan jitter XZ terrain (permukaan mesh kini cocok dengan `terrainHeight`), benamkan pangkal.
- Tanah bergunduk: amplitudo terrain diratakan (±6 → ±1.6), pewarnaan berbasis noise 2D (bukan ketinggian).
- Dedaunan spiky: subdivisi icosahedron dinaikkan + jitter kanopi dikecilkan → gumpalan bulat.
- Ukuran kupu-kupu: dikecilkan ~4× (dari seukuran hewan besar → ~5-10 cm), terbang lebih rendah.

### Added
- Skrip `npm run check` — verifikasi build-only tanpa mengganggu dev server.
- `CLAUDE.md`, `LIST_SKILLS.md`.

## [0.2.0] - 2026-07-19
### Changed
- Rombak total gaya visual dari voxel Minecraft ke **low-poly stylized** (referensi Zelda/Monument Valley).
- Terrain: dari lantai blok datar → plane bergelombang (fBm noise + jitter vertex), vertex-color per ketinggian, flat shading. Koridor tengah diratakan untuk jalur.
- Pohon: dari kubus bertumpuk → batang cylinder + kanopi icosahedron ter-jitter, flat-shaded, warna hijau bervariasi + aksen kemerahan. Semua di-merge (satu draw call).
- Rumput: dari kotak → bilah segitiga miring instanced yang bergoyang tertiup angin.
- Masjid & jalan/air: dihaluskan ke warna solid flat-shaded (tanpa tekstur pixel).
- Langit: skydome gradient (shader) + directional light 2048px untuk bayangan yang mendefinisikan bentuk; fog cerah.
- Palet cerah terkendali (saturasi ditahan, highlight hangat) — best-practice low-poly.

### Removed
- Tekstur pixel-art voxel (bark, stone, dome, gold, glass, grass, dirt, path, water) dan generator blok voxel yang tidak lagi dipakai.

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
