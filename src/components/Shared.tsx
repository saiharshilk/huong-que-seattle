import { useEffect, useState, type ElementType, type ReactNode } from 'react'
import { business } from '../content/business'
import type { I18nKey } from '../content/i18n'
import { useLang } from '../lib/lang'
import { useInView } from '../lib/useInView'
import { computeOpenStatus, type OpenStatus } from '../lib/hours'
import { CashIcon, ExternalIcon } from './Motifs'

/** Heading with the active language large and the other language smaller beneath. */
export function BiHeading({ k, id, className = '', align = 'left' }: { k: I18nKey; id?: string; className?: string; align?: 'left' | 'center' }) {
  const { lang, t, alt } = useLang()
  const other = lang === 'en' ? 'vi' : 'en'
  return (
    <h2 id={id} className={`${align === 'center' ? 'text-center' : ''} ${className}`}>
      <span lang={lang} className="block font-display text-[length:var(--step-h1)] leading-[1.25] font-bold text-jade">
        {t(k)}
      </span>
      <span lang={other} className="mt-1 block font-body text-[length:var(--step-sub)] leading-normal font-medium tracking-wide text-ink-soft">
        {alt(k)}
      </span>
    </h2>
  )
}

/** Rises 24px with a fade when scrolled into view. */
export function Rise({ as: Tag = 'div', className = '', children, delay = 0 }: { as?: ElementType; className?: string; children: ReactNode; delay?: number }) {
  const [ref, inView] = useInView<HTMLElement>({ once: true, threshold: 0.1 })
  return (
    <Tag ref={ref} className={`rise ${inView ? 'is-in' : ''} ${className}`} style={delay ? { transitionDelay: `${delay}ms` } : undefined}>
      {children}
    </Tag>
  )
}

/** Cash-only note: customer-reported until confirmed, then a hand-painted sign. */
export function CashNote({ variant = 'full' }: { variant?: 'full' | 'chip' }) {
  const { t } = useLang()
  if (!business.cashOnlyReported) return null
  if (business.paymentConfirmed) {
    return (
      <span className={`cash-sign inline-block ${variant === 'chip' ? 'px-3 py-0.5 text-base' : 'px-5 py-2 text-xl'}`} lang="vi">
        {t('cashSign')}
      </span>
    )
  }
  if (variant === 'chip') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-1 text-sm font-semibold text-chili shadow-[inset_0_0_0_1.5px_var(--chili-oil)]">
        <CashIcon /> {t('cashChipUnconfirmed')}
      </span>
    )
  }
  return (
    <p className="flex items-start gap-2 font-medium text-ink">
      <CashIcon className="mt-1 shrink-0 text-chili" />
      <span>{t('cashUnconfirmed')}</span>
    </p>
  )
}

export function RatingBadge({ className = '' }: { className?: string }) {
  const { t } = useLang()
  return (
    <a
      href={business.googleMapsUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-11 items-center gap-2 rounded-full bg-paper/90 px-4 py-2 text-sm font-semibold text-ink no-underline shadow-[inset_0_0_0_1.5px_var(--porcelain-blue)] transition-transform hover:-translate-y-0.5 ${className}`}
    >
      <span>{t('ratingBadge')}</span>
      <span className="sr-only"> {t('opensInNewTab')}</span>
      <ExternalIcon className="text-porcelain" />
    </a>
  )
}

/** Live open/closed status in America/Los_Angeles. null while hours are TODO. */
export function useOpenStatus(): OpenStatus | null {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    if (!business.weeklyHours) return
    setNow(new Date())
    const id = window.setInterval(() => setNow(new Date()), 60_000)
    return () => window.clearInterval(id)
  }, [])
  return now ? computeOpenStatus(business.weeklyHours, now, business.timezone) : null
}

/** Open/closed badge. Hidden while hours are TODO; replaced by the notice when one is set. */
export function OpenBadge() {
  const { t, lang } = useLang()
  const status = useOpenStatus()
  if (business.notice) {
    return (
      <span className="inline-flex items-center gap-2 rounded-full bg-notice px-3 py-1 text-sm font-semibold text-ink">
        {lang === 'vi' ? (business.noticeVi ?? business.notice) : business.notice}
      </span>
    )
  }
  if (!status) return null
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${status.isOpen ? 'bg-jade text-rice' : 'bg-paper text-ink shadow-[inset_0_0_0_1.5px_var(--ink-soft)]'}`}
    >
      <span className={`h-2 w-2 rounded-full ${status.isOpen ? 'bg-herb' : 'bg-chili'}`} aria-hidden="true" />
      {status.isOpen ? t('openNow') : t('closedNow')}
    </span>
  )
}

export function ServiceChips() {
  const { t } = useLang()
  return (
    <ul className="flex flex-wrap gap-2" aria-label={t('serviceOptions')}>
      {business.services.map((s) => (
        <li key={s} className="rounded-full bg-mint-wall/60 px-3 py-1 text-sm font-medium text-ink">
          {t(s)}
        </li>
      ))}
    </ul>
  )
}
