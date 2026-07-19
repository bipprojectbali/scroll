import { useMemo } from 'react'
import { BackSide, ShaderMaterial, Color } from 'three'
import { LP } from './lowpoly.js'

// Langit gradient low-poly: bola besar dengan shader gradasi vertikal (atas
// biru → bawah pucat). Memberi kedalaman & warna langit yang serasi dengan fog.

export default function Sky() {
  const material = useMemo(() => {
    return new ShaderMaterial({
      side: BackSide,
      depthWrite: false,
      uniforms: {
        top: { value: new Color(LP.skyTop) },
        bottom: { value: new Color(LP.skyBottom) },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        varying vec3 vWorldPos;
        uniform vec3 top;
        uniform vec3 bottom;
        void main() {
          float h = normalize(vWorldPos).y * 0.5 + 0.5; // 0 bawah, 1 atas
          vec3 col = mix(bottom, top, smoothstep(0.0, 0.9, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  }, [])

  return (
    <mesh material={material} scale={[1, 1, 1]}>
      <sphereGeometry args={[300, 24, 16]} />
    </mesh>
  )
}
