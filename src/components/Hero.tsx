import { useCallback, useEffect, useRef, useState } from 'react'
import { business } from '../content/business'
import type { I18nKey } from '../content/i18n'
import { useLang } from '../lib/lang'
import { hasWebGL, usePrefersReducedMotion } from '../lib/capabilities'
import { SceneFrame } from './SceneFrame'
import type { HeroSceneProps } from '../three/HeroScene'
import { Droplets, HandIcon, PhoneIcon, PinIcon } from './Motifs'
import { OpenBadge, RatingBadge } from './Shared'
import { i18n } from '../content/i18n'

const loadHero = () => import('../three/HeroScene')

type DOE = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<'granted' | 'denied'> }

export function Hero() {
  const { t, lang } = useLang()
  const sectionRef = useRef<HTMLElement>(null)
  const scrollRef = useRef(0)
  const tiltRef = useRef<{ x: number; y: number } | null>(null)
  const [hover, setHover] = useState<{ k: string; x: number; y: number } | null>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const reduced = usePrefersReducedMotion()
  const [needsTiltPermission, setNeedsTiltPermission] = useState(false)
  const [coarse, setCoarse] = useState(false)

  // scroll progress across the hero (0 → 1) drives steam + camera tilt
  useEffect(() => {
    const on = () => {
      const el = sectionRef.current
      if (!el) return
      const r = el.getBoundingClientRect()
      scrollRef.current = Math.min(1, Math.max(0, -r.top / (r.height * 0.85)))
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  // device tilt on phones
  const startTilt = useCallback(() => {
    const on = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return
      tiltRef.current = { x: e.gamma / 30, y: (e.beta - 45) / 40 }
    }
    window.addEventListener('deviceorientation', on)
    return () => window.removeEventListener('deviceorientation', on)
  }, [])
  useEffect(() => {
    const isCoarse = window.matchMedia('(pointer: coarse)').matches
    setCoarse(isCoarse)
    if (!isCoarse || reduced || !hasWebGL() || typeof DeviceOrientationEvent === 'undefined') return
    const D = DeviceOrientationEvent as DOE
    if (typeof D.requestPermission === 'function') {
      setNeedsTiltPermission(true) // iOS: needs a tap
      return
    }
    return startTilt()
  }, [reduced, startTilt])

  const askTilt = async () => {
    try {
      const res = await (DeviceOrientationEvent as DOE).requestPermission?.()
      if (res === 'granted') startTilt()
    } catch {
      /* ignore */
    }
    setNeedsTiltPermission(false)
  }

  const onHover = useCallback((k: string | null) => {
    setHover(k ? { k, x: pointer.current.x, y: pointer.current.y } : null)
  }, [])

  const hoverLabel = hover ? i18n[hover.k as I18nKey] : null

  return (
    <section
      id="top"
      ref={sectionRef}
      aria-labelledby="hero-title"
      className="relative -mt-[68px] flex min-h-[100svh] flex-col overflow-hidden bg-[#9FB2B9]"
      onPointerMove={(e) => {
        pointer.current = { x: e.clientX, y: e.clientY }
        if (hover) setHover({ ...hover, x: e.clientX, y: e.clientY })
      }}
    >
      <SceneFrame<HeroSceneProps>
        poster="hero"
        posterPortrait="hero-mobile"
        label={t('heroCanvasLabel')}
        load={loadHero}
        eager
        className="!absolute inset-0"
        sceneProps={{ eventSource: sectionRef, scrollRef, tiltRef, onHover }}
        fallback={<div className="fog-glass absolute inset-0 !bg-white/30" aria-hidden="true"><Droplets n={4} /></div>}
      />
      {/* legibility veil */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(247,243,234,.9)_0%,rgba(247,243,234,.55)_38%,rgba(247,243,234,0)_62%)] md:bg-[linear-gradient(90deg,rgba(247,243,234,.88)_0%,rgba(247,243,234,.55)_40%,rgba(247,243,234,0)_62%)]"
      />

      <div className="pointer-events-none relative mx-auto flex w-full max-w-[var(--content-max)] flex-1 flex-col px-4 pt-[96px] pb-10 sm:px-6 md:justify-center md:pt-28">
        <div className="pointer-events-auto max-w-xl">
          <p lang="vi" aria-hidden="true" className="wipe-reveal font-display text-[length:var(--step-display)] leading-[var(--lh-display)] font-bold text-jade italic drop-shadow-[0_2px_0_rgba(255,253,247,.6)]">
            {business.nameDiacritics}
          </p>
          <h1 id="hero-title" className="mt-1 font-display text-[clamp(1.5rem,4vw,2.25rem)] leading-tight font-bold text-ink">
            {business.name}
          </h1>
          <p lang={lang} className="mt-3 text-lg font-medium text-ink md:text-xl">
            {t('heroLine')}
          </p>
          <p lang={lang} className="mt-2 text-[0.95rem] text-ink-soft">
            {t('heroSub')}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a className="btn btn-primary" href={business.directionsUrl} target="_blank" rel="noopener noreferrer">
              <PinIcon /> {t('getDirections')}
              <span className="sr-only"> {t('opensInNewTab')}</span>
            </a>
            <a className="btn btn-secondary" href={business.phone.tel}>
              <PhoneIcon /> {t('callNumber')}
            </a>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <RatingBadge />
            <OpenBadge />
          </div>
        </div>
      </div>

      {/* bottom-right hint / tilt permission */}
      <div className="pointer-events-none relative mx-auto mb-4 flex w-full max-w-[var(--content-max)] justify-end px-4 sm:px-6">
        {needsTiltPermission ? (
          <button type="button" onClick={askTilt} className="btn btn-secondary pointer-events-auto !min-h-11 !py-2 text-sm">
            {t('heroTiltButton')}
          </button>
        ) : (
          !reduced && (
            <span aria-hidden="true" className="fog-glass hidden items-center gap-2 rounded-full px-3 py-1.5 text-sm text-ink-soft md:inline-flex">
              <HandIcon /> {coarse ? null : t('heroWipeHint')}
            </span>
          )
        )}
      </div>

      {hoverLabel && hover && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-30 rounded-full bg-ink/85 px-3 py-1 text-sm whitespace-nowrap text-rice shadow-lg"
          style={{ left: hover.x + 14, top: hover.y + 14 }}
        >
          <span lang="vi">{hoverLabel.vi}</span> · <span lang="en">{hoverLabel.en}</span>
        </div>
      )}
    </section>
  )
}
