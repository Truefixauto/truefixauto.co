# Security headers and Content-Security-Policy

This site is a static Jekyll build served through Cloudflare. GitHub Pages does not let the repo set response headers, so apply these in Cloudflare (**Rules → Transform Rules → Modify Response Header**, or a Cloudflare Worker / Snippet). Test on a preview hostname before turning them on for `truefixauto.co`.

The policy below was written against the live integrations the shop depends on:

- Tekmetric booking (`booking.tekmetric.com`)
- NHTSA VIN and recall APIs (`vpic.nhtsa.dot.gov`, `api.nhtsa.gov`)
- Google Maps links and Google Business Profile
- Web3Forms (`api.web3forms.com`)
- Google Analytics 4 (`G-QNPCPGHSTY`)
- Microsoft Clarity (`znkiz37swa`)

Cloudflare email obfuscation stays on. Do not add a header that disables it. The obfuscation script is served from this origin under `/cdn-cgi/scripts/`, so `script-src 'self'` covers it.

## Third-party inventory

| Dependency | Where it loads | Data it can see |
| --- | --- | --- |
| Google Analytics 4 `G-QNPCPGHSTY` | Live hostname only, skipped for bots, Lighthouse, and `?no_analytics=1` | Page path, click events. VIN query strings are stripped before this tag loads. |
| Microsoft Clarity `znkiz37swa` | Same live-hostname gate | Session replay. VIN inputs, VIN tiles, and displayed VIN nodes use `data-clarity-mask="true"`. |
| Tekmetric booking | `booking.tekmetric.com` modal and booking links | Whatever the customer types in Tekmetric after they open booking. |
| NHTSA vPIC and recalls | Browser `fetch` from VIN Decoder, Recall Checker, and What's Due | The VIN or year/make/model the customer asked to check. |
| Web3Forms | Contact, Careers, Fleet, Toolbox suggestion, Quick Questions, Garage Club | Name, phone, email, and message fields the customer submits. |
| Google Maps | Homepage iframe and outbound map links | The shop address query, not customer form data. |
| Cloudflare email obfuscation | `/cdn-cgi/` on the live hostname | Rewrites the published shop email in HTML. |

Customer names, phones, emails, and VINs are not written into analytics event parameters by `js/site.js`. Form pages mask those fields for Clarity.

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

Every public HTML page now includes this enforcing policy as a meta tag immediately after `<head>`. GitHub Pages cannot set response headers, and a meta policy cannot enforce `frame-ancestors`, `report-uri`, or `sandbox`. Keep the existing Cloudflare `X-Frame-Options` header.

```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com https://www.clarity.ms https://*.clarity.ms https://booking.tekmetric.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://www.googletagmanager.com https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://*.clarity.ms https://c.bing.com; font-src 'self'; connect-src 'self' https://api.web3forms.com https://garage-claims.truefixauto.workers.dev https://vpic.nhtsa.dot.gov https://api.nhtsa.gov https://www.googletagmanager.com https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://www.google.com https://clarity.ms https://*.clarity.ms https://c.bing.com https://cloudflareinsights.com; frame-src 'self' https://booking.tekmetric.com https://maps.google.com https://www.google.com https://www.youtube-nocookie.com https://player.vimeo.com; media-src 'self' blob:; worker-src 'self' blob:; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self' https://api.web3forms.com;
```

Cloudflare may send the same value as `Content-Security-Policy-Report-Only` during a preview. Do not add a second, different enforcing header.

### Why these exceptions exist

- `'unsafe-inline'` is required because pages ship inline JSON-LD, the GA4/Clarity bootstrap, and small booking `onclick` handlers. Tightening this later means nonces or hashes, which GitHub Pages cannot mint per request.
- `script-src` and `connect-src` include Google Tag Manager, Google Analytics, Clarity, and Tekmetric so stats and booking keep working.
- `connect-src` includes `vpic.nhtsa.dot.gov` and `api.nhtsa.gov` so VIN Validator, Recall Checker, and What's Due can reach NHTSA from the browser.
- `form-action` and `connect-src` include `api.web3forms.com` for Contact, Careers, Fleet, Toolbox suggestions, and Quick Questions.
- `frame-src` includes `booking.tekmetric.com` for the Schedule Service modal, plus Google Maps hosts if a map embed is added later. Current pages mostly link out to Google Maps rather than embedding it.
- `img-src` allows `data:` and `blob:` for inline SVG/canvas tools, plus analytics pixels.

## Rollback

These headers are not set by the Jekyll build or GitHub Pages. Rollback is a Cloudflare change only:

1. In Cloudflare, open the Transform Rule, Worker, or Snippet that adds the response headers.
2. Delete the `Content-Security-Policy-Report-Only` header, or disable that rule.
3. Purge the Cloudflare cache for `truefixauto.co` and `www.truefixauto.co`.
4. Reload Home, Contact, and Toolbox and confirm the response no longer includes the CSP header.
5. If an enforcing `Content-Security-Policy` was added later by mistake, remove that header the same way. Do not leave an enforcing policy in place while rolling back.

Local proof that the report-only value does not break the built site:

```
node scripts/csp-report-only.test.mjs --site _site
```

That test serves `_site` with the report-only header, opens the main tool and form pages, and fails if the browser reports a blocked first-party script, stylesheet, image, NHTSA request, or Maps frame. It does not turn the policy on for production.

## Site deploy rollback

GitHub Pages publishes whatever is on `main`. A bad deploy is rolled back by restoring the previous `main` commit, not by changing Cloudflare headers.

1. Identify the last good commit on `main`.
2. Revert the bad merge or commit on `main` (`git revert -m 1 <merge-sha>` for a merge commit).
3. Push that revert to `main`.
4. Wait for the GitHub Pages build to finish.
5. Confirm the live homepage no longer contains the bad change.
6. Purge the Cloudflare cache for `truefixauto.co` and `www.truefixauto.co` if the old HTML is still served.

Local proof:

```
node scripts/deploy-rollback.test.mjs
```

That test serves the current build, builds `origin/main` in a temporary worktree, serves that previous build, and checks that the previous homepage copy returns. It does not change the live site.

## Deploy gating

`.github/workflows/site-qa.yml` fails the Site QA job when checks fail. GitHub Pages still deploys `main` on its own. To make a critical QA failure block production:

1. In GitHub, open Settings → Branches → Branch protection rule for `main`.
2. Enable **Require status checks to pass before merging**.
3. Require the **Site QA / qa** check.
4. Do not allow bypass for administrators if the gate must be strict.

Until that rule exists, a failed Site QA run does not stop Pages from publishing `main`.

## Safe rollout

1. Add the headers on a Cloudflare preview or a staging hostname.
2. Open Home, Contact, Pricing, Toolbox, VIN Validator, Recall Checker, What's Due, and a service page.
3. Confirm Schedule Service opens Tekmetric, VIN decode still reaches NHTSA, the contact form still posts to Web3Forms, and Maps links still open.
4. Confirm GA4 and Clarity still load on the real hostname. Local and Playwright runs already skip those tags.
5. Watch the browser console and any CSP report endpoint for blocked Tekmetric, NHTSA, Maps, Web3Forms, GA4, or Clarity requests.
6. Switch CSP from report-only to enforcing only after those checks pass.

## Related site hardening already in the repo

- Web3Forms forms include a hidden botcheck checkbox as a spam honeypot. It is removed from keyboard navigation with tabindex="-1".
- Outbound `target="_blank"` links use `rel="noopener noreferrer"`.
- VIN and recall tools write NHTSA text with `textContent` or escaped HTML, not raw user VIN strings.
- `scripts/site-qa.mjs` checks booking links, JSON-LD, and policy drift before deploy.
