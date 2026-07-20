import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Instances, Instance } from '@react-three/drei'
import { MOSQUE_POS } from './scenes.config.js'
import { LP } from './lowpoly.js'
import { terrainHeight } from './Terrain.jsx'

// Jalan setapak dari hutan menuju gerbang masjid, plus kolam pantul di depan
// masjid. Memberi "tujuan" visual pada penerbangan. Semua prosedural.

// Titik-titik path low-poly di lorong tengah, mengikuti tinggi terrain.
function makePath() {
  const blocks = []
  const zEnd = MOSQUE_POS[2] + 15 // berhenti di tepi podium masjid
  for (let z = 22; z >= zEnd; z -= 1) {
    const half = 2
    for (let x = -half; x <= half; x++) {
      if (Math.abs(x) === half && z % 3 === 0) continue // tepi organik
      blocks.push({ x, y: terrainHeight(x, z), z })
    }
  }
  return blocks
}

function Water() {
  const matRef = useMemo(() => ({ current: null }), [])
  // Riak: naik-turun opacity & warna halus (tanpa tekstur, murni low-poly).
  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (matRef.current) matRef.current.opacity = 0.72 + Math.sin(t * 0.8) * 0.06
  })
  const z = MOSQUE_POS[2] + 22
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, z]}>
      <planeGeometry args={[26, 14]} />
      <meshStandardMaterial
        ref={(m) => (matRef.current = m)}
        color={LP.water}
        transparent
        opacity={0.75}
        roughness={0.1}
        metalness={0.4}
      />
    </mesh>
  )
}

export default function Approach() {
  const path = useMemo(() => makePath(), [])

  return (
    <group>
      {/* Jalan setapak low-poly: pelat sangat tipis menempel di terrain
          (bukan balok tebal → tak lagi melayang seperti sebelumnya) */}
      <Instances limit={path.length} receiveShadow>
        <boxGeometry args={[1.05, 0.08, 1.05]} />
        <meshStandardMaterial color={LP.path} flatShading roughness={1} />
        {path.map((b, i) => (
          <Instance key={i} position={[b.x, b.y + 0.02, b.z]} />
        ))}
      </Instances>

      <Water />
    </group>
  )
}
