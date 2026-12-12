# VGenToolNya

<img src="public/icons/icon-128.png" width="64" height="64" alt="VGenToolNya logo">

VGenToolNya is a browser extension for VGen with interface localization, content translation, chat enhancements, AI communication assistance, and commission tools. Publishing presets, client details, and profile shortcuts help reduce repetitive work.

**[Download the latest release](https://github.com/Nekori347/VGenToolNya/releases/latest)** · [Release history](https://github.com/Nekori347/VGenToolNya/releases) · [Feedback](https://github.com/Nekori347/VGenToolNya/issues) · [简体中文](README.md)

## Features at a glance

| Module | Features |
| --- | --- |
| Interface localization | Localized VGen controls, original and bilingual display, imported language packs |
| Content translation | Immersive Translate compatibility, separate AI translation, per-area controls, cached translations |
| Chat enhancements | Pin and archive conversations, search and jump to messages, manage read status, quick replies and writing-system checks |
| AI communication assistant | Quote messages, ask follow-up questions, draft and revise replies, translate and back-translate, insert drafts |
| Commission tools | Proposal and final delivery text presets, AI writing, and attachment downloads |
| Cooperation reviews | Review and private note presets, writing points, AI drafting and back-translation |
| Client information | Recommendation rate, recent reviews, profile indicators, and quick profile copying |
| Portfolio tools | Drag to reorder, global publishing presets, title and rich-text presets, discovery and search tags |
| Notification enhancements | Categories, history, and grouped like and follow notifications |
| Utilities | Frequent-visit shortcuts, secondary currency display, batch attachment downloads |
| Settings and maintenance | In-browser settings, AI service setup, backups and update checks |

## Feature details

The screenshots show release 0.3.0 on the live VGen site and in extension settings. Personal and sensitive details are redacted in workflow screenshots. The chat AI assistant is described in text. Bilingual screenshots show the original text with its Simplified Chinese translation.

### Interface localization

Translate navigation, controls, and system labels on supported VGen pages. Switch between original, localized, and bilingual display from the header. Simplified Chinese and English are included, and you can import compatible language packs. Creator names, artwork titles, and customer messages are handled separately from interface labels.

![Live VGen homepage with Simplified Chinese navigation, heading, and search](docs/screenshots/vgen-localization-live.png)

![Live VGen homepage with bilingual navigation, heading, and search](docs/screenshots/vgen-bilingual-live.png)

### Content translation

Choose Off, Immersive Translate, or AI translation for supported areas such as chat, commission text, delivery notes, and reviews. The Immersive Translate extension supplies those translations; VGenToolNya adjusts the layout and interactions in supported areas. Built-in AI translation uses the service you configure. Supported commission answers offer separate plain-text copying for the original and its available translation. Manage translation caches in Settings.

![The extension’s Simplified Chinese settings offer separate translation controls for each area](docs/screenshots/content-translation-zh.png)

### Chat enhancements

Manage conversations in the drawer and pin or archive them. Use history search to jump to matching messages, configure read controls independently of read indicators, and insert a quick reply. A writing-system check asks you to confirm when your draft doesn’t match the configured rule; try sending again to continue.

### AI communication assistant

Quote selected messages in a workspace beside the conversation. Ask follow-up questions, draft or revise replies, translate them, or check a back-translation. Insert chosen text into the native composer for editing before you send. Quick replies remain a separate tool.

### Commission tools

Proposal scope and final delivery notes have their own presets and writing points. Apply a preset in the native form or draft text, check its back-translation, and insert it with the optional assistant. Attachments and final submission stay in VGen’s native flow. Supported attachments can be downloaded in batches.

![Delivery presets, native attachment controls, and writing points in the live VGen final delivery form](docs/screenshots/vgen-delivery-live.webp)

### Cooperation reviews

Review presets can store the recommendation choice, tags, text, and anonymity. Private notes have their own text presets. AI writing and back-translation can be configured separately for each field, with the actual review and submission handled by VGen’s native form.

![Review presets and writing points alongside the recommendation controls in the live cooperation review form](docs/screenshots/vgen-review-live.webp)

![Separate presets and writing points in the live private note form](docs/screenshots/vgen-private-note-live.webp)

### Client information

See profile details, recommendation rates, and recent review summaries in supported order and chat views and copy available profile information. The information comes from VGen and depends on what the native page shows to your account.

![Client information card with a recent review preview, with identity and business details redacted](docs/screenshots/vgen-client-card-live.webp)

### Portfolio tools

Use the enhanced visual drag-to-reorder view or switch to VGen’s native list. Apply a full publishing preset or choose individual title, rich-text description, and discovery tag presets. Reuse and manage search tag groups in batches. Presets fill the form; you decide when to publish.

### Notification enhancements

Switch between notification categories and browse further into your history. Group likes and follows separately while keeping each group’s unread indicator and the other notification types distinct.

### Utilities

Save shortcuts to frequently visited VGen profiles with your own notes. Show a secondary currency where supported and view reference rates in the header; VGen still determines the quote, order currency, and amount paid. Attachment tools reduce the need to open download pages one by one.

![A live VGen service card showing its original price and the secondary currency conversion](docs/screenshots/vgen-currency-live.png)

### Settings and maintenance

Manage language, translation areas, AI services, workflows, and local data in one place. Back up settings, presets, and resources, or open About to view the installed version and check for updates.

![The Simplified Chinese settings window opened from the live VGen header](docs/screenshots/vgen-settings-live.png)

## Install

1. Download the **VGenToolNya ZIP** from the assets on the [latest release page](https://github.com/Nekori347/VGenToolNya/releases/latest). Extract it to a folder you plan to keep.
2. Open `chrome://extensions` in Chrome, enable **Developer mode**, and select **Load unpacked**.
3. Select the `chrome-mv3` folder containing `manifest.json`. Refresh VGen and open settings with the gear in the page header.

## Upgrade

Extract the new ZIP to a temporary folder. Copy the **contents** of the new `chrome-mv3` folder over the directory you originally loaded. In `chrome://extensions`, choose **Reload** on the existing VGenToolNya entry, then refresh VGen. Keeping the same entry and directory preserves your settings, presets, and caches in the current browser.

Use the manual steps above once to upgrade from 0.3.0 to 0.3.1.

In 0.3.1, open the full **Settings → About the extension** tab, allow release downloads, and select the folder Chrome already loads. Choose **Update now** when a signed update is available. Background downloads are optional; you still decide when to install. Reconnect the folder if Chrome no longer grants access. Beta can find Beta and stable releases; stable follows stable releases only.

Use the GitHub ZIP for protected folders or releases that need permission changes. If an update was interrupted, restore the previous version in **About**. If Settings cannot open, download the previous ZIP, replace the files in the same folder, and reload it.

## Requirements and privacy

Installation requires desktop Chrome. Some features depend on your VGen login, role, and the controls VGen provides on that page. Bilingual formatting requires the relevant translations from Immersive Translate. AI is optional: choose a provider and model under **AI Service**, then add your own API key. Enabled AI actions send only the content needed for the selected operation to your provider, and the provider’s pricing applies.

Settings, presets, personal notes, enabled history, and translation caches are stored in your browser’s extension storage. Standard backups exclude API keys. See [Privacy and data](docs/PRIVACY.md).

VGenToolNya is an unofficial extension for VGen. The source code uses the [MIT license](LICENSE); third-party assets and fonts retain their own licenses.
