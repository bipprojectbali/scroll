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
  // Nyaris datar dengan ombak sangat lembut — menghindari gundukan besar.
  const base = fbm(x * 0.02, z * 0.02, 3)
  let h = (base - 0.5) * 1.6
  // ratakan koridor tengah (jalur) agar path & jalur terbang mulus
  const corridor = THREE.MathUtils.clamp(1 - Math.abs(x) / 7, 0, 1)
  h = THREE.MathUtils.lerp(h, 0, corridor * 0.92)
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

    // PENTING: jangan jitter XZ. Objek (pohon/rumput/path) ditanam memakai
    // terrainHeight(x,z); kalau XZ digeser, permukaan mesh tak lagi cocok →
    // objek tampak melayang. Ketinggian Y murni dari terrainHeight.
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = pos.getZ(i)
      pos.setY(i, terrainHeight(x, z))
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
      // Terrain kini nyaris datar → warna tidak bisa dari ketinggian saja.
      // Pakai noise 2D per-posisi untuk membaur padang hijau (bercak warm).
      const mx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3
      const mz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3
      const n = fbm(mx * 0.05 + 10, mz * 0.05 + 10, 2) // 0..1
      const t = THREE.MathUtils.clamp(n, 0, 1)
      if (t < 0.4) tmp.copy(cLow).lerp(cMid, t / 0.4)
      else if (t < 0.78) tmp.copy(cMid).lerp(cHigh, (t - 0.4) / 0.38)
      else tmp.copy(cHigh).lerp(cWarm, (t - 0.78) / 0.22)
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
