import { useMemo } from 'react'
import * as THREE from 'three'
import { PALETTE } from './scenes.config.js'

// Hutan proseduralk: pohon = batang (silinder) + kanopi (kerucut/ikosahedron).
// Semua digenerate dari kode — nol aset eksternal, nol biaya.
// Deterministik (seed sederhana) supaya layout stabil antar render/build.

function seededRandom(seed) {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function makeTrees(count, rng) {
  const trees = []
  for (let i = 0; i < count; i++) {
    const side = rng() > 0.5 ? 1 : -1
    // Sebar di dua sisi koridor terbang (sumbu Z), hindari tengah jalur.
    const x = side * (2 + rng() * 14)
    const z = 24 - rng() * 62 // sepanjang lintasan penerbangan
    const h = 4 + rng() * 8
    const trunkR = 0.12 + rng() * 0.22
    const lit = rng() > 0.6
    trees.push({ key: i, x, z, h, trunkR, lit, twist: rng() * Math.PI })
  }
  return trees
}

export default function Forest({ count = 140, seed = 7 }) {
  const rng = useMemo(() => seededRandom(seed), [seed])
  const trees = useMemo(() => makeTrees(count, rng), [count, rng])

  const trunkMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: PALETTE.trunk, roughness: 0.9 }),
    [],
  )
  const foliageMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: PALETTE.foliage, roughness: 0.8, flatShading: true }),
    [],
  )
  const foliageLitMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: PALETTE.foliageLit, roughness: 0.7, flatShading: true }),
    [],
  )

  return (
    <group>
      {/* Lantai hutan */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -18]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color={PALETTE.ground} roughness={1} />
      </mesh>

      {trees.map((t) => (
        <group key={t.key} position={[t.x, 0, t.z]} rotation={[0, t.twist, 0]}>
          <mesh position={[0, t.h / 2, 0]} material={trunkMat} castShadow>
            <cylinderGeometry args={[t.trunkR * 0.6, t.trunkR, t.h, 6]} />
          </mesh>
          <mesh
            position={[0, t.h + 0.6, 0]}
            material={t.lit ? foliageLitMat : foliageMat}
            castShadow
          >
            <icosahedronGeometry args={[1.1 + t.h * 0.12, 0]} />
          </mesh>
          <mesh
            position={[0, t.h - 0.6, 0]}
            material={t.lit ? foliageLitMat : foliageMat}
          >
            <icosahedronGeometry args={[0.9 + t.h * 0.1, 0]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
