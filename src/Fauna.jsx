import { useMemo } from 'react'
import Deer from './Deer.jsx'
import Butterfly from './Butterfly.jsx'
import { makeButterflies, makeDeer } from './fauna.gen.js'

// Orkestrasi makhluk hidup di scene. Kupu-kupu kini model detail (badan +
// 4 sayap mengepak), jadi jumlahnya lebih sedikit tapi jauh lebih hidup.

export default function Fauna() {
  const butterflies = useMemo(() => makeButterflies(20), [])
  const deer = useMemo(() => makeDeer(5), [])
  return (
    <>
      {butterflies.map((b, i) => (
        <Butterfly key={i} data={b} />
      ))}
      {deer.map((d, i) => (
        <Deer key={i} data={d} />
      ))}
    </>
  )
}
