import { renderToString } from 'react-dom/server'
import App from './App'

/** Build-time prerender (scripts/prerender.mjs) so the page paints before any JS runs. */
export function render(): string {
  return renderToString(<App />)
}
