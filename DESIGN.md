# Design System: AllText (`alltext.co.il`)

## 1. Visual Theme & Atmosphere
An authoritative, light-airy editorial interface designed for an established Israeli institutional and global language services firm (active since 2006). The visual language pairs clinical precision with human warmth — centered around the panoramic diverse-hands studio photograph (`hands.jpg`) framed cleanly like an architectural gallery piece without overlapping card clutter.

- **Density:** 5/10 (Balanced corporate clarity — generous whitespace, scannable sections, zero dead grid holes)
- **Variance:** 6/10 (Structured asymmetric 2-column hero header + balanced 6-column Bento service grid)
- **Motion:** 4/10 (Restrained, hardware-accelerated `transform`/`opacity` reveals and tactile hover states; respects `prefers-reduced-motion` and IS 5568 `stop-motion`)

## 2. Color Palette & Roles
- **Airy Canvas** (`#F6F9FC`) — Primary page background surface
- **Pure Surface** (`#FFFFFF`) — Elevated cards, sticky frosted header, panoramic photo mat, and institutional logo tiles
- **Tinted Slate Surface** (`#EDF3FA`) — Alternating section background (`section--alt`) and subtle pill containers
- **Deep Midnight Navy** (`#0E2444`) — High-emphasis display text and dark executive CTA surface anchor
- **Institutional Navy** (`#15325B`) — Primary brand headings, navigation active ink, and structural accents (12.8:1 on white)
- **Slate Body Ink** (`#334E72`) — Primary body copy and prose (comfortable high-contrast reading)
- **Muted Steel** (`#526B8E`) — Metadata, subtitles, captions, and secondary labels (>= 4.9:1 AA contrast on white)
- **Hairline Border** (`#D8E4F2`) — Calm 1px structural card and grid dividers
- **Brand Orange Accent** (`#D24D0E` / `#F26B1D` / `#B53D09`) — Single warm accent derived from the AllText logo, used strictly for primary CTAs, active indicators, focus rings, and subtle eyebrow markers (WCAG 2.1 AA compliant contrast)

## 3. Typography Rules
- **Hebrew (`dir="rtl"`):** `Heebo` (weights 400, 500, 600, 700, 800) — clean modern Israeli geometric sans-serif with crisp Hebrew letterforms.
- **English (`dir="ltr"`):** `Plus Jakarta Sans` (weights 500, 600, 700, 800) — contemporary editorial geometric sans-serif replacing generic default fonts.
- **Scale & Measure:** Controlled display scale (`clamp(1.9rem, 3.8vw, 2.85rem)`), calm navigation weight (`600`), relaxed body leading (`1.7`), and strict reading measure (`max-width: 65ch`) on long-form descriptions.

## 4. Hero & Core Component Stylings
- **Sticky Segmented Header:** Frosted white surface (`rgba(255,255,255,0.92)`, `backdrop-filter: blur(16px)`) with a clean pill-segmented navigation track and clear primary quote CTA.
- **Asymmetric Panoramic Hero:**
  1. **2-Column Editorial Split Header:** Headline and eyebrow on inline-start; concise value proposition, primary CTAs, and registration/trust credentials on inline-end — keeping the panoramic photo visible above the fold on desktop.
  2. **Gallery-Framed `hands.jpg` Stage:** Crisp white architectural frame around the full panoramic hands photograph with natural studio tones (no muddy dark overlays and **zero overlapping cards** obstructing the hands).
  3. **Integrated 4-Stat Architectural Base:** Key company figures (`מ-2006`, `40+`, `ציבורי ועסקי`, `24/7`) docked cleanly in a 4-column divided bar directly beneath the photo inside the hero frame.
- **5-Card Bento Services Grid:** 6-column CSS grid where the 2 flagship services span 3 columns each (`50% + 50%`) on row 1, and the 3 specialized services span 2 columns each (`33.3% × 3`) on row 2 — eliminating empty grid holes across desktop and tablet viewports.
- **Cards:** Unified `1px solid #D8E4F2` borders on crisp `#FFFFFF` surfaces with soft diffused navy-tinted shadows (`0 10px 28px rgba(14, 36, 68, 0.05)`). No alternating candy-striped top borders.

## 5. Layout & Responsive Principles
- **Zero Overlapping Clutter:** Every text block, image, badge, and card occupies its own dedicated spatial zone.
- **Split Section Headers:** Section titles and descriptions align to inline-start while section-level secondary buttons align cleanly to inline-end on desktop.
- **Inner Page Proportions:**
  - **About Timeline:** 4-column connected horizontal milestone grid on desktop (2×2 on tablet, single column on mobile) instead of 1200px stretched single-column boxes.
  - **Services Detail Blocks:** 2-column structured editorial split (`0.36fr` title/number/icon + `0.64fr` 65ch description and capability tags) plus a quick-jump anchor pill bar.
  - **Services FAQ:** 2-column sticky split (`0.38fr` sticky header & quote prompt + `0.62fr` accessible accordion).
  - **Legal Pages:** Framed inside an elevated white document sheet with comfortable reading measure.
- **Mobile-First & IS 5568 AA Accessibility:** 44px minimum touch targets, zero horizontal overflow, full RTL/LTR logical CSS properties (`inset-inline`, `padding-inline`, `border-inline-start`), persistent `Alt+A` accessibility toolbar, and full high-contrast overrides.
