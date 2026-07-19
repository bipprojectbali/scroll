import * as THREE from 'three'

// Tekstur pixel-art di-generate runtime via CanvasTexture. Dipakai untuk detail
// yang butuh corak (bulu rusa & sayap kupu-kupu multi-spesies); sisa scene
// low-poly memakai vertex color, bukan tekstur.

function makeCanvas(size = 16) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  return { c, ctx: c.getContext('2d') }
}

function toTexture(canvas) {
  const tex = new THREE.CanvasTexture(canvas)
  tex.magFilter = THREE.NearestFilter
  tex.minFilter = THREE.NearestFilter
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function speckle(ctx, size, base, spots, rng) {
  ctx.fillStyle = base
  ctx.fillRect(0, 0, size, size)
  for (const s of spots) {
    for (let i = 0; i < s.count; i++) {
      ctx.fillStyle = s.color
      ctx.fillRect(Math.floor(rng() * size), Math.floor(rng() * size), s.px || 1, s.px || 1)
    }
  }
}

// RNG kecil deterministik supaya tekstur identik tiap load (stabil antar build).
function rngFrom(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function deerFur() {
  const size = 16
  const { c, ctx } = makeCanvas(size)
  const rng = rngFrom(1010)
  speckle(ctx, size, '#a5703f', [
    { color: '#8a5c30', count: 45 },
    { color: '#c08a52', count: 30 },
    { color: '#f0e8d8', count: 6 }, // bercak putih
  ], rng)
  return toTexture(c)
}

// Palet sayap per spesies (terinspirasi kupu-kupu nyata & mod Minecraft
// seperti Longwings / Bok's Butterflies).
export const WING_SPECIES = {
  morpho: { border: '#0b0b14', dark: '#123a6b', base: '#1f5aa8', light: '#3f7fd0', accent: '#bcd6ef' },
  monarch: { border: '#160a04', dark: '#b5471a', base: '#e2701f', light: '#f39b3a', accent: '#ffffff' },
  tiger: { border: '#161006', dark: '#c9a01e', base: '#f2ca2e', light: '#fbe873', accent: '#161006' },
  purple: { border: '#120a1e', dark: '#4a2a7a', base: '#6d3fb0', light: '#9b6be0', accent: '#e6d4ff' },
  admiral: { border: '#0a0a0e', dark: '#141420', base: '#1c1c2a', light: '#3a3a4e', accent: '#d83a2a' },
  cabbage: { border: '#c8b898', dark: '#eae4d4', base: '#f5f1e6', light: '#ffffff', accent: '#d8c86a' },
  emerald: { border: '#08140a', dark: '#1e5a2a', base: '#2f8a3e', light: '#5fc06a', accent: '#f0e85a' },
}

// Sayap kupu-kupu: oval bertekstur dari palet spesies, border gelap, garis
// segmen di paruh luar, aksen di ujung. Latar transparan (alphaTest).
function butterflyWing(pal, seedNum, W = 26, H = 18) {
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')
  const rng = rngFrom(seedNum)

  const inside = (x, y) => {
    const u = (x - W * 0.46) / (W * 0.54)
    const v = (y - H * 0.46) / (H * 0.54)
    return u * u + v * v <= 1
  }

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (!inside(x, y)) continue
      const border =
        !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1)
      let col
      if (border) {
        col = pal.border
      } else {
        const outer = x > W * 0.62
        const r = rng()
        if (outer && x % 4 === 0) col = pal.border
        else if (outer && r > 0.72) col = pal.accent
        else if (r > 0.8) col = pal.accent
        else if (r > 0.55) col = pal.dark
        else if (r > 0.22) col = pal.base
        else col = pal.light
      }
      ctx.fillStyle = col
      ctx.fillRect(x, y, 1, 1)
    }
  }
  return toTexture(c)
}

function speciesWings(key, seed) {
  const pal = WING_SPECIES[key]
  return {
    fore: butterflyWing(pal, seed, 26, 18),
    hind: butterflyWing(pal, seed + 1, 20, 16),
  }
}

// --- Cache modul-level (dibangun sekali, dibagi semua instance) ---

let _cache = null
export function getTextures() {
  if (_cache) return _cache
  _cache = { deer: deerFur() }
  return _cache
}

let _wingCache = null
export function getWingTextures() {
  if (_wingCache) return _wingCache
  _wingCache = {}
  let seed = 2200
  for (const key of Object.keys(WING_SPECIES)) {
    _wingCache[key] = speciesWings(key, seed)
    seed += 10
  }
  return _wingCache
}

export const SPECIES_KEYS = Object.keys(WING_SPECIES)
