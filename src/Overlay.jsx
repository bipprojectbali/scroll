import { useScroll, Scroll } from '@react-three/drei'
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CAPTIONS } from './scenes.config.js'

// Caption DOM yang fade-in/out mengikuti scroll offset. Diletakkan di dalam
// <Scroll html> supaya ikut sistem scroll drei (bukan scroll DOM terpisah).

export default function Overlay() {
  const scroll = useScroll()
  const refs = useRef([])
  const cueRef = useRef()

  useFrame(() => {
    const t = scroll.offset
    CAPTIONS.forEach((c, i) => {
      const el = refs.current[i]
      if (!el) return
      // opacity naik di [at, at+fade], turun di [until-fade, until]
      const fade = 0.06
      let o = 0
      if (t >= c.at && t <= c.until) {
        o = Math.min((t - c.at) / fade, (c.until - t) / fade, 1)
      }
      el.style.opacity = String(Math.max(0, o))
    })
    if (cueRef.current) cueRef.current.style.opacity = t < 0.05 ? '1' : '0'
  })

  return (
    <Scroll html>
      {CAPTIONS.map((c, i) => (
        <div
          key={i}
          ref={(el) => (refs.current[i] = el)}
          style={{
            position: 'absolute',
            top: `${c.at * 100 + 30}vh`,
            left: '8vw',
            maxWidth: '32ch',
            opacity: 0,
            transition: 'opacity 0.1s linear',
            textShadow: '0 2px 20px rgba(0,0,0,0.8)',
          }}
        >
          <h1 style={{ fontSize: 'clamp(1.8rem, 5vw, 3.2rem)', fontWeight: 700, letterSpacing: '-0.02em' }}>
            {c.title}
          </h1>
          <p style={{ fontSize: 'clamp(1rem, 2vw, 1.25rem)', marginTop: '0.5rem', opacity: 0.85 }}>
            {c.body}
          </p>
        </div>
      ))}

      <div
        ref={cueRef}
        className="scroll-cue"
        style={{
          position: 'fixed',
          bottom: '6vh',
          left: '50%',
          transform: 'translateX(-50%)',
          fontSize: '0.9rem',
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          opacity: 1,
          transition: 'opacity 0.4s ease',
        }}
      >
        ↓ scroll
      </div>
    </Scroll>
  )
}
