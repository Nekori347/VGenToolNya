<a name="tour-top"></a>

# VGenToolNya

<img src="public/icons/icon-128.png" width="64" alt="VGenToolNya">

VGenToolNya is a Chrome extension for VGen, bringing built-in interface localization, content translation, enhanced chat and notifications, AI-assisted communication, currency conversion, commission tools, and portfolio management directly into VGen. Features can be configured to suit your workflow.

This project was developed using vibe coding. The artist leads product design, feature planning and hands-on testing, with AI assisting in technical research, software development, debugging, maintenance and documentation.

**[⬇ Download the public stable version](https://github.com/Nekori347/VGenToolNya/releases/latest)** · [Install](#guide-install) · [Upgrade](#guide-upgrade) · [Usage](#guide-use) · [Feedback](https://github.com/Nekori347/VGenToolNya/issues) · [简体中文](README.md)

<a name="features"></a>

## Feature Guide

<table>
<thead><tr><th>Area</th><th>Feature</th><th>What it adds</th></tr></thead>
<tbody>
<tr><td rowspan="2"><strong><a href="#area-language">🌐 Interface &amp; Language</a></strong></td><td><a href="#feature-interface">Built-in interface localization</a></td><td>Localized labels across VGen, original and bilingual modes, Help Center localization</td></tr>
<tr><td><a href="#feature-packs">Language packs &amp; appearance</a></td><td>Custom language packs, import and export, plus extension themes</td></tr>
<tr><td rowspan="3"><strong><a href="#area-browse">🧭 Browsing Enhancements</a></strong></td><td><a href="#feature-browse-cards">Listing cards</a></td><td>Prices, discounts and licenses on cards; separate opening behavior for services and products</td></tr>
<tr><td><a href="#feature-sensitive-previews">Sensitive previews</a></td><td>Independent preview behavior by content type</td></tr>
<tr><td><a href="#feature-home-stats">Home feed stats</a></td><td>Views and likes on artwork thumbnails in the home feed</td></tr>
<tr><td rowspan="5"><strong><a href="#area-chat">💬 Chat</a></strong></td><td><a href="#feature-messages">Message drawer</a></td><td>Full message and translation previews, pinning, shelving, archiving, and filters</td></tr>
<tr><td><a href="#feature-history">Message history &amp; search</a></td><td>Local history, search across chats or in one conversation, and jump to the original message</td></tr>
<tr><td><a href="#feature-conversation">Conversation view</a></td><td>Keep unread, read indicators, persistent timestamps, and open at the latest message</td></tr>
<tr><td><a href="#feature-input">Composer tools</a></td><td>Quick replies and pre-send character checks</td></tr>
<tr><td><a href="#feature-assistant">AI Chat Assistant</a></td><td>An embedded workspace for quoting messages, refining drafts, and back-translation</td></tr>
<tr><td rowspan="2"><strong><a href="#area-translation">🔤 Content Translation</a></strong></td><td><a href="#feature-content-ai">AI content translation</a></td><td>Translation options by content area, manual and automatic translation, custom prompts and cached results</td></tr>
<tr><td><a href="#feature-immersive">Immersive Translate compatibility</a></td><td>Bilingual layout adjustments and extra translation controls</td></tr>
<tr><td rowspan="2"><strong><a href="#area-notifications">🔔 Notifications</a></strong></td><td><a href="#feature-drawer">Notification drawer</a></td><td>Browse by category and find earlier notifications</td></tr>
<tr><td><a href="#feature-groups">Grouped activity</a></td><td>Group likes and follows separately</td></tr>
<tr><td rowspan="2"><strong><a href="#area-prices">💱 Currency &amp; Prices</a></strong></td><td><a href="#feature-currency">Dual currencies &amp; exchange rate</a></td><td>Choose currencies and see their exchange rate in the header</td></tr>
<tr><td><a href="#feature-amounts">Listing &amp; order conversions</a></td><td>Reference conversions for listings, quotes, payments, fees and proceeds</td></tr>
<tr><td rowspan="5"><strong><a href="#area-commissions">📋 Commissions &amp; Clients</a></strong></td><td><a href="#feature-client">Client review enhancements</a></td><td>Recommendation rates, review overviews and shortcuts to copy client details</td></tr>
<tr><td><a href="#feature-brief">Commission forms</a></td><td>Translate answers and copy original or translated text</td></tr>
<tr><td><a href="#feature-files">Attachment uploads &amp; downloads</a></td><td>Batch reference downloads, client folders and drag-and-drop final delivery uploads</td></tr>
<tr><td><a href="#feature-templates">Commission text presets</a></td><td>Separate presets for proposals, deliveries, reviews and private notes</td></tr>
<tr><td><a href="#feature-drafting">AI drafting</a></td><td>Workflow prompts, drafting points, generated text and back-translation</td></tr>
<tr><td rowspan="2"><strong><a href="#area-ai">✨ AI Services</a></strong></td><td><a href="#feature-models">Providers &amp; models</a></td><td>API provider setup, default and dedicated translation models</td></tr>
<tr><td><a href="#feature-prompts">Workflow prompts</a></td><td>Customize prompts for translation, chat and commission drafting</td></tr>
<tr><td rowspan="5"><strong><a href="#area-works">🖼️ Portfolio</a></strong></td><td><a href="#feature-portfolio">Visual portfolio sorting</a></td><td>Masonry drag and drop, live preview and group sorting</td></tr>
<tr><td><a href="#feature-insights">Portfolio stats</a></td><td>Thumbnail statistics for the artist dashboard and public portfolios</td></tr>
<tr><td><a href="#feature-publishing">Publishing presets</a></td><td>Complete presets or presets for individual fields and tags</td></tr>
<tr><td><a href="#feature-bulk-edit">Bulk tag editing</a></td><td>Search and discovery tag presets in the native bulk editor</td></tr>
<tr><td><a href="#feature-portfolio-extra">More portfolio tools</a></td><td>Media upload status, profile and portfolio link copying, original-title protection</td></tr>
<tr><td><strong><a href="#area-access">👤 Frequent Visits</a></strong></td><td><a href="#feature-frequent">Frequent Visits sidebar</a></td><td>Profile and chat shortcuts, notes and a configurable layout</td></tr>
<tr><td rowspan="2"><strong><a href="#area-data">📦 Data &amp; Maintenance</a></strong></td><td><a href="#feature-preferences">Backup &amp; migration</a></td><td>Settings, language packs and presets, plus local record management</td></tr>
<tr><td><a href="#guide-upgrade">Extension updates</a></td><td>Update checks, in-page alerts and in-extension installation</td></tr>
<tr><td><strong><a href="#area-safety">🛡️ VGen Account Safety</a></strong></td><td><a href="#feature-block-list">Blocklist Import &amp; Export</a></td><td>Backup, import preview and duplicate detection</td></tr>
</tbody>
</table>

<a name="area-language"></a>

## 🌐 Interface & Language

<a name="feature-interface"></a>

### Built-in Interface Localization

VGenToolNya includes a localization system that works directly in VGen’s interface, with Simplified Chinese included. It covers much of the site, from the home feed, artist profiles and service listings to portfolios, commission management, Vsona and other work areas.

Use the site header to switch between original, localized and bilingual labels. Interface localization and translation of messages or other user-authored content are separate features.

![Live VGen home page with Simplified Chinese labels](docs/screenshots/localization-home-localized.jpg)

<details>

<summary>Original and bilingual display modes</summary>

![Same live VGen home page: original text](docs/screenshots/localization-home-original.jpg)

![Same live VGen home page: original and Simplified Chinese labels together](docs/screenshots/localization-home-bilingual.jpg)

</details>

<a name="feature-help-center"></a>

<details>

<summary><b>Additional pages and Help Center localization</b></summary>

**Expanded localization** · v0.3.6

The bundled Simplified Chinese pack covers Help Center navigation and 92 articles, with Chinese annotations on 43 illustrations across 19 articles. It also expands coverage of Challenges, Saved lists and the browsing catalogue.

![VGen Help Center with the Simplified Chinese language pack enabled](docs/screenshots/help-article-live-zh.jpg)

![VGen Challenges on the live site with the Simplified Chinese language pack](docs/screenshots/challenge-real-zh.jpg)

![Vsona character profile: the gallery, design references and navigation use the Simplified Chinese interface. Character descriptions and work titles remain as published.](docs/screenshots/vsona-profile-real-zh.jpg)

[Public profile: Riaeluki](https://vsona.vgen.co/riaeluki-)

</details>

<a name="feature-packs"></a>

### Language Packs & Appearance

Create, import and export your own language packs. The extension can use a light or dark theme, follow VGen’s theme on the site, or follow your system theme on the standalone settings page.

<details>

<summary>Language packs and appearance settings</summary>

![Language and appearance settings](docs/screenshots/language-controls-en.jpg)

![Language pack settings](docs/screenshots/language-packs-en.jpg)

</details>

[Back to Feature Guide](#features)

<a name="area-browse"></a>

## 🧭 Browsing Enhancements

<a name="feature-browse-cards"></a>

### Listing Cards · v0.3.6

VGen commission service and product cards display available prices, discounts and usage license information. Keep the details visible, reveal them on hover, or hide them. Services and products have separate options for opening links normally, in a foreground tab or in a background tab.

![Hover over different commission cards to see prices and usage licenses](docs/screenshots/browse-hover-real-en.gif)

<a name="feature-sensitive-previews"></a>

### Sensitive Previews · v0.3.6

Choose native behavior, hover to reveal or automatic previews separately for artwork, services, products and notifications. Previews apply where VGen already makes the content available to your account.

<details>

<summary>Browsing and preview settings</summary>

![Browsing enhancement settings](docs/screenshots/browse-controls-full-en.jpg)

</details>

<a name="feature-home-stats"></a>

### Home Feed Stats · v0.3.6

Adds view and like counts to artwork thumbnails across VGen’s home feed. A shared Stats switch beside the feed tabs controls their visibility.

![Turning on Stats adds views and likes to the lower left of home feed thumbnails](docs/screenshots/home-stats-toggle-en.gif)

[Back to Feature Guide](#features)

<a name="area-chat"></a>

## 💬 Chat

<a name="feature-messages"></a>

### Message Drawer

The VGen message drawer shows full messages and translations. Pin, shelve or archive conversations and filter the list by category.

<details>

<summary>Message list and local history settings</summary>

![Message list and history settings](docs/screenshots/chat-list-en.jpg)

</details>

<a name="feature-history"></a>

### Message History & Search

Adds local message history and full-text search to VGen chat. Search across conversations in the message drawer, or within an open chat, and jump to the original message. Each account has its own history and configurable storage limit.

![Searching locally saved messages in the message drawer](docs/screenshots/chat-drawer-search-live-en.gif)

![Searching within a conversation and locating the original message](docs/screenshots/chat-locate-live-en.gif)

Search covers only messages loaded and saved in this browser. Local records can be managed or cleared by account.

<a name="feature-conversation"></a>

### Conversation View

Enhances VGen conversations with read receipts, persistent timestamps and shortcuts to the latest message. With **Keep unread** enabled, opening a chat leaves it unread so you can choose when to mark it as read. These conversation enhancements can be configured independently.

![VGen conversation with message status, timestamps, Keep unread, and the AI Chat Assistant workspace](docs/screenshots/conversation-en.jpg)

<a name="feature-input"></a>

### Composer Tools

Adds a quick-reply library and pre-send character checks to the chat composer. Save reusable messages with optional notes, reorder them, and set rules for allowed or restricted character types.

<details>

<summary>Quick replies and character checks</summary>

![Choose a quick reply and insert it into the message composer](docs/screenshots/chat-quick-reply-live-en.gif)

![Chat input assistance settings](docs/screenshots/chat-input-settings-en.jpg)

</details>

<a name="feature-assistant"></a>

### AI Chat Assistant

An AI workspace built into VGen chat supports quoting messages from either participant, discussing context over multiple turns, translation, drafting and refining replies.

Edit drafts, switch between versions and check the back-translation. A selected draft can replace or be appended to text in the chat composer. Customize the amount of conversation context, business background, writing preferences and prompts.

![Quote a message, review a sample draft and back-translation, then insert the draft into the chat composer](docs/screenshots/chat-ai-quote-live-en.gif)

*This walkthrough uses a sample AI response to illustrate the draft workflow in the extension interface.*

<details>

<summary>Chat and assistant settings</summary>

![AI communication assistant settings](docs/screenshots/chat-ai-settings-en.jpg)

</details>

[Back to Feature Guide](#features)

<a name="feature-translation"></a>

<a name="area-translation"></a>

## 🔤 Content Translation

<a name="feature-content-ai"></a>

### AI Content Translation

Built-in AI translation for user-authored content covers chat messages, commission text and notes, final delivery messages, collaboration reviews, private notes, client review history, artist bios and service descriptions.

Choose AI translation, Immersive Translate, or no translation enhancement independently for supported content areas. AI translation supports manual and automatic triggers, customizable models and prompts, and locally cached translations.

![Original messages and sample translations displayed together in VGen chat](docs/screenshots/translate-en.jpg)

*The translated text shown is a sample response.*

<details>

<summary>Translation settings</summary>

![Content translation settings by region](docs/screenshots/translation-regions-en.jpg)

</details>

<a name="feature-immersive"></a>

<details>

<summary><b>Immersive Translate compatibility</b></summary>

Bilingual layouts keep translated categories and tags readable. The extension also provides translation controls for supported content such as client answers and reviews that Immersive Translate may miss.

</details>

[Back to Feature Guide](#features)

<a name="feature-notifications"></a>

<a name="area-notifications"></a>

## 🔔 Notifications

<a name="feature-drawer"></a>

### Notification Drawer

The notification drawer in VGen’s header supports category filters and loads earlier notifications within each category.

<a name="feature-groups"></a>

### Grouped Activity

Group likes and follows separately while keeping each group’s unread indicator. Individual notifications are indented when a group is expanded; grouping can be configured independently for likes and follows.

![Opening the follows and likes groups separately in the VGen notification drawer.](docs/screenshots/notification-likes-follows-en.gif)

<details>

<summary>Grouping settings</summary>

![Grouping likes while leaving follows separate](docs/screenshots/likes-only-en.jpg)

</details>

[Back to Feature Guide](#features)

<a name="area-prices"></a>

## 💱 Currency & Prices

<a name="feature-currency"></a>

### Dual-Currency Prices & Header Exchange Rate

Adds dual-currency prices throughout supported VGen pages and an exchange rate display in the site header. Choose your primary and secondary display currencies.

![The reference exchange rate in the VGen header.](docs/screenshots/header-exchange-rate-en.png)

<a name="feature-amounts"></a>

### Listing & Order Conversions

See reference conversions beside service starting prices, quotes, amounts paid, fees and net proceeds. The estimate updates as you edit supported pricing fields.

![Converted prices on a public VGen storefront](docs/screenshots/currency-public-scene-en.jpg)

![Reference conversions for project subtotal, payment, fees and payout in an order (sample amounts)](docs/screenshots/payment-en.png)

<details>

<summary>Currency and display settings</summary>

![Currency conversion settings](docs/screenshots/currency-settings-full-en.jpg)

</details>

VGen’s own prices and totals govern quotes, payments and settlement.

[Back to Feature Guide](#features)

<a name="area-commissions"></a>

## 📋 Commissions & Clients

<a name="feature-client"></a>

### Client Review Enhancements

Enhances client cards in orders and chats with recommendation rates, color-coded card accents, and a review overview where negative feedback exists. Copy the username or profile link directly from the card.

![Recommendation rate and review overview on a client card (fictional example)](docs/screenshots/client-history-en.png)

<details>

<summary>Client card settings</summary>

![Client card preview in extension settings](docs/screenshots/orders-customers-en.jpg)

</details>

<a name="feature-brief"></a>

### Commission Forms

Adds per-answer translation to commission forms, with optional automatic translation and separate controls for copying the original or translated answer as plain text.

![Translation and copy controls beside each answer in a commission form](docs/screenshots/commission-answers-sample-en.png)

<a name="feature-files"></a>

### Attachment Uploads & Downloads

Download commission reference files together and organize them by client. Drag files from your computer into VGen’s final delivery editor to add attachments, with upload completion status and completed file counts (`v0.3.5`).

![Batch download control for commission reference attachments](docs/screenshots/reference-group-en.png)

![Drag files into Final Delivery and view the upload status and completed count (isolated draft demonstration)](docs/screenshots/final-delivery-drop-en.gif)

<a name="feature-templates"></a>

### Commission Text Presets

Separate text preset libraries for proposals, final deliveries, collaboration reviews and private notes are available directly in their corresponding VGen editors. Review presets can also include recommendation choices, tags and anonymity options.

![Selecting a preset and reviewing the message in the Final Delivery form](docs/screenshots/delivery-preset-live-en.gif)

<a name="feature-proposal"></a>

<a name="feature-delivery"></a>

<a name="feature-review"></a>

<a name="feature-private"></a>

<details>

<summary>Other commission forms and preset management</summary>

![Select a proposal preset in the Scope editor](docs/screenshots/editor-scope-en.png)

![A review preset with a recommendation, tags and review text](docs/screenshots/review-final-en.jpg)

</details>

<a name="feature-drafting"></a>

### AI Drafting

Keep distinct drafting points, prompts and presets for proposals, final deliveries, reviews and private notes. Generate and edit a draft, compare a back-translation and insert the text into the original VGen editor for review.

[Back to Feature Guide](#features)

<a name="area-ai"></a>

## ✨ AI Services

<a name="feature-models"></a>

### Providers & Models

Connect your own API provider, select a default model, and configure a dedicated model for content translation.

<details>

<summary>Provider and model settings</summary>

![AI provider and model settings](docs/screenshots/ai-model-settings-en.jpg)

</details>

<a name="feature-prompts"></a>

### Prompts by Workflow

Set shared business context and writing preferences, and customize prompts for translation, AI chat, and individual commission drafting tasks. Automatic translation requests can be authorized separately.

<details>

<summary>Prompt settings</summary>

![AI business context and prompt settings](docs/screenshots/ai-prompt-settings-en.jpg)

</details>

[Back to Feature Guide](#features)

<a name="area-works"></a>

## 🖼️ Portfolio

<a name="feature-portfolio"></a>

### Visual Portfolio Sorting

Adds visual group sorting to VGen’s native masonry portfolio layout. Select multiple works, drag them together, preview the arrangement, and save through VGen.

**Multi-select group sorting** · `v0.3.4`

Select multiple nonadjacent works and move them together. Preview the insertion point and overall arrangement while preserving the selected works’ relative order.

![Selecting three works, dragging them as a group, and dropping them into a new position in the masonry layout.](docs/screenshots/portfolio-group-reorder-live-en.gif)

<a name="feature-insights"></a>

### Portfolio Stats · `v0.3.2`

See view and like counts on artwork thumbnails in the artist dashboard.

![View and like counts on artwork thumbnails in the artist dashboard](docs/screenshots/portfolio-panel-en.jpg)

**Public portfolio stats** · `v0.3.5`

Extends view and like counts to public portfolios, with a display switch beside the Portfolio tab.

![Turning on Stats above the public Portfolio tab displays views and likes on individual works](docs/screenshots/portfolio-stats-toggle-en.gif)

<a name="feature-publishing"></a>

### Publishing Presets

VGen’s artwork upload and edit pages support global presets and individual field presets. Combine fields in a global preset or save, manage and reuse titles, rich text descriptions, discovery tags, search tags and other artwork properties separately.

- **Global presets** combine reusable artwork properties, with the option to draw content from standalone presets.
- **Standalone presets** store titles, rich-text descriptions, discovery tags and search tags separately for use when uploading or editing artwork.
- **Search tag presets** can be applied in groups or adjusted individually, in editable fields for both regular artworks and verified commissions.

![Choosing a global preset in New Showcase fills the title, description and search tags](docs/screenshots/publishing-live-en.gif)

<details>

<summary>Creating a preset in extension settings</summary>

![Building a publishing preset with a title, description and search tags](docs/screenshots/publishing-en.gif)

</details>

<a name="feature-bulk-edit"></a>

### Bulk Tag Editing · v0.3.6

Extends VGen’s native bulk editor with search and discovery tag presets shared with the individual artwork editor. Adjust tags across the selected works while preserving their unique search tags. Preview changes before applying them.

![Adding three search tags to the two shared tags in the bulk editor](docs/screenshots/portfolio-bulk-search-tags-live-en.gif)

<details>

<summary>Bulk editing discovery tags</summary>

![Applying a discovery tag preset in the bulk editor](docs/screenshots/portfolio-bulk-discovery-tags-live-en.gif)

</details>

<details>

<summary>Tag preset settings</summary>

Manage search and discovery tag presets separately under **Portfolio → Publishing presets → Preset resources**. Bulk search tag presets check the tag limit for each selected artwork.

![Publishing presets and tag management settings](docs/screenshots/tag-settings-en.jpg)

</details>

<a name="feature-portfolio-extra"></a>

<details>

<summary><b>More portfolio tools</b></summary>

- Preserve original artwork titles in supported translation layouts and choose whether discovery tags start collapsed.
- See media upload progress and completion status in the artwork editor (`v0.3.5`).
- Open your profile or public portfolio from the artist dashboard and copy their links separately (`v0.3.5`).

![Media upload progress in the artwork editor (isolated draft demonstration)](docs/screenshots/portfolio-media-upload-en.gif)

![Dashboard shortcuts to open or copy profile and portfolio links](docs/screenshots/portfolio-links-en.png)

![Portfolio enhancement settings](docs/screenshots/portfolio-controls-en.jpg)

</details>

[Back to Feature Guide](#features)

<a name="area-access"></a>

## 👤 Frequent Visits

<a name="feature-frequent"></a>

### Frequent Visits Sidebar

Save contacts in the artist dashboard sidebar and add private notes. Open a profile or conversation from the same list. You can reorder contacts, adjust card and panel height, or collapse the list.

![Frequent Visits in the artist dashboard sidebar](docs/screenshots/frequent-en.jpg)

<details>

<summary>Contacts and sidebar layout</summary>

![Frequent visits settings](docs/screenshots/frequent-settings-en.jpg)

</details>

[Back to Feature Guide](#features)

<a name="area-data"></a>

## 📦 Data & Maintenance

<a name="feature-preferences"></a>

### Backup & Migration

Export and import extension settings, frequent visits, presets and language packs. Preview the data categories included in the backup before importing. Artwork presets can also be imported separately.

A backup can optionally include the VGen blocklist when the complete list is available. Restoring a blocklist requires a separate preview and confirmation.

Ordinary backups exclude API keys, automatic-request permissions, message history, AI chat and translation caches. Manage local message history and translation caches under **Data and maintenance**.

<details>

<summary>Backup and restore settings</summary>

![Data and maintenance settings](docs/screenshots/backup-settings-en.jpg)

</details>

### Extension Updates

Check for updates from the extension, get an in-page alert when a version is available (`v0.3.3`), and install through the extension. See [Upgrade](#guide-upgrade).

[Back to Feature Guide](#features)

<a name="area-safety"></a>

## 🛡️ VGen Account Safety

<a name="feature-block-list"></a>

### Blocklist Import & Export · v0.3.6

Import and export VGen’s native blocklist for backup or migration. Preview a file before importing it in bulk. The extension identifies duplicate entries and accounts already on your list.

Open VGen Safety settings directly from **Interface and language**. Import and export controls are available beside VGen’s native **Blocked** heading.

![Share Blocklist and Bulk Block next to VGen’s native Blocked heading.](docs/screenshots/blocklist-controls-en.png)

![Import preview with accounts to be blocked and already blocked](docs/screenshots/blocklist-preview-live-en.png)

Review accounts to be blocked, existing blocks, and unavailable accounts before confirming. Only new eligible accounts are added; existing blocks remain in place.

<details>

<summary>Safety settings shortcut</summary>

![Shortcut to VGen Safety settings in the extension](docs/screenshots/safety-entry-en.jpg)

</details>

[Back to Feature Guide](#features)

<a name="feature-versions"></a>

<a name="guide-install"></a>

## Install

### First installation

1. Open the [latest release](https://github.com/Nekori347/VGenToolNya/releases/latest). Under **Assets**, download `VGenToolNya-<version>.zip`. You do not need the Source code archive, signature or checksum files.
2. Extract the ZIP to a permanent folder you can keep in place.
3. In Chrome, type `chrome://extensions` into the address bar and press Enter.
4. Turn on **Developer mode** and click **Load unpacked**. Select the extracted `chrome-mv3` folder—the folder that directly contains `manifest.json`. Do not select the ZIP or its parent folder.
5. Once VGenToolNya appears in the extension list and is enabled, open VGen. If it is already open, refresh the page (`Ctrl+R` or `F5`; `⌘R` on macOS). You can then open the extension settings from the VGen header.

> Already have VGenToolNya installed? Follow the [upgrade instructions](#guide-upgrade) instead of loading a second copy.

<a name="guide-upgrade"></a>

## Upgrade

> **Updating from v0.3.5 or earlier to v0.3.6:** This release adds Help Center coverage, which the previous updater cannot install automatically. Use Option 2 below and keep your original installation folder and extension.

Save any commission, artwork or chat drafts you are editing before updating.

### Option 1: Update from within the extension (since v0.3.1)

Available on stable and beta builds that support in-extension updates.

1. Open the extension's standalone settings from the VGen header and go to **About the extension**.
2. When prompted on first use, allow release asset downloads and select the folder of your existing installation. Optional background downloads require separate permission.
3. Check for an update and select **Update now** when a new version is available. Follow the on-screen instructions.
4. Once it finishes, refresh all open VGen, Vsona and Help Center pages. In **About the extension**, select **Check running version** to check the running extension and open page status. If an old interface remains, reload the extension as described below, then refresh the pages.

### Option 2: Manually update the existing installation

**Keep the original installation folder and the existing VGenToolNya entry in Chrome.** Uninstalling it or loading a second copy may result in losing access to your existing settings and local data.

1. Download the new extension ZIP from the [latest release](https://github.com/Nekori347/VGenToolNya/releases/latest) and extract it.
2. Locate the folder Chrome currently loads: the original folder you chose during installation, which directly contains `manifest.json`.
3. Open the new `chrome-mv3` folder and copy **all files and subfolders inside it** into the original installation folder. Choose to replace existing files when prompted. Do not create a second `chrome-mv3` folder inside the original one.
4. Type `chrome://extensions` into Chrome's address bar and press Enter. Turn on **Developer mode**, find the existing VGenToolNya card and click its circular-arrow **Reload** button.
5. Return to VGen and refresh all open VGen, Vsona and Help Center pages (`Ctrl+R` or `F5`; `⌘R` on macOS). Reopen the standalone settings page if it was open.
6. Verify the version on Chrome's extension management page. Under **About the extension**, select **Check running version** to confirm the extension and open pages are running the new version. Help Center pages need to be refreshed manually.

> **Replacing files does not reload the extension.** Even if Chrome shows the new version, a VGen tab opened before the update may still show old controls. Refresh the website after reloading the extension.

<details>

<summary>Still seeing the old interface after updating?</summary>

- If Chrome still shows the old extension version, check that the new files were copied to the original installation folder, then click **Reload** again.
- If the extension version is correct but VGen still shows the old interface, refresh the affected pages. If that does not help, fully quit Chrome, reopen it and visit VGen again.
- Keep the existing extension installed rather than uninstalling and reinstalling to resolve a refresh issue.

</details>

<a name="guide-use"></a>

## Usage & Privacy

Features are available on the relevant VGen pages based on your role and sign-in status. Immersive Translate compatibility requires the Immersive Translate extension. To use AI features, configure a provider, model and API key under **AI Services**. Your chosen provider processes the text and context you submit and sets its own fees.

See [Privacy & Permissions](docs/PRIVACY.md) for storage and backup details.

VGenToolNya is an independent extension and is not affiliated with VGen. The project’s own code is available under the [WTFPL v2 license](LICENSE). [Third-party components and assets](public/third-party-notices.txt) follow their respective licenses.

[Feedback](https://github.com/Nekori347/VGenToolNya/issues) · [Back to top](#tour-top)

