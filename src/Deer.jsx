import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getTextures } from './textures.js'

// Satu rusa blocky: badan, kepala, leher, 4 kaki, ekor. Berjalan melintang;
// sesekali berhenti & menunduk merumput (kaki depan turun, kepala ke tanah).

const GROUND_Y = 0.05

export default function Deer({ data }) {
  const tex = useMemo(() => getTextures(), [])
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: tex.deer, roughness: 0.95 }),
    [tex],
  )
  const root = useRef()
  const head = useRef()
  const legs = useRef([])

  useFrame((state) => {
    const t = state.clock.elapsedTime * 0.06 * data.speed + data.phase
    // fraksi lintasan 0..1 bolak-balik (segitiga) → rusa mondar-mandir
    const tri = Math.abs(((t % 2) + 2) % 2 - 1) // 0..1..0
    const span = 28
    const x = data.startX + data.dir * tri * span

    // sedang merumput bila dekat titik grazeAt
    const grazing = Math.abs(tri - data.grazeAt) < 0.06
    const g = root.current
    if (!g) return
    g.position.set(x, GROUND_Y, data.z)
    g.rotation.y = data.dir > 0 ? Math.PI / 2 : -Math.PI / 2

    // gerak kaki hanya saat berjalan
    const walkPhase = grazing ? 0 : Math.sin(state.clock.elapsedTime * 6 * data.speed)
    legs.current.forEach((leg, i) => {
      if (leg) leg.rotation.x = walkPhase * (i % 2 === 0 ? 0.5 : -0.5)
    })
    // kepala menunduk saat merumput
    if (head.current) {
      head.current.rotation.x = THREE.MathUtils.lerp(
        head.current.rotation.x,
        grazing ? 0.9 : 0.1,
        0.08,
      )
    }
  })

  const s = data.scale
  return (
    <group ref={root} scale={[s, s, s]}>
      {/* badan */}
      <mesh position={[0, 1.0, 0]} material={mat}>
        <boxGeometry args={[0.7, 0.7, 1.5]} />
      </mesh>
      {/* leher + kepala (pivot di pangkal leher untuk menunduk) */}
      <group ref={head} position={[0, 1.2, 0.75]}>
        <mesh position={[0, 0.3, 0.15]} material={mat}>
          <boxGeometry args={[0.35, 0.7, 0.35]} />
        </mesh>
        <mesh position={[0, 0.6, 0.45]} material={mat}>
          <boxGeometry args={[0.4, 0.4, 0.6]} />
        </mesh>
        {/* tanduk sederhana */}
        <mesh position={[0.12, 0.9, 0.3]} material={mat}>
          <boxGeometry args={[0.06, 0.4, 0.06]} />
        </mesh>
        <mesh position={[-0.12, 0.9, 0.3]} material={mat}>
          <boxGeometry args={[0.06, 0.4, 0.06]} />
        </mesh>
      </group>
      {/* 4 kaki */}
      {[
        [0.25, 0.55], [-0.25, 0.55], [0.25, -0.55], [-0.25, -0.55],
      ].map((p, i) => (
        <group key={i} ref={(el) => (legs.current[i] = el)} position={[p[0], 0.7, p[1]]}>
          <mesh position={[0, -0.35, 0]} material={mat}>
            <boxGeometry args={[0.18, 0.7, 0.18]} />
          </mesh>
        </group>
      ))}
      {/* ekor */}
      <mesh position={[0, 1.1, -0.8]} material={mat}>
        <boxGeometry args={[0.15, 0.3, 0.15]} />
      </mesh>
    </group>
  )
}
