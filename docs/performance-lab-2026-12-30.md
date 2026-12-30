# Lab performance measurements, 30 Dec 2026

These numbers are **lab** measurements from this Cloud Agent VM. They are not field Core Web Vitals and not CrUX data. Google Analytics `G-QNPCPGHSTY` and Microsoft Clarity `znkiz37swa` were blocked.

## What delayed LCP

On marketing pages the LCP element was the short hero using `img/hero/shop-bays.webp` (1092×681, 113 KB) as a CSS background, while the page also preloaded five fonts and render-blocking CSS. On the homepage the LCP element was the hero image itself.

Safe fixes applied:

- Added `img/hero/shop-bays-780.webp` (780×486, 34 KB) and used it for mobile hero backgrounds and the homepage `srcset`.
- Stopped preloading Barlow Condensed 600 and Barlow 600. Those fonts still load from CSS when used.
- Deferred homepage `toolbox.css` and `dvi-scan.css`, which style below-the-fold widgets. `noscript` still loads them.

Logo, homepage hero source file, Warning Lights 3D assets, and Jump-Starting visuals were not reduced.

## Same-machine Lighthouse mobile, before and after

Local static server, Chrome headless, simulated mobile throttle. Same VM, same day.

| Page | Before LCP | After LCP | After CLS | Dec 29 lab LCP |
| --- | ---: | ---: | ---: | ---: |
| `/` | 4.13 s | 2.55 s | 0.015 | 3.20 s |
| `/brake-repair-colorado-springs.html` | 3.61 s | 2.25 s | 0.027 | 3.51 s |
| `/services.html` | 3.38 s | 2.04 s | 0.050 | 3.08 s |
| `/contact.html` | 3.30 s | 1.88 s | 0.000 | 2.96 s |
| `/mobile-service-colorado-springs.html` | 3.31 s | 2.03 s | 0.027 | 2.96 s |
| `/pricing.html` | 3.53 s | 2.70 s | 0.000 | — |
| `/maintenance-colorado-springs.html` | 3.68 s | 2.55 s | 0.027 | — |
| `/oil-change-colorado-springs.html` | 4.05 s | 2.78 s | 0.000 | — |
| `/toolbox.html` | 3.23 s | 3.38 s | 0.008 | — |
| `/vehicles/toyota-colorado-springs.html` | 3.53 s | 2.18 s | 0.000 | — |
| `/auto-repair-monument-co.html` | 3.46 s | 2.18 s | 0.000 | — |

Targets: LCP <= 2.5 s, INP <= 200 ms, CLS <= 0.1. CLS stayed under 0.1. Homepage, pricing, maintenance, oil change, and Toolbox still miss 2.5 s in this lab pass. Toolbox was not given the marketing-page hero change.

Warning Lights earlier lab TBT was about 3.2 s because the 3D cluster starts on that page. The cluster was left unchanged.

## Mobile memory and tool responsiveness

Unthrottled lab, analytics blocked:

- Chromium homepage JS heap about 1.9 MB. Decoded homepage images about 16 MB.
- Brake diagram served at 1024×736 on this desktop pass, about 3 MB decoded. The 2x files were resized from 2048 px wide to 1440 px wide.
- Oil calculator update: 37 ms on iPhone WebKit, 19 ms on Pixel Chromium.
- What's Due example result: 251 ms on iPhone WebKit, 89 ms on Pixel Chromium.
- Warning Lights canvas still present.

WebKit does not expose `performance.memory` in this build.

## What was not verified

- Field INP, field LCP, and real phones.
- Cloudflare cache on the live hostname.
- A production Lighthouse run against `truefixauto.co`.
