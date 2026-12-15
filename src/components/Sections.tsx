import { useState } from 'react'
import { business } from '../content/business'
import type { I18nKey } from '../content/i18n'
import { useLang } from '../lib/lang'
import { DAY_ORDER, formatTime } from '../lib/hours'
import { SceneFrame } from './SceneFrame'
import type { StorefrontSceneProps } from '../three/StorefrontScene'
import { BiHeading, CashNote, OpenBadge, RatingBadge, Rise, ServiceChips, useOpenStatus } from './Shared'
import { CheckIcon, CopyIcon, Droplets, ExternalIcon, LotusDivider, Logo, MilkCanIcon, PhinIcon, PhoneIcon, PinIcon, StoolIcon, TileBand } from './Motifs'

/* ───────────────────────── MENU ───────────────────────── */
export function MenuBoard() {
  const { t, lang } = useLang()
  const categories = business.menu.filter((c) => c.items.length > 0)
  return (
    <section id="menu" aria-labelledby="menu-title" className="mint-wall relative scroll-mt-20 overflow-hidden py-16 md:py-24">
      <PhinIcon className="pointer-events-none absolute top-10 right-[6%] hidden h-20 w-20 opacity-80 md:block" />
      <MilkCanIcon className="pointer-events-none absolute bottom-10 left-[5%] hidden h-16 w-16 rotate-[-8deg] opacity-80 md:block" />
      <div className="mx-auto max-w-[var(--content-max)] px-4 sm:px-6">
        <Rise>
          <BiHeading k="menuTitle" id="menu-title" align="center" />
        </Rise>
        <Rise className="mx-auto mt-10 max-w-3xl">
          {/* handwritten board on the painted wall */}
          <div className="relative rounded-[14px] border-[6px] border-[#F3EBDD] bg-[#FBF7EE] px-6 py-8 shadow-[0_24px_40px_-24px_rgba(29,59,51,.6),inset_0_0_0_1px_rgba(29,59,51,.08)] sm:px-10">
            <span aria-hidden="true" className="absolute -top-3 left-1/2 h-5 w-5 -translate-x-1/2 rounded-full bg-chili shadow" />
            <h3 lang={lang} className="hand text-center text-3xl text-chalk">
              {t('menuBoardHeading')}
            </h3>
            <p lang={lang} className="hand mt-1 text-center text-lg text-chalk/90">
              ~ {t('menuFavoritesLabel')} ~
            </p>
            <ul className="hand mt-6 space-y-3 text-[1.35rem] text-chalk">
              {business.favorites.map((f) => (
                <li key={f.id} className="flex items-baseline gap-3">
                  <span lang="vi" className="font-semibold">{f.nameVi}</span>
                  <span aria-hidden="true" className="flex-1 border-b-2 border-dotted border-chalk/30" />
                  <span lang={lang} className="text-base text-chalk/80">
                    {lang === 'en' ? t(`dishEn_${f.id.replace(/-/g, '_')}` as I18nKey) : ''}
                  </span>
                </li>
              ))}
              {business.alsoMentioned.map((a) => (
                <li key={a.id} className="flex items-baseline gap-3">
                  <span lang="vi" className="font-semibold">{a.nameVi}</span>
                  <span aria-hidden="true" className="flex-1 border-b-2 border-dotted border-chalk/30" />
                  <span lang="en" className="text-base text-chalk/80">{lang === 'en' ? a.nameEn : ''}</span>
                </li>
              ))}
            </ul>

            {categories.map((c) => (
              <div key={c.id} className="mt-8">
                <h4 className="hand text-2xl text-chalk">
                  <span lang="vi">{c.nameVi}</span> · <span lang="en">{c.nameEn}</span>
                </h4>
                <ul className="hand mt-2 space-y-1 text-xl text-chalk">
                  {c.items.map((it) => (
                    <li key={it.nameVi} className="flex items-baseline gap-3">
                      <span lang="vi">{it.nameVi}</span>
                      {it.nameEn && <span className="text-base text-chalk/80">{it.nameEn}</span>}
                      <span aria-hidden="true" className="flex-1 border-b-2 border-dotted border-chalk/30" />
                      {it.price && <span>${it.price}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <p lang={lang} className="hand mt-8 text-center text-2xl leading-snug text-chalk">
              {t('menuWall').split('(206) 722-4318')[0]}
              <a href={business.phone.tel} className="whitespace-nowrap text-porcelain underline decoration-2">
                {business.phone.display}
              </a>
            </p>
            {categories.every((c) => c.items.every((i) => !i.price)) && (
              <p lang={lang} className="mt-2 text-center text-sm text-ink-soft">
                {t('menuNoPrices')}
              </p>
            )}
          </div>
        </Rise>
      </div>
    </section>
  )
}

/* ───────────────────────── ABOUT ───────────────────────── */
export function About() {
  const { t, lang } = useLang()
  return (
    <section id="about" aria-labelledby="about-title" className="relative scroll-mt-20 py-16 md:py-24">
      <div className="mx-auto grid max-w-[var(--content-max)] gap-10 px-4 sm:px-6 md:grid-cols-[3fr_2fr] md:items-center">
        <Rise>
          <BiHeading k="aboutTitle" id="about-title" />
          <div lang={lang} className="mt-6 max-w-prose space-y-4 text-[1.08rem]">
            <p>{t('aboutP1')}</p>
            <p>{t('aboutP2')}</p>
            <p className="font-semibold text-jade">{t('aboutP3')}</p>
          </div>
          <LotusDivider className="mt-8 h-8 w-72 text-jade/70" />
        </Rise>
        <Rise delay={120}>
          <aside className="fog-glass relative rounded-[var(--radius-card)] p-6 sm:p-8" aria-labelledby="meaning-title">
            <Droplets n={2} />
            <Logo size={72} className="mb-4" />
            <h3 id="meaning-title" lang={lang} className="font-display text-2xl leading-snug text-ink">
              {t('meaningTitle')}
            </h3>
            <p lang={lang} className="mt-3">{t('meaningBody')}</p>
            <p lang={lang} className="mt-3 text-sm text-ink-soft italic">{t('meaningNote')}</p>
          </aside>
        </Rise>
      </div>
    </section>
  )
}

/* ───────────────────────── REVIEWS ───────────────────────── */
function Clip() {
  return (
    <svg viewBox="0 0 40 34" width="40" height="34" aria-hidden="true" className="absolute -top-[22px] left-1/2 z-10 -translate-x-1/2">
      <rect x="4" y="2" width="32" height="18" rx="3" fill="#B7BFC2" stroke="#6E7F86" />
      <rect x="8" y="16" width="24" height="16" rx="2" fill="#D8DDDF" stroke="#8D979A" />
      <circle cx="20" cy="9" r="3" fill="#8D979A" />
    </svg>
  )
}

export function Reviews() {
  const { t, lang } = useLang()
  const swings = ['2.5deg', '-2deg', '2deg']
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="relative scroll-mt-20 bg-[#EFE9DC] py-16 md:py-24">
      <div className="mx-auto max-w-[var(--content-max)] px-4 sm:px-6">
        <Rise className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <BiHeading k="reviewsTitle" id="reviews-title" />
            <p lang={lang} className="mt-3 text-ink-soft">{t('reviewsIntro')}</p>
          </div>
          <RatingBadge />
        </Rise>

        {/* the kitchen pass: steel rail with clipped order tickets */}
        <div className="relative mt-14">
          <div className="rail absolute inset-x-0 top-0 hidden md:block" aria-hidden="true" />
          <ul className="grid gap-12 md:grid-cols-3 md:gap-6">
            {business.reviews.map((r, i) => (
              <Rise as="li" key={r.author} delay={i * 90} className="relative pt-[6px]">
                <div className="rail mb-0 md:hidden" aria-hidden="true" />
                <div className="ticket-wrap relative mx-auto max-w-sm" style={{ ['--swing' as string]: swings[i] }}>
                  <Clip />
                  <figure className="ticket px-6 pt-8 pb-10">
                    <p className="hand flex justify-between text-sm text-ink-soft" aria-hidden="true">
                      <span lang={lang}>{t('ticket')} #{String(i + 1).padStart(3, '0')}</span>
                      <span>Google</span>
                    </p>
                    <blockquote lang="en" className="hand mt-3 text-[1.35rem] leading-[1.5] text-ink">
                      <p>“{r.text}”</p>
                    </blockquote>
                    <figcaption className="mt-4 text-sm text-ink-soft">
                      — <span className="font-semibold text-ink">{r.author}</span>, {r.source}, {r.date}
                    </figcaption>
                  </figure>
                </div>
              </Rise>
            ))}
          </ul>
        </div>

        <p className="mt-12 text-center">
          <a href={business.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
            <span lang={lang}>{t('readAllReviews')}</span> <ExternalIcon />
            <span className="sr-only"> {t('opensInNewTab')}</span>
          </a>
        </p>
      </div>
    </section>
  )
}

/* ───────────────────────── VISIT ───────────────────────── */
const loadStorefront = () => import('../three/StorefrontScene')

const DAY_NAMES = {
  en: { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' },
  vi: { mon: 'Thứ Hai', tue: 'Thứ Ba', wed: 'Thứ Tư', thu: 'Thứ Năm', fri: 'Thứ Sáu', sat: 'Thứ Bảy', sun: 'Chủ Nhật' }, // needs native-speaker review
} as const

function Hours() {
  const { t, lang } = useLang()
  const hours = business.weeklyHours
  if (!hours) {
    return (
      <div>
        <p lang={lang} className="font-semibold text-ink">{t('hoursTodo')}</p>
        <p lang={lang} className="mt-1 text-sm text-ink-soft">{business.knownHoursFact[lang]}</p>
        {business.notice && <div className="mt-2"><OpenBadge /></div>}
      </div>
    )
  }
  return (
    <div>
      <div className="mb-2"><OpenBadge /></div>
      <table className="w-full text-left text-[0.95rem]">
        <caption lang={lang} className="sr-only">{t('hoursCaption')}</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">{t('day')}</th>
            <th scope="col">{t('hours')}</th>
          </tr>
        </thead>
        <tbody>
          {DAY_ORDER.map((d) => (
            <tr key={d} className="border-b border-ink/10 last:border-0">
              <th scope="row" lang={lang} className="py-1.5 pr-4 font-medium">{DAY_NAMES[lang][d]}</th>
              <td className="py-1.5">
                {hours[d]?.length
                  ? hours[d]!.map((s) => `${formatTime(s.open, lang)} – ${formatTime(s.close, lang)}`).join(', ')
                  : <span lang={lang}>{t('closed')}</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function CopyAddress() {
  const { t } = useLang()
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(business.address.full)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      /* clipboard blocked — the address is selectable text anyway */
    }
  }
  return (
    <button type="button" onClick={copy} className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-porcelain shadow-[inset_0_0_0_1.5px_var(--porcelain-blue)] hover:bg-porcelain/10">
      {copied ? <CheckIcon /> : <CopyIcon />}
      <span aria-live="polite">{copied ? t('copied') : t('copyAddress')}</span>
    </button>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 border-b border-ink/10 py-4 last:border-0 sm:grid-cols-[8.5rem_1fr] sm:gap-4">
      <dt className="text-sm font-semibold tracking-wide text-ink-soft uppercase">{label}</dt>
      <dd className="m-0">{children}</dd>
    </div>
  )
}

export function Visit() {
  const { t, lang } = useLang()
  const status = useOpenStatus()
  const openLit = !!status?.isOpen && !business.notice && !!business.weeklyHours
  return (
    <section id="visit" aria-labelledby="visit-title" className="relative scroll-mt-20 py-16 md:py-24">
      <div className="mx-auto max-w-[var(--content-max)] px-4 sm:px-6">
        <Rise>
          <BiHeading k="visitTitle" id="visit-title" />
        </Rise>
        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <Rise>
            <div className="card p-5 sm:p-7">
              <dl lang={lang}>
                <Row label={t('address')}>
                  <a href={business.directionsUrl} target="_blank" rel="noopener noreferrer" className="text-lg font-semibold">
                    {business.address.full}
                    <span className="sr-only"> {t('opensInNewTab')}</span>
                  </a>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <CopyAddress />
                    <a href={business.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-porcelain no-underline hover:bg-porcelain/10">
                      {t('openInMaps')} <ExternalIcon />
                    </a>
                  </div>
                </Row>
                <Row label={t('plusCode')}>
                  <span className="font-mono text-[0.95rem]">{business.plusCode}</span>
                </Row>
                <Row label={t('phone')}>
                  <a href={business.phone.tel} className="inline-flex min-h-11 items-center gap-2 text-lg font-semibold">
                    <PhoneIcon /> {business.phone.display}
                  </a>
                </Row>
                <Row label={t('hours')}>
                  <Hours />
                </Row>
                <Row label={t('payment')}>
                  <CashNote />
                </Row>
                <Row label={t('price')}>
                  {t('priceValue')}
                </Row>
                <Row label={t('serviceOptions')}>
                  <ServiceChips />
                  <p className="mt-3 text-ink-soft">{t('waitNote')}</p>
                </Row>
              </dl>
              <div className="mt-4 flex flex-wrap gap-3">
                <a className="btn btn-primary" href={business.directionsUrl} target="_blank" rel="noopener noreferrer">
                  <PinIcon /> {t('getDirections')}
                </a>
                <a className="btn btn-secondary" href={business.phone.tel}>
                  <PhoneIcon /> {t('callNumber')}
                </a>
              </div>
            </div>
          </Rise>
          <Rise delay={100} className="flex flex-col gap-6">
            <div className="relative">
              <SceneFrame<StorefrontSceneProps>
                poster="storefront"
                label={t('storefrontCanvasLabel')}
                load={loadStorefront}
                sceneProps={{ openLit, shopName: business.name, openLabel: `${t('openSign')} · ${lang === 'vi' ? 'OPEN' : 'MỞ CỬA'}` }}
                className="aspect-[16/10] w-full rounded-[var(--radius-card)] border-[1.5px] border-porcelain shadow-[var(--shadow-card)]"
              />
              <StoolIcon color="#2B5BA8" className="absolute -bottom-5 -left-3 h-16 w-16 drop-shadow-md" />
            </div>
            <div className="overflow-hidden rounded-[var(--radius-card)] border-[1.5px] border-porcelain shadow-[var(--shadow-card)]">
              <iframe
                title={t('mapTitle')}
                src={business.mapEmbedUrl}
                className="block h-[320px] w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </Rise>
        </div>
      </div>
    </section>
  )
}

/* ───────────────────────── FOOTER ───────────────────────── */
export function Footer() {
  const { t, lang } = useLang()
  return (
    <footer className="relative bg-jade text-rice">
      <TileBand size={44} count={44} className="bg-rice" />
      <div className="mx-auto grid max-w-[var(--content-max)] gap-6 px-4 py-10 sm:px-6 md:grid-cols-[auto_1fr] md:items-center">
        <Logo size={84} />
        <div className="space-y-2">
          {/* NAP — character-for-character as on Google */}
          <p className="font-semibold">
            {business.name} · {business.address.full} · <a className="text-rice underline" href={business.phone.tel}>{business.phone.display}</a>
          </p>
          <p lang={lang} className="text-sm text-rice">
            <a href={business.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="text-rice underline">
              {t('footerSource')}
            </a>{' '}
            · {t('footerIllustrations')}
          </p>
          {business.socials.length > 0 && (
            <ul className="flex gap-4 text-sm">
              {business.socials.map((s) => (
                <li key={s.url}>
                  <a className="text-rice underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>
                </li>
              ))}
            </ul>
          )}
          {!business.isApprovedByOwner && (
            <p lang={lang} className="text-sm text-rice italic">
              {t('footerConcept')}
            </p>
          )}
        </div>
      </div>
    </footer>
  )
}
