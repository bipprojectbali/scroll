import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Instances, Instance } from '@react-three/drei'
import { getTextures } from './textures.js'
import { MOSQUE_POS } from './scenes.config.js'

// Jalan setapak dari hutan menuju gerbang masjid, plus kolam pantul di depan
// masjid. Memberi "tujuan" visual pada penerbangan. Semua prosedural.

// Bangun blok path di sepanjang lorong tengah (x≈0), dari depan sampai masjid.
function makePath() {
  const blocks = []
  const zEnd = MOSQUE_POS[2] + 15 // berhenti di tepi podium masjid
  for (let z = 22; z >= zEnd; z -= 1) {
    // lebar 5 blok, tepi sedikit tak rata biar organik
    const half = 2
    for (let x = -half; x <= half; x++) {
      // kikis sudut terluar sesekali (deterministik via posisi)
      if (Math.abs(x) === half && (z % 3 === 0)) continue
      blocks.push({ x, z })
    }
  }
  return blocks
}

function Water() {
  const tex = useMemo(() => getTextures(), [])
  const waterMap = useMemo(() => {
    const t = tex.water.clone()
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(8, 8)
    t.needsUpdate = true
    return t
  }, [tex])

  // Riak: geser UV air perlahan.
  useFrame((state) => {
    const t = state.clock.elapsedTime
    waterMap.offset.x = Math.sin(t * 0.05) * 0.03
    waterMap.offset.y = t * 0.01
  })

  // Kolam persegi panjang di depan gerbang masjid.
  const z = MOSQUE_POS[2] + 22
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, z]}>
      <planeGeometry args={[26, 14]} />
      <meshStandardMaterial
        map={waterMap}
        transparent
        opacity={0.82}
        roughness={0.15}
        metalness={0.3}
        color="#cfe6ff"
      />
    </mesh>
  )
}

export default function Approach() {
  const tex = useMemo(() => getTextures(), [])
  const path = useMemo(() => makePath(), [])

  return (
    <group>
      {/* Jalan setapak (blok path setipis 0.2, permukaan di atas rumput) */}
      <Instances limit={path.length} receiveShadow>
        <boxGeometry args={[1, 0.2, 1]} />
        <meshStandardMaterial map={tex.path} roughness={1} />
        {path.map((b, i) => (
          <Instance key={i} position={[b.x, 0.12, b.z]} />
        ))}
      </Instances>

      <Water />
    </group>
  )
}
