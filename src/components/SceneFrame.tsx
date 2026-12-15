import { Suspense, useEffect, useState, type ComponentType, type ReactNode } from 'react'
import { hasWebGL, isLiteDevice, usePrefersReducedMotion } from '../lib/capabilities'
import { useInView, useUserIdle } from '../lib/useInView'

const BASE = import.meta.env.BASE_URL

type Loader<P> = () => Promise<{ default: ComponentType<P> }>

/** One shared "the user did something" signal, used to delay heavy 3D on lite devices. */
let interacted = false
const waiters = new Set<() => void>()
function onFirstInteraction(cb: () => void) {
  if (interacted) return cb()
  waiters.add(cb)
  const fire = () => {
    interacted = true
    waiters.forEach((w) => w())
    waiters.clear()
    ;['pointerdown', 'touchstart', 'scroll', 'keydown', 'wheel'].forEach((e) => window.removeEventListener(e, fire))
  }
  ;['pointerdown', 'touchstart', 'scroll', 'keydown', 'wheel'].forEach((e) => window.addEventListener(e, fire, { once: true, passive: true }))
  return () => waiters.delete(cb)
}

export interface SceneCommonProps {
  active: boolean
  frozen: boolean
  lite: boolean
  onReady?: () => void
}

/**
 * Shows the pre-rendered WebP poster instantly, then lazy-loads the 3D scene after first paint
 * (desktop: when idle; lite devices: after the first interaction). Pauses offscreen, freezes when
 * the user is idle, and freezes completely under prefers-reduced-motion. No WebGL → poster only.
 */
export function SceneFrame<P extends SceneCommonProps>({
  poster,
  posterPortrait,
  label,
  load,
  sceneProps,
  className = '',
  eager = false,
  children,
  fallback,
}: {
  poster: string
  /** Optional portrait poster used when the frame is taller than wide (phones). */
  posterPortrait?: string
  label: string
  load: Loader<P>
  sceneProps: Omit<P, keyof SceneCommonProps>
  className?: string
  /** Hero: start loading without waiting to scroll near it. */
  eager?: boolean
  children?: ReactNode
  /** Extra layer for the no-WebGL case (e.g. a CSS fogged glass). */
  fallback?: ReactNode
}) {
  const [ref, near] = useInView<HTMLDivElement>({ rootMargin: '300px' })
  const [visible, setVisible] = useState(false)
  const [ready, setReady] = useState(false)
  const [go, setGo] = useState(false)
  const [Comp, setComp] = useState<ComponentType<P> | null>(null)
  const reduced = usePrefersReducedMotion()
  const idle = useUserIdle()
  // null = not checked yet (prerender / first hydration render)
  const [gl, setGl] = useState<boolean | null>(null)
  const [lite, setLite] = useState(false)
  useEffect(() => {
    setGl(hasWebGL())
    setLite(isLiteDevice())
  }, [])

  // Decide when we're allowed to start loading
  useEffect(() => {
    if (!gl) return
    let cancelled = false
    const start = () => !cancelled && setGo(true)
    if (lite) {
      // phones / low-power: wait for the first interaction, or a long idle after load
      const off = onFirstInteraction(start)
      const t = window.setTimeout(start, 9000)
      return () => {
        cancelled = true
        off?.()
        window.clearTimeout(t)
      }
    }
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback
    const kick = () => (ric ? ric(start, { timeout: 2500 }) : window.setTimeout(start, 600))
    if (document.readyState === 'complete') kick()
    else window.addEventListener('load', kick, { once: true })
    return () => {
      cancelled = true
    }
  }, [gl, lite])

  useEffect(() => {
    if (!go || !(near || eager) || Comp) return
    let alive = true
    load().then((m) => alive && setComp(() => m.default))
    return () => {
      alive = false
    }
  }, [go, near, eager, load, Comp])

  // visibility (for pausing) — tighter than "near"
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.01 })
    io.observe(el)
    return () => io.disconnect()
  }, [ref])

  const srcSet = `${BASE}posters/${poster}-800.webp 800w, ${BASE}posters/${poster}-1600.webp 1600w`
  const allProps = {
    ...(sceneProps as object),
    // render the first frames even offscreen (compiles shaders early), then pause when not visible
    active: (visible || !ready) && typeof document !== 'undefined' && !document.hidden,
    frozen: reduced || idle,
    lite,
    onReady: () => setReady(true),
  } as P

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`} role="img" aria-label={label}>
      <picture>
        {posterPortrait && <source media="(max-aspect-ratio: 1/1)" srcSet={`${BASE}posters/${posterPortrait}-800.webp`} type="image/webp" />}
        <img
          className="poster"
          src={`${BASE}posters/${poster}-800.webp`}
          srcSet={srcSet}
          sizes={eager ? '100vw' : '(min-width: 1024px) 40vw, 100vw'}
          alt=""
          decoding="async"
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : 'low'}
          width={1600}
          height={1000}
        />
      </picture>
      {gl === false && fallback}
      {Comp && (
        <div className={`canvas-fade ${ready ? 'is-ready' : ''}`} aria-hidden="true">
          <Suspense fallback={null}>
            <Comp {...allProps} />
          </Suspense>
        </div>
      )}
      {children}
    </div>
  )
}

