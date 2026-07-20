import { useMemo } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { LP, flatMat, applyFacetColors } from './lowpoly.js'
import { seededRandom } from './forest.gen.js'
import { terrainHeight } from './Terrain.jsx'

// Pohon low-poly: batang (cylinder meruncing) + kanopi berlapis (icosahedron
// di-jitter → gumpalan organik faceted). Warna hijau bervariasi, sesekali
// kemerahan sebagai aksen. Semua pohon di-merge → satu draw call (statis).

const LEAF_COLORS = [LP.leafA, LP.leafB, LP.leafC]

function jitterGeo(geo, amt, rng) {
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    pos.setX(i, pos.getX(i) + (rng() - 0.5) * amt)
    pos.setY(i, pos.getY(i) + (rng() - 0.5) * amt)
    pos.setZ(i, pos.getZ(i) + (rng() - 0.5) * amt)
  }
  return geo
}

// Bangun satu pohon → { trunk: geo, leaves: geo } sudah berwarna & ter-translate.
function buildTree(x, z, rng) {
  const y = terrainHeight(x, z) - 0.4 // benamkan pangkal → tak melayang
  const height = 3.5 + rng() * 4
  const trunkR = 0.28 + rng() * 0.18

  // batang
  let trunk = new THREE.CylinderGeometry(trunkR * 0.6, trunkR, height, 6)
  trunk.translate(x, y + height / 2, z)
  trunk = applyFacetColors(trunk, rng() > 0.5 ? LP.trunk : LP.trunkWarm, 0.05, rng)

  // kanopi: 2-3 gumpalan icosahedron menumpuk, sesekali merah
  const isRed = rng() > 0.88
  const leafBase = isRed ? LP.leafRed : LEAF_COLORS[Math.floor(rng() * LEAF_COLORS.length)]
  const blobs = []
  const layers = 2 + Math.floor(rng() * 2)
  for (let l = 0; l < layers; l++) {
    const r = (1.6 + rng() * 0.8) * (1 - l * 0.18)
    // detail 1 = lebih banyak wajah → gumpalan lebih bulat, tak spiky.
    // jitter kecil (0.12) → tetap faceted tapi tidak berduri tajam.
    let blob = new THREE.IcosahedronGeometry(r, 1)
    jitterGeo(blob, r * 0.12, rng)
    blob.translate(x, y + height + l * r * 0.8, z)
    blobs.push(blob)
  }
  let leaves = mergeGeometries(blobs)
  leaves = applyFacetColors(leaves, leafBase, 0.08, rng)

  return { trunk, leaves }
}

export default function Trees({ count = 70, seed = 7 }) {
  const { trunkGeo, leafGeo } = useMemo(() => {
    const rng = seededRandom(seed)
    const trunks = []
    const leaves = []
    for (let i = 0; i < count; i++) {
      const side = rng() > 0.5 ? 1 : -1
      const x = side * (5 + rng() * 20)
      const z = 22 - rng() * 78
      const { trunk, leaves: lv } = buildTree(x, z, rng)
      trunks.push(trunk)
      leaves.push(lv)
    }
    return {
      trunkGeo: mergeGeometries(trunks),
      leafGeo: mergeGeometries(leaves),
    }
  }, [count, seed])

  const mat = useMemo(() => flatMat(), [])

  return (
    <group>
      <mesh geometry={trunkGeo} material={mat} castShadow receiveShadow />
      <mesh geometry={leafGeo} material={mat} castShadow receiveShadow />
    </group>
  )
}
