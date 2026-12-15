/** Injects the server-rendered app into dist/index.html, then removes the SSR bundle. */
import { readFileSync, writeFileSync, rmSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const ssrDir = join(root, 'dist-ssr')
const { render } = await import(pathToFileURL(join(ssrDir, 'entry-server.js')).href)
const htmlPath = join(root, 'dist', 'index.html')
const html = readFileSync(htmlPath, 'utf8')
const app = render()
if (!html.includes('<div id="root"></div>')) throw new Error('root placeholder not found')
let out = html.replace('<div id="root"></div>', `<div id="root">${app}</div>`)

// The prerendered HTML is complete and readable without JS (links, tel:, directions all work).
// Hydration JS is therefore loaded after the window 'load' event — or immediately on the first
// pointer/keyboard interaction — so it never competes with first paint on slow phones.
const m = out.match(/<script type="module" crossorigin src="([^"]+)"><\/script>/)
if (!m) throw new Error('entry script not found')
const loader = `<script>(function(){var d=false;function go(){if(d)return;d=true;var e=document.createElement('script');e.type='module';e.crossOrigin='';e.src=${JSON.stringify(m[1])};document.head.appendChild(e)}if(document.readyState==='complete')setTimeout(go,0);else addEventListener('load',function(){setTimeout(go,0)});['pointerdown','keydown','touchstart'].forEach(function(t){addEventListener(t,go,{once:true,passive:true})})})();</script>`
out = out.replace(m[0], loader)
writeFileSync(htmlPath, out)
rmSync(ssrDir, { recursive: true, force: true })
console.log(`prerendered ${Math.round(app.length / 1024)} KB of HTML into dist/index.html`)
