// Generator layout hutan birch — deterministik (seed), nol aset eksternal.
// Memisahkan "data dunia" dari rendering (Forest.jsx). Semua satuan = blok.

export function seededRandom(seed) {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

// Sebar di dua sisi koridor terbang (sumbu Z), sisakan lorong di tengah.
function corridorXZ(rng) {
  const side = rng() > 0.5 ? 1 : -1
  const x = side * (3 + rng() * 15)
  const z = 24 - rng() * 64
  return { x, z }
}

// Pohon birch: batang = tumpukan blok 1×1, kanopi = gerombolan kubus daun.
export function makeTrees(count, rng) {
  const trees = []
  for (let i = 0; i < count; i++) {
    const { x, z } = corridorXZ(rng)
    const height = 6 + Math.floor(rng() * 9) // jumlah blok batang
    const canopyR = 2 + Math.floor(rng() * 2) // radius gerombolan daun
    trees.push({ key: i, x: Math.round(x), z: Math.round(z), height, canopyR, seed: rng() })
  }
  return trees
}

// Bangun daftar posisi kubus daun mengelilingi puncak batang (bentuk blobby).
export function makeCanopyBlocks(trees, rng) {
  const blocks = []
  for (const t of trees) {
    const topY = t.height
    const r = t.canopyR
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        for (let dy = -1; dy <= 2; dy++) {
          const dist = Math.sqrt(dx * dx + dz * dz + dy * dy)
          if (dist > r + 0.4) continue
          // kikis sudut secara acak → siluet organik, bukan bola sempurna
          if (dist > r - 0.6 && rng() > 0.5) continue
          blocks.push({
            x: t.x + dx,
            y: topY + dy,
            z: t.z + dz,
            lit: dy >= 1 || rng() > 0.7, // blok atas lebih terang
          })
        }
      }
    }
  }
  return blocks
}

// Blok batang (setiap pohon = tumpukan vertikal).
export function makeTrunkBlocks(trees) {
  const blocks = []
  for (const t of trees) {
    for (let y = 0; y < t.height; y++) {
      blocks.push({ x: t.x, y: y + 0.5, z: t.z })
    }
  }
  return blocks
}

// Rumput tinggi & bunga di lantai, dekat lorong.
export function makeGroundDetails(count, rng) {
  const grass = []
  const flowers = []
  for (let i = 0; i < count; i++) {
    const { x, z } = corridorXZ(rng)
    // mayoritas rumput (padat), sedikit bunga
    if (rng() > 0.12) {
      grass.push({ x: x + (rng() - 0.5) * 3, z: z + (rng() - 0.5) * 3 })
    } else {
      flowers.push({
        x: x + (rng() - 0.5) * 3,
        z: z + (rng() - 0.5) * 3,
        color: Math.floor(rng() * 5),
      })
    }
  }
  return { grass, flowers }
}

// Pundukan lantai: blok grass bertingkat (0..2 blok naik) menutupi area,
// biar lantai tidak datar/kosong seperti tanah gundul.
export function makeGroundBlocks(rng, spread = 44, depthStart = 24, depthEnd = -44) {
  const blocks = []
  const step = 2 // jarak grid antar blok
  for (let x = -spread; x <= spread; x += step) {
    for (let z = depthEnd; z <= depthStart; z += step) {
      // sisakan lorong tengah agak terbuka, tapi tetap ada rumput
      const centerBias = Math.abs(x) < 4 ? 0.35 : 1
      if (rng() > 0.82 * centerBias) continue
      const h = rng() > 0.78 ? 1 : 0 // sesekali naik 1 blok → pundukan
      blocks.push({ x, y: h, z, extra: rng() > 0.9 }) // extra = tumpuk 1 lagi
    }
  }
  return blocks
}

// Awan kotak melayang tinggi di langit.
export function makeClouds(count, rng) {
  const clouds = []
  for (let i = 0; i < count; i++) {
    clouds.push({
      x: (rng() - 0.5) * 90,
      y: 26 + rng() * 10,
      z: 10 - rng() * 70,
      w: 3 + Math.floor(rng() * 5),
      d: 2 + Math.floor(rng() * 4),
    })
  }
  return clouds
}
