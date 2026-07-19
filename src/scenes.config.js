// Config-driven scroll flight. Tiap scene = satu "perhentian" di sepanjang jalur
// kamera. offset 0..1 (dari useScroll) dipetakan ke posisi kamera antar waypoint.
// Ubah data di sini untuk mengarahkan penerbangan — bukan logika di komponen.

export const PAGES = 6 // panjang area scroll (1 page = 100vh)

// Posisi masjid (finale) di ujung jalur.
export const MOSQUE_POS = [0, 0, -78]

// Waypoint kamera: terbang menembus hutan → menyingkap masjid agung di ujung.
// pos = posisi kamera, look = titik yang dilihat kamera.
export const WAYPOINTS = [
  { pos: [0, 1.6, 24], look: [0, 1.6, 0] },
  { pos: [-2, 1.8, 12], look: [1, 1.6, -6] },
  { pos: [2.5, 2.2, 2], look: [-1, 2.0, -14] },
  { pos: [-1.5, 3.5, -12], look: [0, 6, -40] }, // masjid mulai terlihat di kejauhan
  { pos: [0, 7, -34], look: [0, 14, -78] }, // naik, kubah tersingkap
  { pos: [0, 16, -52], look: [0, 18, -78] }, // finale: pandangan penuh masjid
]

// Teks yang muncul-hilang seiring scroll (range 0..1). Dipakai overlay DOM.
export const CAPTIONS = [
  { at: 0.02, until: 0.16, title: 'Masuk ke rimba', body: 'Scroll untuk terbang.' },
  { at: 0.22, until: 0.42, title: 'Menembus pepohonan', body: 'Kamera bergerak, waktu mengikuti scroll.' },
  { at: 0.5, until: 0.68, title: 'Sesuatu di ujung hutan', body: 'Cahaya memantul dari kubah putih.' },
  { at: 0.8, until: 0.98, title: 'Masjid Agung', body: 'Satu penerbangan, tanpa potongan.' },
]

// Warna bunga low-poly (dipilih acak per instance). Palet scene lainnya ada
// di lowpoly.js (LP).
export const FLOWER_COLORS = ['#e86ab0', '#7a6ad9', '#f2d94a', '#ffffff', '#e85a4a']
