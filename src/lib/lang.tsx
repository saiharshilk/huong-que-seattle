import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { i18n, type I18nKey, type Lang } from '../content/i18n'
import { business } from '../content/business'

const STORAGE_KEY = 'hq-lang'

function initialLang(): Lang {
  try {
    const q = new URLSearchParams(window.location.search).get('lang')
    if (q === 'vi' || q === 'en') return q
  } catch {
    /* ignore */
  }
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === 'vi' || saved === 'en') return saved
  } catch {
    /* storage blocked (private mode etc.) */
  }
  return 'en'
}

interface LangCtx {
  lang: Lang
  setLang: (l: Lang) => void
  t: (k: I18nKey) => string
  /** The other language's string — for bilingual secondary lines. */
  alt: (k: I18nKey) => string
}

const Ctx = createContext<LangCtx | null>(null)

function setMeta(selector: string, attr: string, value: string) {
  const el = document.head.querySelector(selector)
  if (el) el.setAttribute(attr, value)
}

export function LangProvider({ children }: { children: ReactNode }) {
  // Always 'en' for the first (hydration) render so it matches the prerendered HTML.
  const [lang, setLangState] = useState<Lang>('en')
  useEffect(() => {
    const l = initialLang()
    if (l !== 'en') setLangState(l)
  }, [])

  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    try {
      window.localStorage.setItem(STORAGE_KEY, l)
    } catch {
      /* ignore */
    }
    try {
      const url = new URL(window.location.href)
      if (l === 'vi') url.searchParams.set('lang', 'vi')
      else url.searchParams.delete('lang')
      window.history.replaceState(null, '', url)
    } catch {
      /* ignore */
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = i18n.metaTitle[lang]
    setMeta('meta[name="description"]', 'content', i18n.metaDescription[lang])
    setMeta('meta[property="og:title"]', 'content', i18n.metaTitle[lang])
    setMeta('meta[property="og:description"]', 'content', i18n.metaDescription[lang])
    setMeta('meta[property="og:locale"]', 'content', lang === 'vi' ? 'vi_VN' : 'en_US')
    const canonical = lang === 'vi' ? `${business.site.url}?lang=vi` : business.site.url
    setMeta('link[rel="canonical"]', 'href', canonical)
    setMeta('meta[property="og:url"]', 'content', canonical)
  }, [lang])

  const value = useMemo<LangCtx>(
    () => ({
      lang,
      setLang,
      t: (k) => i18n[k][lang],
      alt: (k) => i18n[k][lang === 'en' ? 'vi' : 'en'],
    }),
    [lang, setLang],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useLang() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useLang outside LangProvider')
  return c
}
