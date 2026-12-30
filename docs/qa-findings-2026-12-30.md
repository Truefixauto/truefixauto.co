# QA findings, 30 Dec 2026

Local Jekyll build. Analytics blocked. `scripts/site-qa.mjs --site _site --browser` reported 3179 checks and 0 failures after the fixes below.

| Page | Issue | Severity | Recommended fix |
| --- | --- | --- | --- |
| `/services.html` and other booking buttons | Schedule Service used `else { location.href = tel: }`, which auto-dialed if booking script failed | Critical | Route the fallback through the call-or-Tekmetric choice dialog. Done. |
| `/vin-validator.html`, `/recall-checker.html`, `/whats-due.html` | Legacy `?vin=` URLs could remain in the address bar | Critical | Ingest the VIN into sessionStorage and strip the query before analytics. Done. |
| `/pre-purchase-inspection-colorado-springs.html`, `/rideshare-inspection-colorado-springs.html` | Compact VIN widgets showed and linked the full VIN | Critical | Mask the compact result and pass the vehicle through sessionStorage. Done. |
| `/`, `/about.html` | `about-shop.webp` width/height did not match the file | Warning | Set 1520×855. Done. |
| `/coupons.html` | Coupon image was 1745 px wide for a half-width slot | Warning | Serve a 900 px source with srcset. Done. |
| `/diesel/*.html` | Diesel photos were up to 1920 px and not lazy-loaded | Warning | Add 1200 px sources, srcset, and lazy loading. Done. |
| `/pricing.html` | Lab LCP 2.70 s after fixes | Warning | Further LCP work without changing the hero look. |
| `/maintenance-colorado-springs.html` | Lab LCP 2.55 s after fixes | Warning | Same as pricing. |
| `/oil-change-colorado-springs.html` | Lab LCP 2.78 s after fixes | Warning | Same as pricing. |
| `/toolbox.html` | Lab LCP 3.38 s | Warning | Toolbox LCP was not improved in this pass. |
| `/warning-lights.html` | Lab TBT about 3.2 s from the 3D cluster | Warning | Leave the cluster unchanged unless the owner accepts a simpler dashboard. |
| `/` | Lab LCP 2.55 s after fixes | Warning | Still just over the 2.5 s lab target. |

No critical failures remained in the local QA run.

## Deploy gating

Site QA fails the GitHub Actions job. GitHub Pages still publishes `main` unless branch protection requires the **Site QA / qa** check. See `docs/security-headers.md`.
