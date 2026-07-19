import * as THREE from 'three'

// Utilitas gaya low-poly: value-noise 2D deterministik, palet warna terkurasi,
// dan helper vertex-color + flat shading. Prinsip (dari riset low-poly):
// geometri sederhana → warna & cahaya yang memikul visual, saturasi ditahan.

// --- Value noise 2D (deterministik, tanpa dependency) ---
function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}
function smooth(t) {
  return t * t * (3 - 2 * t)
}
export function valueNoise(x, y) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const xf = x - xi
  const yf = y - yi
  const a = hash2(xi, yi)
  const b = hash2(xi + 1, yi)
  const c = hash2(xi, yi + 1)
  const d = hash2(xi + 1, yi + 1)
  const u = smooth(xf)
  const v = smooth(yf)
  return THREE.MathUtils.lerp(
    THREE.MathUtils.lerp(a, b, u),
    THREE.MathUtils.lerp(c, d, u),
    v,
  )
}
// fBm: beberapa oktaf noise → perbukitan lembut, bukan gelombang seragam.
export function fbm(x, y, octaves = 3) {
  let sum = 0
  let amp = 1
  let freq = 1
  let norm = 0
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise(x * freq, y * freq)
    norm += amp
    amp *= 0.5
    freq *= 2
  }
  return sum / norm
}

// --- Palet terkurasi: cerah TERKENDALI (saturasi ditahan, highlight hangat).
// Warm untuk organik, sedikit cool untuk kejauhan/bayangan.
export const LP = {
  grassLow: '#4f9e3a', // rumput bayangan / lembah
  grassMid: '#6bbf4a', // rumput dasar
  grassHigh: '#9bd85f', // rumput puncak kena cahaya (hangat)
  grassWarm: '#c9e06a', // bercak kuning-hijau (padang bunga)
  soil: '#8a6a44',
  path: '#b3925e',
  trunk: '#7a5a3c',
  trunkWarm: '#8c6a46',
  leafA: '#3f8f38', // pohon hijau tua
  leafB: '#5fb04a', // pohon hijau sedang
  leafC: '#86c85a', // pohon hijau terang
  leafRed: '#c0603f', // sesekali pohon kemerahan (aksen, seperti referensi)
  rock: '#8f9aa6',
  water: '#4a93c8',
  skyTop: '#3f8fd6',
  skyBottom: '#bfe3f5',
  sun: '#fff3d0',
  fog: '#cfe8f2',
}

// Terapkan vertex color acak-terkontrol pada BufferGeometry (per-segitiga warna
// dengan sedikit variasi), lalu flat-shade. Membuat wajah faceted khas low-poly.
export function applyFacetColors(geo, baseHex, variance = 0.06, rng = Math.random) {
  geo = geo.toNonIndexed() // tiap segitiga vertex sendiri → warna per-face
  const pos = geo.attributes.position
  const count = pos.count
  const colors = new Float32Array(count * 3)
  const base = new THREE.Color(baseHex)
  const tmp = new THREE.Color()
  for (let i = 0; i < count; i += 3) {
    // satu warna untuk 3 vertex segitiga → wajah rata
    const d = (rng() - 0.5) * 2 * variance
    tmp.copy(base)
    tmp.offsetHSL(0, 0, d) // variasi lightness saja → tetap serasi
    for (let k = 0; k < 3; k++) {
      colors[(i + k) * 3] = tmp.r
      colors[(i + k) * 3 + 1] = tmp.g
      colors[(i + k) * 3 + 2] = tmp.b
    }
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  return geo
}

// Material flat-shaded standar untuk semua objek low-poly (vertex color aktif).
export function flatMat(opts = {}) {
  return new THREE.MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
    roughness: 0.85,
    metalness: 0,
    ...opts,
  })
}
