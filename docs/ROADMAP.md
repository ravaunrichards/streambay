# StreamBay Delivery Roadmap

This roadmap is a delivery sequence, not a claim that these features are already implemented.

| Phase | Deliverable | Exit evidence |
|---|---|---|
| 0 | Baseline, branch, architecture, CI and safeguards | Starter tests pass; baseline SHA/workflows recorded |
| 1 | Modular app/API, canonical auth, database/RLS, channel roles | Auth integration, migration and RLS policy tests |
| 2 | Resumable upload, private storage, scanning, transcode, CDN playback | Upload/resume/scan/transcode/playback tests and QoE metrics |
| 3 | Search, recommendations, channels, subscriptions, history, playlists, comments | Viewer E2E journeys and privacy controls |
| 4 | Channel customization, Studio, scheduling, analytics and team roles | Role matrix tests, creator E2E and analytics reconciliation |
| 5 | Artist/album/track, music video, licensed movies/series and entitlements | Rights metadata and territory-window enforcement tests |
| 6 | Live ingest, broadcast CDN, chat, moderation, guest stages, replay and clips | Concurrent audience/load tests, stream health and safety drills |
| 7 | Memberships, tips, ads, paid content and revenue reporting | Ledger reconciliation, entitlement, fraud and payout tests |
| 8 | Moderation, rights portal, appeals, platform controls and audit | Admin RBAC, appeals and incident drills |
| 9 | TIKORA navigation, SSO, profile, wallet/notifications and feature flags | Cross-module E2E, deployed smoke tests and rollback evidence |

## Launch gates
- No unresolved critical/high security findings.
- No production dependence on JSON persistence or ephemeral local media disk.
- No unlicensed movie/music catalogue.
- No public live streaming before moderation, stream-key security, age/safety policy and emergency controls.
- No payments before merchant enablement, ledger reconciliation, refunds, chargebacks, compliance and payout controls.
- Load-tested CDN/storage cost model; tested backup and restore; accessibility/mobile/low-bandwidth playback verified; deployed TIKORA SSO and sign-out propagation verified.