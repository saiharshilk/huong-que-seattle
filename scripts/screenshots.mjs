/** Full-page review screenshots at 375 / 768 / 1440 (+ the Vietnamese test string). Output: ./screenshots */
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'
const URL = process.env.SHOT_URL ?? 'http://localhost:5173/huong-que-seattle/'
const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const dir = process.env.SHOT_DIR ?? 'screenshots'
mkdirSync(dir, { recursive: true })
const widths = (process.env.SHOT_WIDTHS ?? '375,768,1440').split(',').map(Number)
const query = process.env.SHOT_QUERY ?? ''
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] })
for (const w of widths) {
  const page = await browser.newPage()
  const mobile = w < 768
  await page.setViewport({ width: w, height: mobile ? 812 : 900, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile })
  await page.goto(URL + query, { waitUntil: 'networkidle0' })
  // scroll through so lazy content + 3D loads
  const h = await page.evaluate(() => document.body.scrollHeight)
  for (let y = 0; y < h; y += 500) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y)
    await new Promise((r) => setTimeout(r, 450))
  }
  await new Promise((r) => setTimeout(r, 1500))
  await page.evaluate(() => window.scrollTo(0, 0))
  await new Promise((r) => setTimeout(r, 1500))
  await page.screenshot({ path: `${dir}/page-${w}${query ? '-' + query.replace(/\W/g, '') : ''}.png`, fullPage: true })
  console.log('✓', w)
  await page.close()
}
await browser.close()
