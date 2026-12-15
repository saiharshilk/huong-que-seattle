# DESIGN — "Hương Quê"
### A bowl of home on a rainy Seattle day

> Written before any code. Everything in the build follows this document.
> Facts live in `src/content/business.ts` — this file is only about *how it looks and feels*.

---

## 1. Concept

A tiny Saigon-style noodle shop transplanted to the Pacific Northwest. You step in out of
the rain: patterned cement tiles underfoot, a mint-green wall with the menu written on it by
hand, blue-rimmed bowls, and steam from a bowl of hủ tiếu fogging the window while Seattle
rain runs down the glass outside.

The site should feel **small, warm and handmade** — like a room, not a landing page.
It is proud of being a neighborhood noodle shop. It never pretends to be bigger,
older or fancier than it is, and it never tells a story the owner hasn't told.

**Three words:** cozy · steamy · honest.

**Signature visual:** fogged, rain-streaked window glass. The hero is a real-time window with
rain on it; your pointer (or finger) wipes the condensation clear. UI panels elsewhere borrow the
same "fogged glass" surface.

---

## 2. Motif library

Use consistently; never pile more than two or three on one screen.

| Motif | Where | Notes |
|---|---|---|
| **Gạch bông** cement tiles (original, four-way symmetric) | footer border, section bands, card corners, 3D tray surface | Four original patterns: *Hoa sen* (lotus quatrefoil), *Sóng* (wave rosette), *Sao* (eight-point star), *Lúa* (rice-grain cross). Mint, terracotta, mustard, ink on rice. |
| **Blue-and-white bowls** | logo, icons, 3D centerpiece | Original painted borders: double cobalt band, wave band, lotus-petal band. |
| **Fogged rain window** | hero 3D, `.fog-glass` panels | Backdrop blur + noise + a few droplet streaks; solid fallback. |
| **Phin filter / condensed-milk can** | tiny decorative icons only | Decoration. **No drink is claimed.** |
| **Menu board on mint wall** | Menu section | Handwritten (Patrick Hand), marker-style, on `--mint-wall`. |
| **Low plastic stools** (red, blue) | Visit illustration + 3D storefront | Playful accent. |
| **Steel order rail + paper tickets** | Reviews | Tickets clipped to the rail, swing on hover. |
| **Lotus & rice-paddy line art** | section dividers | Thin single-weight line SVGs. |
| **Bowl-bottom logo badge** | nav, footer, OG image | Round badge: "Hương Quê" lettering, "DELI & CAFE" small caps, steam curl. |

**Strictly avoided:** nón lá, war/military imagery, "Saigon" kitsch, dragons, fake "Asian"
novelty fonts, Chinese characters, Japanese motifs, the national flag. Only the Latin-based
Vietnamese alphabet. Subject matter is food, the shop, tiles, bowls, rain and steam.

---

## 3. Color tokens (`src/theme/tokens.css`)

| Token | Hex | Use |
|---|---|---|
| `--rice` | `#F7F3EA` | page background (rice-paper cream) |
| `--ink` | `#1F2422` | body text |
| `--mint-wall` | `#9FD3C1` | painted wall **background only — never text** |
| `--jade-deep` | `#2F6F5E` | headings, primary buttons (5.3:1 on rice) |
| `--porcelain-blue` | `#2B5BA8` | bowl rims, links, secondary buttons (6.0:1 on rice) |
| `--chili-oil` | `#C2412D` | accents, flags (4.7:1 on rice — short labels only) |
| `--lime-herb` | `#8DBF4F` | sparing herb accents, never text |
| `--rain-grey` | `#6E7F86` | glass, rain, borders (3.8:1 — **not** for body text) |

Derived: `--ink-soft #45504D` (muted text, 7.6:1 on rice), `--terracotta #B9643F`,
`--mustard #D9A441`, `--paper #FFFDF7`, `--steel #C9CFD1`, `--notice #F4D35E`.

Body text always meets WCAG AA on `--rice`.

---

## 4. Typography

Every family **must** ship the `vietnamese` subset (verified against Google Fonts subsets and
the installed `@fontsource` packages — see `CREDITS.md`). Self-hosted via `@fontsource` with
`unicode-range`, so only the subsets a page actually uses are downloaded.

| Role | Family | Vietnamese subset | Weights |
|---|---|---|---|
| Display ("Hương Quê", big headings) | **Playfair Display** | ✅ | 500, 700, 500 italic |
| Retro sign (CASH ONLY sign, shop-sign moments only) | **Lobster** | ✅ | 400 |
| Handwritten (menu board, tickets) | **Patrick Hand** | ✅ | 400 |
| Body / UI | **Be Vietnam Pro** | ✅ (designed for Vietnamese) | 400, 500, 600 |

Test string (must render with no tofu, no fallback glyphs, no colliding diacritics):
**Hủ Tiếu Nam Vang · Bò Kho · Bò Né · Phở · Bánh mì · Hương Quê**

### Scale (fluid, `clamp()`)
| Step | Size | Line-height | Use |
|---|---|---|---|
| `display` | clamp(3.25rem, 11vw, 8rem) | 1.15 | hero lockup |
| `h1` | clamp(2.25rem, 6vw, 3.75rem) | 1.25 | section headings (primary language) |
| `h2` | clamp(1.5rem, 3.4vw, 2.25rem) | 1.3 | dish names |
| `sub` | 1.125rem | 1.5 | secondary-language heading line |
| `body` | 1.0625rem | 1.65 | copy |
| `small` | 0.875rem | 1.55 | labels, hints |

Line-heights are deliberately generous (≥1.5 for text, ≥1.15 for display) so stacked
diacritics (ủ, ế, ầ, ữ) never collide.

**Bilingual headings:** the active language is large; the other sits smaller beneath.
VI mode → Vietnamese large, English beneath. EN mode → swap. Every Vietnamese string carries
`lang="vi"`.

---

## 5. Layout & texture

- **Compact and intimate.** Max content width 72rem, generous but not airy padding. Sections
  feel like corners of one small room.
- Base: rice cream. Menu sits on a mint-wall band. Footer has a gạch bông tile border.
- **Fogged glass panels** (`.fog-glass`): `backdrop-filter: blur(14px) saturate(1.1)`,
  translucent white, SVG noise, 3 animated droplet streaks. `@supports not (backdrop-filter)`
  → solid `--paper`. Reduced motion → static.
- **Cards:** 12px radius, 1.5px porcelain-blue rim (like a bowl edge), faint gạch bông in the
  top-right corner.
- **Buttons:** primary = jade-deep with rice text; secondary = porcelain-blue outline.
  Press = "ceramic tap" (`scale(0.96)`, 120ms). Min tap target 44×44.
- **Focus:** 3px porcelain-blue outline + 2px rice offset — always visible.

---

## 6. Motion

- **Load:** rain starts softly on the hero window; steam rises; "Hương Quê" is revealed by a
  radial mask that grows as if a hand wiped the fogged glass (≤600ms).
- **Scroll:** steam thickens and the camera tilts down toward the bowl as the hero scrolls
  away; tiles in section bands flip in one by one; sections rise 24px with a fade.
- **Hover:** favorite cards lift 4px; review tickets swing ±2.5° on their clips.
- All UI transitions < 600ms; only ambient loops (rain, steam, droplets) run longer.
- `prefers-reduced-motion`: rain, steam, droplets and tile flips stop; posters/static fog
  shown instead; 3D canvases render a single frozen frame.
- Library: Framer Motion (published today as the `motion` package, `motion/react`), loaded
  through `LazyMotion` + `domAnimation` to keep the bundle small.

---

## 7. 3D plan

All geometry is procedural (lathe/extrude/instancing + small shaders). No external models.

### 7.1 Hero — "Mưa ngoài cửa sổ / Rain outside the window"
- **Bowl:** `LatheGeometry` profile; `MeshPhysicalMaterial` (clearcoat glaze) with a
  `CanvasTexture` painted procedurally: cobalt double band at the rim, an original wave band,
  a lotus-petal band near the foot.
- **Hủ tiếu Nam Vang:** golden broth disc with a shimmer shader (fresnel + moving caustic
  noise); translucent rice noodles (instanced wavy tubes); pork slices, shrimp (partial
  torus), a halved quail egg, green onion rings and herb leaves — all instanced.
- **Beside:** a plate of herbs + lime wedges, a small dish of chili, chopsticks and a ceramic
  soup spoon on a rest.
- **Window:** plane behind the table. Its texture is a rain shader rendered into a
  **half-resolution render target**: droplets + running streaks refracting a blurred,
  cool-toned street (procedural bokeh + building silhouettes). Condensation fog that clears
  in circles where the pointer/finger passes (last 24 wipe points, slowly re-fogging).
  Mobile/low-power: a droplet texture painted once to a canvas and scrolled in a loop
  (no per-frame raymarch).
- **Steam:** instanced soft sprites, curl-like noise drift in the vertex shader, drifting
  toward the window. Gentle bloom (`@react-three/postprocessing`) on desktop only.
- **Lighting:** warm key `#FFD7A8` on the bowl, cool `#9DB4C0` daylight from the window,
  porcelain specular; ACES filmic tone mapping.
- **Interaction:** pointer parallax + fog wipe (desktop); device tilt (iOS permission button)
  + tap-to-wipe (mobile). Hovered items show a bilingual label ("Rau thơm · Fresh herbs").
  Fog-wipe is decorative — nothing is hidden behind it.

### 7.2 Favorites — turning tray
Slowly turning tray on a gạch bông surface; swaps between procedurally modeled dishes as
the active card changes: hủ tiếu Nam Vang, bò kho (red-orange stew, carrot chunks, bread roll),
bò né (cast-iron plate, steak, two fried eggs, pâté, sizzle particles), phở, bánh mì on a
paper wrapper.

### 7.3 Visit — storefront
Small storefront window with a hand-painted "Huong Que Deli and Cafe" sign on the glass, a
red plastic stool outside, rain falling. The "Mở cửa / Open" sign lights **only** when real
hours exist, the computed status (America/Los_Angeles) is open, and no `notice` is set.

### 7.4 Performance rules
- Every `<Canvas>` lazy-loaded (dynamic import) after first paint; a pre-rendered WebP poster
  is shown instantly in the same box (no layout shift).
- DPR capped at 1.75 (1.25 in lite mode). Instancing everywhere. < ~70k triangles total.
- Offscreen canvases switch to `frameloop="never"`; idle (no input for 30s) → `"demand"`.
- Lite mode (coarse pointer + narrow, ≤4 cores, or `deviceMemory ≤ 4`): no postprocessing,
  looped rain texture, fewer instances. On lite devices the hero 3D waits for the first
  interaction (or a long idle) so first load stays fast.
- Reduced motion: single frozen frame over the poster.
- No WebGL: posters + CSS fogged-glass panel.
- Posters are rendered from the real scenes with `npm run posters` (headless Chrome).

---

## 8. Page architecture

0. Notice banner (only when `notice` set) · 1. Nav + mobile action bar · 2. Hero ·
3. Món được yêu thích / Favorites · 4. Thực đơn / Menu · 5. Về quán / About ·
6. Đánh giá / Reviews · 7. Ghé quán / Visit · 8. Footer.
