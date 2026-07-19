// Data spawn kupu-kupu & rusa (deterministik via seed). Animasi sebenarnya
// dihitung per-frame di Fauna.jsx; di sini hanya parameter awal.

import { seededRandom } from './forest.gen.js'
import { SPECIES_KEYS } from './textures.js'

// Ukuran khas per spesies (skala relatif) — morpho besar, cabbage kecil, dst.
const SPECIES_SIZE = {
  morpho: 0.72,
  monarch: 0.62,
  tiger: 0.6,
  purple: 0.5,
  admiral: 0.48,
  cabbage: 0.4,
  emerald: 0.55,
}

export function makeButterflies(count, seed = 21) {
  const rng = seededRandom(seed)
  const list = []
  for (let i = 0; i < count; i++) {
    const species = SPECIES_KEYS[Math.floor(rng() * SPECIES_KEYS.length)]
    const baseSize = SPECIES_SIZE[species] ?? 0.5
    list.push({
      species,
      // sebar di sepanjang koridor terbang, ketinggian rendah-sedang
      x: (rng() - 0.5) * 28,
      y: 1.3 + rng() * 5.5,
      z: 20 - rng() * 80,
      phase: rng() * Math.PI * 2, // beda fase → tidak sinkron
      speed: 0.45 + rng() * 0.8,
      radius: 1.5 + rng() * 3.2, // radius kelokan terbang
      flap: 6 + rng() * 6, // kecepatan kepakan sayap
      // ukuran = khas spesies × variasi individu (±25%)
      size: baseSize * (0.8 + rng() * 0.5),
    })
  }
  return list
}

export function makeDeer(count, seed = 42) {
  const rng = seededRandom(seed)
  const list = []
  for (let i = 0; i < count; i++) {
    const side = rng() > 0.5 ? 1 : -1
    list.push({
      // rusa berjalan melintang (sumbu X), pada kedalaman berbeda
      z: 8 - rng() * 70,
      startX: -side * (14 + rng() * 8),
      dir: side, // arah lintasan
      speed: 1.2 + rng() * 1.0,
      phase: rng() * 100, // offset waktu → mulai di titik berbeda
      grazeAt: 0.35 + rng() * 0.3, // fraksi lintasan tempat berhenti merumput
      scale: 0.9 + rng() * 0.3,
    })
  }
  return list
}
