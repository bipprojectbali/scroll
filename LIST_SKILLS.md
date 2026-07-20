# Daftar Skill Claude Code untuk Project Ini

Dokumentasi skill/plugin Claude Code yang relevan dengan **scroll-forest**
(stack: React Three Fiber + Three.js, low-poly stylized, scroll-driven).

Semua skill di bawah berasal dari dua marketplace:
- `claude-plugins-official` — resmi Anthropic (`anthropics/claude-plugins-official`)
- `claude-design-skillstack` — pihak ketiga (`freshtechbro/claudedesignskills`)

> ⚠️ **Keamanan:** skill bisa mengeksekusi kode. Skill dari marketplace pihak
> ketiga wajib direview isi `SKILL.md`-nya sebelum dipasang. Skill resmi
> Anthropic relatif tepercaya.

---

## ✅ Sudah Terpasang

| Skill | Sumber | Isi |
|-------|--------|-----|
| **core-3d-animation** (bundle) | design-skillstack | Three.js, R3F, GSAP, Motion, Babylon — 5 skill inti |
| **frontend-design** | resmi Anthropic | Rasa desain, motion deliberate, hindari tampilan generik |

Bundle `core-3d-animation` sudah mencakup 5 skill inti berikut (aktif):
`react-three-fiber`, `threejs-webgl`, `gsap-scrolltrigger`, `motion-framer`,
`babylonjs-engine`.

---

## 🎯 Sangat Relevan — Layak Dipasang

| Skill | Kenapa relevan untuk project ini |
|-------|----------------------------------|
| **web3d-integration-patterns** | Meta-skill: pola menggabungkan Three.js + GSAP + R3F + scroll — persis arsitektur project ini |
| **blender-web-pipeline** | Untuk impor model low-poly dari Blender (mis. rusa/pohon custom) |
| **locomotive-scroll** | Smooth scrolling — bisa memperhalus scroll-drive (alternatif damping drei) |
| **lightweight-3d-effects** | Efek 3D ringan/micro-interaction — cocok filosofi "nol aset berbayar" |

---

## 🟡 Mungkin Berguna Nanti

| Skill | Kapan |
|-------|-------|
| **substance-3d-texturing** | Jika pindah dari prosedural ke tekstur pro (saat ini sengaja dihindari) |
| **modern-web-design** | Prinsip & tren desain web umum |
| **meta-skills** (bundle) | Pola integrasi + panduan desain modern |
| **playcanvas-engine** | Engine 3D alternatif (tidak perlu, sudah pakai R3F) |
| **spline-interactive** | Editor 3D visual berbasis browser |
| **animation-components** (bundle) | React Spring + Magic UI + koleksi komponen animasi |

---

## ❌ Tidak Relevan untuk Project Ini

Skill berikut untuk kebutuhan lain (VR/AR, 2D, animasi DOM/vektor, transisi
halaman) — tidak dipakai di scene 3D scroll-driven ini:

`aframe-webxr` (VR/AR), `pixijs-2d` (2D), `barba-js` (page transition),
`lottie-animations`, `rive-interactive`, `animejs` (animasi DOM/vektor),
`react-spring-physics`, `scroll-reveal-libraries`, `authoring-motion`,
`extended-3d-scroll`, `animated-component-libraries`.

---

## Cara Pasang

```bash
# Tambah marketplace (sekali saja — sudah terpasang di sesi ini)
claude plugin marketplace add anthropics/claude-plugins-official
claude plugin marketplace add freshtechbro/claudedesignskills

# Pasang skill individual
claude plugin install web3d-integration-patterns

# Lihat yang terpasang
claude plugin list
```

## Rekomendasi

Untuk project ini, skill yang paling menambah nilai di luar yang sudah terpasang
adalah **`web3d-integration-patterns`** (pola R3F + scroll + GSAP). Sisanya sudah
tercakup bundle `core-3d-animation`.

Skrip generator Python bawaan design-skillstack (mis. `component_generator.py`)
**jangan dijalankan** — pakai skill sebagai referensi pola saja, biar Claude yang
menulis kodenya (risiko eksekusi pihak ketiga = nol).
