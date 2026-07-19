import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getWingTextures } from './textures.js'

// Kupu-kupu detail bergaya Minecraft: badan hitam bersegmen, antena, 6 kaki,
// dan 4 sayap (sepasang depan besar + sepasang belakang kecil) yang mengepak
// dengan BERPUTAR di engsel (naik ke bentuk V), meniru referensi — bukan melar.
//
// Terbang mengikuti jalur mengapung; seluruh makhluk kecil, jadi tiap sayap
// cukup satu plane bertekstur (alphaTest → siluet oval, latar transparan).

const _black = null // material dibuat sekali di bawah

function useBodyMaterial() {
  return useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#0d0d16', roughness: 0.7 }),
    [],
  )
}

function Wing({ tex, w, h, side, hind, flapRef }) {
  // Engsel di sisi dalam sayap (dekat badan) supaya berputar seperti daun pintu.
  // Kelompok luar = pivot yaw (buka-tutup depan/belakang), grup dalam = tekstur.
  const pivot = useRef()
  useFrame(() => {
    if (!pivot.current || !flapRef.current) return
    const base = hind ? 0.12 : 0.0
    const amt = flapRef.current.value
    // Berputar di sumbu Z (depan-belakang badan): sayap terangkat ke bentuk V.
    // side membuat kiri & kanan simetris (keduanya naik).
    pivot.current.rotation.z = side * (base + amt)
  })

  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: tex,
        transparent: true,
        alphaTest: 0.5,
        side: THREE.DoubleSide,
        roughness: 0.55,
      }),
    [tex],
  )

  // Plane digeser sehingga tepi dalam berada di pivot (x=0).
  return (
    <group ref={pivot} position={[side * 0.12, 0, hind ? -0.18 : 0.12]}>
      <mesh position={[side * (w / 2), 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={mat}>
        <planeGeometry args={[w, h]} />
      </mesh>
    </group>
  )
}

export default function Butterfly({ data }) {
  const wings = useMemo(() => getWingTextures()[data.species], [data.species])
  const body = useBodyMaterial()
  const root = useRef()
  const flap = useRef({ value: 0 })

  useFrame((state) => {
    const time = state.clock.elapsedTime
    const a = time * data.speed + data.phase
    // jalur mengapung: lingkaran horizontal + naik-turun + sedikit goyang
    const x = data.x + Math.cos(a) * data.radius
    const z = data.z + Math.sin(a) * data.radius
    const y = data.y + Math.sin(a * 1.7) * 0.6
    const g = root.current
    if (!g) return
    g.position.set(x, y, z)
    g.rotation.y = -a + Math.PI / 2 // menghadap arah gerak
    g.rotation.z = Math.sin(a * 2) * 0.15 // sedikit oleng

    // kepakan: 0 (mendatar) → ~1.3 rad (terangkat V). Pakai |sin| → selalu naik.
    flap.current.value = Math.abs(Math.sin(time * data.flap + data.phase)) * 1.3
  })

  const s = data.size || 0.5
  return (
    <group ref={root} scale={[s, s, s]}>
      {/* Badan bersegmen: kepala, toraks, abdomen meruncing */}
      <mesh position={[0, 0, 0.34]} material={body}>
        <boxGeometry args={[0.16, 0.16, 0.18]} />
      </mesh>
      <mesh position={[0, 0, 0.14]} material={body}>
        <boxGeometry args={[0.2, 0.2, 0.28]} />
      </mesh>
      <mesh position={[0, 0, -0.12]} material={body}>
        <boxGeometry args={[0.14, 0.14, 0.34]} />
      </mesh>
      <mesh position={[0, 0, -0.34]} material={body}>
        <boxGeometry args={[0.09, 0.09, 0.16]} />
      </mesh>

      {/* Antena (dua, condong ke depan) */}
      <mesh position={[0.06, 0.1, 0.5]} rotation={[0.5, 0, 0.2]} material={body}>
        <boxGeometry args={[0.03, 0.24, 0.03]} />
      </mesh>
      <mesh position={[-0.06, 0.1, 0.5]} rotation={[0.5, 0, -0.2]} material={body}>
        <boxGeometry args={[0.03, 0.24, 0.03]} />
      </mesh>

      {/* Kaki (tiga pasang kecil di bawah toraks) */}
      {[0.1, 0, -0.1].map((zz, i) => (
        <group key={i}>
          <mesh position={[0.1, -0.14, zz]} rotation={[0, 0, 0.7]} material={body}>
            <boxGeometry args={[0.02, 0.18, 0.02]} />
          </mesh>
          <mesh position={[-0.1, -0.14, zz]} rotation={[0, 0, -0.7]} material={body}>
            <boxGeometry args={[0.02, 0.18, 0.02]} />
          </mesh>
        </group>
      ))}

      {/* 4 sayap — engsel di badan, mengepak berputar */}
      <Wing tex={wings.fore} w={1.15} h={0.8} side={1} hind={false} flapRef={flap} />
      <Wing tex={wings.fore} w={1.15} h={0.8} side={-1} hind={false} flapRef={flap} />
      <Wing tex={wings.hind} w={0.85} h={0.62} side={1} hind flapRef={flap} />
      <Wing tex={wings.hind} w={0.85} h={0.62} side={-1} hind flapRef={flap} />
    </group>
  )
}
