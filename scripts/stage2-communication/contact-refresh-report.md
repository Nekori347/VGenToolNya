# Contact identity and refresh review

Baseline: 0.3.7 Demo.2 (public review commit c3459ae; local acceptance source 4ce3c071). The packed test opens two real extension settings pages; only the public profile reply is simulated. The component test uses the production settings and sidebar components, trusted browser clicks, and a synthetic transport. Neither contacts a VGen account.

| Case | Before change | Required result |
| --- | --- | --- |
| Settings: refresh all; same handle now has a new user ID | Old proof remains | Original ID and note owner remain; stale proof revoked |
| Settings: refresh one and decline replacement | No save; old proof remains | Revocation persisted before asking; declining does not reinstate it |
| Settings: accept replacement | One save, no prior revocation | First revoke, then bind new ID only on explicit confirmation; old note never changes owners |
| Sidebar: offline after identity expired | Last success overwritten; next click dispatched without checking | Keep old public data and both success clocks; background retry backs off, explicit chat verifies, failed verification produces no dispatch |
| Account changes while verification is pending | Cached profile could skip check | Pending result discarded; no save or dispatch |

Data compatibility: profileFetchedAt is the last successful profile fetch (six-hour display cache). identityVerifiedAt is set by a successful matching handle and ID lookup (independent six-hour validity). profileRetryAt delays background retries for fifteen minutes and is not evidence of identity. Old imported/cached proof without a positive clock requires a lookup. Cache-only fields are excluded from exported backups. A failed read preserves cached public data, ownership and notes. A fresh matching cached identity can open without a new request. Worker re-reads live storage on dequeue; native executor also rejects if the time limit passes during lookup.

## Recheck from the checkout

- npm run check; npm run build; npm test
- node --import tsx --test tests/contact-refresh-review.test.mjs tests/trusted-native-profile.test.mjs
- node scripts/stage2-communication/contact-refresh-packed.mjs
- node scripts/stage2-communication/contact-refresh-review.mjs
- Set VGEN_TEST_CHROME to a Chromium binary if the project-local default is unavailable. Set EXT_TEST_BUILD to an absolute unpacked candidate path to test the exact final package, rather than the local build.
- To reproduce the original UI failure, run the new component harness with --baseline in an isolated checkout of c3459ae with the current component harness copied separately. That option reports the observed behavior without imposing repaired expectations.

The real worker storage and isolated UI results are covered here; changing actual VGen identities or opening real customer conversations is neither required nor exercised.

