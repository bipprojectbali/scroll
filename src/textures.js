import * as THREE from 'three'

// Tekstur pixel-art di-generate saat runtime via CanvasTexture.
// Nol file gambar, nol biaya — teknik yang bikin "terasa Minecraft".
// Tiap fungsi menggambar petak N×N piksel lalu di-upscale tanpa smoothing
// (NearestFilter) supaya piksel tetap tajam seperti Minecraft.

function makeCanvas(size = 16) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  return { c, ctx: c.getContext('2d') }
}

function toTexture(canvas) {
  const tex = new THREE.CanvasTexture(canvas)
  tex.magFilter = THREE.NearestFilter // piksel tajam
  tex.minFilter = THREE.NearestFilter
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

// Isi acak-terkontrol: warna dasar + noise gelap/terang halus per piksel.
function speckle(ctx, size, base, spots, rng) {
  ctx.fillStyle = base
  ctx.fillRect(0, 0, size, size)
  for (const s of spots) {
    for (let i = 0; i < s.count; i++) {
      ctx.fillStyle = s.color
      const x = Math.floor(rng() * size)
      const y = Math.floor(rng() * size)
      ctx.fillRect(x, y, s.px || 1, s.px || 1)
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

// Kulit birch: putih-krem + garis/bercak hitam horizontal khas.
function birchBark() {
  const size = 16
  const { c, ctx } = makeCanvas(size)
  const rng = rngFrom(101)
  speckle(ctx, size, '#dcdcc8', [{ color: '#c9c9b0', count: 40 }], rng)
  // bercak hitam horizontal
  ctx.fillStyle = '#3a3a30'
  for (let i = 0; i < 5; i++) {
    const y = Math.floor(rng() * size)
    const x = Math.floor(rng() * size)
    const w = 2 + Math.floor(rng() * 4)
    ctx.fillRect(x, y, w, 1)
  }
  return toTexture(c)
}

function leaf(base, litColor) {
  const size = 16
  const { c, ctx } = makeCanvas(size)
  const rng = rngFrom(202)
  speckle(ctx, size, base, [
    { color: litColor, count: 60 },
    { color: '#3a6b28', count: 40 },
  ], rng)
  const tex = toTexture(c)
  return tex
}

function grassTop() {
  const size = 16
  const { c, ctx } = makeCanvas(size)
  const rng = rngFrom(303)
  speckle(ctx, size, '#6ab04c', [
    { color: '#7cc24a', count: 70 },
    { color: '#5a9a3c', count: 50 },
  ], rng)
  return toTexture(c)
}

function dirt() {
  const size = 16
  const { c, ctx } = makeCanvas(size)
  const rng = rngFrom(404)
  speckle(ctx, size, '#6b4a2e', [
    { color: '#5a3e26', count: 60 },
    { color: '#7a5a38', count: 40 },
  ], rng)
  return toTexture(c)
}

// Jalan setapak: kerikil/tanah padat kecokelatan terang (path block).
function pathBlock() {
  const size = 16
  const { c, ctx } = makeCanvas(size)
  const rng = rngFrom(1111)
  speckle(ctx, size, '#9a7a4e', [
    { color: '#856841', count: 55 },
    { color: '#b09466', count: 35 },
    { color: '#6f5636', count: 20 },
  ], rng)
  return toTexture(c)
}

// Air: biru bertingkat dengan sedikit kilau, dipakai semi-transparan.
function waterTex() {
  const size = 16
  const { c, ctx } = makeCanvas(size)
  const rng = rngFrom(1212)
  speckle(ctx, size, '#3f7fc0', [
    { color: '#356fb0', count: 45 },
    { color: '#5a9ad8', count: 35 },
    { color: '#bcd8f2', count: 8 }, // pantulan langit
  ], rng)
  return toTexture(c)
}

// Sisi blok grass: pita rumput di atas, tanah di bawah (khas Minecraft).
function grassSide() {
  const size = 16
  const { c, ctx } = makeCanvas(size)
  const rng = rngFrom(505)
  // tanah dulu (seluruh)
  speckle(ctx, size, '#6b4a2e', [
    { color: '#5a3e26', count: 50 },
    { color: '#7a5a38', count: 30 },
  ], rng)
  // pita rumput ~4px teratas
  ctx.fillStyle = '#6ab04c'
  ctx.fillRect(0, 0, size, 4)
  for (let i = 0; i < 20; i++) {
    ctx.fillStyle = rng() > 0.5 ? '#7cc24a' : '#5a9a3c'
    ctx.fillRect(Math.floor(rng() * size), Math.floor(rng() * 5), 1, 1)
  }
  return toTexture(c)
}

// --- Tekstur bangunan masjid ---

function stoneWhite() {
  const size = 16
  const { c, ctx } = makeCanvas(size)
  const rng = rngFrom(606)
  speckle(ctx, size, '#e8e6de', [
    { color: '#d8d6cc', count: 40 },
    { color: '#f2f0ea', count: 30 },
  ], rng)
  return toTexture(c)
}

function domeStone() {
  const size = 16
  const { c, ctx } = makeCanvas(size)
  const rng = rngFrom(707)
  speckle(ctx, size, '#dfe6ea', [
    { color: '#cdd8de', count: 40 },
    { color: '#eef2f4', count: 30 },
  ], rng)
  return toTexture(c)
}

function gold() {
  const size = 16
  const { c, ctx } = makeCanvas(size)
  const rng = rngFrom(808)
  speckle(ctx, size, '#e8b23a', [
    { color: '#c98f22', count: 40 },
    { color: '#f7d266', count: 40 },
  ], rng)
  return toTexture(c)
}

function windowGlass() {
  const size = 16
  const { c, ctx } = makeCanvas(size)
  const rng = rngFrom(909)
  speckle(ctx, size, '#2f6a72', [
    { color: '#3f8a92', count: 40 },
    { color: '#255258', count: 30 },
  ], rng)
  return toTexture(c)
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
// seperti Longwings / Bok's Butterflies). Tiap palet: border, dua warna
// dasar (dark/base), highlight (light), dan accent (bintik/pita tepi).
export const WING_SPECIES = {
  morpho: { border: '#0b0b14', dark: '#123a6b', base: '#1f5aa8', light: '#3f7fd0', accent: '#bcd6ef' }, // blue morpho
  monarch: { border: '#160a04', dark: '#b5471a', base: '#e2701f', light: '#f39b3a', accent: '#ffffff' }, // monarch oranye
  tiger: { border: '#161006', dark: '#c9a01e', base: '#f2ca2e', light: '#fbe873', accent: '#161006' }, // tiger swallowtail kuning
  purple: { border: '#120a1e', dark: '#4a2a7a', base: '#6d3fb0', light: '#9b6be0', accent: '#e6d4ff' }, // ungu
  admiral: { border: '#0a0a0e', dark: '#141420', base: '#1c1c2a', light: '#3a3a4e', accent: '#d83a2a' }, // red admiral (hitam+pita merah)
  cabbage: { border: '#c8b898', dark: '#eae4d4', base: '#f5f1e6', light: '#ffffff', accent: '#d8c86a' }, // cabbage white krem
  emerald: { border: '#08140a', dark: '#1e5a2a', base: '#2f8a3e', light: '#5fc06a', accent: '#f0e85a' }, // hijau tropis
}

// Sayap kupu-kupu: oval bertekstur dari palet spesies, border gelap, garis
// segmen di paruh luar, dan aksen di ujung. Latar transparan (alphaTest).
function butterflyWing(pal, seedNum, W = 26, H = 18) {
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')
  const rng = rngFrom(seedNum)

  // Mask oval: pusat agak ke kiri-bawah (dekat badan), menyapu ke kanan-atas.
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
        // garis segmen gelap vertikal di paruh luar (kesan "jari" sayap)
        if (outer && x % 4 === 0) col = pal.border
        else if (outer && r > 0.72) col = pal.accent // aksen di ujung
        else if (r > 0.8) col = pal.accent // bintik aksen tersebar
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

// Bangun sepasang tekstur (depan besar + belakang kecil) untuk satu spesies.
function speciesWings(key, seed) {
  const pal = WING_SPECIES[key]
  return {
    fore: butterflyWing(pal, seed, 26, 18),
    hind: butterflyWing(pal, seed + 1, 20, 16),
  }
}

// Dibangun sekali, di-cache modul-level (semua instance berbagi tekstur).
let _cache = null
export function getTextures() {
  if (_cache) return _cache
  _cache = {
    bark: birchBark(),
    leaf: leaf('#5aa83a', '#9fd96a'),
    leafLit: leaf('#7cc24a', '#b6e88a'),
    grassTop: grassTop(),
    grassSide: grassSide(),
    dirt: dirt(),
    stone: stoneWhite(),
    dome: domeStone(),
    gold: gold(),
    glass: windowGlass(),
    deer: deerFur(),
    path: pathBlock(),
    water: waterTex(),
  }
  return _cache
}

// Tekstur sayap per spesies, di-cache. Dipakai Butterfly.jsx per individu.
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

// Material 6-sisi untuk blok grass Minecraft: atas=rumput, bawah=tanah,
// 4 sisi=grassSide. Dipakai untuk blok pundukan lantai.
export function grassBlockMaterials(THREE, tex) {
  const top = new THREE.MeshStandardMaterial({ map: tex.grassTop, roughness: 1 })
  const bottom = new THREE.MeshStandardMaterial({ map: tex.dirt, roughness: 1 })
  const side = new THREE.MeshStandardMaterial({ map: tex.grassSide, roughness: 1 })
  // urutan box three.js: +x, -x, +y(atas), -y(bawah), +z, -z
  return [side, side, top, bottom, side, side]
}
