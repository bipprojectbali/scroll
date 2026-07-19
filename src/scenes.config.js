// Config-driven scroll flight. Tiap scene = satu "perhentian" di sepanjang jalur
// kamera. offset 0..1 (dari useScroll) dipetakan ke posisi kamera antar waypoint.
// Ubah data di sini untuk mengarahkan penerbangan — bukan logika di komponen.

export const PAGES = 6 // panjang area scroll (1 page = 100vh)

// Waypoint kamera sepanjang sumbu Z (terbang maju menembus hutan → ke arah cahaya).
// pos = posisi kamera, look = titik yang dilihat kamera.
export const WAYPOINTS = [
  { pos: [0, 1.6, 24], look: [0, 1.6, 0] },
  { pos: [-2, 1.8, 12], look: [1, 1.6, -6] },
  { pos: [2.5, 2.2, 2], look: [-1, 2.0, -12] },
  { pos: [-1.5, 3.0, -10], look: [0, 3.2, -22] },
  { pos: [0, 4.5, -22], look: [0, 6, -34] },
  { pos: [0, 8, -34], look: [0, 12, -48] }, // keluar ke kanopi + langit
]

// Teks yang muncul-hilang seiring scroll (range 0..1). Dipakai overlay DOM.
export const CAPTIONS = [
  { at: 0.02, until: 0.16, title: 'Masuk ke rimba', body: 'Scroll untuk terbang.' },
  { at: 0.22, until: 0.42, title: 'Menembus pepohonan', body: 'Kamera bergerak, waktu mengikuti scroll.' },
  { at: 0.5, until: 0.7, title: 'Menuju cahaya', body: 'Kabut menipis, kanopi merekah.' },
  { at: 0.82, until: 0.98, title: 'Tembus kanopi', body: 'Satu penerbangan, tanpa potongan.' },
]

// Palet hutan — satu sumber warna untuk fog, cahaya, material.
export const PALETTE = {
  fog: '#0d1a10',
  ground: '#0b1409',
  trunk: '#241a12',
  foliage: '#1f3d1e',
  foliageLit: '#3f6b32',
  light: '#cfe8a0',
  sky: '#0a0f0a',
}
