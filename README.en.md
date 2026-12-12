# VGenToolNya

<img src="public/icons/icon-128.png" width="64" height="64" alt="VGenToolNya logo">

A browser extension that helps you read VGen in your language, keep up with messages, and reuse the work that goes into each commission or portfolio post.

**[Download the latest release](https://github.com/Nekori347/VGenToolNya/releases/latest)** · [Release history](https://github.com/Nekori347/VGenToolNya/releases) · [Feedback](https://github.com/Nekori347/VGenToolNya/issues) · [简体中文](README.md)

## At a glance

| What you want to do | Tools you can use |
| --- | --- |
| Read pages and client responses | Interface localization, original/localized/bilingual display, translation tools for commission forms |
| Keep up with conversations | Chat drawer, search, quick replies, read controls, grouped like and follow notifications |
| Handle commissions and publish work | Proposal, delivery, review, private note and portfolio presets; portfolio ordering |
| Find information quickly | Frequently visited profiles, client information, reference currency conversion, update checks |

## Screenshots

These screenshots show the released 0.3.0 extension running on demo pages in Chrome. Messages, commissions, AI output, and rates are examples.

### 1. Settings and content translation

![Light settings page showing feature groups and content translation controls](docs/screenshots/settings-overview.png)

Find settings by feature and control how the interface and different kinds of content are translated.

### 2. Bilingual portfolio tags

![Portfolio category chips show the original and translated labels on separate lines](docs/screenshots/portfolio-bilingual.png)

When Immersive Translate supplies a translation, supported portfolio category chips show both versions on separate lines.

### 3. Chat and AI assistant

![VGen chat with read indicators and the AI assistant showing a quotation, draft reply, and back-translation](docs/screenshots/chat-assistant.png)

Quote selected messages, draft a reply, and insert it into the VGen composer. Sending remains your choice.

### 4. Cooperation reviews and private notes

![Cooperation review and private note fields with separate presets and writing controls](docs/screenshots/review-and-note.png)

Reviews and private notes each have their own text presets, writing points, and AI settings.

### 5. Commission proposals

![Proposal scope field with a text preset, AI draft, and back-translation](docs/screenshots/proposal-helper.png)

Apply a text preset or use the optional assistant to draft the scope of the commission.

### 6. Final delivery

![Final delivery form with the native attachments area, a text preset, and a draft preview](docs/screenshots/delivery-helper.png)

Reuse delivery notes alongside the native attachments area. The final delivery still uses VGen’s submission flow.

### 7. Currency and price previews

![Currency settings showing the main and secondary currencies and a two-line price preview](docs/screenshots/currency-preview.png)

Choose a main display currency and an optional secondary currency. Amounts and rates shown here are examples; VGen determines the amount you actually pay.

### 8. Version and updates

![About page showing the installed version, update status, and daily check control](docs/screenshots/release-check.png)

See the installed version, check for updates, or open the GitHub release notes from About.

## Feature details

- **Interface and language:** Simplified Chinese and English are included; you can import compatible language packs. Choose original, localized, or bilingual display. Immersive Translate supplies its own translations; VGenToolNya adjusts their layout where supported.
- **Chat and notifications:** Find conversations and earlier messages in the drawer, insert quick replies, and control read behavior. Likes and follows can be grouped independently of other notifications.
- **Commissions and clients:** Keep separate presets for proposal scope, final delivery, cooperation reviews, and private notes. Translate supported client responses and copy either the original or translation. View cooperation information in creator views where native data is available.
- **Portfolio:** Keep global or individual publishing presets, organize search tag groups, and reorder work with the enhanced layout where supported or VGen’s native list.
- **AI assistance:** Quote messages, draft or revise replies, and draft text for supported commission forms. Review the back-translation before using it. Configure providers, models, business prompts, and automatic actions separately. You choose what to send or submit.
- **Frequent access and currency:** Keep shortcuts to VGen profiles with your own notes, and see reference currency conversions where supported.
- **Data and maintenance:** Export settings and resources, import them into the extension, manage local caches, and check your installed version in About.

## Install

1. Download the **VGenToolNya ZIP** from the assets on the [latest release page](https://github.com/Nekori347/VGenToolNya/releases/latest). Extract it to a folder you plan to keep.
2. Open `chrome://extensions` in Chrome, enable **Developer mode**, and select **Load unpacked**.
3. Select the `chrome-mv3` folder containing `manifest.json`. Refresh VGen and open settings with the gear in the page header.

## Upgrade

Extract the new ZIP to a temporary folder. Copy the **contents** of the new `chrome-mv3` folder over the directory you originally loaded. In `chrome://extensions`, choose **Reload** on the existing VGenToolNya entry, then refresh VGen. Keeping the same entry and directory preserves your settings, presets, and caches in the current browser.

**Settings → About the extension** offers manual checks and optional daily checks. If an update is available, open GitHub and replace the files as described above. Beta builds can find Beta and stable releases; the stable channel follows stable releases only.

## Requirements and privacy

Installation requires desktop Chrome. Some features depend on your VGen login, role, and the controls VGen provides on that page. Bilingual formatting requires the relevant translations from Immersive Translate. AI is optional: choose a provider and model under **AI Service**, then add your own API key. Enabled AI actions send only the content needed for the selected operation to your provider, and the provider’s pricing applies.

Settings, presets, personal notes, enabled history, and translation caches are stored in your browser’s extension storage. Standard backups exclude API keys. See [Privacy and data](docs/PRIVACY.md).

VGenToolNya is an unofficial extension for VGen. The source code uses the [MIT license](LICENSE); third-party assets and fonts retain their own licenses.
