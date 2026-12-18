# VGenToolNya v0.3.6

**[⬇ Download the Chrome extension ZIP](https://github.com/Nekori347/VGenToolNya/releases/download/v0.3.6/VGenToolNya-0.3.6.zip)** · [First installation](https://github.com/Nekori347/VGenToolNya/blob/v0.3.6/README.en.md#guide-install) · [Upgrade an existing installation](https://github.com/Nekori347/VGenToolNya/blob/v0.3.6/README.en.md#guide-upgrade) · [Full feature guide](https://github.com/Nekori347/VGenToolNya/blob/v0.3.6/README.en.md#features)

## What's new

- **Localization:** Expanded Simplified Chinese coverage to Help Center navigation, 92 articles and Chinese annotations on 43 illustrations, as well as more of Challenges, saved lists and browsing pages; filled in missing translations elsewhere.
- **New features:** Prices, discounts and licenses on listing cards; views and likes on home feed artwork; bulk tag presets; native blocklist import and export.
- **Improvements:** Separate link-opening and sensitive-content preview options; indented notifications within expanded likes and follows groups; minor interface layout and styling adjustments.
- **Fixes:** Resolved overlapping panels and chat tooltips, stale controls after reloading, Challenges overview display issues and clipped artwork editor Boost frames; reduced stutter when scrolling challenge entries.

## Install or update

**Updating an existing installation to v0.3.6:** This release adds Help Center coverage. Previous builds can notify you of the update but cannot install it automatically. Follow the manual update steps below.

**Manual update:**

1. Extract the new ZIP. Copy everything inside the new `chrome-mv3` folder into your original installation folder, replacing existing files.
2. Open `chrome://extensions`, find the existing VGenToolNya card and click the circular-arrow **Reload** button (enable Developer mode if needed).
3. Refresh all open VGen, Vsona and Help Center pages, then select **Check running version** under **About the extension**.

> Keep the original installation folder and extension entry. Do not uninstall or load a second copy. After replacing the files, reload the extension and refresh the website. If the version has updated but the interface remains old, fully quit and reopen Chrome.

**First installation:** Download and extract the ZIP, enable Developer mode in `chrome://extensions`, click **Load unpacked**, select the `chrome-mv3` folder containing `manifest.json`, then open or refresh VGen.

[Full installation guide](https://github.com/Nekori347/VGenToolNya/blob/v0.3.6/README.en.md#guide-install) · [Upgrade guide and troubleshooting](https://github.com/Nekori347/VGenToolNya/blob/v0.3.6/README.en.md#guide-upgrade)

<details>

<summary><b>Detailed release notes and feature demos</b></summary>

### 🧭 Listings and the home feed

Commission service and product cards now display available prices, discounts and usage licenses by default, with options to reveal details on hover or hide them. Existing display preferences carry over.

![Hover over a service card to compare prices and licenses](https://raw.githubusercontent.com/Nekori347/VGenToolNya/v0.3.6/docs/screenshots/browse-hover-real-en.gif)

- **Links** — Choose how service and product links open independently. Keep VGen’s default behavior or open a new tab in the foreground or background.

- **Sensitive content** — Keep VGen’s defaults, reveal on hover or preview automatically. Set this separately for artwork, services, products and notifications your account can already view.

- **Home feed stats** — Artwork thumbnails across the home feed can now display view and like counts, controlled by a shared Stats switch. [Explore browsing options](https://github.com/Nekori347/VGenToolNya/blob/v0.3.6/README.en.md#area-browse)

![Turning on Stats adds views and likes to the lower left of home feed thumbnails](https://raw.githubusercontent.com/Nekori347/VGenToolNya/v0.3.6/docs/screenshots/home-stats-toggle-en.gif)

### 🖼️ Bulk tag editing

VGen’s native portfolio bulk editor now supports the same search and discovery tag presets as the individual artwork editor. Adjust tags across selected works while preserving their unique search tags. [Bulk editing guide](https://github.com/Nekori347/VGenToolNya/blob/v0.3.6/README.en.md#feature-bulk-edit)

![Search tag presets in the native bulk editor](https://raw.githubusercontent.com/Nekori347/VGenToolNya/v0.3.6/docs/screenshots/portfolio-bulk-search-tags-live-en.gif)

![Discovery tag presets in the native bulk editor](https://raw.githubusercontent.com/Nekori347/VGenToolNya/v0.3.6/docs/screenshots/portfolio-bulk-discovery-tags-live-en.gif)

### 🛡️ Blocklist Import & Export

Import and export VGen’s native blocklist for backup or migration. Preview a file before importing it in bulk. The extension identifies duplicate entries and accounts already on your list. [Import and export instructions](https://github.com/Nekori347/VGenToolNya/blob/v0.3.6/README.en.md#feature-block-list)

Import and export controls appear beside VGen’s native blocklist. Preview accounts to be blocked and existing blocks before confirming.

![The native Blocked header with controls to export or preview a list.](https://raw.githubusercontent.com/Nekori347/VGenToolNya/v0.3.6/docs/screenshots/blocklist-controls-en.png)

![Blocklist import preview](https://raw.githubusercontent.com/Nekori347/VGenToolNya/v0.3.6/docs/screenshots/blocklist-preview-live-en.png)

Extension backups can optionally include the complete blocklist, with a separate preview and confirmation when restoring it.

### 🌐 Localization updates

The Simplified Chinese language pack now covers Help Center navigation and 92 articles, with Chinese annotations on 43 illustrations across 19 articles. Coverage also extends to more of Challenges, saved lists and browsing pages, with additional missing translations filled in elsewhere. [Localization examples](https://github.com/Nekori347/VGenToolNya/blob/v0.3.6/README.en.md#feature-interface)

### 🔔 Notifications and usability

- Expand a group of likes or follows to see each notification indented under its heading.

- Fixed overlapping panels on the home page, in chats and in notifications. Controls no longer linger or appear twice after reloading the extension.

- Fixed display issues on the Challenges overview and made status labels easier to read.

- Made minor adjustments to interface layouts and component styling.

![Expanding the follows and likes groups in the notification drawer.](https://raw.githubusercontent.com/Nekori347/VGenToolNya/v0.3.6/docs/screenshots/notification-likes-follows-en.gif)

### 🛠️ Fixes for VGen display issues

- Reduced stutter when scrolling long lists of challenge entries.

- Kept chat tooltips visible above message bubbles and reactions.

- Fixed clipped Boost frames when scrolling the artwork editor sidebar.

---

This project was developed using vibe coding. The artist leads product design, feature planning and hands-on testing, with AI assisting in technical research, software development, debugging, maintenance and documentation.

</details>
