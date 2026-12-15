/**
 * Diacritics check: renders the Vietnamese test string in every site font at 375px and 1440px,
 * screenshots it, and asks Chrome (CSS.getPlatformFontsForNode) which font actually drew the
 * glyphs — any fallback font fails the test.
 */
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'
const URL = process.env.SHOT_URL ?? 'http://localhost:4173/huong-que-seattle/'
const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const TEST = 'Hủ Tiếu Nam Vang · Bò Kho · Bò Né · Phở · Bánh mì · Hương Quê'
const FAMILIES = [
  ['Be Vietnam Pro', 400, 'normal'],
  ['Be Vietnam Pro', 600, 'normal'],
  ['Playfair Display', 700, 'normal'],
  ['Playfair Display', 700, 'italic'],
  ['Patrick Hand', 400, 'normal'],
  ['Lobster', 400, 'normal'],
]
mkdirSync('screenshots', { recursive: true })
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true })
let failed = false
for (const w of [375, 1440]) {
  const page = await browser.newPage()
  await page.setViewport({ width: w, height: 900 })
  await page.goto(URL, { waitUntil: 'networkidle0' })
  await page.evaluate((TEST, FAMILIES, w) => {
    document.body.innerHTML = ''
    const wrap = document.createElement('div')
    wrap.style.cssText = 'padding:16px;background:#F7F3EA;color:#1F2422'
    FAMILIES.forEach(([f, wt, st], i) => {
      const p = document.createElement('p')
      p.id = 'f' + i
      p.lang = 'vi'
      p.textContent = TEST.replace(/·/g, '-') // the middle dot is punctuation; test the letters
      p.style.cssText = `font-family:'${f}';font-weight:${wt};font-style:${st};font-size:${w < 500 ? 22 : 34}px;line-height:1.5;margin:0 0 10px`
      const l = document.createElement('small')
      l.textContent = `${f} ${wt} ${st}`
      l.style.cssText = 'font:12px monospace;display:block;color:#45504D'
      wrap.append(l, p)
    })
    document.body.append(wrap)
  }, TEST, FAMILIES, w)
  await page.evaluate(() => document.fonts.ready)
  await new Promise((r) => setTimeout(r, 800))
  const cdp = await page.createCDPSession()
  await cdp.send('DOM.enable')
  await cdp.send('CSS.enable')
  const { root } = await cdp.send('DOM.getDocument')
  for (let i = 0; i < FAMILIES.length; i++) {
    const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: '#f' + i })
    const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId })
    const want = FAMILIES[i][0]
    const bad = fonts.filter((f) => !f.familyName.startsWith(want))
    console.log(`${w}px  ${want} ${FAMILIES[i][1]} ${FAMILIES[i][2]}: ` + fonts.map((f) => `${f.familyName} (${f.glyphCount} glyphs)`).join(', ') + (bad.length ? '  ✗ FALLBACK' : '  ✓'))
    if (bad.length) failed = true
  }
  await page.screenshot({ path: `screenshots/diacritics-${w}.png`, fullPage: true })
  await page.close()
}
await browser.close()
process.exit(failed ? 1 : 0)
