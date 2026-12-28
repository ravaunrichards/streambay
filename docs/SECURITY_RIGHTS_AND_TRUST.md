# StreamBay Security, Rights and Trust Requirements

## Identity and authorization
Integrated sessions use canonical TIKORA Supabase Auth and server-verified JWTs. Every API route enforces authentication, ownership, channel-role and entitlement checks server-side. Channel roles are least-privilege and distinct from platform administrator roles. Support session revocation, refresh lifecycle, account recovery and email verification through canonical identity services. Apply CSRF protections for cookie-authenticated state changes, strict CORS and secure headers.

## Upload and media security
Validate file signature, codec/container, size, duration and decoded media; never trust extension or browser MIME. Quarantine uploads until scanning/review; use random object keys, private buckets, short-lived signed URLs, quota enforcement and rate limits. Protect against decompression bombs, malformed media, parser exploits, path traversal and oversized metadata. Isolate resource-limited media workers and patch dependencies.

## Secrets
Commit placeholders only. Never commit Supabase service-role keys, JWT secrets, LiveKit API secrets, stream keys, payment credentials, storage keys or signing keys. Store secrets in approved hosting secret stores, rotate and audit access. No secrets in client-visible variables, browser bundles, logs, analytics or screenshots.

## Copyright and licensed catalogues
Require uploader rights attestations and evidence. Track rights holder, work/recording identifiers, territories, permitted uses, exclusivity, effective dates and expiry. Support notices, counter-notices/appeals, repeat-infringer process, evidence retention and audit logs with qualified legal review. Movies/episodes require distribution rights. Music may require separate recording, composition/publishing, synchronization, performer and territory rights. A consumer music subscription does not grant platform rebroadcast/distribution rights. Use a qualified fingerprinting/rights provider where appropriate; do not claim proprietary Content ID parity without a proven licensed system.

## Live safety
Verify channel eligibility and age settings before live access. Use secure, revocable stream keys and never redisplay full keys after initial creation. Provide moderators, blocked terms, slow mode, timeouts, bans, reports, audience controls and emergency stop. Apply chat rate limits, spam/bot detection and escalation. Document recording/chat retention.

## Privacy and abuse
Provide visibility, comments, messaging and recommendation controls; explain personalization and offer non-personalized discovery where feasible. Minimize sensitive demographic data and retain only as needed. Provide export/deletion workflows subject to legal retention. Threat-model account takeover, impersonation, payment fraud, stream hijacking, scraping, spam, harassment, illegal content reporting, copyright abuse and insider access. Build review queues, appeals, moderator audit logs and incident playbooks.