import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
// Fonts: latin + vietnamese subsets only, self-hosted (src/theme/fonts.css).
import './index.css'
import App from './App'

const rootEl = document.getElementById('root')!
const tree = (
  <StrictMode>
    <App />
  </StrictMode>
)
// Production HTML is prerendered (scripts/prerender.mjs) → hydrate; dev / poster mode → render.
if (rootEl.firstElementChild && !new URLSearchParams(location.search).has('poster')) hydrateRoot(rootEl, tree)
else createRoot(rootEl).render(tree)
