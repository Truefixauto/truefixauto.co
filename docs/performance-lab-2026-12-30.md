# Lab performance measurements, 30 Dec 2026

These numbers are **lab** measurements from this Cloud Agent VM. They are not field Core Web Vitals and not CrUX data. Google Analytics `G-QNPCPGHSTY` and Microsoft Clarity `znkiz37swa` were blocked.

## Lighthouse mobile, simulated throttling

Local static server of the Jekyll build. Chrome headless. `--form-factor=mobile`.

| Page | Lab LCP | Lab CLS | Lab TBT | Dec 29 lab LCP |
| --- | ---: | ---: | ---: | ---: |
| `/brake-repair-colorado-springs.html` | 3.60 s | 0.009 | 0 ms | 3.51 s |
| `/` | 4.13 s | 0.014 | 0 ms | 3.20 s |
| `/services.html` | 3.38 s | 0.032 | 4 ms | 3.08 s |
| `/contact.html` | 3.23 s | 0.000 | 2 ms | 2.96 s |
| `/mobile-service-colorado-springs.html` | 3.23 s | 0.009 | 0 ms | 2.96 s |
| `/toolbox.html` | 3.23 s | 0.008 | 0 ms | — |
| `/warning-lights.html` | 2.10 s | 0.009 | 3220 ms | — |
| `/whats-due.html` | 2.10 s | 0.000 | 3 ms | — |
| `/recall-checker.html` | 2.10 s | 0.000 | 7 ms | — |
| `/pricing.html` | 3.53 s | 0.000 | 6 ms | — |
| `/maintenance-colorado-springs.html` | 3.84 s | 0.009 | 0 ms | — |
| `/oil-change-colorado-springs.html` | 4.06 s | 0.000 | 16 ms | — |
| `/vehicles/toyota-colorado-springs.html` | 3.53 s | 0.000 | 3 ms | — |
| `/auto-repair-monument-co.html` | 3.45 s | 0.008 | 8 ms | — |

Targets: LCP <= 2.5 s, INP <= 200 ms, CLS <= 0.1. Lighthouse did not report INP on these runs. TBT is the lab stand-in.

CLS stayed under 0.1 on every measured page. Tool pages What's Due, Recall Checker, and Warning Lights met the 2.5 s LCP target in this lab pass. Marketing pages stayed above 2.5 s, in the same range as the 29 Dec lab baseline. Homepage LCP was 4.13 s here versus 3.20 s on 29 Dec. A same-machine rerun with the new VIN URL scrub removed still measured 4.13 s, so that script is not the difference. The homepage LCP element is the shop-bays hero image, already preloaded with `fetchpriority="high"` and not lazy-loaded.

Warning Lights lab TBT was about 3.2 s because the 3D dashboard cluster starts on that page. The cluster quality, resolution, and behavior were left unchanged.

## Unthrottled Playwright lab

`scripts/perf-lab.mjs` loaded the same pages with reduced motion, then clicked Schedule Service. These runs are local and unthrottled, so LCP is much lower than Lighthouse simulated mobile.

- iPhone 13 profile in Playwright WebKit, portrait, reduced motion: CLS 0 on every measured page. Homepage LCP was not reported by this WebKit build. Schedule Service click time was 400 ms on the homepage, 453 ms on Toolbox, and 660 ms on Warning Lights. Other measured pages were 33-52 ms.
- Pixel 7 profile in Chromium, portrait and landscape: CLS 0. Schedule Service click time stayed under 30 ms. No call-bar / booking-button overlap was detected.
- Keyboard Escape closed the booking UI after the click check.

Slow cellular is represented by the Lighthouse simulated mobile throttle above, not by a real carrier.

## What was not verified

- Field INP, field LCP, and real iPhone Safari or Android Chrome on a phone.
- Cloudflare cache behavior on the live hostname.
- A production Lighthouse run against `truefixauto.co`.
