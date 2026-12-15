/**
 * Renders the static WebP posters for every 3D scene + the Open Graph image + apple-touch-icon,
 * using your local Google Chrome (puppeteer-core) against a running `npm run dev` server.
 *
 *   npm run dev            # in one terminal
 *   npm run posters        # in another  (POSTER_URL overrides the dev URL)
 */
import puppeteer from 'puppeteer-core'
import { execFileSync } from 'node:child_process'
import { mkdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const BASE = process.env.POSTER_URL ?? 'http://localhost:5173/huong-que-seattle/'
const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const out = join(root, 'public', 'posters')
const tmp = join(tmpdir(), 'hq-posters')
mkdirSync(out, { recursive: true })
mkdirSync(tmp, { recursive: true })

const jobs = [
  { which: 'hero', w: 1600, h: 1000 },
  { which: 'hero-mobile', scene: 'hero', w: 430, h: 860, dpr: 2 },
  { which: 'favorites', w: 1600, h: 1200 },
  { which: 'storefront', w: 1600, h: 1000 },
  { which: 'og', w: 1200, h: 630 },
]

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'],
})
try {
  for (const j of jobs) {
    const page = await browser.newPage()
    await page.setViewport({ width: j.w, height: j.h, deviceScaleFactor: j.dpr ?? 1 })
    await page.goto(`${BASE}?poster=${j.scene ?? j.which}`, { waitUntil: 'networkidle0' })
    await page.waitForFunction(() => document.title === 'poster-ready', { timeout: 60000 })
    const png = join(tmp, `${j.which}.png`)
    await page.screenshot({ path: png })
    await page.close()
    if (j.which === 'og') {
      execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '82', png, '--out', join(root, 'public', 'og-image.jpg')])
    } else if (j.which === 'hero-mobile') {
      execFileSync('cwebp', ['-quiet', '-q', '70', '-resize', '800', '0', png, '-o', join(out, 'hero-mobile-800.webp')])
    } else {
      execFileSync('cwebp', ['-quiet', '-q', '76', png, '-o', join(out, `${j.which}-1600.webp`)])
      execFileSync('cwebp', ['-quiet', '-q', '70', '-resize', '800', '0', png, '-o', join(out, `${j.which}-800.webp`)])
    }
    console.log('✓', j.which)
  }
  // apple-touch-icon from the favicon
  const page = await browser.newPage()
  await page.setViewport({ width: 180, height: 180 })
  await page.goto(`${BASE}favicon.svg`)
  await page.screenshot({ path: join(root, 'public', 'apple-touch-icon.png') })
  console.log('✓ apple-touch-icon')
} finally {
  await browser.close()
}
if (!existsSync(join(out, 'hero-800.webp'))) process.exit(1)
