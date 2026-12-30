# Image audit, 30 Dec 2026

Scanned 163 raster images under `img/` and the site root.

## Oversized and what changed

Service diagrams are displayed at most about 720 CSS px wide. The 2x files were 2048 px wide. 26 of those `*-2x.webp` files were resized to 1440 px wide, which is 2x for a 720 px slot. File bytes dropped by about 1.98 MB. The 1x files stayed 1024 px wide.

Other changes:

- Homepage hero gained `img/hero/shop-bays-780.webp` for mobile. The original 1092×681 hero file is unchanged.
- `/coupons.html` now serves `img/mailed-oil-coupon-900.webp` with the original as the larger srcset candidate.
- Diesel pages for Chevrolet, Ford, GMC, and Ram now serve 1200 px sources with srcset and `loading="lazy"`. Dodge was already 960 px wide and is now lazy-loaded.

## Left unchanged

- Logo files and homepage logo display size.
- Warning Lights 3D assets.
- Jump-Starting a Car visuals.
- Unused leftovers that are not referenced: `img/services/power-steering-2x.webp`, `img/shop-exterior-1920.webp`, `img/shop-exterior-960.webp`, `img/shop-exterior-640.webp`, `img/services/truefix-ecu-diagnostics.webp`, `img/hero/ac-compressor.webp`. They were not deleted because a later page or social card could still point at them.

## Lazy loading

Below-the-fold photos that were checked use `loading="lazy"`. The homepage hero and service LCP heroes are not lazy-loaded.
