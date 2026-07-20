# CLAUDE.md

Konteks & konvensi untuk **scroll-forest** — landing page "terbang menembus
dunia" di mana scroll menggerakkan kamera menyusuri hutan low-poly menuju
sebuah masjid agung.

## Prinsip Inti

- **Nol aset berbayar / eksternal.** Seluruh dunia digenerate dari kode
  (geometri prosedural + vertex color). Tidak ada file model/tekstur/video.
  Ini keputusan sadar (menghindari biaya Higgsfield dari skill scroll-world asli).
- **Gaya visual: low-poly stylized** (flat shading + vertex color). Bukan voxel
  Minecraft (sudah ditinggalkan) dan bukan fotoreal.
- **Deterministik.** Semua generator pakai `seededRandom` → layout stabil antar
  render/build.

## Stack

- **Vite + React + React Three Fiber (R3F)** + drei, Three.js.
- Scroll: `ScrollControls`/`useScroll` dari drei (bukan GSAP ScrollTrigger).
- Node 22, npm 10.

## Menjalankan

```bash
npm run dev      # dev server (HOST/PORT dari .env → default 0.0.0.0:3001)
npm run build    # build produksi
npm run check    # verifikasi build-only (build ke folder temp lalu hapus)
```

### PENTING untuk agen: jangan bunuh dev server user

- **Verifikasi editmu dengan `npm run check`**, bukan start+kill server.
- **JANGAN `pkill -f "vite"`** — itu membunuh dev server yang sedang dipakai user.
  Vite punya HMR; user menjalankan `npm run dev` sekali dan membiarkannya hidup.
- Jika perlu cek runtime, start di port lain lalu bunuh PID spesifik.

## Arsitektur

Config-driven: arah penerbangan & scene diatur lewat data, bukan logika komponen.

| File | Peran |
|------|-------|
| `src/scenes.config.js` | `PAGES`, `WAYPOINTS` (jalur kamera), `CAPTIONS`, `MOSQUE_POS`, `FLOWER_COLORS` |
| `src/lowpoly.js` | Inti low-poly: value/fBm noise, palet `LP`, helper vertex-color + `flatMat()` |
| `src/App.jsx` | Canvas + `ScrollControls` |
| `src/Experience.jsx` | Kamera terikat `useScroll().offset` (Catmull-Rom) + pointer-parallax, lighting, fog |
| `src/Terrain.jsx` | Terrain low-poly + `terrainHeight(x,z)` (dipakai objek lain untuk menanam) |
| `src/Trees.jsx` | Pohon low-poly (merged geometry) |
| `src/GroundCover.jsx` | Rumput (bilah bergoyang) + bunga |
| `src/Mosque.jsx` + `mosque.gen.js` | Masjid voxel flat-shaded (finale) |
| `src/Approach.jsx` | Jalan setapak + kolam air |
| `src/Fauna.jsx` + `Butterfly.jsx` + `Deer.jsx` + `fauna.gen.js` | Kupu-kupu (7 spesies) & rusa |
| `src/textures.js` | CanvasTexture pixel-art (hanya bulu rusa & sayap kupu-kupu) |
| `src/Overlay.jsx` | Caption DOM via `<Scroll html>` |

### Aturan konsistensi penting

- **Objek yang berdiri di tanah WAJIB pakai `terrainHeight(x, z)`** dari
  `Terrain.jsx` untuk posisi Y-nya. Jangan asumsikan tanah rata di y=0 — kalau
  tak sinkron, objek tampak melayang. Benamkan pangkal sedikit agar aman.
- Warna scene di `lowpoly.js` (`LP`). Warna bunga di `scenes.config.js`.
  Palet spesies kupu-kupu di `textures.js` (`WING_SPECIES`).
- Tambah spesies kupu-kupu: cukup 1 entri di `WING_SPECIES` + ukuran di
  `SPECIES_SIZE` (`fauna.gen.js`).

## Skill Claude Code

Lihat `LIST_SKILLS.md`. Terpasang: `core-3d-animation` (R3F/Three.js/GSAP) +
`frontend-design`. Pakai skill sebagai referensi pola; jangan jalankan skrip
generator Python pihak ketiga.

## Konvensi

- Ikuti aturan global user (branch untuk fitur, commit konvensional
  `type(scope): desc`, CHANGELOG sebelum rilis, jangan push tanpa perintah eksplisit).
- File-health: util ≤200, komponen wajar; pecah bila membengkak.
- Bersihkan dead code sebelum lapor selesai.
