/* Original line-art motifs and icons. All decorative unless a label is passed. */
import { useInView } from '../lib/useInView'
import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement>

export function Logo({ size = 56, className = '' }: { size?: number; className?: string }) {
  // Round badge, like the painted foot of a ceramic bowl.
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={className} aria-hidden="true" focusable="false">
      <defs>
        <path id="logo-arc" d="M 22 66 A 38 38 0 0 0 98 66" />
      </defs>
      <circle cx="60" cy="60" r="57" fill="#FFFDF7" stroke="#2B5BA8" strokeWidth="3.5" />
      <circle cx="60" cy="60" r="51" fill="none" stroke="#2B5BA8" strokeWidth="1.2" />
      <circle cx="60" cy="60" r="46.5" fill="none" stroke="#2B5BA8" strokeWidth="0.8" strokeDasharray="1.6 3.2" />
      {/* steam curl */}
      <path d="M60 13c-5 5 5 8 0 14" fill="none" stroke="#2F6F5E" strokeWidth="2.2" strokeLinecap="round" />
      <text x="60" y="47" textAnchor="middle" fontFamily="'Playfair Display', serif" fontStyle="italic" fontWeight="700" fontSize="21" fill="#2F6F5E" lang="vi">
        Hương
      </text>
      <text x="60" y="68" textAnchor="middle" fontFamily="'Playfair Display', serif" fontStyle="italic" fontWeight="700" fontSize="21" fill="#2F6F5E" lang="vi">
        Quê
      </text>
      <text fontFamily="'Be Vietnam Pro', sans-serif" fontWeight="600" fontSize="8.6" letterSpacing="2.4" fill="#2B5BA8">
        <textPath href="#logo-arc" startOffset="50%" textAnchor="middle">
          DELI &amp; CAFE
        </textPath>
      </text>
      <path d="M46 92h28" stroke="#C2412D" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

export function BowlIcon(p: P) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" {...p}>
      <path d="M26 10c-3 3 3 5 0 9M34 8c-3 3 3 5 0 9M42 10c-3 3 3 5 0 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".6" />
      <path d="M6 28h52c0 14-11 24-26 24S6 42 6 28Z" fill="#FFFDF7" stroke="#2B5BA8" strokeWidth="2.5" />
      <path d="M8 33h48" stroke="#2B5BA8" strokeWidth="2" />
      <path d="M12 39c3-2 5 2 8 0s5 2 8 0 5 2 8 0 5 2 8 0 5 2 8 0" stroke="#2B5BA8" strokeWidth="1.6" />
      <path d="M24 52h16v4H24z" fill="#2B5BA8" />
    </svg>
  )
}

export function PhinIcon(p: P) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" {...p}>
      <path d="M22 8h20l-2 4H24z" fill="#C9CFD1" stroke="#45504D" strokeWidth="1.5" />
      <path d="M18 14h28v18c0 3-3 5-6 5H24c-3 0-6-2-6-5Z" fill="#DDE2E3" stroke="#45504D" strokeWidth="1.8" />
      <path d="M10 38h44" stroke="#45504D" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M22 40h20v14c0 3-2 4-4 4H26c-2 0-4-1-4-4Z" fill="#FFFDF7" stroke="#45504D" strokeWidth="1.8" />
    </svg>
  )
}

export function MilkCanIcon(p: P) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" {...p}>
      <ellipse cx="32" cy="14" rx="15" ry="4" fill="#DDE2E3" stroke="#45504D" strokeWidth="1.6" />
      <path d="M17 14v34c0 2 7 4 15 4s15-2 15-4V14" fill="#FFFDF7" stroke="#45504D" strokeWidth="1.6" />
      <path d="M17 24c6 2 24 2 30 0v16c-6 2-24 2-30 0Z" fill="#2B5BA8" />
      <circle cx="32" cy="32" r="5" fill="#FFFDF7" />
    </svg>
  )
}

export function StoolIcon({ color = '#2B5BA8', ...p }: P & { color?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" {...p}>
      <path d="M12 20h40l-4 36h-6l-2-20H24l-2 20h-6Z" fill={color} />
      <rect x="9" y="14" width="46" height="7" rx="2" fill={color} />
      <ellipse cx="32" cy="17.5" rx="5" ry="1.8" fill="#1F2422" opacity=".7" />
    </svg>
  )
}

/** Lotus + rice-paddy line divider. */
export function LotusDivider({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 32" className={className} fill="none" aria-hidden="true" focusable="false">
      <path d="M0 22h120M200 22h120" stroke="currentColor" strokeWidth="1.2" />
      {[16, 40, 64, 88, 232, 256, 280, 304].map((x) => (
        <path key={x} d={`M${x} 22c0-6 2-10 5-13M${x} 22c0-5-2-8-5-10`} stroke="currentColor" strokeWidth="1" opacity=".7" />
      ))}
      <path d="M160 26c-4-6-4-12 0-18 4 6 4 12 0 18Z" stroke="currentColor" strokeWidth="1.3" />
      <path d="M160 26c-8-2-13-7-15-13 7 0 12 4 15 13Zm0 0c8-2 13-7 15-13-7 0-12 4-15 13Z" stroke="currentColor" strokeWidth="1.3" />
      <path d="M140 26h40" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

const TILES = ['tile-lotus', 'tile-wave', 'tile-star', 'tile-rice'] as const

/** A band of gạch bông tiles that flip in one by one when scrolled into view. */
export function TileBand({ size = 40, count = 40, className = '', pattern }: { size?: number; count?: number; className?: string; pattern?: (typeof TILES)[number] }) {
  const [ref, inView] = useInView<HTMLDivElement>({ once: true, threshold: 0.2 })
  return (
    <div ref={ref} className={`tile-band flex overflow-hidden ${inView ? 'is-in' : ''} ${className}`} aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className={`tile-flip shrink-0 bg-cover ${pattern ?? TILES[i % 2 === 0 ? 0 : 1]}`}
          style={{ width: size, height: size, ['--i' as string]: i % 24 }}
        />
      ))}
    </div>
  )
}

/* ── UI icons ── */
export const PhoneIcon = (p: P) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" />
  </svg>
)
export const PinIcon = (p: P) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    <path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
)
export const CopyIcon = (p: P) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" {...p}>
    <rect x="9" y="9" width="12" height="12" rx="2" />
    <path d="M5 15V5a2 2 0 0 1 2-2h10" />
  </svg>
)
export const CheckIcon = (p: P) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true" {...p}>
    <path d="m5 12 5 5 9-10" />
  </svg>
)
export const CashIcon = (p: P) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...p}>
    <rect x="2" y="6" width="20" height="12" rx="2" />
    <circle cx="12" cy="12" r="2.5" />
    <path d="M6 9v6M18 9v6" />
  </svg>
)
export const HandIcon = (p: P) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    <path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12m0-1V4.5a1.5 1.5 0 0 1 3 0V12m0-6.5a1.5 1.5 0 0 1 3 0V13m0-4.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1a7 7 0 0 1-5.6-2.8L3.6 15a1.6 1.6 0 0 1 2.5-2l1.9 2" />
  </svg>
)
export const ExternalIcon = (p: P) => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" {...p}>
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </svg>
)

/** Fogged-glass droplet streaks (CSS). */
export function Droplets({ n = 3 }: { n?: number }) {
  const presets = [
    { left: '12%', d: '9s', delay: '-2s' },
    { left: '58%', d: '11s', delay: '-6s' },
    { left: '83%', d: '8s', delay: '-4s' },
    { left: '34%', d: '13s', delay: '-9s' },
  ]
  return (
    <span className="droplets" aria-hidden="true">
      {presets.slice(0, n).map((p, i) => (
        <i key={i} style={{ left: p.left, ['--d' as string]: p.d, ['--delay' as string]: p.delay }} />
      ))}
    </span>
  )
}
