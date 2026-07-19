import { useMemo } from 'react'
import { Instances, Instance } from '@react-three/drei'
import { makeMosque } from './mosque.gen.js'

// Masjid agung sebagai finale. Voxel-based tapi kini flat-shaded warna solid
// (tanpa tekstur pixel) supaya menyatu dengan gaya low-poly hutan.

// Palet masjid low-poly: putih bersih, dua nuansa kubah, emas, kaca teal.
const COL = {
  stone: '#eceae2',
  dome: '#dfe7ec',
  gold: '#e8b23a',
  glass: '#3f8a92',
}

function BlockGroup({ blocks, color, roughness = 0.9, metalness = 0, emissive, emissiveIntensity = 0 }) {
  if (!blocks.length) return null
  return (
    <Instances limit={blocks.length} castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        color={color}
        flatShading
        roughness={roughness}
        metalness={metalness}
        emissive={emissive || '#000000'}
        emissiveIntensity={emissiveIntensity}
      />
      {blocks.map((b, i) => (
        <Instance key={i} position={[b.x, b.y, b.z]} />
      ))}
    </Instances>
  )
}

export default function Mosque({ position = [0, 0, 0] }) {
  const m = useMemo(() => makeMosque(), [])

  return (
    <group position={position}>
      <BlockGroup blocks={m.stone} color={COL.stone} roughness={0.85} />
      <BlockGroup blocks={m.dome} color={COL.dome} roughness={0.6} metalness={0.15} />
      <BlockGroup blocks={m.gold} color={COL.gold} roughness={0.3} metalness={0.7} emissive={COL.gold} emissiveIntensity={0.15} />
      <BlockGroup blocks={m.glass} color={COL.glass} roughness={0.25} emissive={COL.glass} emissiveIntensity={0.3} />
    </group>
  )
}
