import { m } from 'motion/react'
import { useEffect, useState } from 'react'
import { business, type FavoriteId } from '../content/business'
import type { I18nKey } from '../content/i18n'
import { useLang } from '../lib/lang'
import { usePrefersReducedMotion } from '../lib/capabilities'
import { SceneFrame } from './SceneFrame'
import type { FavoritesSceneProps } from '../three/FavoritesScene'
import { BiHeading, Rise } from './Shared'
import { BowlIcon, TileBand } from './Motifs'

const loadFavorites = () => import('../three/FavoritesScene')

const keyOf = (id: FavoriteId, prefix: 'dish' | 'say' | 'dishEn') => `${prefix}_${id.replace(/-/g, '_')}` as I18nKey

export function Favorites() {
  const { t, lang } = useLang()
  const [active, setActive] = useState<FavoriteId>('hu-tieu-nam-vang')
  const [touched, setTouched] = useState(false)
  const reduced = usePrefersReducedMotion()

  // gently cycle the tray until the visitor picks a dish
  useEffect(() => {
    if (touched || reduced) return
    const id = window.setInterval(() => {
      setActive((cur) => {
        const ids = business.favorites.map((f) => f.id)
        return ids[(ids.indexOf(cur) + 1) % ids.length]
      })
    }, 6000)
    return () => window.clearInterval(id)
  }, [touched, reduced])

  const pick = (id: FavoriteId) => {
    setTouched(true)
    setActive(id)
  }
  const activeName = business.favorites.find((f) => f.id === active)?.nameVi

  return (
    <section id="favorites" aria-labelledby="favorites-title" className="relative scroll-mt-20 py-16 md:py-24">
      <div className="mx-auto max-w-[var(--content-max)] px-4 sm:px-6">
        <Rise>
          <BiHeading k="favoritesTitle" id="favorites-title" />
          <p lang={lang} className="mt-3 max-w-2xl text-ink-soft">
            {t('favoritesIntro')}
          </p>
        </Rise>

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start">
          <div className="lg:sticky lg:top-24">
            <SceneFrame<FavoritesSceneProps>
              poster="favorites"
              label={`${t('favoritesCanvasLabel')} ${activeName ?? ''}`}
              load={loadFavorites}
              sceneProps={{ dish: active }}
              className="aspect-[4/3] w-full rounded-[var(--radius-card)] border-[1.5px] border-porcelain bg-rice shadow-[var(--shadow-card)]"
            />
            <p className="mt-3 flex items-center justify-between gap-3 text-sm text-ink-soft">
              <span>
                <span lang="vi" className="font-semibold text-ink">{activeName}</span>
              </span>
              <span lang={lang}>{t('illustrationNote')}</span>
            </p>
          </div>

          <ul className="grid gap-4 sm:grid-cols-2">
            {business.favorites.map((f, i) => {
              const isActive = f.id === active
              return (
                <Rise as="li" key={f.id} delay={i * 60} className={f.mostMentioned ? 'sm:col-span-2' : ''}>
                  <m.article
                    whileHover={reduced ? undefined : { y: -4 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 26 }}
                    className={`card h-full p-5 transition-shadow ${isActive ? 'shadow-[var(--shadow-lift)] ring-2 ring-porcelain/60' : ''}`}
                    onMouseEnter={() => pick(f.id)}
                  >
                    <div className="flex gap-4">
                      <div
                        className="grid h-20 w-20 shrink-0 place-items-center rounded-lg bg-mint-wall/35 text-center text-[0.7rem] leading-tight text-ink-soft"
                        aria-hidden="true"
                      >
                        <span className="flex flex-col items-center gap-0.5">
                          <BowlIcon className="h-9 w-9 text-jade" />
                          <span lang={lang}>{t('photoSoon')}</span>
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        {f.mostMentioned && (
                          <p lang={lang} className="mb-1 inline-block rounded-full bg-chili px-2.5 py-0.5 text-xs font-semibold tracking-wide text-rice">
                            {t('mostMentioned')}
                          </p>
                        )}
                        <h3 lang="vi" className="font-display text-[length:var(--step-h2)] leading-[1.3] font-bold text-ink">
                          {f.nameVi}
                        </h3>
                        <p className="text-sm text-ink-soft">
                          <span lang={lang}>{t('howToSay')}:</span>{' '}
                          <span className="italic">“{t(keyOf(f.id, 'say'))}”</span>
                        </p>
                      </div>
                    </div>
                    {lang === 'en' && <p className="mt-3 font-semibold text-jade">{t(keyOf(f.id, 'dishEn'))}</p>}
                    <p lang={lang} className="mt-1.5 text-[0.98rem] text-ink">
                      {t(keyOf(f.id, 'dish'))}
                    </p>
                    <button
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => pick(f.id)}
                      className={`mt-3 min-h-11 rounded-full px-4 text-sm font-semibold transition-colors ${isActive ? 'bg-porcelain text-rice' : 'text-porcelain shadow-[inset_0_0_0_1.5px_var(--porcelain-blue)] hover:bg-porcelain/10'}`}
                    >
                      <span lang={lang}>{t('showDish')}</span>
                      <span className="sr-only">: {f.nameVi}</span>
                    </button>
                  </m.article>
                </Rise>
              )
            })}
          </ul>
        </div>
      </div>
      <TileBand className="mt-16" size={36} count={48} pattern="tile-star" />
    </section>
  )
}
