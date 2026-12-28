# StreamBay — Premium Video, Music, Movies & Live Platform

StreamBay is an original-branded entertainment and creator platform being developed as a standalone product and a first-class TIKORA integration. It is inspired by common video-platform capabilities, not affiliated with or a copy of YouTube.

## Current starter implementation

The existing starter includes:
- Responsive desktop/mobile interface with category chips, video search, trending, subscriptions, history and creator channel pages.
- Account registration and login; passwords hashed with Node's `scrypt` and signed, expiring bearer tokens.
- Video uploads (MP4, WebM, MOV, M4V), playback with HTTP byte-range support, title/description/category.
- Creator channels, subscribe/unsubscribe, video likes, comments, view counts and channel profile editing.
- Playlists with private, unlisted and public visibility, owner-only management and duplicate-safe video items.
- Creator Studio overview with authenticated totals for published videos, views, likes, comments and subscribers, plus top and recent uploads.
- JSON file persistence for local development; uploads stored separately.
- API smoke tests using Node's built-in test runner; no third-party runtime dependencies.

## Product direction

The full StreamBay product roadmap covers:
- Videos, vertical short-form, long-form, premieres and creator channels.
- Licensed movies, TV series, episodes and collections.
- Music, artists, albums, tracks, music videos, radio and playlists.
- Live broadcasting, interactive guest stages, moderated chat, polls, clips and replay.
- Creator Studio, customizable channel layouts, team permissions and analytics.
- Memberships, tips, eligible advertising, paid content and creator business tools.
- Rights management, copyright reporting, moderation, age controls and privacy settings.
- TIKORA SSO, shared profiles, existing LiveKit for interactive guests, existing wallet/payment services and Admin Centre integration.

## Product and engineering documentation

- [Product blueprint](docs/PRODUCT_BLUEPRINT.md)
- [Technical architecture](docs/ARCHITECTURE.md)
- [TIKORA integration plan](docs/TIKORA_INTEGRATION_PLAN.md)
- [Security, rights and trust requirements](docs/SECURITY_RIGHTS_AND_TRUST.md)
- [Delivery roadmap and launch gates](docs/ROADMAP.md)

## Requirements and local development

- Node.js 20 or newer.
- Run `npm test`.
- Run `npm start` and open `http://localhost:3000`.
- Set a strong `SESSION_SECRET` before any deployment. `MAX_UPLOAD_MB` defaults to 500.
- Copy `.env.example` only as a local template if your host loads it; this code reads environment variables directly and does not load `.env` itself.

## Local data

The local database is written to `data/db.json`; uploaded media goes to `uploads/`. These folders are ignored by Git to avoid committing private user data and large media. JSON storage and local disk are for local testing or a single-instance starter only.

## Current TIKORA integration

A native integration proposal is available in [TIKORA PR #664](https://github.com/ravaunrichards/Tikora/pull/664). It is an authenticated public-video discovery/player surface that reuses TIKORA posts, profiles, private media storage, Creator Studio and LIVE. The PR is open and not merged or deployed; it is not the full standalone platform. The [integration plan](docs/TIKORA_INTEGRATION_PLAN.md) records the inspected live schema and migration reconciliation item.

## Production status and critical gaps

**This repository is not yet a production-scale video platform.** The current API does not implement production Supabase integration, managed media storage/CDN, resumable uploads, transcoding, large-scale live broadcast, movies/music licensing, complete moderation/rights management, monetization or a full admin console. Playlist data currently uses the local JSON adapter and does not replace production database/RLS policies.

Before public production use, implement and verify managed database migrations and RLS, private object storage, CDN and adaptive transcoding, malware/content scanning, robust authorization, a shared edge/API rate limiter (the starter's in-memory endpoint limits are process-local only), CSRF protections for cookie auth, email verification and recovery, copyright/takedown/appeals, privacy controls, analytics, accessible captions, search/recommendations, creator monetization, backups/restores, monitoring, load testing and security review.

Do not distribute movies, music or other third-party works without the required rights. Do not put production secrets in source control or browser code.

## TIKORA integration rules

- Use the canonical TIKORA Supabase Auth/project and profile identity in integrated mode; do not create a second production identity silo.
- Reuse the existing TIKORA LiveKit project for interactive guests/co-hosts; use a scalable ingest/transcode/CDN provider for large broadcast audiences.
- Reuse existing TIKORA Wallet and Merchant & Payments APIs; do not duplicate balances, payment processor settings or checkout.
- Add StreamBay tables through the next verified canonical TIKORA migration number after inspecting the actual migration history.
- Preserve existing working code, data, credentials, integrations and deployments. Use additive, reviewed migrations and feature flags.

## Existing starter layout

- `server.js` — HTTP server, API routes, auth, upload parsing and byte-range playback.
- `public/index.html` — interface structure and dialogs.
- `public/styles.css` — responsive styling.
- `public/app.js` — feed, search, channel, upload and interaction logic.
- `tests/server.test.js` — API smoke tests.
- `data/` — local JSON persistence created on first run.
- `uploads/` — local uploaded media.
