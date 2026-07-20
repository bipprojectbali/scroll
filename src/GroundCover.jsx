import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Instances, Instance } from '@react-three/drei'
import { LP, flatMat } from './lowpoly.js'
import { seededRandom } from './forest.gen.js'
import { terrainHeight } from './Terrain.jsx'
import { FLOWER_COLORS } from './scenes.config.js'

// Rumput low-poly: rumpun bilah (segitiga tipis) menempel di permukaan terrain,
// bergoyang halus terkena "angin". Bunga = batang + kelopak kecil low-poly.

function makeBladeGeometry() {
  // segitiga tegak tipis (satu bilah), pivot di dasar
  const g = new THREE.BufferGeometry()
  const verts = new Float32Array([
    -0.14, 0, 0,
    0.14, 0, 0,
    0, 1, 0,
  ])
  g.setAttribute('position', new THREE.BufferAttribute(verts, 3))
  g.computeVertexNormals()
  return g
}

function GrassBlades({ items }) {
  const blade = useMemo(() => makeBladeGeometry(), [])
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: LP.grassHigh, flatShading: true, side: THREE.DoubleSide, roughness: 0.9 }),
    [],
  )
  const refs = useRef([])

  // Angin: goyang rotasi Z bergantung waktu + posisi (tidak sinkron).
  useFrame((state) => {
    const t = state.clock.elapsedTime
    for (let i = 0; i < items.length; i++) {
      const el = refs.current[i]
      if (!el) continue
      const it = items[i]
      el.rotation.z = Math.sin(t * 1.5 + it.x * 0.5 + it.z * 0.3) * 0.18
    }
  })

  return (
    <Instances geometry={blade} material={mat} limit={items.length}>
      {items.map((it, i) => (
        <Instance
          key={i}
          ref={(el) => (refs.current[i] = el)}
          position={[it.x, it.y, it.z]}
          scale={[it.s, it.h, it.s]}
          rotation={[0, it.rot, 0]}
        />
      ))}
    </Instances>
  )
}

export default function GroundCover({ count = 900, seed = 13 }) {
  const { grass, flowers } = useMemo(() => {
    const rng = seededRandom(seed)
    const grass = []
    const flowers = []
    for (let i = 0; i < count; i++) {
      const side = rng() > 0.5 ? 1 : -1
      const x = side * (2 + rng() * 22)
      const z = 20 - rng() * 76
      // benamkan pangkal 0.1 → bilah tak melayang di atas permukaan
      const y = terrainHeight(x, z) - 0.1
      if (rng() > 0.06) {
        grass.push({ x, y, z, h: 0.6 + rng() * 0.9, s: 0.8 + rng() * 0.6, rot: rng() * Math.PI })
      } else {
        flowers.push({ x, y, z, color: Math.floor(rng() * FLOWER_COLORS.length) })
      }
    }
    return { grass, flowers }
  }, [count, seed])

  const flowerMat = useMemo(() => flatMat(), [])

  return (
    <group>
      <GrassBlades items={grass} />
      {flowers.map((f, i) => (
        <group key={i} position={[f.x, f.y, f.z]}>
          <mesh position={[0, 0.35, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.7, 4]} />
            <meshStandardMaterial color={LP.leafB} flatShading roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.75, 0]}>
            <icosahedronGeometry args={[0.22, 0]} />
            <meshStandardMaterial color={FLOWER_COLORS[f.color]} flatShading roughness={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
