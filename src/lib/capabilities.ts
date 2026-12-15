import { useEffect, useState } from 'react'

let webglCache: boolean | null = null
export function hasWebGL(): boolean {
  if (webglCache !== null) return webglCache
  try {
    const c = document.createElement('canvas')
    webglCache = !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    webglCache = false
  }
  return webglCache
}

/** Lite mode: phones, low core counts, low memory or Save-Data. */
export function isLiteDevice(): boolean {
  if (typeof window === 'undefined') return true
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  const coarseNarrow = window.matchMedia('(pointer: coarse)').matches && window.innerWidth < 900
  const fewCores = (nav.hardwareConcurrency ?? 8) <= 4
  const lowMem = (nav.deviceMemory ?? 8) <= 4
  const saveData = !!nav.connection?.saveData
  return coarseNarrow || fewCores || lowMem || saveData
}

export function usePrefersReducedMotion(): boolean {
  // false on the first (hydration) render to match the prerendered HTML; CSS already handles
  // reduced motion before JS runs.
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduced(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

/** Poster mode: ?poster=hero|favorites|storefront|og renders a single scene full-viewport for `npm run posters`. */
export function posterMode(): string | null {
  try {
    return new URLSearchParams(window.location.search).get('poster')
  } catch {
    return null
  }
}
