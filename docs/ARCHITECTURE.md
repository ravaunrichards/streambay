# StreamBay Technical Architecture

## Current baseline
The main branch is a small Node.js starter with a single HTTP server, static HTML/CSS/JS, JSON-file persistence, local-disk uploads, bearer-token authentication, byte-range playback and API smoke tests. The README lists production gaps. Preserve this working baseline while replacing local-only infrastructure incrementally.

## Target boundaries

```text
TIKORA shell → StreamBay feature route / standalone web entry
  ├─ Shared TIKORA Supabase Auth and canonical profile
  ├─ StreamBay API: authorization, metadata, feed, search
  ├─ Creator Studio and channel management
  ├─ Media ingest → quarantine/scan → transcode/package → object storage → CDN
  ├─ Live control plane → broadcast ingest/transcode/CDN
  │                      └→ existing TIKORA LiveKit for interactive guests
  ├─ Search/recommendation/analytics
  ├─ Trust, safety, rights and moderation
  └─ Existing TIKORA Wallet / Merchant & Payments APIs
```

## Recommended repository structure
- `frontend/` — standalone app, reusable feature module, routes and design system.
- `backend/api/` — typed routes, validation, authorization and service layer.
- `backend/workers/` — media, notifications, analytics and moderation jobs.
- `streaming/ingest/` — provider adapters, stream-key lifecycle and broadcast orchestration.
- `streaming/playback/` — signed playback, manifests, entitlement and DRM/provider adapters.
- `media-pipeline/` — upload sessions, scanning, transcoding, thumbnails, captions and packaging.
- `database/migrations/` and `database/seeds/` — versioned SQL and safe demo metadata.
- `security/` — threat model, policies, secrets inventory and security tests.
- `infrastructure/` — Render, storage/CDN/provider examples and runbooks.
- `docs/` — product, architecture, integration, API, operations and rights documentation.
- `tests/unit/`, `tests/integration/`, `tests/e2e/`, `tests/load/`.
- `.github/workflows/` — CI, dependency/security checks and deployment gates.

## TIKORA shared-service contract
- Integrated mode uses the existing TIKORA Supabase project and Auth. No second production Supabase project or duplicate identity authority.
- StreamBay profiles/channels reference canonical TIKORA user IDs; canonical name/avatar stay sourced from TIKORA while channel branding remains channel-specific.
- Preserve TIKORA login/logout propagation and session revocation.
- Standalone development may use documented local mocks; production uses canonical TIKORA environment values and server-side configuration.
- No production secrets in Git, client bundles or docs; `.env.example` contains placeholders only.
- Do not create a new LiveKit project. Reuse existing TIKORA LiveKit credentials server-side for interactive guest stages.
- Large-audience broadcast requires a scalable ingest/transcoding/CDN provider. LiveKit is the interactive participant layer, not an assumed global broadcast CDN.
- Wallet, coins, payment processors and payout authorization remain TIKORA-owned. StreamBay calls approved server APIs and never duplicates balances or checkout paths.

## Data domains
Canonical user references; channels and channel roles; media assets and metadata; audio tracks, movies, series, seasons, episodes and releases; upload sessions and transcode jobs; captions, chapters and thumbnails; playlists and items; follows, history, likes, comments and reactions; live events, sessions, stream keys, chat and recordings; rights holders, licenses, territory windows and takedown cases; moderation reports, cases, appeals and actions; membership entitlements, revenue events/splits and payout references; minimized analytics events and aggregates. Each table requires ownership boundaries, indexes, retention, RLS and policy tests.

## Media lifecycle
1. Authenticate creator and authorize channel role.
2. Create short-lived upload session with size/type/quota limits.
3. Upload resumable chunks directly to private object storage via signed URLs.
4. Quarantine; validate file signatures, codecs, duration and size; malware scan.
5. Run safety and rights checks; keep unpublished media private while checks are pending.
6. Transcode adaptive renditions (HLS/DASH as supported), poster, thumbnail, waveform, captions and metadata.
7. Publish immutable manifests and metadata transactionally.
8. Deliver through CDN with signed playback URLs/cookies and entitlement checks.
9. Record privacy-minimized analytics and enforce retention/deletion.

Never trust file extension or client MIME alone. Never store media binaries in Supabase relational rows or expose local paths.

## Playback and live
Use HLS and/or DASH with device-appropriate bitrate ladders, object storage, CDN, signed URLs, origin protection, range requests and cache controls. Support captions, multiple audio tracks and accessibility metadata. Apply DRM only when required by licensors and supported by selected provider. Live control plane manages event metadata, authorization, stream-key rotation, schedule, status and replay. Broadcast ingest/transcode/CDN handles audience distribution; existing TIKORA LiveKit handles interactive guest contribution. Chat/reactions/polls require realtime channels, persistence, rate limits and moderation. Recordings enter the normal scan/transcode/publish lifecycle.

## Reliability and operations
Structured logs with correlation IDs and secret redaction; metrics for API latency/errors, queue depth, upload/transcode failures, playback QoE, live ingest and CDN cost; actionable alerts/runbooks; tested metadata backup/restore and object-storage lifecycle; idempotent jobs, retries/backoff/dead letters; rate limits, quotas and graceful degradation. CI includes lint/format, type checks, unit/integration tests, dependency audit, secret scan, migration checks and build. Deploy through staging, health checks, smoke tests and documented rollback.