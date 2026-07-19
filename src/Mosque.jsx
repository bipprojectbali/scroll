import { useMemo } from 'react'
import { Instances, Instance } from '@react-three/drei'
import { getTextures } from './textures.js'
import { makeMosque } from './mosque.gen.js'

// Masjid agung voxel di ujung jalur terbang (finale). Semua blok prosedural,
// di-instance per material (stone/dome/gold/glass) → beberapa draw call saja.

function BlockGroup({ blocks, map, roughness = 1, metalness = 0, emissive }) {
  if (!blocks.length) return null
  return (
    <Instances limit={blocks.length} castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        map={map}
        roughness={roughness}
        metalness={metalness}
        emissive={emissive || '#000000'}
        emissiveIntensity={emissive ? 0.25 : 0}
      />
      {blocks.map((b, i) => (
        <Instance key={i} position={[b.x, b.y, b.z]} />
      ))}
    </Instances>
  )
}

export default function Mosque({ position = [0, 0, 0] }) {
  const tex = useMemo(() => getTextures(), [])
  const m = useMemo(() => makeMosque(), [])

  return (
    <group position={position}>
      <BlockGroup blocks={m.stone} map={tex.stone} roughness={0.9} />
      <BlockGroup blocks={m.dome} map={tex.dome} roughness={0.7} metalness={0.1} />
      <BlockGroup blocks={m.gold} map={tex.gold} roughness={0.35} metalness={0.6} />
      <BlockGroup blocks={m.glass} map={tex.glass} roughness={0.3} emissive={'#3f8a92'} />
    </group>
  )
}
