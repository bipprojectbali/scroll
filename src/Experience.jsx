import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useScroll, Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import Forest from './Forest.jsx'
import Mosque from './Mosque.jsx'
import Fauna from './Fauna.jsx'
import Approach from './Approach.jsx'
import Sky from './Sky.jsx'
import { LP } from './lowpoly.js'
import { WAYPOINTS, MOSQUE_POS } from './scenes.config.js'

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

// Seberapa jauh kepala bisa menoleh mengikuti pointer (satuan world).
const LOOK_YAW = 6 // kiri/kanan
const LOOK_PITCH = 2.5 // atas/bawah

export default function Experience() {
  const scroll = useScroll()
  const { camera } = useThree()
  const lightRef = useRef()
  // Nilai menoleh yang di-smooth (bukan langsung dari pointer → tidak menyentak).
  const aim = useRef({ x: 0, y: 0 })

  useFrame((state) => {
    const t = THREE.MathUtils.clamp(scroll.offset, 0, 1)
    posCurve.getPoint(t, _pos)
    lookCurve.getPoint(t, _look)
    camera.position.lerp(_pos, 0.12) // damping halus

    // Pointer parallax: mouse/sentuhan menggeser arah pandang, TANPA melepas
    // kamera dari jalur scroll. Scroll = maju, pointer = menoleh.
    aim.current.x = THREE.MathUtils.lerp(aim.current.x, state.pointer.x, 0.05)
    aim.current.y = THREE.MathUtils.lerp(aim.current.y, state.pointer.y, 0.05)
    _look.x += aim.current.x * LOOK_YAW
    _look.y += aim.current.y * LOOK_PITCH
    camera.lookAt(_look)

    // Cahaya utama mengikuti kamera, memberi rasa "matahari menembus kanopi".
    if (lightRef.current) {
      lightRef.current.position.set(_pos.x + 6, _pos.y + 14, _pos.z - 8)
    }
  })

  return (
    <>
      {/* Background solid = jaring pengaman agar langit tak pernah hitam */}
      <color attach="background" args={[LP.skyBottom]} />
      <Sky />
      {/* Fog cerah untuk kedalaman low-poly; masjid tersingkap perlahan.
          End < radius skydome (240) supaya kubah langit tetap terlihat. */}
      <fog attach="fog" args={[LP.fog, 55, 210]} />

      {/* Cahaya langit lembut + directional kuat: bayangan yang mendefinisikan
          bentuk (kunci low-poly, per riset). */}
      <hemisphereLight intensity={0.85} color={LP.skyBottom} groundColor={LP.grassLow} />
      <ambientLight intensity={0.35} color={LP.sun} />
      <directionalLight
        ref={lightRef}
        intensity={2.4}
        color={LP.sun}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={120}
        shadow-camera-left={-60}
        shadow-camera-right={60}
        shadow-camera-top={60}
        shadow-camera-bottom={-60}
      />
      {/* Serbuk melayang lembut kena cahaya */}
      <Sparkles count={60} scale={[26, 10, 70]} size={2} speed={0.25} color={LP.sun} />

      <Forest />
      <Approach />
      <Mosque position={MOSQUE_POS} />
      <Fauna />
    </>
  )
}
