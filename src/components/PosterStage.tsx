import { useState } from 'react'
import HeroScene from '../three/HeroScene'
import FavoritesScene from '../three/FavoritesScene'
import StorefrontScene from '../three/StorefrontScene'
import { Logo } from './Motifs'
import { business } from '../content/business'

/**
 * Used only by `npm run posters` (scripts/render-posters.mjs): renders one scene full-viewport so
 * headless Chrome can capture the static WebP posters and the OG image. Not linked from the site.
 */
export default function PosterStage({ which }: { which: string }) {
  const [ready, setReady] = useState(false)
  const scroll = { current: 0 }
  const tilt = { current: null }
  const onReady = () => {
    window.setTimeout(() => {
      setReady(true)
      document.title = 'poster-ready'
    }, 1500)
  }
  const common = { active: true, frozen: false, lite: false, poster: true, onReady }
  return (
    <div style={{ position: 'fixed', inset: 0, background: '#9FB2B9' }} data-ready={ready}>
      {(which === 'hero' || which === 'og') && <HeroScene {...common} scrollRef={scroll} tiltRef={tilt} />}
      {which === 'favorites' && <FavoritesScene {...common} dish="hu-tieu-nam-vang" />}
      {which === 'storefront' && (
        <StorefrontScene {...common} openLit={false} shopName={business.name} openLabel="Mở cửa · Open" />
      )}
      {which === 'og' && (
        <div
          aria-hidden="true"
          style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(247,243,234,.9) 0%, rgba(247,243,234,.6) 42%, rgba(247,243,234,0) 65%)', zIndex: -0, pointerEvents: 'none' }}
        />
      )}
      {which === 'og' && (
        <div
          style={{
            position: 'absolute',
            left: 56,
            top: 0,
            bottom: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 14,
            fontFamily: "'Playfair Display', serif",
          }}
        >
          <Logo size={150} />
          <div lang="vi" style={{ fontSize: 92, fontStyle: 'italic', fontWeight: 700, color: '#2F6F5E', lineHeight: 1.15, textShadow: '0 2px 0 rgba(255,253,247,.7)' }}>
            {business.nameDiacritics}
          </div>
          <div style={{ fontSize: 38, fontWeight: 700, color: '#1F2422' }}>{business.name}</div>
          <div style={{ fontFamily: "'Be Vietnam Pro', sans-serif", fontSize: 26, color: '#1F2422' }}>
            Hủ tiếu Nam Vang · Bò kho · Bánh mì — MLK Jr Way S, Seattle
          </div>
        </div>
      )}
    </div>
  )
}
