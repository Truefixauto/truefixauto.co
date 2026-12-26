# Security headers and Content-Security-Policy

This site is a static Jekyll build served through Cloudflare. GitHub Pages does not let the repo set response headers, so apply these in Cloudflare (**Rules → Transform Rules → Modify Response Header**, or a Cloudflare Worker / Snippet). Test on a preview hostname before turning them on for `truefixauto.co`.

The policy below was written against the live integrations the shop depends on:

- Tekmetric booking (`booking.tekmetric.com`)
- NHTSA VIN and recall APIs (`vpic.nhtsa.dot.gov`, `api.nhtsa.gov`)
- Google Maps links and Google Business Profile
- FormSubmit (`formsubmit.co`)
- Google Analytics 4 (`G-QNPCPGHSTY`)
- Microsoft Clarity (`znkiz37swa`)

Cloudflare email obfuscation stays on. Do not add a header that disables it.

## Recommended headers

| Header | Value |
| --- | --- |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains; preload` |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `X-Frame-Options` | `SAMEORIGIN` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=()` |
| `Cross-Origin-Opener-Policy` | `same-origin-allow-popups` |
| `Content-Security-Policy` | see below |

`X-Frame-Options: SAMEORIGIN` still allows the Tekmetric booking iframe, which is loaded from Tekmetric into this site, not the other way around. If a future tool must embed truefixauto.co, switch that header to a CSP `frame-ancestors` rule instead.

## Content-Security-Policy

Start in report-only mode:

```
Content-Security-Policy-Report-Only: default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self' https://formsubmit.co; img-src 'self' data: blob: https://www.google-analytics.com https://www.googletagmanager.com https://*.clarity.ms https://c.bing.com https://*.tekmetric.com https://maps.gstatic.com https://maps.googleapis.com; font-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com https://*.clarity.ms https://booking.tekmetric.com; connect-src 'self' https://formsubmit.co https://vpic.nhtsa.dot.gov https://api.nhtsa.gov https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://*.clarity.ms https://c.bing.com https://booking.tekmetric.com; frame-src 'self' https://booking.tekmetric.com https://www.google.com https://maps.google.com; worker-src 'self' blob:
```

When the report-only pass is clean, send the same value as `Content-Security-Policy`.

### Why these exceptions exist

- `'unsafe-inline'` is required because pages ship inline JSON-LD, the GA4/Clarity bootstrap, and small booking `onclick` handlers. Tightening this later means nonces or hashes, which GitHub Pages cannot mint per request.
- `script-src` and `connect-src` include Google Tag Manager, Google Analytics, Clarity, and Tekmetric so stats and booking keep working.
- `connect-src` includes `vpic.nhtsa.dot.gov` and `api.nhtsa.gov` so VIN Validator, Recall Checker, and What's Due can reach NHTSA from the browser.
- `form-action` and `connect-src` include `formsubmit.co` for Contact, Careers, Fleet, Toolbox suggestions, and Quick Questions.
- `frame-src` includes `booking.tekmetric.com` for the Schedule Service modal, plus Google Maps hosts if a map embed is added later. Current pages mostly link out to Google Maps rather than embedding it.
- `img-src` allows `data:` and `blob:` for inline SVG/canvas tools, plus analytics pixels.

## Safe rollout

1. Add the headers on a Cloudflare preview or a staging hostname.
2. Open Home, Contact, Pricing, Toolbox, VIN Validator, Recall Checker, What's Due, and a service page.
3. Confirm Schedule Service opens Tekmetric, VIN decode still reaches NHTSA, the contact form still posts to FormSubmit, and Maps links still open.
4. Confirm GA4 and Clarity still load on the real hostname. Local and Playwright runs already skip those tags.
5. Watch the browser console and any CSP report endpoint for blocked Tekmetric, NHTSA, Maps, FormSubmit, GA4, or Clarity requests.
6. Switch CSP from report-only to enforcing only after those checks pass.

## Related site hardening already in the repo

- FormSubmit forms include a `_honey` field. Contact also sets `tabindex="-1"` and `autocomplete="off"` on that field.
- Outbound `target="_blank"` links use `rel="noopener noreferrer"`.
- VIN and recall tools write NHTSA text with `textContent` or escaped HTML, not raw user VIN strings.
- `scripts/site-qa.mjs` checks booking links, JSON-LD, and policy drift before deploy.
