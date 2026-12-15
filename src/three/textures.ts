import * as THREE from 'three'

const COBALT = '#2B5BA8'
const COBALT_DEEP = '#1E4486'
const GLAZE = '#F6F7F4'

function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')!] as const
}

/**
 * Painted blue-and-white glaze for a lathe bowl. `bands` gives the v-coordinates (0 = first
 * profile point, 1 = last) of the outer rim, the inner rim and the foot, so the painting lines up
 * with the geometry. Original pattern: double rim bands, a wave band and a lotus-petal band.
 */
export function makeBowlTexture(bands: { outerRim: number; innerRim: number; foot: number }, variant: 'wave' | 'lotus' = 'wave') {
  const W = 1024
  const H = 512
  const [c, g] = canvas(W, H)
  const y = (v: number) => (1 - v) * H
  g.fillStyle = GLAZE
  g.fillRect(0, 0, W, H)

  // slight glaze variation
  for (let i = 0; i < 400; i++) {
    g.fillStyle = `rgba(200,210,220,${Math.random() * 0.05})`
    g.fillRect(Math.random() * W, Math.random() * H, 30, 2)
  }

  const band = (v0: number, v1: number, color = COBALT) => {
    g.fillStyle = color
    const a = y(v1)
    const b = y(v0)
    g.fillRect(0, Math.min(a, b), W, Math.abs(b - a))
  }
  const R = bands.outerRim
  // outer rim: thick band + thin band
  band(R - 0.035, R + 0.004, COBALT_DEEP)
  band(R - 0.06, R - 0.052)
  // inner rim: thin double band
  band(bands.innerRim + 0.004, bands.innerRim + 0.016, COBALT_DEEP)
  band(bands.innerRim + 0.03, bands.innerRim + 0.036)

  // wave band (outer, below the rim)
  const waveTop = y(R - 0.08)
  const waveBot = y(R - 0.2)
  const reps = 16
  g.strokeStyle = COBALT
  g.lineWidth = 5
  g.lineCap = 'round'
  if (variant === 'wave') {
    for (let row = 0; row < 2; row++) {
      g.beginPath()
      const yy = waveTop + (waveBot - waveTop) * (0.35 + row * 0.35)
      for (let x = 0; x <= W; x += 4) {
        const t = (x / W) * reps * Math.PI * 2 + row * Math.PI
        const yv = yy + Math.sin(t) * 10
        if (x === 0) g.moveTo(x, yv)
        else g.lineTo(x, yv)
      }
      g.stroke()
    }
    // curls on wave crests
    for (let i = 0; i < reps; i++) {
      const cx = ((i + 0.25) / reps) * W
      g.beginPath()
      g.arc(cx, waveTop + (waveBot - waveTop) * 0.25, 7, Math.PI, Math.PI * 2.6)
      g.stroke()
    }
  }

  // lotus petal band near the foot
  const lTop = y(bands.foot + 0.16)
  const lBot = y(bands.foot + 0.03)
  const petals = 20
  for (let i = 0; i < petals; i++) {
    const cx = ((i + 0.5) / petals) * W
    const w = W / petals / 2 - 4
    g.beginPath()
    g.moveTo(cx - w, lBot)
    g.quadraticCurveTo(cx - w, lTop + 6, cx, lTop)
    g.quadraticCurveTo(cx + w, lTop + 6, cx + w, lBot)
    g.closePath()
    g.fillStyle = 'rgba(43,91,168,0.22)'
    g.fill()
    g.lineWidth = 3
    g.strokeStyle = COBALT
    g.stroke()
    g.beginPath()
    g.moveTo(cx, lBot - 4)
    g.lineTo(cx, lTop + 14)
    g.lineWidth = 2
    g.stroke()
  }
  band(bands.foot - 0.01, bands.foot + 0.02, COBALT_DEEP)

  // inner bottom: a small painted rosette in the well
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.anisotropy = 4
  return tex
}

/** Soft round sprite used for steam. */
export function makeSoftSprite(size = 128) {
  const [c, g] = canvas(size, size)
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  grd.addColorStop(0, 'rgba(255,255,255,1)')
  grd.addColorStop(0.4, 'rgba(255,255,255,0.45)')
  grd.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(c)
  return tex
}

/** Loads one of our gạch bông SVG tiles into a repeating texture. */
export function makeTileTexture(svgUrl: string, repeat: number, onLoad?: () => void) {
  const [c, g] = canvas(256, 256)
  g.fillStyle = '#F7F3EA'
  g.fillRect(0, 0, 256, 256)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeat, repeat)
  tex.anisotropy = 8
  const img = new Image()
  img.onload = () => {
    g.drawImage(img, 0, 0, 256, 256)
    // a touch of wear
    for (let i = 0; i < 200; i++) {
      g.fillStyle = `rgba(31,36,34,${Math.random() * 0.05})`
      g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2)
    }
    tex.needsUpdate = true
    onLoad?.()
  }
  img.src = svgUrl
  return tex
}

/** Paints text onto a transparent canvas — for the window sign and the open sign. */
export async function makeTextTexture(
  lines: { text: string; font: string; color: string; y: number }[],
  w: number,
  h: number,
  bg?: string,
) {
  try {
    await Promise.all(lines.map((l) => document.fonts.load(l.font, l.text)))
  } catch {
    /* fall back to whatever font is available */
  }
  const [c, g] = canvas(w, h)
  if (bg) {
    g.fillStyle = bg
    g.fillRect(0, 0, w, h)
  }
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (const l of lines) {
    g.font = l.font
    g.fillStyle = l.color
    g.fillText(l.text, w / 2, l.y)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

/**
 * Mobile / low-power rain: a droplet texture painted ONCE on a 2D canvas, then simply scrolled in a
 * loop by a tiny shader — no per-frame raymarching.
 */
export function makeLiteRainTextures() {
  const [c, g] = canvas(512, 512)
  g.clearRect(0, 0, 512, 512)
  // static beads
  for (let i = 0; i < 260; i++) {
    const x = Math.random() * 512
    const y = Math.random() * 512
    const r = 1 + Math.random() * 3.5
    const grd = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r)
    grd.addColorStop(0, 'rgba(255,255,255,0.95)')
    grd.addColorStop(0.6, 'rgba(210,225,235,0.55)')
    grd.addColorStop(1, 'rgba(60,80,90,0.25)')
    g.fillStyle = grd
    g.beginPath()
    g.arc(x, y, r, 0, Math.PI * 2)
    g.fill()
  }
  const beads = new THREE.CanvasTexture(c)
  beads.wrapS = beads.wrapT = THREE.RepeatWrapping

  const [c2, g2] = canvas(256, 512)
  for (let i = 0; i < 22; i++) {
    const x = Math.random() * 256
    const y = Math.random() * 512
    const len = 40 + Math.random() * 120
    const grd = g2.createLinearGradient(x, y - len, x, y)
    grd.addColorStop(0, 'rgba(255,255,255,0)')
    grd.addColorStop(1, 'rgba(255,255,255,0.7)')
    g2.strokeStyle = grd
    g2.lineWidth = 1.5 + Math.random() * 1.5
    g2.beginPath()
    g2.moveTo(x, y - len)
    g2.lineTo(x + (Math.random() - 0.5) * 6, y)
    g2.stroke()
    g2.fillStyle = 'rgba(255,255,255,0.9)'
    g2.beginPath()
    g2.arc(x, y, 3, 0, Math.PI * 2)
    g2.fill()
  }
  const streaks = new THREE.CanvasTexture(c2)
  streaks.wrapS = streaks.wrapT = THREE.RepeatWrapping
  return { beads, streaks }
}
