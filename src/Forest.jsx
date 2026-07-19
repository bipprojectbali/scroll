import Terrain from './Terrain.jsx'
import Trees from './Trees.jsx'
import GroundCover from './GroundCover.jsx'

// Orkestrasi hutan low-poly: terrain bergelombang + pohon flat-shaded + rumput.
// Menggantikan hutan voxel Minecraft dengan gaya low-poly stylized.

export default function Forest() {
  return (
    <group>
      <Terrain />
      <Trees count={72} seed={7} />
      <GroundCover count={950} seed={13} />
    </group>
  )
}
