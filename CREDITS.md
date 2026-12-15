# Credits

## Fonts
All fonts are self-hosted from the [`@fontsource`](https://fontsource.org) packages (only the
`latin` + `vietnamese` subsets are shipped — see `src/theme/fonts.css`). All are licensed under the
SIL Open Font License 1.1.

| Family | Designer | Vietnamese subset | Used for |
|---|---|---|---|
| [Be Vietnam Pro](https://fonts.google.com/specimen/Be+Vietnam+Pro) | Lâm Bảo, Tony Le, ViệtAnh Nguyễn | ✅ verified | body / UI |
| [Playfair Display](https://fonts.google.com/specimen/Playfair+Display) | Claus Eggers Sørensen | ✅ verified | "Hương Quê" lockup, headings |
| [Patrick Hand](https://fonts.google.com/specimen/Patrick+Hand) | Patrick Wagesreiter | ✅ verified | menu board, order tickets |
| [Lobster](https://fonts.google.com/specimen/Lobster) | Pablo Impallari | ✅ verified | CASH ONLY sign (shown once confirmed) |

Verification: `node scripts/font-test.mjs` asks Chrome which font file drew every glyph of
"Hủ Tiếu Nam Vang · Bò Kho · Bò Né · Phở · Bánh mì · Hương Quê" — all six faces pass with no fallback.

## 3D models, textures and shaders
Everything is procedural and original to this project — no external models (GLB), textures, HDRIs
or photos are used:
- Bowl, dishes, tray, storefront: three.js lathe / extrude / instanced geometry (`src/three/`).
- Rain-on-glass, broth shimmer and steam shaders: written for this site (`src/three/RainWindow.tsx`,
  `Bowl.tsx`, `Steam.tsx`).
- Gạch bông tiles, logo, phin / milk-can / stool icons: original SVG (`src/assets/tiles/`,
  `src/components/Motifs.tsx`).

## Libraries
React, three.js, @react-three/fiber, @react-three/drei, @react-three/postprocessing, Motion
(Framer Motion), Tailwind CSS, Vite — all MIT licensed.

## Business information
Facts come from the public Google Maps listing for Huong Que Deli and Cafe (Dec 2026). Review
excerpts are quoted verbatim and attributed. No Google photos or videos are used.
