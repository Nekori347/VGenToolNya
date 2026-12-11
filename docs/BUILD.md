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

Publish the matching checked ZIP first and confirm it downloads. Only then update the corresponding `beta` or `stable` entry in `updates.json` on the default branch using the tag, exact manifest version, and computed SHA-256:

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

The updater reads this public static index without a GitHub API token. It derives links to this repository's release notes and ZIP; an unpacked installation never runs or installs downloaded code. A future Web Store build uses browser-managed updates instead.

Before each release, review the exact source tree, reachable history and final ZIP separately. Keep authenticated DOM snapshots, private screenshots, logs, local paths, customer records, credentials, backups, and internal project notes outside the public tree. A public asset must have a clear provenance and permission to distribute. Suspend publication if review finds a credential or a high-risk authorization defect. Browser fixtures must use synthetic data and an isolated profile. For example, `node scripts/beta-updates-browser.mjs` tests the update controls using a fixture index.
