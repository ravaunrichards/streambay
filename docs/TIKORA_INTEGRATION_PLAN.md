# StreamBay × TIKORA Integration Plan

## Contract
StreamBay remains a separately maintainable product/repository and becomes a first-class feature inside TIKORA. Standalone development must not create production identity, payment or realtime infrastructure that conflicts with TIKORA.

## Reuse canonical services
| Capability | Owner | StreamBay behavior |
|---|---|---|
| Identity/SSO | TIKORA Supabase Auth | Shared session and canonical user ID |
| Profile name/avatar | TIKORA profile service | Read canonical profile; channel branding is separate |
| Database | TIKORA Supabase project | Namespaced tables and RLS after migration audit |
| Interactive realtime | Existing TIKORA LiveKit | Reuse for guest stages/co-hosts |
| Broadcast delivery | Approved streaming/CDN provider | Dedicated ingest/transcode/CDN; secrets server-side |
| Wallet/coins | TIKORA wallet | Reference existing balance and ledger APIs |
| Payments | TIKORA Merchant & Payments | Reuse enabled routes; no parallel checkout |
| Admin | TIKORA Admin Centre | Module controls with role-scoped permissions |
| Notifications | TIKORA notifications | Shared notification delivery |
| Hosting | Existing TIKORA/Render conventions | Separate web/API services only where justified |

## Stages
### 0 — Baseline and safeguards
Inventory files, tests, workflows, deployments and env vars; record main SHA; protect starter; create feature branch; verify TIKORA service and migration conventions before integration.

### 1 — Platform foundation
Modular frontend/API/service boundaries; preserve existing features; config validation, health/readiness, structured logging, fixtures, CI and staging gates.

### 2 — Production data and media
Canonical Supabase Auth; replace JSON production persistence with SQL migrations and RLS; private object storage, resumable upload, scanning, transcode queue, adaptive playback and CDN. Keep JSON only as local dev/test adapter during transition.

### 3 — Viewer and creator experience
Channel customization, subscriptions, search, history, playlists, comments, moderation, Creator Studio, short-form video, music metadata/player, movie/series catalogue models, captions, chapters and recommendation controls.

### 4 — Live and community
Scheduled/instant broadcast, secure stream keys, ingest, transcode, CDN playback, chat moderation, polls, interactive guests through existing TIKORA LiveKit, replay, clips and stream analytics.

### 5 — Rights, monetization and admin
Rights evidence, territory/time windows, copyright reporting and appeals; integrate TIKORA wallet and enabled payment routes only through approved APIs; memberships, tips, eligible advertising, rentals/purchases, revenue reporting; StreamBay controls in Admin Centre without weakening platform permissions.

### 6 — TIKORA product integration
Add StreamBay navigation and feature routing; verify shared login/logout, profile identity, avatar and notifications; feature flags and entitlements; deep links, session refresh, access revocation and cross-module behavior; synchronize standalone/integrated releases with versioned contracts.

### 7 — Production readiness
Security review, threat model, penetration and RLS tests; load tests for upload/playback/search/chat/live; rights/moderation drills; backup/restore; observability/cost review; accessibility/device matrix; staging smoke test, controlled rollout and rollback.

## Migration discipline
Before integrated SQL, inspect the latest migration number and applied state in canonical TIKORA. Use the next available canonical number; never infer it from an old snapshot. Prefer additive/reversible changes. Do not alter/drop existing TIKORA tables, auth providers, functions, policies or payment paths without separate review. StreamBay tables use a clear namespace and canonical user references. Never run production migrations from a developer machine or expose service-role keys in browser code.

## Release acceptance
A stage is complete only with code, tests, migration evidence, deployment evidence, monitoring and rollback. Green CI alone does not prove production integration. Record exact commit SHA, environment, test results and deployed service health.

## Verified TIKORA integration baseline — 28 December 2026

The integration repository and live provider footprint have now been inspected rather than inferred.

- TIKORA GitHub repository: `ravaunrichards/Tikora`.
- The canonical Supabase project is already in use by TIKORA. The inspected project currently reports 238 applied migration records and 41 active Edge Functions.
- The checked-in `supabase/migration-manifest.json` and SQL directory each contain 237 numbered migration entries. All 237 version IDs match the applied ledger. One additional applied ledger record, version `20261227104549` named `206_wipay_wallet_card_checkout`, is not represented in the manifest. Treat this as a migration-reconciliation item; do not alter migration history or deploy another production migration until the owner resolves it.
- TIKORA already owns `public.posts`, `public.profiles`, `public.post_media_items`, `public.creator_playlists`, `public.creator_playlist_items`, `public.video_drafts`, `public.media_processing_jobs`, the private `tikora-media` bucket, and creator analytics routines.
- TIKORA's existing Creator Studio publishing flow uploads creator media into the existing private bucket and writes the canonical post/playlist records. Its FFmpeg worker currently creates MP4 renditions; it is not yet an adaptive HLS/DASH plus global CDN delivery platform.
- Existing TIKORA LIVE and its LiveKit integration remain the authority for authenticated interactive guests/co-hosts. Do not create a second LiveKit project.
- Existing TIKORA Wallet, gifts and Merchant & Payments remain the authority for coins and payment processing. Do not create a second wallet or checkout flow.

### Native integration proposal already opened

A first native StreamBay discovery/playback surface has been implemented on the TIKORA feature branch `feature/streambay-native-entertainment` and is proposed in [TIKORA PR #664](https://github.com/ravaunrichards/Tikora/pull/664). It adds an authenticated, immersive StreamBay screen that reads only published public video posts, resolves canonical creator profiles, obtains signed media URLs from `tikora-media`, and hands publishing and LIVE actions back to the existing Creator Studio and LIVE screens.

PR #664 is open and ready for review, not merged. No production TIKORA database, Edge Function, Render service or deployment was modified by that branch. The native screen is an integration slice; it does not yet represent the full standalone StreamBay product.

### Integration implementation guardrails

1. Keep canonical TIKORA Auth, `profiles`, creator content, storage, playlist tables, LIVE, wallet, and payment systems authoritative.
2. Avoid parallel StreamBay user/profile/playlist/wallet/storage schemas when an existing TIKORA model already satisfies the requirement.
3. Use a separately reviewed, additive migration only when an actual missing requirement is confirmed; reconcile the 238/237 migration inventory before selecting any next migration number.
4. Keep the standalone StreamBay product modular and independently testable, but version its contracts against the native TIKORA screen.
5. Use a managed media service and adaptive streaming/CDN architecture for standalone production. Do not promote local JSON/file persistence or the current single-rendition TIKORA worker as a global video-delivery solution.
6. Do not publish or distribute movies, series, tracks or music videos until the relevant master, composition, synchronization, territory, term and other distribution rights have been documented.
