import { AnimatePresence, m } from 'motion/react'
import { useEffect, useState } from 'react'
import { business } from '../content/business'
import type { I18nKey } from '../content/i18n'
import { useLang } from '../lib/lang'
import { Logo, PhoneIcon, PinIcon } from './Motifs'
import { CashNote } from './Shared'

const DISMISS_KEY = 'hq-notice-dismissed'

export function NoticeBanner() {
  const { lang, t } = useLang()
  const text = lang === 'vi' ? (business.noticeVi ?? business.notice) : business.notice
  // Starts open (matches the prerendered HTML); a dismissal from this session hides it after mount.
  const [open, setOpen] = useState(!!business.notice)
  useEffect(() => {
    try {
      if (business.notice && window.sessionStorage.getItem(DISMISS_KEY) === business.notice) setOpen(false)
    } catch {
      /* ignore */
    }
  }, [])
  const dismiss = () => {
    setOpen(false)
    try {
      window.sessionStorage.setItem(DISMISS_KEY, business.notice ?? '')
    } catch {
      /* ignore */
    }
  }
  return (
    <AnimatePresence initial={false}>
      {open && text && (
        <m.div
          role="region"
          aria-label={lang === 'vi' ? 'Thông báo' : 'Notice'}
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="relative z-50 overflow-hidden bg-notice text-ink"
        >
          <div className="mx-auto flex max-w-[var(--content-max)] items-center gap-3 px-4 py-2.5 sm:px-6">
            <p className="flex-1 text-center font-semibold" lang={lang}>
              {text} · <a className="text-ink underline" href={business.phone.tel}>{business.phone.display}</a>
            </p>
            <button
              type="button"
              onClick={dismiss}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-2xl leading-none hover:bg-ink/10"
              aria-label={t('dismiss')}
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  )
}

const NAV: { href: string; k: I18nKey }[] = [
  { href: '#favorites', k: 'navFavorites' },
  { href: '#menu', k: 'navMenu' },
  { href: '#about', k: 'navAbout' },
  { href: '#reviews', k: 'navReviews' },
  { href: '#visit', k: 'navVisit' },
]

function LangToggle() {
  const { lang, setLang, t } = useLang()
  return (
    <div role="group" aria-label={t('langToggleLabel')} className="flex rounded-full bg-paper p-1 shadow-[inset_0_0_0_1.5px_var(--porcelain-blue)]">
      {(['en', 'vi'] as const).map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={lang === l}
          onClick={() => setLang(l)}
          className={`min-h-9 min-w-11 rounded-full px-3 text-sm font-semibold transition-colors ${lang === l ? 'bg-porcelain text-rice' : 'text-porcelain hover:bg-porcelain/10'}`}
        >
          {l === 'en' ? 'EN' : 'VI'}
          <span className="sr-only">{l === 'en' ? ' — English' : ' — Tiếng Việt'}</span>
        </button>
      ))}
    </div>
  )
}

export function Nav() {
  const { lang, t, alt } = useLang()
  const other = lang === 'en' ? 'vi' : 'en'
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    if (!menuOpen) return
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [menuOpen])

  return (
    <header className={`sticky top-0 z-40 transition-[background-color,box-shadow] duration-300 ${scrolled || menuOpen ? 'fog-glass' : 'bg-transparent'}`}>
      <a href="#main" className="sr-only-focusable absolute top-2 left-2 z-50 rounded bg-jade px-4 py-2 text-rice">
        {t('skipToContent')}
      </a>
      <nav aria-label={lang === 'vi' ? 'Chính' : 'Main'} className="mx-auto flex max-w-[var(--content-max)] items-center gap-3 px-4 py-2 sm:px-6">
        <a href="#top" className="flex min-h-11 items-center gap-2 no-underline">
          <Logo size={52} />
          <span className="sr-only font-display text-lg leading-tight font-bold text-jade sm:not-sr-only">
            {business.name}
          </span>
        </a>
        <ul className="ml-auto hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <li key={n.href}>
              <a href={n.href} className="flex min-h-11 flex-col justify-center rounded-lg px-3 text-center no-underline hover:bg-mint-wall/40">
                <span lang={lang} className="text-[0.95rem] leading-tight font-semibold text-ink">{t(n.k)}</span>
                <span lang={other} className="text-xs leading-tight text-ink-soft">{alt(n.k)}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="ml-auto flex items-center gap-2 lg:ml-3">
          <LangToggle />
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-full text-jade hover:bg-mint-wall/40 lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={lang === 'vi' ? 'Mở danh mục' : 'Open sections menu'}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {menuOpen ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </nav>
      {menuOpen && (
        <ul id="mobile-nav" className="mx-auto grid max-w-[var(--content-max)] gap-1 px-4 pb-4 lg:hidden">
          {NAV.map((n) => (
            <li key={n.href}>
              <a href={n.href} onClick={() => setMenuOpen(false)} className="flex min-h-12 items-baseline gap-3 rounded-lg px-3 py-2 no-underline hover:bg-mint-wall/40">
                <span lang={lang} className="text-lg font-semibold text-ink">{t(n.k)}</span>
                <span lang={other} className="text-sm text-ink-soft">{alt(n.k)}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  )
}

/** Sticky bottom bar on phones: Gọi / Call · Chỉ đường / Directions, cash chip above. */
export function MobileActionBar() {
  const { t, lang } = useLang()
  const other = lang === 'en' ? 'vi' : 'en'
  const { alt } = useLang()
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 md:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="flex justify-center pb-1.5">
        <CashNote variant="chip" />
      </div>
      <div className="fog-glass mx-2 mb-2 grid grid-cols-2 gap-2 rounded-2xl p-2">
        <a href={business.phone.tel} className="btn btn-primary w-full !rounded-xl">
          <PhoneIcon />
          <span className="flex flex-col items-start leading-tight">
            <span lang={lang}>{t('call')}</span>
            <span lang={other} className="text-xs font-normal opacity-85">{alt('call')}</span>
          </span>
        </a>
        <a href={business.directionsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary w-full !rounded-xl">
          <PinIcon />
          <span className="flex flex-col items-start leading-tight">
            <span lang={lang}>{t('directions')}</span>
            <span lang={other} className="text-xs font-normal opacity-85">{alt('directions')}</span>
          </span>
        </a>
      </div>
    </div>
  )
}
