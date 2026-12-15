/**
 * All UI strings, EN + VI.
 * Every Vietnamese string is marked `// needs native-speaker review`.
 * The README lists them for the owner to check.
 */

export type Lang = 'en' | 'vi'
export interface T {
  en: string
  vi: string
}

export const i18n = {
  // ── Meta ────────────────────────────────────────────────────────────────
  metaTitle: {
    en: 'Huong Que Deli and Cafe | Hủ Tiếu Nam Vang, Bò Kho & Bánh Mì in Seattle',
    vi: 'Huong Que Deli and Cafe | Hủ Tiếu Nam Vang, Bò Kho & Bánh Mì tại Seattle', // needs native-speaker review
  },
  metaDescription: {
    en: 'Small Vietnamese deli and noodle shop at 7127 MLK Jr Way S, Seattle — hủ tiếu Nam Vang, bò kho, bò né, phở and bánh mì. Dine-in, takeout & delivery. Rated 4.3 on Google.',
    vi: 'Quán ăn và tiệm deli Việt Nam nhỏ tại 7127 MLK Jr Way S, Seattle — hủ tiếu Nam Vang, bò kho, bò né, phở và bánh mì. Ăn tại quán, mang đi và giao tận nơi. Được chấm 4.3 sao trên Google.', // needs native-speaker review
  },

  // ── Nav ─────────────────────────────────────────────────────────────────
  skipToContent: { en: 'Skip to content', vi: 'Chuyển đến nội dung' }, // needs native-speaker review
  navFavorites: { en: 'Favorites', vi: 'Món ngon' }, // needs native-speaker review
  navMenu: { en: 'Menu', vi: 'Thực đơn' }, // needs native-speaker review
  navAbout: { en: 'About', vi: 'Về quán' }, // needs native-speaker review
  navReviews: { en: 'Reviews', vi: 'Đánh giá' }, // needs native-speaker review
  navVisit: { en: 'Visit', vi: 'Ghé quán' }, // needs native-speaker review
  langToggleLabel: { en: 'Language', vi: 'Ngôn ngữ' }, // needs native-speaker review

  // ── Actions ─────────────────────────────────────────────────────────────
  call: { en: 'Call', vi: 'Gọi' }, // needs native-speaker review
  callNumber: { en: 'Call (206) 722-4318', vi: 'Gọi (206) 722-4318' }, // needs native-speaker review
  directions: { en: 'Directions', vi: 'Chỉ đường' }, // needs native-speaker review
  getDirections: { en: 'Get Directions', vi: 'Chỉ đường đến quán' }, // needs native-speaker review
  copyAddress: { en: 'Copy address', vi: 'Sao chép địa chỉ' }, // needs native-speaker review
  copied: { en: 'Copied!', vi: 'Đã sao chép!' }, // needs native-speaker review
  dismiss: { en: 'Dismiss notice', vi: 'Đóng thông báo' }, // needs native-speaker review
  opensInNewTab: { en: '(opens in a new tab)', vi: '(mở trong thẻ mới)' }, // needs native-speaker review

  // ── Cash ────────────────────────────────────────────────────────────────
  cashChip: { en: 'Cash only', vi: 'Chỉ nhận tiền mặt' }, // needs native-speaker review
  cashChipUnconfirmed: { en: 'Cash only (call to confirm)', vi: 'Chỉ nhận tiền mặt (gọi để xác nhận)' }, // needs native-speaker review
  cashUnconfirmed: {
    en: 'Cash only — bring cash (per our customers; call to confirm)',
    vi: 'Chỉ nhận tiền mặt — nhớ mang theo tiền mặt (theo chia sẻ của khách; vui lòng gọi để xác nhận)', // needs native-speaker review
  },
  cashSign: { en: 'CASH ONLY · CHỈ NHẬN TIỀN MẶT', vi: 'CHỈ NHẬN TIỀN MẶT · CASH ONLY' }, // needs native-speaker review

  // ── Hero ────────────────────────────────────────────────────────────────
  heroLine: { en: 'Vietnamese noodle soups & bánh mì on MLK Way', vi: 'Hủ tiếu, phở & bánh mì Việt Nam trên đường MLK' }, // needs native-speaker review
  heroSub: {
    en: 'Dine-in · Takeout · Delivery · $10–20 · Cash only (call to confirm)',
    vi: 'Ăn tại quán · Mang đi · Giao tận nơi · $10–20 · Chỉ nhận tiền mặt (gọi để xác nhận)', // needs native-speaker review
  },
  heroCanvasLabel: {
    en: 'Animated 3D scene: a blue-and-white bowl of hủ tiếu Nam Vang on a table with herbs, lime, chili and chopsticks, in front of a rainy, fogged window.',
    vi: 'Cảnh 3D động: một tô sứ xanh trắng đựng hủ tiếu Nam Vang trên bàn, bên cạnh rau thơm, chanh, ớt và đũa, phía sau là ô cửa sổ mờ hơi nước và mưa rơi.', // needs native-speaker review
  },
  heroWipeHint: { en: 'Wipe the fogged window', vi: 'Lau ô cửa kính mờ' }, // needs native-speaker review
  heroTiltButton: { en: 'Tilt to look around', vi: 'Nghiêng máy để ngắm' }, // needs native-speaker review

  // ── Rating ──────────────────────────────────────────────────────────────
  ratingBadge: { en: '4.3 ★ · 141 Google reviews · as of Dec 2026', vi: '4.3 ★ · 141 đánh giá trên Google · tính đến 12/2026' }, // needs native-speaker review
  readAllReviews: { en: 'Read all 141 reviews on Google', vi: 'Đọc tất cả 141 đánh giá trên Google' }, // needs native-speaker review

  // ── Favorites ───────────────────────────────────────────────────────────
  favoritesTitle: { en: 'Favorites', vi: 'Món được yêu thích' }, // needs native-speaker review
  favoritesIntro: {
    en: 'The dishes our customers mention most on Google. Prices and the full menu are on the wall inside.',
    vi: 'Những món khách nhắc đến nhiều nhất trên Google. Giá và thực đơn đầy đủ có trên tường trong quán.', // needs native-speaker review
  },
  mostMentioned: { en: 'Most mentioned in reviews', vi: 'Được nhắc nhiều nhất trong đánh giá' }, // needs native-speaker review
  howToSay: { en: 'How to say it', vi: 'Cách đọc' }, // needs native-speaker review
  photoSoon: { en: 'Photo coming soon', vi: 'Ảnh sắp có' }, // needs native-speaker review
  favoritesCanvasLabel: {
    en: 'Animated 3D tray turning slowly on a patterned cement-tile table, showing an illustration of the selected dish.',
    vi: 'Khay 3D xoay chậm trên mặt bàn gạch bông, minh họa món đang được chọn.', // needs native-speaker review
  },
  showDish: { en: 'Show on the tray', vi: 'Xem trên khay' }, // needs native-speaker review
  illustrationNote: { en: 'Illustration, not a photo of our food.', vi: 'Hình minh họa, không phải ảnh chụp món ăn của quán.' }, // needs native-speaker review

  // ── Dishes (descriptions explain the dish in general — no recipe claims) ─
  dish_hu_tieu_nam_vang: {
    en: 'Phnom Penh–style noodle soup. "Nam Vang" is the Vietnamese name for Phnom Penh — a Southern Vietnamese favorite of Cambodian-Chinese origin. Also comes as hủ tiếu mì, with egg noodles.',
    vi: 'Hủ tiếu kiểu Nam Vang — "Nam Vang" là tên tiếng Việt của Phnom Penh. Món ăn quen thuộc của miền Nam, có nguồn gốc từ người Hoa ở Campuchia. Có cả hủ tiếu mì (sợi mì trứng).', // needs native-speaker review
  },
  dish_bo_kho: {
    en: 'Vietnamese beef stew — traditionally eaten with bread for dipping, or over noodles.',
    vi: 'Món bò hầm kiểu Việt — thường ăn kèm bánh mì chấm hoặc với hủ tiếu, mì.', // needs native-speaker review
  },
  dish_bo_ne: {
    en: 'Sizzling steak and eggs on a hot plate — a Saigon-style breakfast.',
    vi: 'Bò bít tết và trứng ốp la trên chảo gang nóng xèo xèo — bữa sáng kiểu Sài Gòn.', // needs native-speaker review
  },
  dish_pho: {
    en: 'The classic Vietnamese rice-noodle soup.',
    vi: 'Món phở truyền thống của Việt Nam — bánh phở trong nước dùng nóng.', // needs native-speaker review
  },
  dish_banh_mi: {
    en: 'The Vietnamese sandwich, on a crisp, airy baguette.',
    vi: 'Bánh mì kẹp kiểu Việt, ổ bánh giòn rụm, ruột xốp.', // needs native-speaker review
  },
  // Pronunciation hints (English-speaker approximations) — needs native-speaker review
  say_hu_tieu_nam_vang: { en: 'hoo tee-oo nahm vahng', vi: 'hoo tee-oo nahm vahng' }, // needs native-speaker review
  say_bo_kho: { en: 'baw kaw', vi: 'baw kaw' }, // needs native-speaker review
  say_bo_ne: { en: 'baw neh', vi: 'baw neh' }, // needs native-speaker review
  say_pho: { en: 'fuh', vi: 'fuh' }, // needs native-speaker review
  say_banh_mi: { en: 'bahn mee', vi: 'bahn mee' }, // needs native-speaker review
  dishEn_hu_tieu_nam_vang: { en: 'Phnom Penh–style noodle soup', vi: 'Hủ tiếu Nam Vang' }, // needs native-speaker review
  dishEn_bo_kho: { en: 'Vietnamese beef stew', vi: 'Bò kho' }, // needs native-speaker review
  dishEn_bo_ne: { en: 'Sizzling steak & eggs', vi: 'Bò né' }, // needs native-speaker review
  dishEn_pho: { en: 'Rice-noodle soup', vi: 'Phở' }, // needs native-speaker review
  dishEn_banh_mi: { en: 'Vietnamese sandwich', vi: 'Bánh mì' }, // needs native-speaker review

  // ── Menu board ──────────────────────────────────────────────────────────
  menuTitle: { en: 'Menu', vi: 'Thực đơn' }, // needs native-speaker review
  menuBoardHeading: { en: 'Today on the wall', vi: 'Món trên tường hôm nay' }, // needs native-speaker review
  menuWall: { en: 'Full menu on the wall inside — call (206) 722-4318', vi: 'Thực đơn đầy đủ trên tường trong quán — gọi (206) 722-4318' }, // needs native-speaker review
  menuNoPrices: { en: 'Prices: call us for details.', vi: 'Giá cả: vui lòng gọi để biết thêm.' }, // needs native-speaker review
  menuFavoritesLabel: { en: 'Customer favorites', vi: 'Món được yêu thích' }, // needs native-speaker review

  // ── About ───────────────────────────────────────────────────────────────
  aboutTitle: { en: 'About', vi: 'Về quán' }, // needs native-speaker review
  aboutP1: {
    en: 'Huong Que Deli and Cafe is a tiny Vietnamese deli and noodle shop on Martin Luther King Jr Way S in Seattle.',
    vi: 'Huong Que Deli and Cafe là một tiệm deli và quán hủ tiếu Việt Nam nhỏ trên đường Martin Luther King Jr Way S ở Seattle.', // needs native-speaker review
  },
  aboutP2: {
    en: 'Neighbors come for the hủ tiếu Nam Vang and the bò kho, talk about the flavorful broth, and pick up bánh mì to go. It’s a cozy room — cozy enough that there’s sometimes a short wait.',
    vi: 'Khách quen tìm đến vì hủ tiếu Nam Vang và bò kho, khen nước dùng đậm đà, và ghé mua bánh mì mang đi. Quán nhỏ ấm cúng — đôi khi phải chờ một chút.', // needs native-speaker review
  },
  aboutP3: {
    en: 'Small shop, big bowls — there may be a short wait, or call ahead for takeout.',
    vi: 'Quán nhỏ, tô to — có thể phải chờ một chút, hoặc gọi trước để lấy mang đi.', // needs native-speaker review
  },
  meaningTitle: { en: 'What does “Hương Quê” mean?', vi: '“Hương Quê” nghĩa là gì?' }, // needs native-speaker review
  meaningBody: {
    en: 'Roughly: the taste — or scent — of home. “Hương” is a fragrance or flavor; “quê” is one’s home place, the countryside you come from.',
    vi: 'Đại ý là hương vị quê nhà. “Hương” là mùi thơm, hương vị; “quê” là quê hương, nơi mình sinh ra lớn lên.', // needs native-speaker review
  },
  meaningNote: { en: 'Our translation — the owner may describe it differently.', vi: 'Đây là cách hiểu của chúng tôi — chủ quán có thể giải thích khác.' }, // needs native-speaker review

  // ── Reviews ─────────────────────────────────────────────────────────────
  reviewsTitle: { en: 'Reviews', vi: 'Đánh giá' }, // needs native-speaker review
  reviewsIntro: { en: 'A few words from Google reviews, quoted as written.', vi: 'Vài lời từ đánh giá trên Google, trích nguyên văn (tiếng Anh).' }, // needs native-speaker review
  ticket: { en: 'Order', vi: 'Phiếu' }, // needs native-speaker review

  // ── Visit ───────────────────────────────────────────────────────────────
  visitTitle: { en: 'Visit', vi: 'Ghé quán' }, // needs native-speaker review
  address: { en: 'Address', vi: 'Địa chỉ' }, // needs native-speaker review
  plusCode: { en: 'Plus Code', vi: 'Plus Code' }, // needs native-speaker review
  phone: { en: 'Phone', vi: 'Điện thoại' }, // needs native-speaker review
  hours: { en: 'Hours', vi: 'Giờ mở cửa' }, // needs native-speaker review
  hoursTodo: { en: 'Call before you come — hours can vary', vi: 'Vui lòng gọi trước khi đến — giờ mở cửa có thể thay đổi' }, // needs native-speaker review
  closed: { en: 'Closed', vi: 'Nghỉ' }, // needs native-speaker review
  openNow: { en: 'Open now', vi: 'Đang mở cửa' }, // needs native-speaker review
  closedNow: { en: 'Closed now', vi: 'Đang đóng cửa' }, // needs native-speaker review
  hoursCaption: { en: 'Opening hours (Pacific time)', vi: 'Giờ mở cửa (giờ Thái Bình Dương)' }, // needs native-speaker review
  day: { en: 'Day', vi: 'Ngày' }, // needs native-speaker review
  serviceOptions: { en: 'Service options', vi: 'Dịch vụ' }, // needs native-speaker review
  dineIn: { en: 'Dine-in', vi: 'Ăn tại quán' }, // needs native-speaker review
  takeout: { en: 'Takeout', vi: 'Mang đi' }, // needs native-speaker review
  delivery: { en: 'Delivery', vi: 'Giao tận nơi' }, // needs native-speaker review
  price: { en: 'Price', vi: 'Giá' }, // needs native-speaker review
  priceValue: { en: '$10–20 per person (reported by 29 people on Google)', vi: '$10–20 mỗi người (theo 29 người trên Google)' }, // needs native-speaker review
  payment: { en: 'Payment', vi: 'Thanh toán' }, // needs native-speaker review
  waitNote: { en: 'Small shop, big bowls — there may be a short wait, or call ahead for takeout.', vi: 'Quán nhỏ, tô to — có thể phải chờ một chút, hoặc gọi trước để lấy mang đi.' }, // needs native-speaker review
  mapTitle: { en: 'Map showing Huong Que Deli and Cafe at 7127 Martin Luther King Jr Way S, Seattle', vi: 'Bản đồ vị trí Huong Que Deli and Cafe tại 7127 Martin Luther King Jr Way S, Seattle' }, // needs native-speaker review
  openInMaps: { en: 'Open in Google Maps', vi: 'Mở trong Google Maps' }, // needs native-speaker review
  storefrontCanvasLabel: {
    en: 'Animated 3D storefront: a shop window with “Huong Que Deli and Cafe” painted on the glass, a red plastic stool outside, and rain falling.',
    vi: 'Mặt tiền quán dạng 3D: ô cửa kính có tên “Huong Que Deli and Cafe”, một chiếc ghế nhựa đỏ bên ngoài, trời đang mưa.', // needs native-speaker review
  },
  neighborhoodLine: { en: 'Rainier Valley, South Seattle', vi: 'Rainier Valley, Nam Seattle' }, // needs native-speaker review
  openSign: { en: 'Open', vi: 'Mở cửa' }, // needs native-speaker review

  // ── Footer ──────────────────────────────────────────────────────────────
  footerSource: { en: 'Info from our Google listing', vi: 'Thông tin từ trang Google của quán' }, // needs native-speaker review
  footerConcept: {
    en: 'Concept site — not yet affiliated with or approved by Huong Que Deli and Cafe',
    vi: 'Trang web mẫu — chưa liên kết hoặc được Huong Que Deli and Cafe chấp thuận', // needs native-speaker review
  },
  footerIllustrations: { en: 'All food imagery on this site is illustration, not photography.', vi: 'Mọi hình ảnh món ăn trên trang là hình minh họa, không phải ảnh chụp.' }, // needs native-speaker review

  // ── Scene item labels (hover in 3D) ─────────────────────────────────────
  item_bowl: { en: 'Bowl of hủ tiếu Nam Vang', vi: 'Tô hủ tiếu Nam Vang' }, // needs native-speaker review
  item_herbs: { en: 'Fresh herbs', vi: 'Rau thơm' }, // needs native-speaker review
  item_lime: { en: 'Lime', vi: 'Chanh' }, // needs native-speaker review
  item_chili: { en: 'Chili', vi: 'Ớt' }, // needs native-speaker review
  item_chopsticks: { en: 'Chopsticks', vi: 'Đũa' }, // needs native-speaker review
  item_spoon: { en: 'Soup spoon', vi: 'Muỗng' }, // needs native-speaker review
  item_window: { en: 'Rainy window', vi: 'Cửa sổ mưa' }, // needs native-speaker review
} satisfies Record<string, T>

export type I18nKey = keyof typeof i18n
