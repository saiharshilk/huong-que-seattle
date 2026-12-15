# Huong Que Deli and Cafe — website (concept preview)

**Live:** https://saiharshilk.github.io/huong-que-seattle/
**Repo:** https://github.com/saiharshilk/huong-que-seattle

A bilingual (English / Tiếng Việt) one-page site for **Huong Que Deli and Cafe**, a small Vietnamese
deli and noodle shop at 7127 Martin Luther King Jr Way S, Seattle, WA 98118 — built around a
real-time 3D bowl of hủ tiếu Nam Vang in front of a rain-streaked, fogged window.

> **Status: concept site.** Until the owner approves it, the footer says
> *"Concept site — not yet affiliated with or approved by Huong Que Deli and Cafe"* and every page
> carries `<meta name="robots" content="noindex">`. Both are controlled by one flag
> (`isApprovedByOwner` in `src/content/business.ts`).

## Lighthouse (mobile, live URL)

Measured 15 Dec 2026 with Lighthouse 13.8 (mobile emulation, simulated throttling), 3 runs on the
live URL:

| | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| Live URL (runs 1 / 2 / 3) | 100 / 100 / 97 | 100 | 100 | 66 † |
| SEO audit build, noindex off (`SEO_AUDIT=1`, local) | 93 | 100 | 100 | **100** |

† The only failing SEO audit on the live site is *"Page is blocked from indexing"* — the intentional
`noindex` while the site is a concept (`isApprovedByOwner: false`). With the flag off, SEO scores 100.

Live mobile metrics (median run): FCP 0.9 s · LCP 1.2 s · TBT 0 ms · CLS 0.001.

## Quick start

```bash
npm install
npm run dev          # http://localhost:5173/huong-que-seattle/
npm test             # open/closed logic tests (Pacific time, DST, past-midnight)
npm run build        # type-check → build → prerender HTML into dist/
npm run preview      # serve dist/ at http://localhost:4173/huong-que-seattle/
```

Requires Node 20+.

## Deploying

**Push to `main` = deploy.** `.github/workflows/deploy.yml` runs tests, builds and publishes `dist/`
to GitHub Pages (~1 minute). You can also re-run it from the repo's **Actions** tab
("Deploy to GitHub Pages" → *Run workflow*).

## Everyday edits — all in one file

Every fact on the site comes from **`src/content/business.ts`**. Nothing else needs to change.

You can edit it right on GitHub: open the file → pencil icon → edit → **Commit changes** (to
`main`). The site updates about a minute later.

### "Closed today" — set or clear the notice banner (under a minute)

```ts
notice: 'Closed today for a family event' as string | null,   // show the banner
noticeVi: 'Hôm nay quán nghỉ vì việc gia đình' as string | null, // optional Vietnamese
```

The banner appears at the top of every page (visitors can dismiss it), and it replaces the
open/closed badge everywhere. To clear it, set both back to `null` and commit:

```ts
notice: null as string | null,
noticeVi: null as string | null,
```

### Fill in the TODOs

| What | Where in `business.ts` | Effect |
|---|---|---|
| Weekly hours | `weeklyHours` (example in the comment above it) — `null` for a closed day | Hours table appears, live "Open now / Closed now" badge (America/Los_Angeles) turns on, storefront "Mở cửa / Open" sign lights when open, JSON-LD gets `openingHoursSpecification` |
| Cash only confirmed | `paymentConfirmed: true` | Hand-painted **CASH ONLY · CHỈ NHẬN TIỀN MẶT** sign replaces the "per our customers" wording; JSON-LD gets `paymentAccepted: "Cash"` |
| Name with diacritics confirmed | `nameDiacriticsConfirmed: true` | JSON-LD gets `alternateName: "Hương Quê"` |
| Menu + prices | `menu[].items` — `{ nameVi, nameEn?, price? }` | Categories with items appear on the menu board (empty ones stay hidden) |
| Drinks | add items to the `do-uong` category, set `drinksConfirmed: true` | Drinks appear on the menu board |
| Neighborhood wording | `neighborhood`, `neighborhoodConfirmed` | — (kept off the site until confirmed) |
| Social links | `socials: [{ label: 'Instagram', url: '…' }]` | Links appear in the footer |
| Owner approval | `isApprovedByOwner: true` | Removes the concept-site footer line **and** the `noindex` tag |

### Add the owner's photos

1. Put image files (WebP or JPG, ~1600px wide) in `public/photos/`.
2. List them in `business.ts`:
   ```ts
   photos: [{ src: 'photos/hu-tieu.webp', alt: 'A bowl of hủ tiếu Nam Vang', dish: 'hu-tieu-nam-vang' }],
   ```
3. Swap the "Photo coming soon" tiles in `src/components/Favorites.tsx` for the matching photo
   (always load via `import.meta.env.BASE_URL + src`).

Never use Google Maps photos — only photos the owner provides or approves.

### Custom domain later

1. In the repo: **Settings → Pages → Custom domain** → enter e.g. `huongquecafe.com` (this creates
   a `CNAME`; or add a `public/CNAME` file containing just the domain).
2. At the domain registrar: for an apex domain add `A` records to `185.199.108.153`,
   `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (and `AAAA` `2606:50c0:8000::153` …
   `8003::153`); for `www` add a `CNAME` to `saiharshilk.github.io`.
3. Change `base` in `vite.config.ts` to `'/'` and `site.url` / `site.ogImage` in `business.ts` to the
   new domain. Push. Tick **Enforce HTTPS** once the certificate is issued.

## How it's built

- Vite + React + TypeScript, Tailwind CSS v4 (tokens in `src/theme/tokens.css`), Motion
  (Framer Motion) for UI motion.
- 3D: three.js via @react-three/fiber + drei + postprocessing. Everything is procedural (see
  `DESIGN.md` and `CREDITS.md`). Each scene lazy-loads after first paint over a pre-rendered WebP
  poster, pauses offscreen, freezes after 30 s idle, freezes for `prefers-reduced-motion`, and falls
  back to poster + CSS fogged glass with no WebGL. Phones / low-power devices get a lighter rain
  texture and no bloom, and start 3D after the first interaction.
- The page HTML is **prerendered at build time** (`scripts/prerender.mjs`) — it's readable, linkable
  and indexable without JavaScript; hydration JS loads after `load` (or on first tap/keypress).
- SEO tags + Restaurant JSON-LD are generated from `business.ts` at build time (`vite.config.ts`).
  `?lang=vi` serves the Vietnamese version with hreflang alternates.
- Fonts are self-hosted, latin + vietnamese subsets only (`src/theme/fonts.css`).
- No API keys anywhere (the Google map is a keyless embed). Nothing secret belongs in this repo —
  everything in a GitHub Pages build is public.

### Maintenance scripts (need Google Chrome installed locally)

| Script | What it does |
|---|---|
| `npm run posters` (with `npm run dev` running) | Re-renders the WebP posters, `og-image.jpg` and `apple-touch-icon.png` from the real 3D scenes |
| `node scripts/font-test.mjs` (with `npm run preview` running) | Verifies every font draws every Vietnamese glyph itself (no fallback) at 375px and 1440px |
| `node scripts/fallback-test.mjs` | Checks reduced-motion and no-WebGL fallbacks |
| `node scripts/screenshots.mjs` | Full-page screenshots at 375 / 768 / 1440 into `screenshots/` |
| `scripts/lh.sh <url> <out.json>` | Mobile Lighthouse run with a summary |

`SEO_AUDIT=1 npm run build` builds **without** the noindex tag, only for scoring SEO locally — never
deploy that build.

## Vietnamese strings for native-speaker review

All live in `src/content/i18n.ts` (each marked `// needs native-speaker review`). Pronunciation
hints are approximate English spellings and need a check too.

| Key | Vietnamese |
|---|---|
| `metaTitle` | Huong Que Deli and Cafe \| Hủ Tiếu Nam Vang, Bò Kho & Bánh Mì tại Seattle |
| `metaDescription` | Quán ăn và tiệm deli Việt Nam nhỏ tại 7127 MLK Jr Way S, Seattle — hủ tiếu Nam Vang, bò kho, bò né, phở và bánh mì. Ăn tại quán, mang đi và giao tận nơi. Được chấm 4.3 sao trên Google. |
| `skipToContent` | Chuyển đến nội dung |
| `navFavorites` | Món ngon |
| `navMenu` | Thực đơn |
| `navAbout` | Về quán |
| `navReviews` | Đánh giá |
| `navVisit` | Ghé quán |
| `langToggleLabel` | Ngôn ngữ |
| `call` | Gọi |
| `callNumber` | Gọi (206) 722-4318 |
| `directions` | Chỉ đường |
| `getDirections` | Chỉ đường đến quán |
| `copyAddress` | Sao chép địa chỉ |
| `copied` | Đã sao chép! |
| `dismiss` | Đóng thông báo |
| `opensInNewTab` | (mở trong thẻ mới) |
| `cashChip` | Chỉ nhận tiền mặt |
| `cashChipUnconfirmed` | Chỉ nhận tiền mặt (gọi để xác nhận) |
| `cashUnconfirmed` | Chỉ nhận tiền mặt — nhớ mang theo tiền mặt (theo chia sẻ của khách; vui lòng gọi để xác nhận) |
| `cashSign` | CHỈ NHẬN TIỀN MẶT · CASH ONLY |
| `heroLine` | Hủ tiếu, phở & bánh mì Việt Nam trên đường MLK |
| `heroSub` | Ăn tại quán · Mang đi · Giao tận nơi · $10–20 · Chỉ nhận tiền mặt (gọi để xác nhận) |
| `heroCanvasLabel` | Cảnh 3D động: một tô sứ xanh trắng đựng hủ tiếu Nam Vang trên bàn, bên cạnh rau thơm, chanh, ớt và đũa, phía sau là ô cửa sổ mờ hơi nước và mưa rơi. |
| `heroWipeHint` | Lau ô cửa kính mờ |
| `heroTiltButton` | Nghiêng máy để ngắm |
| `ratingBadge` | 4.3 ★ · 141 đánh giá trên Google · tính đến 12/2026 |
| `readAllReviews` | Đọc tất cả 141 đánh giá trên Google |
| `favoritesTitle` | Món được yêu thích |
| `favoritesIntro` | Những món khách nhắc đến nhiều nhất trên Google. Giá và thực đơn đầy đủ có trên tường trong quán. |
| `mostMentioned` | Được nhắc nhiều nhất trong đánh giá |
| `howToSay` | Cách đọc |
| `photoSoon` | Ảnh sắp có |
| `favoritesCanvasLabel` | Khay 3D xoay chậm trên mặt bàn gạch bông, minh họa món đang được chọn. |
| `showDish` | Xem trên khay |
| `illustrationNote` | Hình minh họa, không phải ảnh chụp món ăn của quán. |
| `dish_hu_tieu_nam_vang` | Hủ tiếu kiểu Nam Vang — "Nam Vang" là tên tiếng Việt của Phnom Penh. Món ăn quen thuộc của miền Nam, có nguồn gốc từ người Hoa ở Campuchia. Có cả hủ tiếu mì (sợi mì trứng). |
| `dish_bo_kho` | Món bò hầm kiểu Việt — thường ăn kèm bánh mì chấm hoặc với hủ tiếu, mì. |
| `dish_bo_ne` | Bò bít tết và trứng ốp la trên chảo gang nóng xèo xèo — bữa sáng kiểu Sài Gòn. |
| `dish_pho` | Món phở truyền thống của Việt Nam — bánh phở trong nước dùng nóng. |
| `dish_banh_mi` | Bánh mì kẹp kiểu Việt, ổ bánh giòn rụm, ruột xốp. |
| `say_hu_tieu_nam_vang` | hoo tee-oo nahm vahng |
| `say_bo_kho` | baw kaw |
| `say_bo_ne` | baw neh |
| `say_pho` | fuh |
| `say_banh_mi` | bahn mee |
| `dishEn_hu_tieu_nam_vang` | Hủ tiếu Nam Vang |
| `dishEn_bo_kho` | Bò kho |
| `dishEn_bo_ne` | Bò né |
| `dishEn_pho` | Phở |
| `dishEn_banh_mi` | Bánh mì |
| `menuTitle` | Thực đơn |
| `menuBoardHeading` | Món trên tường hôm nay |
| `menuWall` | Thực đơn đầy đủ trên tường trong quán — gọi (206) 722-4318 |
| `menuNoPrices` | Giá cả: vui lòng gọi để biết thêm. |
| `menuFavoritesLabel` | Món được yêu thích |
| `aboutTitle` | Về quán |
| `aboutP1` | Huong Que Deli and Cafe là một tiệm deli và quán hủ tiếu Việt Nam nhỏ trên đường Martin Luther King Jr Way S ở Seattle. |
| `aboutP2` | Khách quen tìm đến vì hủ tiếu Nam Vang và bò kho, khen nước dùng đậm đà, và ghé mua bánh mì mang đi. Quán nhỏ ấm cúng — đôi khi phải chờ một chút. |
| `aboutP3` | Quán nhỏ, tô to — có thể phải chờ một chút, hoặc gọi trước để lấy mang đi. |
| `meaningTitle` | “Hương Quê” nghĩa là gì? |
| `meaningBody` | Đại ý là hương vị quê nhà. “Hương” là mùi thơm, hương vị; “quê” là quê hương, nơi mình sinh ra lớn lên. |
| `meaningNote` | Đây là cách hiểu của chúng tôi — chủ quán có thể giải thích khác. |
| `reviewsTitle` | Đánh giá |
| `reviewsIntro` | Vài lời từ đánh giá trên Google, trích nguyên văn (tiếng Anh). |
| `ticket` | Phiếu |
| `visitTitle` | Ghé quán |
| `address` | Địa chỉ |
| `plusCode` | Plus Code |
| `phone` | Điện thoại |
| `hours` | Giờ mở cửa |
| `hoursTodo` | Vui lòng gọi trước khi đến — giờ mở cửa có thể thay đổi |
| `closed` | Nghỉ |
| `openNow` | Đang mở cửa |
| `closedNow` | Đang đóng cửa |
| `hoursCaption` | Giờ mở cửa (giờ Thái Bình Dương) |
| `day` | Ngày |
| `serviceOptions` | Dịch vụ |
| `dineIn` | Ăn tại quán |
| `takeout` | Mang đi |
| `delivery` | Giao tận nơi |
| `price` | Giá |
| `priceValue` | $10–20 mỗi người (theo 29 người trên Google) |
| `payment` | Thanh toán |
| `waitNote` | Quán nhỏ, tô to — có thể phải chờ một chút, hoặc gọi trước để lấy mang đi. |
| `mapTitle` | Bản đồ vị trí Huong Que Deli and Cafe tại 7127 Martin Luther King Jr Way S, Seattle |
| `openInMaps` | Mở trong Google Maps |
| `storefrontCanvasLabel` | Mặt tiền quán dạng 3D: ô cửa kính có tên “Huong Que Deli and Cafe”, một chiếc ghế nhựa đỏ bên ngoài, trời đang mưa. |
| `neighborhoodLine` | Rainier Valley, Nam Seattle |
| `openSign` | Mở cửa |
| `footerSource` | Thông tin từ trang Google của quán |
| `footerConcept` | Trang web mẫu — chưa liên kết hoặc được Huong Que Deli and Cafe chấp thuận |
| `footerIllustrations` | Mọi hình ảnh món ăn trên trang là hình minh họa, không phải ảnh chụp. |
| `item_bowl` | Tô hủ tiếu Nam Vang |
| `item_herbs` | Rau thơm |
| `item_lime` | Chanh |
| `item_chili` | Ớt |
| `item_chopsticks` | Đũa |
| `item_spoon` | Muỗng |
| `item_window` | Cửa sổ mưa |
| *(Visit → hours table day names, `Sections.tsx`)* | Thứ Hai · Thứ Ba · Thứ Tư · Thứ Năm · Thứ Sáu · Thứ Bảy · Chủ Nhật |
| `knownHoursFact.vi` (`business.ts`) | Theo Google, thứ Ba mở cửa lúc 10 giờ sáng. |
| Logo / hero lockup | Hương Quê *(also: confirm the name itself)* |

## Questions to ask the owner

1. What are your full weekly hours? Is there a regular closed day (e.g. Monday)? Do hours change on holidays?
2. Is it cash only? (If you ever add a card option, would you like that mentioned?)
3. How do you write the name — "Hương Quê"? Any other spelling you prefer?
4. Can we have your current menu with prices (noodle soups, bánh mì, rice plates)?
5. Do you serve coffee or other drinks? Which ones should we list?
6. How would you like the neighborhood described (e.g. Rainier Valley, South Seattle, or something else)?
7. Do you have Instagram, Facebook or other social accounts to link?
8. May we use your photos of the food and the shop? Would you like us to take some?
9. Is there a story you'd like told — in your own words — about the shop or the family?
10. Your Google Business Profile appears unclaimed. Would you like help claiming it, so you can
    post hours, closures and this website link on Google directly?
11. Are you happy with this site? Once you approve, we remove the "concept site" note and let
    search engines index it.

## Content rules this site follows

- Every fact traces to `src/content/business.ts`; nothing about hours, prices, drinks, years, family
  history or recipes is invented. Unknowns are shown as "Call before you come — hours can vary" /
  "call us for details".
- Review excerpts are verbatim and attributed; only the quoted parts of those reviews are used.
  Google's AI review summary is not quoted.
- All food imagery is illustration (3D or SVG), never stock photos presented as this restaurant's food.

## License

Code: MIT (see `LICENSE`). The business name, information and any owner photos belong to
Huong Que Deli and Cafe and are not covered by the license.
