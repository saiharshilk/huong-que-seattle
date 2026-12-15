/** Checks reduced-motion and no-WebGL fallbacks against the built site (npm run preview). */
import puppeteer from 'puppeteer-core'
const URL = process.env.SHOT_URL ?? 'http://localhost:4173/huong-que-seattle/'
const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

async function run(name, args, setup) {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: true, args })
  const p = await b.newPage()
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await p.setViewport({ width: 1280, height: 800 })
  if (setup) await setup(p)
  await p.goto(URL, { waitUntil: 'networkidle0' })
  await p.mouse.move(400, 400)
  await new Promise((r) => setTimeout(r, 4000))
  const info = await p.evaluate(() => ({
    canvases: document.querySelectorAll('canvas').length,
    heroPosterLoaded: (() => { const i = document.querySelector('#top img.poster'); return !!i && i.complete && i.naturalWidth > 0 })(),
    fogFallback: !!document.querySelector('#top .fog-glass .droplets'),
    dropletAnim: (() => { const i = document.querySelector('.droplets i'); return i ? getComputedStyle(i).animationName : null })(),
    wipeAnim: getComputedStyle(document.querySelector('.wipe-reveal')).animationName,
  }))
  // in reduced motion the hero canvas must not change between frames
  let frozen = null
  if (info.canvases) {
    const shot = async () => (await p.screenshot({ clip: { x: 700, y: 200, width: 400, height: 300 }, encoding: 'base64' }))
    const a = await shot()
    await new Promise((r) => setTimeout(r, 1500))
    const c = await shot()
    frozen = a === c
  }
  console.log(name, JSON.stringify({ ...info, canvasStatic: frozen, errors }))
  await b.close()
}
await run('default      ', ['--use-angle=metal', '--ignore-gpu-blocklist'])
await run('reduced-motion', ['--use-angle=metal', '--ignore-gpu-blocklist'], (p) => p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]))
await run('no-webgl      ', ['--disable-webgl', '--disable-3d-apis'])
