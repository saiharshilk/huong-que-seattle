import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { business } from './src/content/business.ts'
import { i18n } from './src/content/i18n.ts'

const BASE = '/huong-que-seattle/'

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** JSON-LD Restaurant schema, generated from business.ts only. */
export function buildJsonLd() {
  const b = business
  const ld: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: b.name,
    address: {
      '@type': 'PostalAddress',
      streetAddress: b.address.street,
      addressLocality: b.address.city,
      addressRegion: b.address.region,
      postalCode: b.address.postalCode,
      addressCountry: b.address.country,
    },
    geo: { '@type': 'GeoCoordinates', latitude: b.geo.lat, longitude: b.geo.lng },
    telephone: b.phone.schema,
    servesCuisine: ['Vietnamese'],
    priceRange: b.priceRange,
    hasMap: b.googleMapsUrl,
    url: b.site.url,
    image: b.site.ogImage,
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: b.rating.value,
      reviewCount: b.rating.count,
    },
  }
  if (b.nameDiacriticsConfirmed) ld.alternateName = b.nameDiacritics
  if (b.paymentConfirmed) ld.paymentAccepted = 'Cash'
  if (b.weeklyHours) {
    const names = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' } as const
    ld.openingHoursSpecification = Object.entries(b.weeklyHours).flatMap(([day, spans]) =>
      (spans ?? []).map((s) => ({
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: `https://schema.org/${names[day as keyof typeof names]}`,
        opens: s.open,
        closes: s.close,
      })),
    )
  }
  return ld
}

/** Injects title, description, robots, canonical, hreflang, OG and JSON-LD at build time. */
function seoHead(): Plugin {
  return {
    name: 'huong-que-seo-head',
    transformIndexHtml(html) {
      const url = business.site.url
      // SEO_AUDIT=1 is only for local Lighthouse SEO scoring "with the noindex flag off". Never deploy it.
      const noindex = !business.isApprovedByOwner && process.env.SEO_AUDIT !== '1'
      const tags = [
        `<title>${esc(i18n.metaTitle.en)}</title>`,
        `<meta name="description" content="${esc(i18n.metaDescription.en)}" />`,
        noindex ? `<meta name="robots" content="noindex" />` : '',
        `<link rel="canonical" href="${url}" />`,
        `<link rel="alternate" hreflang="en" href="${url}" />`,
        `<link rel="alternate" hreflang="vi" href="${url}?lang=vi" />`,
        `<link rel="alternate" hreflang="x-default" href="${url}" />`,
        `<meta property="og:type" content="restaurant" />`,
        `<meta property="og:site_name" content="${esc(business.name)}" />`,
        `<meta property="og:title" content="${esc(i18n.metaTitle.en)}" />`,
        `<meta property="og:description" content="${esc(i18n.metaDescription.en)}" />`,
        `<meta property="og:url" content="${url}" />`,
        `<meta property="og:image" content="${business.site.ogImage}" />`,
        `<meta property="og:image:width" content="1200" />`,
        `<meta property="og:image:height" content="630" />`,
        `<meta property="og:image:alt" content="${esc('Illustrated 3D bowl of hủ tiếu Nam Vang in front of a rainy window, with the Huong Que Deli and Cafe badge')}" />`,
        `<meta property="og:locale" content="en_US" />`,
        `<meta property="og:locale:alternate" content="vi_VN" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
        `<script type="application/ld+json">${JSON.stringify(buildJsonLd())}</script>`,
      ].filter(Boolean)
      return html.replace('<!--SEO_HEAD-->', tags.join('\n    '))
    },
  }
}

export default defineConfig({
  base: BASE,
  plugins: [react(), tailwindcss(), seoHead()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1200,
  },
  test: {
    environment: 'node',
  },
} as never)
