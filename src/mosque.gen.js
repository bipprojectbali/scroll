// Generator masjid agung bergaya blok (voxel). Nol aset, prosedural.
// Menghasilkan daftar blok per material: stone (putih), dome, gold, glass.
// Koordinat lokal; caller menempatkan seluruh grup di ujung jalur terbang.

// Kubah voxel: shell hemisphere (kulit saja, biar ringan) di atas cincin drum.
function dome(cx, cy, cz, radius, out, mat = 'dome') {
  const r = radius
  for (let x = -r; x <= r; x++) {
    for (let z = -r; z <= r; z++) {
      for (let y = 0; y <= r; y++) {
        const d = Math.sqrt(x * x + y * y + z * z)
        // shell: hanya kulit permukaan hemisphere
        if (d <= r && d > r - 1.05) {
          out[mat].push({ x: cx + x, y: cy + y, z: cz + z })
        }
      }
    }
  }
  // finial emas di puncak + bulan sabit sederhana
  out.gold.push({ x: cx, y: cy + r + 1, z: cz })
  out.gold.push({ x: cx, y: cy + r + 2, z: cz })
}

// Kotak berongga (dinding) — hanya sisi luar, hemat blok. Menyisakan sisi tertentu.
function hollowBox(x0, y0, z0, w, h, d, out, mat = 'stone') {
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) {
      for (let z = 0; z < d; z++) {
        const edge =
          x === 0 || x === w - 1 || z === 0 || z === d - 1
        if (!edge) continue
        out[mat].push({ x: x0 + x, y: y0 + y, z: z0 + z })
      }
    }
  }
}

// Menara tinggi: batang persegi + balkon + kubah kecil + finial emas.
function minaret(cx, cz, height, out) {
  for (let y = 0; y < height; y++) {
    // batang 3×3 berongga
    for (let x = -1; x <= 1; x++) {
      for (let z = -1; z <= 1; z++) {
        if (x === 0 && z === 0) continue // rongga tengah
        out.stone.push({ x: cx + x, y, z: cz + z })
      }
    }
    // pita emas tiap 8 blok
    if (y % 8 === 7) {
      for (let x = -1; x <= 1; x++)
        for (let z = -1; z <= 1; z++) out.gold.push({ x: cx + x, y, z: cz + z })
    }
  }
  // atap kerucut kecil + finial
  for (let y = 0; y < 3; y++) {
    const s = 1 - y * 0.4
    if (s > 0) out.stone.push({ x: cx, y: height + y, z: cz })
  }
  out.gold.push({ x: cx, y: height + 3, z: cz })
  out.gold.push({ x: cx, y: height + 4, z: cz })
}

// Deret jendela lengkung (kaca) di sepanjang dinding depan.
function windowRow(x0, y0, z, count, gap, out) {
  for (let i = 0; i < count; i++) {
    const x = x0 + i * gap
    for (let y = 0; y < 3; y++) {
      out.glass.push({ x, y: y0 + y, z })
      out.glass.push({ x: x + 1, y: y0 + y, z })
    }
  }
}

export function makeMosque() {
  const out = { stone: [], dome: [], gold: [], glass: [] }

  // Podium/dasar
  for (let x = -20; x <= 20; x++) {
    for (let z = -16; z <= 16; z++) {
      out.stone.push({ x, y: 0, z })
    }
  }

  // Bangunan utama (prayer hall) — kotak berongga besar
  hollowBox(-16, 1, -12, 33, 16, 25, out, 'stone')

  // Drum + kubah utama besar di tengah
  const mainR = 10
  for (let y = 17; y < 20; y++) {
    // drum silinder tempat kubah bertumpu
    for (let a = 0; a < 360; a += 6) {
      const rad = (a * Math.PI) / 180
      const x = Math.round(Math.cos(rad) * mainR)
      const z = Math.round(Math.sin(rad) * mainR)
      out.stone.push({ x, y, z })
    }
  }
  dome(0, 20, 0, mainR, out, 'dome')

  // Kubah-kubah sekunder mengelilingi (bertingkat lebih rendah)
  const semi = [
    [-11, -8], [11, -8], [-11, 8], [11, 8],
    [0, -11], [0, 11],
  ]
  for (const [sx, sz] of semi) dome(sx, 15, sz, 4, out, 'dome')

  // 4 menara di sudut
  const towers = [
    [-19, -15], [19, -15], [-19, 15], [19, 15],
  ]
  for (const [tx, tz] of towers) minaret(tx, tz, 34, out)

  // Fasad depan (menghadap +z, arah datang kamera): gerbang lengkung + jendela
  // Gerbang tinggi di tengah
  for (let x = -3; x <= 3; x++) {
    for (let y = 1; y <= 9; y++) {
      // lengkung: kikis sudut atas
      if (y > 7 && Math.abs(x) > 1) continue
      out.glass.push({ x, y, z: 13 })
    }
  }
  windowRow(-14, 3, 13, 3, 4, out)
  windowRow(8, 3, 13, 3, 4, out)

  return out
}
