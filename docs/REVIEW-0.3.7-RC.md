# VGenToolNya 0.3.7 release candidate review (not released)

The previous Demo.3 review remains the architectural baseline. This follow-up is deliberately limited to the narrow Challenge discovery navbar, official-shaped package/upgrade checks, final user-facing drafts, and real interaction acceptance. No stable release, signed release asset, tag, or update index change is included.

## Narrow Challenge discovery header

The previous width fitting checked collisions against the extension controls but did not account for CJK soft line breaks reducing the intrinsic flex width of the native navigation. A native navigation link could therefore paint over the search field while the header reported no overflow. Merely extending the fitting predicate still overlapped in a calibrated replay and was rejected.

The candidate applies a no-wrap constraint only to localized discovery navigation links, only inside the Challenge header when extension controls exist, at the native desktop breakpoint. If the existing control layout has moved to its overflow lane, the search uses the native compact gutter. No JavaScript lifecycle, global font, or mobile breakpoint changes are introduced.

Independent review of production-code replay with real public SSR DOM and native styled-components CSS: 15 widths × 4 display combinations; 40 cases with visible VSONA, final minimum gap +12 px; at Chinese 1180 px, calculated gap -112 to +28; 1024/1000/991 px -112 to +12; other three combinations unchanged, widths <=990 unchanged. Some pre-existing narrow desktop document overflow remains unchanged. The replay does not reproduce all real website assets and is not an actual MV3 visual-acceptance result.

## Official-shaped package and upgrades

The three earlier public signed .33/.35/.36 packages and their member hashes were independently rechecked (31/31/39). .33 to .35 accepts the same-scope installation; the .35 to .36 additional Help scope correctly requires manual update. The previous .36 manifest compared with the candidate retains the extension key, identity, permissions, script scope and resources. A local unsigned stable-shaped candidate has been built and accepted by the .36 release archive verifier for all 39 entries. The exact same-source stable-shaped .144 package passed the complete 349-test suite (0 failures, 0 skips), including independent ZIP extraction and update/restore protocol tests. ZIP SHA-256: 2a9bd590d63c70b5584d48a25b9ff7f32ac152fc5a8e182b6129178684792f58. This verifies offline compatibility only, not the future production signature or download index.

Windows isolated Chromium launch/handshake was intermittent and timed out before reaching the current live page or actual update request. The current installed Demo must not be declared upgraded using this report alone. Real visual acceptance and original-profile data-readback are outstanding until the dedicated browser is restored; historical and isolated replay results are separate evidence.

The accompanying Chinese and English release notes are drafts. They must not be treated as a public release announcement.