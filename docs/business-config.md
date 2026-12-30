# Business config

TrueFix Auto keeps shop facts in `_data/business.yml`. Promotions stay in `_data/promo.yml`. Rebuild the site after either file changes.

## What lives where

| File | Use it for |
| --- | --- |
| `_data/business.yml` | Name, tagline, address, phone, hours, holiday hours, Google rating and review count, set prices, diagnostic policy, warranty, storage, mobile fee, military discount, referral terms, Tekmetric booking URL, Google Business Profile URL, financing partners, footer social links, and the `locations:` list |
| `_data/promo.yml` | The current advertised offer: on/off switch, code, headline, vehicle limit, expiry, and holiday-bar copy |

Do not change established prices, warranty terms, or shop policies unless Cowboy has approved the new wording.

## How templates read the data

Jekyll exposes the file as `site.data.business`. Shared includes already read from it:

- `_includes/nav.html` — phone and Tekmetric shop id
- `_includes/footer.html` — phone, address, hours, email, booking URL, social URLs
- `_includes/warranty.html` — warranty heading and booking shop id
- `_includes/holiday-bar.html` — booking URL
- Other `_includes/` booking buttons — Tekmetric shop id
- `pricing.html` — set prices

Older pages still use the original top-level keys (`phone_tel`, `oil_price`, `price_99_99`, `diagnostic_price`, `diagnostic_first_price`, `hours_spec`, `special_hours_spec`, `street`, `city_line`, `rating`, `review_count`, `warranty_sentence`). Keep those keys in sync when you edit nested values.

## Common updates

1. **Review count or rating.** Change `review_count` and `rating`, and the matching fields under `locations` for `colorado-springs`.
2. **Hours or holiday hours.** Update `hours`, `hours_es`, `hours_spec`, `holiday_hours`, and `special_hours_spec`. Schema hours are stored as JSON fragments because many pages inline them.
3. **A set price.** Update both the top-level key (`oil_price`, `euro_oil_price`, `alignment_price`, and so on) and `prices:`. Then rebuild and spot-check `pricing.html`.
4. **Booking URL.** Update `tekmetric_shop_id` and `booking_url` together. Also update `booking_url` in `_data/promo.yml`.
5. **Footer social links.** Edit `social:` only. Footer order is Instagram, Facebook, TikTok, YouTube, Threads, Google. Do not add Yelp or LinkedIn to the footer.
6. **A future location.** Copy the `colorado-springs` item in `locations:`, give it a new `id`, and set `primary: false`. Keep `colorado-springs` as the primary shop until a new primary is chosen. Top-level keys still describe the primary shop so current pages keep working.

## After you edit

```bash
jekyll build
node scripts/site-qa.mjs --site _site
```

The QA runner flags price, warranty, diagnostic-waiver, promo, footer-social, and Tekmetric drift.

## Staff analytics

Staff and owner checks on the live site can add `?no_analytics=1` to the address, for example `https://truefixauto.co/?no_analytics=1`. That skips the Google Analytics and Clarity loader for that visit. Do not add an IP filter in this repository.

## Privacy notes

- The shop email may appear in HTML pages and the footer. Cloudflare email obfuscation stays on.
- Do not put the plain shop email in `llms.txt` or `llms-full.txt`.
- Refer to the owner as Cowboy only.
