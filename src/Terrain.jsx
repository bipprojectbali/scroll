import { useMemo } from 'react'
import * as THREE from 'three'
import { fbm, LP, flatMat } from './lowpoly.js'
import { seededRandom } from './forest.gen.js'

// Terrain low-poly: plane ter-subdivide, tiap vertex ditinggikan fBm + di-jitter
// agar tidak seperti grid, lalu diwarnai per-segitiga berdasarkan ketinggian
// (lembah gelap → puncak terang hangat). Flat shading = wajah faceted.
//
// Lorong tengah (|x| kecil) ditekan mendekati rata supaya jalur terbang & path
// tetap mulus, meniru "jalan setapak di lembah".

export function terrainHeight(x, z) {
  const base = fbm(x * 0.03, z * 0.03, 4) // perbukitan besar
  const detail = fbm(x * 0.12, z * 0.12, 2) * 0.25
  let h = (base + detail) * 9 - 3
  // ratakan koridor tengah (jalur): interpolasi ke ~0 saat mendekati x=0
  const corridor = THREE.MathUtils.clamp(1 - Math.abs(x) / 6, 0, 1)
  h = THREE.MathUtils.lerp(h, -0.2, corridor * 0.85)
  return h
}

export default function Terrain() {
  const { geometry, material } = useMemo(() => {
    const W = 130
    const D = 150
    const SEG = 90 // resolusi; segitiga kecil, banyak → low-poly halus
    const geo = new THREE.PlaneGeometry(W, D, SEG, SEG)
    geo.rotateX(-Math.PI / 2)
    const rng = seededRandom(99)

    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = pos.getZ(i)
      // jitter XZ → pecah pola grid (khas low-poly)
      const jx = x + (rng() - 0.5) * 1.1
      const jz = z + (rng() - 0.5) * 1.1
      pos.setX(i, jx)
      pos.setZ(i, jz)
      pos.setY(i, terrainHeight(jx, jz))
    }

    const nonIdx = geo.toNonIndexed()
    const p = nonIdx.attributes.position
    const colors = new Float32Array(p.count * 3)
    const cLow = new THREE.Color(LP.grassLow)
    const cMid = new THREE.Color(LP.grassMid)
    const cHigh = new THREE.Color(LP.grassHigh)
    const cWarm = new THREE.Color(LP.grassWarm)
    const tmp = new THREE.Color()
    for (let i = 0; i < p.count; i += 3) {
      // ketinggian rata-rata segitiga → pilih gradien warna
      const hy = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3
      const t = THREE.MathUtils.clamp((hy + 3) / 9, 0, 1)
      if (t < 0.4) tmp.copy(cLow).lerp(cMid, t / 0.4)
      else if (t < 0.75) tmp.copy(cMid).lerp(cHigh, (t - 0.4) / 0.35)
      else tmp.copy(cHigh).lerp(cWarm, (t - 0.75) / 0.25)
      // sedikit variasi lightness per-face
      tmp.offsetHSL(0, 0, (rng() - 0.5) * 0.05)
      for (let k = 0; k < 3; k++) {
        colors[(i + k) * 3] = tmp.r
        colors[(i + k) * 3 + 1] = tmp.g
        colors[(i + k) * 3 + 2] = tmp.b
      }
    }
    nonIdx.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    nonIdx.computeVertexNormals()

    return { geometry: nonIdx, material: flatMat() }
  }, [])

  return (
    <mesh geometry={geometry} material={material} position={[0, 0, -40]} receiveShadow />
  )
}
