import { useMemo } from 'react'
import * as THREE from 'three'
import { Instances, Instance } from '@react-three/drei'
import { PALETTE, FLOWER_COLORS } from './scenes.config.js'
import { getTextures, grassBlockMaterials } from './textures.js'
import {
  seededRandom,
  makeTrees,
  makeTrunkBlocks,
  makeCanopyBlocks,
  makeGroundDetails,
  makeGroundBlocks,
  makeClouds,
} from './forest.gen.js'

// Hutan birch bergaya Minecraft. Semua = kubus, digenerate prosedural.
// Daun & batang di-instance (ribuan kubus, satu draw call per grup) → ringan.

function GroundBase({ grassMats }) {
  // Lantai = satu box tebal ber-permukaan rumput (top=grass, sisi=grassSide,
  // bawah=dirt). Satu solid → tidak ada z-fighting seperti versi plane+box.
  return (
    <mesh position={[0, -2, -18]} receiveShadow material={grassMats}>
      <boxGeometry args={[110, 4, 130]} />
    </mesh>
  )
}

export default function Forest({ count = 90, seed = 7 }) {
  const tex = useMemo(() => getTextures(), [])
  const grassMats = useMemo(() => grassBlockMaterials(THREE, tex), [tex])
  const data = useMemo(() => {
    const rng = seededRandom(seed)
    const trees = makeTrees(count, rng)
    return {
      trunks: makeTrunkBlocks(trees),
      canopy: makeCanopyBlocks(trees, rng),
      ground: makeGroundDetails(count * 5, rng),
      mounds: makeGroundBlocks(rng),
      clouds: makeClouds(28, rng),
    }
  }, [count, seed])

  return (
    <group>
      <GroundBase grassMats={grassMats} />

      {/* Pundukan blok grass bertingkat → lantai tidak datar/gundul.
          Instanced (satu draw call) memakai tekstur sisi-rumput di semua sisi. */}
      <Instances limit={data.mounds.length} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial map={tex.grassSide} roughness={1} />
        {data.mounds.map((b, i) => (
          <Instance key={i} position={[b.x, b.y + 0.5, b.z]} />
        ))}
      </Instances>

      {/* Batang birch — kubus 1×1 bertumpuk, tekstur kulit birch */}
      <Instances limit={data.trunks.length} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial map={tex.bark} roughness={0.85} />
        {data.trunks.map((b, i) => (
          <Instance key={i} position={[b.x, b.y, b.z]} />
        ))}
      </Instances>

      {/* Daun — dua grup (biasa & kena matahari) untuk variasi */}
      <Instances limit={data.canopy.length} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial map={tex.leaf} roughness={0.9} />
        {data.canopy.filter((b) => !b.lit).map((b, i) => (
          <Instance key={i} position={[b.x, b.y, b.z]} />
        ))}
      </Instances>
      <Instances limit={data.canopy.length}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial map={tex.leafLit} roughness={0.85} />
        {data.canopy.filter((b) => b.lit).map((b, i) => (
          <Instance key={i} position={[b.x, b.y, b.z]} />
        ))}
      </Instances>

      {/* Rumput tinggi — rumpun kotak rapat, tinggi bervariasi (tekstur rumput) */}
      <Instances limit={data.ground.grass.length}>
        <boxGeometry args={[0.5, 1, 0.5]} />
        <meshStandardMaterial map={tex.grassTop} roughness={1} />
        {data.ground.grass.map((g, i) => {
          const h = 0.5 + (i % 5) * 0.14 // variasi tinggi deterministik
          return <Instance key={i} position={[g.x, h / 2, g.z]} scale={[1, h, 1]} />
        })}
      </Instances>

      {/* Bunga — batang + kepala warna-warni */}
      {data.ground.flowers.map((f, i) => (
        <group key={i} position={[f.x, 0, f.z]}>
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[0.1, 0.8, 0.1]} />
            <meshStandardMaterial color={PALETTE.grassBlade} />
          </mesh>
          <mesh position={[0, 0.9, 0]}>
            <boxGeometry args={[0.32, 0.32, 0.32]} />
            <meshStandardMaterial color={FLOWER_COLORS[f.color]} roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* Awan kotak melayang */}
      <Instances limit={data.clouds.length}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={PALETTE.cloud} roughness={1} transparent opacity={0.9} />
        {data.clouds.map((c, i) => (
          <Instance key={i} position={[c.x, c.y, c.z]} scale={[c.w, 1, c.d]} />
        ))}
      </Instances>
    </group>
  )
}
