import { Canvas } from '@react-three/fiber'
import { ScrollControls } from '@react-three/drei'
import { Suspense } from 'react'
import Experience from './Experience.jsx'
import Overlay from './Overlay.jsx'
import { PAGES } from './scenes.config.js'

// Root: Canvas fullscreen + ScrollControls yang membuat area scroll setinggi
// PAGES × 100vh. Seluruh "penerbangan" dimainkan sebagai satu rantai kontinu.

export default function App() {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  return (
    <Canvas
      shadows
      camera={{ position: [0, 1.6, 24], fov: 55, near: 0.1, far: 200 }}
      dpr={[1, 2]}
    >
      <Suspense fallback={null}>
        <ScrollControls pages={PAGES} damping={prefersReduced ? 0 : 0.25}>
          <Experience />
          <Overlay />
        </ScrollControls>
      </Suspense>
    </Canvas>
  )
}
