/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  SINGLE SOURCE OF TRUTH for Huong Que Deli and Cafe.
 *  Every component, the <head> tags and the JSON-LD read from this file.
 *
 *  Rules:
 *   • Never fill a TODO with a guess. Leave it `null` / `false` / `[]` and the site
 *     hides the element or shows "Call us for details".
 *   • Facts below come from the business's Google Maps listing (Dec 2026).
 * ─────────────────────────────────────────────────────────────────────────────
 */

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

/** 24h "HH:MM" strings in America/Los_Angeles. `close` may be past midnight (e.g. "01:00"). */
export interface OpenSpan {
  open: string
  close: string
}

/** `null` for a day = closed that day. */
export type WeeklyHours = Record<DayKey, OpenSpan[] | null>

export interface MenuItem {
  nameVi: string
  nameEn?: string
  /** Price in USD as printed on the menu, e.g. "13.50". Leave undefined until confirmed. */
  price?: string
}

export interface MenuCategory {
  id: 'hu-tieu-pho' | 'banh-mi' | 'com' | 'do-uong'
  nameVi: string
  nameEn: string
  items: MenuItem[]
}

export const business = {
  // ── Owner-approval & confirmation flags ──────────────────────────────────
  /** false → site is a concept preview: footer disclaimer + <meta name="robots" content="noindex">. */
  isApprovedByOwner: false,
  /** TODO confirm with owner: is it cash only? false → shown as customer-reported. */
  paymentConfirmed: false,
  /** TODO confirm with owner how they write the name with diacritics ("Hương Quê"?). */
  nameDiacriticsConfirmed: false,

  // ── Notice banner ─────────────────────────────────────────────────────────
  /**
   * Set to a short message (e.g. "Closed today for a family event") to show a dismissible
   * banner at the top of the site. It also overrides the open/closed badge.
   * Set back to `null` to clear. Push to `main` → live in ~1 minute.
   */
  notice: null as string | null,
  /** Optional Vietnamese version of the notice (falls back to `notice`). */
  noticeVi: null as string | null,

  // ── Identity ──────────────────────────────────────────────────────────────
  /** Exactly as on Google. Used for NAP, <title>, JSON-LD. */
  name: 'Huong Que Deli and Cafe',
  /** Decorative lockup only (logo + hero) until `nameDiacriticsConfirmed` is true. */
  nameDiacritics: 'Hương Quê',
  category: 'Vietnamese restaurant',
  categoryDetail: 'noodle soups, bánh mì, deli',

  // ── Location & contact ────────────────────────────────────────────────────
  address: {
    street: '7127 Martin Luther King Jr Way S',
    city: 'Seattle',
    region: 'WA',
    postalCode: '98118',
    country: 'US',
    /** Character-for-character as on Google. */
    full: '7127 Martin Luther King Jr Way S, Seattle, WA 98118',
  },
  plusCode: 'GPQ9+76 Seattle, Washington',
  geo: { lat: 47.5381666, lng: -122.2819691 },
  googleMapsUrl:
    'https://www.google.com/maps/place/Huong+Que+Deli+and+Cafe/@47.5381666,-122.2819691,17z/data=!3m1!4b1!4m6!3m5!1s0x549041ff64dd8077:0xb5483478396024b7!8m2!3d47.5381666!4d-122.2819691!16s%2Fg%2F11b7qrh4nb',
  googleFeatureId: '0x549041ff64dd8077:0xb5483478396024b7',
  directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=47.5381666,-122.2819691',
  /** Keyless embed of the place for the Visit section. */
  mapEmbedUrl:
    'https://maps.google.com/maps?q=Huong%20Que%20Deli%20and%20Cafe%2C%207127%20Martin%20Luther%20King%20Jr%20Way%20S%2C%20Seattle%2C%20WA%2098118&z=16&output=embed',
  phone: {
    display: '(206) 722-4318',
    tel: 'tel:+12067224318',
    schema: '+1-206-722-4318',
  },
  /** TODO confirm the owner's preferred wording. Do not guess "Columbia City" / "Othello". */
  neighborhood: 'Rainier Valley, South Seattle',
  neighborhoodConfirmed: false,
  timezone: 'America/Los_Angeles',

  // ── Hours ─────────────────────────────────────────────────────────────────
  /**
   * TODO: full weekly hours (and whether Monday is a closed day) must be confirmed with the owner.
   * Keep `null` until then → the site shows "Call before you come — hours can vary"
   * and hides the open/closed badge. Fill it in and everything activates automatically:
   *
   *   weeklyHours: {
   *     mon: null,                                   // closed
   *     tue: [{ open: '10:00', close: '19:00' }],
   *     ...
   *   },
   */
  weeklyHours: null as WeeklyHours | null,
  /** The only confirmed hours fact so far (from Google). */
  knownHoursFact: { en: 'Google lists Tuesday opening at 10 AM.', vi: 'Theo Google, thứ Ba mở cửa lúc 10 giờ sáng.' }, // vi: needs native-speaker review

  // ── Facts from the Google listing ─────────────────────────────────────────
  priceRange: '$10–20',
  priceRangeNote: 'per person, reported by 29 people on Google',
  rating: {
    value: 4.3,
    count: 141,
    asOf: 'Dec 2026',
    asOfVi: '12/2026',
  },
  services: ['dineIn', 'takeout', 'delivery'] as const,
  /** Most-mentioned review topic (27 mentions, incl. Nov 2026). Customer-reported until confirmed. */
  cashOnlyReported: true,
  smallShopWait: true,

  // ── Food ──────────────────────────────────────────────────────────────────
  /** From Maps "Menu & highlights", photo tags and review topics. No prices. */
  favorites: [
    { id: 'hu-tieu-nam-vang', nameVi: 'Hủ Tiếu Nam Vang', mostMentioned: true, mentions: 10 },
    { id: 'bo-kho', nameVi: 'Bò Kho', mostMentioned: false, mentions: 10 },
    { id: 'bo-ne', nameVi: 'Bò Né', mostMentioned: false },
    { id: 'pho', nameVi: 'Phở', mostMentioned: false },
    { id: 'banh-mi', nameVi: 'Bánh mì', mostMentioned: false },
  ] as const,
  /** Also mentioned on Maps / reviews. */
  alsoMentioned: [{ id: 'hu-tieu-mi', nameVi: 'Hủ tiếu mì', nameEn: 'Nam Vang egg noodles' }],

  /**
   * TODO: menu items & prices — none confirmed. Categories with no items are not rendered.
   * Drinks: TODO — do NOT add cà phê sữa đá or any drink until the owner confirms.
   */
  menu: [
    { id: 'hu-tieu-pho', nameVi: 'Hủ tiếu & Phở', nameEn: 'Noodle soups', items: [] },
    { id: 'banh-mi', nameVi: 'Bánh mì', nameEn: 'Bánh mì', items: [] },
    { id: 'com', nameVi: 'Cơm', nameEn: 'Rice plates', items: [] },
    { id: 'do-uong', nameVi: 'Đồ uống', nameEn: 'Drinks', items: [] },
  ] as MenuCategory[],
  drinksConfirmed: false,

  // ── Reviews (verbatim — do not edit text) ─────────────────────────────────
  reviews: [
    {
      text: "I can't recommend Huong Que Deli and Cafe enough — truly a 5-star experience from start to finish! ⭐️⭐️⭐️⭐️⭐️",
      author: 'Tram N.',
      source: 'Google review',
      date: 'Jun 2026',
    },
    {
      text: 'Hands down the best hủ tiếu in Washington!!!',
      author: 'Lina D.',
      source: 'Google review',
      date: 'Jul 2026',
    },
    {
      text: 'the nam vang egg noodles are on point, and the broth is near-perfectly balanced and so flavorful.',
      author: 'Simon T.',
      source: 'Google review',
      date: 'Nov 2026',
    },
  ],

  // ── TODOs ─────────────────────────────────────────────────────────────────
  /** TODO: social links (e.g. { label: 'Instagram', url: '...' }). Empty → hidden. */
  socials: [] as { label: string; url: string }[],
  /**
   * TODO: owner photos. Put files in /public/photos and list them here, e.g.
   *   { src: 'photos/hu-tieu.webp', alt: 'A bowl of hủ tiếu Nam Vang', dish: 'hu-tieu-nam-vang' }
   * Never use Google Maps photos.
   */
  photos: [] as { src: string; alt: string; dish?: string }[],
  /** Google listing appears unclaimed — README owner question only. */
  googleListingClaimed: false,

  // ── Site ──────────────────────────────────────────────────────────────────
  site: {
    owner: 'saiharshilk',
    repo: 'huong-que-seattle',
    url: 'https://saiharshilk.github.io/huong-que-seattle/',
    ogImage: 'https://saiharshilk.github.io/huong-que-seattle/og-image.jpg',
  },
} as const

export type Business = typeof business
export type FavoriteId = (typeof business.favorites)[number]['id']
