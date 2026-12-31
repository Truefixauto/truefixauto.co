# Garage Club claims checker

Tiny Cloudflare Worker and D1 database for TrueFix Garage Club prize claims. Do not deploy from this preview branch until the owner asks. The site keeps working if this Worker is not deployed yet: the claim form falls back to email and marks the claim unverified.

The Worker stores a peppered SHA-256 hash of the phone number and of the request IP. It does not store the raw phone number or raw IP.

## Deploy

Run these from `workers/garage-claims` after `npx wrangler login`.

```sh
npx wrangler d1 create garage-claims
```

Copy the returned `database_id` into `wrangler.toml`, replacing `REPLACE_AFTER_D1_CREATE`.

```sh
npx wrangler d1 execute garage-claims --remote --file=./schema.sql
npx wrangler secret put PEPPER
npx wrangler deploy
```

`wrangler secret put PEPPER` prompts for the secret. Use a long random value. Do not put the pepper in git or in the site code.

The site reads the Worker URL from `CLAIMS_CHECKER_URL` in `js/garage-club.js`. After a new deploy, update that constant if the Worker URL changes, then rebuild and publish the site.

## API

- `POST /claim` with JSON `{ "name", "phone", "email", "vehicle", "code" }`. `email` is optional.
- `GET /status` returns `{ "month", "approvedCount", "remaining" }` with no personal data.

CORS allows only `https://truefixauto.co` and `https://www.truefixauto.co`.

## Local check

```sh
node test/logic.test.mjs
```
