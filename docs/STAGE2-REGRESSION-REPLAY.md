# Offline Stage 2 regression replay

From the repository root with Node 22.12+ (Node 24 used for acceptance):

```sh
npm ci
npx playwright install chromium
npm run test:notices
node scripts/stage2-communication/notice-delayed-commit.cjs
```

On Linux CI with missing browser system libraries, use `npx playwright install --with-deps chromium`. Alternatively set `VGEN_TEST_CHROME` to a compatible Chromium executable. For extension-loading tests use Playwright's **full Chromium**, not a headless shell or a branded browser that disables loading unpacked extensions. No logged-in profile, neighbouring checkout, `NODE_PATH`, build-time secrets, or private Git history is needed. Only installing packages and the browser requires internet access; the tests use synthetic local data, not VGen account traffic.

**What the notification run checks:** 22 + 33 + 20 + 9 + 56 + 46 + 74 = 260 states across 90 activity IDs, including 20 explicit nontranslation controls. It checks localized, bilingual and original modes, nine notification badge/drawer cases, and a same-text service whose identity changes under a mounted card. A failed assertion, missing case, missing activity or failed child process makes the command fail. The compatibility entry `node scripts/stage2-communication/notice-i18n.cjs` runs the same first batch. Results are written to a fresh directory under `test-results/notifications/`; public fixtures are native UI strings, enumerated activity codes and synthetic display names. No evidence directory, private capture, or copied customer history is a test input. This is real React and Chromium running mock data, not all possible production-account states. The delayed-commit replay adds 31 checks for the committed-model lifecycle, including bounded native-language fallback, a trusted pointer interaction, wake and teardown; see [notification lifecycle](STAGE2_NOTIFICATION_LIFECYCLE.md).

**Storage and adjacent behavior:**

```sh
npm run check
npm run build
node scripts/stage2-data/packed-restore.cjs
node scripts/stage2-data/chat-idb-benchmark.cjs
node scripts/check-stage2-reference-coverage.mjs
node scripts/regression-tag-intent.cjs
node scripts/stage2-communication/contact-refresh-packed.mjs
node scripts/stage2-communication/contact-refresh-review.mjs
```

* Packed restore uses two real extension settings tabs in an isolated test profile. It checks malformed input, stale writers/previews, recovery of exchange rates, and four interruptions of the background worker. Recovery must produce one complete configuration, not a mixture. A synthetic test profile and results are under `test-results/stage2-data/`.
* IndexedDB search loads 20,000 synthetic messages, compares results, order, account separation, equal timestamps and the older-browser fallback. Its reference implementation is a small copy of the previous full-scan search in `tests/fixtures/chat-history-fullscan-baseline.ts`, not a checkout of an unavailable commit. Timings depend on the machine; sparse/no-hit searches aren't presumed faster.
* Reference/upload and confirmation UI: packaged extension, 488 assertions. Tag changes: single and bulk editing, including concurrent changes to the same field versus changes to an unrelated field; no publishing.
* Other standalone entry points exercised: `scripts/regression-business-owners.cjs`, `regression-order-ai-scope.cjs`, `regression-order-pickers.cjs`, `regression-attachment-intent.cjs`, `regression-order-recovery.cjs`, `regression-preset-readback.cjs` (all under `scripts/`); `quick.mjs`, `contact.mjs`, `read-tabs.mjs` under `scripts/stage2-communication/`. This is not a claim that every archived script for earlier releases is a current acceptance gate.

React and React DOM are locked **development** dependencies of the browser fixtures. No extension entry point imports them for this change.
