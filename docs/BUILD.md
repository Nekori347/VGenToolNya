# Build and release

Use Node.js 22.12 or newer (Node.js 24 is recommended) and run:

```sh
npm ci
npm run check
npm test
npm run build
```

The unpacked extension is in `.output/chrome-mv3`. The worker is built with static, packaged native-operation functions. VGen page scripts cannot select a function, source, or destination for Chrome injection. Builds record the source Git revision. To prepare a GitHub release, build a clean, reviewed checkout and run `npm run release`. The packager verifies the extension identity, actual manifest and build version, permissions, and a fixed set of distributable files before producing `release-build/VGenToolNya-<version>.zip` and `SHA256SUMS.txt`.

Release a Beta as a GitHub pre-release; its tag is `v<version>`. Stable tags have no Beta suffix. Advance Chrome's numeric manifest version for every public build, even when the stable release shares the same major, minor, and patch identifiers with its Beta. Keep the extension public key and corresponding ID.

Publish the checked ZIP from the exact release tag first. From that checkout, run `npm run release:verify-index` to verify the official published release, resolved Git tag and an anonymous ZIP download against the local archive. Once it passes, run `npm run release:verify-index -- --write` to update the intended channel in the local `updates.json`; review and commit that single file to the default branch separately. The command never publishes, pushes, or installs anything. For example:

```json
{
  "schema": 1,
  "stable": null,
  "beta": {
    "tag": "v0.3.0-beta.1",
    "manifestVersion": "0.3.0.85",
    "sha256": "<64 hexadecimal characters from SHA256SUMS.txt>"
  }
}
```

The updater reads this public static index without a GitHub API token. It derives links to this repository's release notes and ZIP; the signed installer below is optional. A future Web Store build uses browser-managed updates instead.

Before each release, review the exact source tree, reachable history and final ZIP separately. Keep authenticated DOM snapshots, private screenshots, logs, local paths, customer records, credentials, backups, and internal project notes outside the public tree. A public asset must have a clear provenance and permission to distribute. Suspend publication if review finds a credential or a high-risk authorization defect. Browser fixtures must use synthetic data and an isolated profile. For example, `node scripts/beta-updates-browser.mjs` tests the update controls using a fixture index.

## Update-check and notice regression

The background worker owns the validated release index, last successful check, timing, and retry state. Chrome alarms only wake it at the persisted due time; checks started by multiple events join one request. A failed or invalid index never proves that the installed version is current. An old V1 cache is read when V2 is absent; the V1 record stays available to historical builds and real manual checks still work with automatic checks off.

An active VGen document first reserves a notice for a short, bounded time. The release is marked as seen only after that document presents it and acknowledges the same reservation. An ACK lost after commit is safe to replay using the same document and token, without another write; temporary ACK failures are retried within the existing lease. If the document closes before any ACK commits, expiration lets another active page recover the unconfirmed notice instead of marking it seen falsely.

Run the focused unit regression, then test the real About and notice UI from an isolated snapshot using the stable channel and the synthetic index. Change the channel only in the snapshot; do not reuse a real profile or edit the public index:

```sh
node --import tsx --test tests/release-update-scheduling.test.mjs
node scripts/release-update-package-browser.mjs "<source>" "<isolated stable WXT package>" "<Chrome executable>" "<evidence dir>"
```

The browser fixture exercises the actual one-shot alarm with a controlled worker clock, corrupt-cache rendering, and navigation while a reservation is outstanding. It does not change the installed Demo or exercise signed-file installation.

## Signed in-extension updates

Releases starting with 0.3.1 have a signed manifest separate from the ZIP, covering the source revision, extension ID, versions, release channel, and the exact archive and managed files. The installed public key is the authority; the release index can announce updates but cannot authorize a package by itself.

1. Build and package a clean reviewed checkout with `npm run release`.
2. Generate the manifest with `npm run release:prepare-proof`. On the configured maintainer’s Windows profile, run `pwsh -NoProfile -File scripts/sign-release-proof.ps1 -Version 0.3.1` with the correct version, then verify with `npm run release:verify-proof`.
3. Publish the ZIP, checksum file, and same-version `.update.json` and `.update.sig` assets. Verify the tag, anonymous downloads and signature before changing `updates.json` via the separate verified-index commit.

The owner runs `scripts/release-key-setup.ps1` in a local PowerShell 7 window. Enter the backup passphrase there, keep it separately from the encrypted PKCS#8 backup, and save the backup offline. The wizard verifies recovery by importing the encrypted backup and signing a challenge, then protects the local signing copy with Windows user-level encryption. Use `-Mode Restore -Backup <file>` under a Windows user without an existing signing copy; confirm the known public fingerprint. Keep all private signing files and the passphrase out of GitHub, CI, artifacts and chat.

The updater’s optional Chrome permissions cover GitHub and its release asset host. Only the full extension settings tab can request directory access or install after an explicit click. Updates with new privileges use the manual upgrade path. The automatic download switch only prepares signed packages.

<a id="site-compat-regression"></a>

## Site-deployment compatibility regression

Run this locally for changes that depend on VGen UI, module registration, or response contracts; no new remote release gate is required.

1. Record the source revision/worktree, the tested VGen build, and exact candidate package. Use the real packaged content script, page bridge and worker; a fixture may control site inputs and final transport, but must not inject a discovered reader/helper or a success value in place of discovery.
2. Select the variants that the change depends on. Each covered boundary needs a compatible variant and a rejection case:
   - Build directory/number, module re-numbering, flat vs. packed registration, module aliases, and ambiguous/unknown candidates.
   - Late mount/re-mount, generated class or nesting change, SPA/route/account switch, outdated in-flight response, and altered data/cursor schema.
   - Native compatibility patch: different build with the proven same defect, same build/unknown implementation, corrected upstream, adjacent modules, and unrelated route.
   - For a write: document/actor/target verification, full read and preview, explicit confirmation, reject stale or ambiguous state with zero writes, and verify native read-back. A failed write proof must not disable independently verified reads or change the native flow.
3. Verify actual UI in the real relevant VGen page when available, using an existing isolated session and blocking writes, read receipts and external AI. Test state changes only with synthetic data/transport. Capture visual positions before/after and scroll frames or metrics for dynamic performance; distinguish fixture, real read-only page, static risk, and not yet verified.
4. Check the candidate manifest and every delivered file against the package to be used. Reload in the same temporary Chrome profile and same extension path without uninstall, and restart to verify prior settings, quick replies, work presets and relevant persisted data. Do not transplant a real profile. Do not swap the fixed Demo until acceptance; retain the old program package separately for rollback.

In the 0.3.6 Demo worktree, parallel checks must not build in shared `.wxt` or `.output`. From that worktree, `pwsh -NoProfile -File scripts/build-isolated-remediation.ps1 -Lane <name>` creates separate WXT and output directories under the project cache; it reads the existing `node_modules` rather than installing dependencies. The printed `VGEN_SCRATCH_BUNDLE` is the fixture input, not the fixed Demo. The review owner builds the one integration artifact needed for final acceptance and verifies the target path separately. Running `build:demo` in the worktree only targets that worktree's own `Demo` folder, not the main project's fixed Demo.

The local upgrade check in the Demo worktree is `node scripts/remediation-upgrade-browser.mjs "<old unpacked program>" "<candidate unpacked program>" "<evidence dir>"`. Set `VGEN_TEST_CHROME` to the standalone Chromium executable if needed. It performs an actual Extensions Reload in a synthetic browser profile, then verifies the new MV3 worker and state after restart. It does not confirm a live user profile or Web Store update.
