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