import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useScroll, Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import Forest from './Forest.jsx'
import { WAYPOINTS, PALETTE } from './scenes.config.js'

// Interpolasi katmull-rom sederhana lewat daftar waypoint, dikendalikan scroll.
// offset (0..1) → posisi sepanjang jalur. Inilah inti "scroll = gerak kamera".

const posCurve = new THREE.CatmullRomCurve3(
  WAYPOINTS.map((w) => new THREE.Vector3(...w.pos)),
)
const lookCurve = new THREE.CatmullRomCurve3(
  WAYPOINTS.map((w) => new THREE.Vector3(...w.look)),
)

const _pos = new THREE.Vector3()
const _look = new THREE.Vector3()

export default function Experience() {
  const scroll = useScroll()
  const { camera } = useThree()
  const lightRef = useRef()

  useFrame(() => {
    const t = THREE.MathUtils.clamp(scroll.offset, 0, 1)
    posCurve.getPoint(t, _pos)
    lookCurve.getPoint(t, _look)
    camera.position.lerp(_pos, 0.12) // damping halus
    camera.lookAt(_look)

    // Cahaya utama mengikuti kamera, memberi rasa "matahari menembus kanopi".
    if (lightRef.current) {
      lightRef.current.position.set(_pos.x + 6, _pos.y + 14, _pos.z - 8)
    }
  })

  return (
    <>
      <color attach="background" args={[PALETTE.sky]} />
      <fog attach="fog" args={[PALETTE.fog, 8, 42]} />

      <ambientLight intensity={0.35} color={PALETTE.light} />
      <directionalLight
        ref={lightRef}
        intensity={2.2}
        color={PALETTE.light}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      {/* Cahaya volumetrik palsu: partikel mengambang di berkas cahaya */}
      <Sparkles count={80} scale={[24, 12, 60]} size={2} speed={0.3} color={PALETTE.light} />

      <Forest count={140} seed={7} />
    </>
  )
}
