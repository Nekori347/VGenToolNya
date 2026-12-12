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

## Signed in-extension updates

Releases starting with 0.3.1 have a signed manifest separate from the ZIP, covering the source revision, extension ID, versions, release channel, and the exact archive and managed files. The installed public key is the authority; the release index can announce updates but cannot authorize a package by itself.

1. Build and package a clean reviewed checkout with `npm run release`.
2. Generate the manifest with `npm run release:prepare-proof`. On the configured maintainer’s Windows profile, run `pwsh -NoProfile -File scripts/sign-release-proof.ps1 -Version 0.3.1` with the correct version, then verify with `npm run release:verify-proof`.
3. Publish the ZIP, checksum file, and same-version `.update.json` and `.update.sig` assets. Verify the tag, anonymous downloads and signature before changing `updates.json` via the separate verified-index commit.

The owner runs `scripts/release-key-setup.ps1` in a local PowerShell 7 window. Enter the backup passphrase there, keep it separately from the encrypted PKCS#8 backup, and save the backup offline. The wizard verifies recovery by importing the encrypted backup and signing a challenge, then protects the local signing copy with Windows user-level encryption. Use `-Mode Restore -Backup <file>` under a Windows user without an existing signing copy; confirm the known public fingerprint. Keep all private signing files and the passphrase out of GitHub, CI, artifacts and chat.

The updater’s optional Chrome permissions cover GitHub and its release asset host. Only the full extension settings tab can request directory access or install after an explicit click. Updates with new privileges use the manual upgrade path. The automatic download switch only prepares signed packages.
