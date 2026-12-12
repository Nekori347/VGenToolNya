# VGenToolNya

<img src="public/icons/icon-128.png" width="64" height="64" alt="VGenToolNya logo">

VGenToolNya is a browser extension for VGen. It puts translation, chat, commission, and publishing tools on the pages where you already work, so you can understand client requests and reuse what you write without jumping between tabs.

**[Download the latest version](https://github.com/Nekori347/VGenToolNya/releases/latest)** · [Install](#install) · [Upgrade](#upgrade) · [Feedback](https://github.com/Nekori347/VGenToolNya/issues) · [简体中文](README.md)

## At a glance

| Feature | Description |
| --- | --- |
| Interface translation | Browse VGen in a language you know. Read the original interface, use a translation, or keep both side by side. You can import your own language pack, too. |
| Content translation | Read translations as you browse portfolios, review commissions, or talk with clients. Choose Immersive Translate or AI translation separately for chat, commissions, and other areas. |
| Chat tools | Pin conversations you’re still working on, archive older ones, and jump back to an earlier message from search. Keep a conversation unread when you’re not ready to reply, and save replies you use often. |
| AI chat assistant | Quote a client’s message in the panel beside your chat. Ask what they mean, talk through how to reply, or polish a draft. A translation back into your language helps you check what the client would read. |
| Commission tools | Save commission details and delivery instructions you write often, then tailor them to the next job. Ask AI to help draft the text, or download several available reference attachments at once. |
| Cooperation reviews | Save your usual recommendation choices, tags, review text, and private notes. For a review that needs a personal touch, give AI the points you want to cover. |
| Client at a glance | Use the color on a client card to get a quick sense of the recommendation rate, hover over the rate to read available reviews, and copy client details when you need them. |
| Portfolio and publishing | Drag works into a new order in your portfolio grid. When publishing, reuse saved titles, descriptions, discovery choices, and search tags instead of filling them in again. |
| Notifications | Group likes and follows so new commissions and other reminders are easier to find. Switch categories and scroll back through older notices. |
| Frequent visits | Keep clients and artists you visit often in a sidebar, where you can open their profile or glance at a personal note you left for yourself. |
| Currency conversion | See a reference amount in a second currency beside a price, so you can compare services or estimate a commission budget without switching to a converter. |
| Settings and backups | Choose which features to use, adjust the theme and language, and set up your preferred AI service and writing preferences. Export settings and presets for a backup or when moving browsers. |

To use the AI features, set up a supported service of your choice. You can add context about your work, how you like to talk with clients, and what to include in your drafts.

## In everyday use

These screenshots show the extension in use on VGen. Some personal and commission details have been redacted.

### Interface translation

If you’re new to VGen, read the menus, buttons, and notices in Simplified Chinese. If you’re following an English help article, switch to bilingual so you can match the labels. Simplified Chinese and English are built in, and you can import language packs. For titles and descriptions that artists write themselves, use content translation.

![The VGen homepage with navigation and search in Simplified Chinese](docs/screenshots/vgen-localization-live.png)

![The VGen homepage with both original labels and Chinese translations](docs/screenshots/vgen-bilingual-live.png)

### Content translation

Want a translation in chat but prefer to read commission text as written? Set those areas separately. Immersive Translate provides its own translations, and VGenToolNya adjusts how they fit on the page. You can also translate with the AI service you configure. When copy buttons appear beside a client’s answer, choose to copy just the original or just the translation. Translations still in the cache can be reused.

![Choosing separate translation options for chat and commission content](docs/screenshots/content-translation-zh.png)

### Chat tools

When you have several commissions going, pin the conversations you check often and archive the ones that can wait. If you need a line the client confirmed earlier, search and jump straight to it. Keep the conversation unread if you’d rather reply later. For routine messages such as asking for sketch approval, put a saved reply into the composer and adjust it before sending. If the text doesn’t match the sending rules you set, the extension asks you to confirm.

### AI chat assistant

If you’re not sure how to respond, quote the relevant client messages in the panel beside the chat. Ask AI for help understanding them, discuss the tone, or draft a reply. Read the translation back into your language and put the draft you like into the VGen composer, where you can keep editing it. You can tell the assistant how you address clients and what rules it should keep in mind when drafting for you.

### Commission tools

If you often send the same scope of work, file-format notes, or delivery instructions, save them and bring them into the next proposal or final delivery. For something less routine, ask AI to organize this commission’s requirements into a draft. When a client sends several downloadable reference files, you can download them together.

![Delivery presets, attachments, and writing tools on a VGen final delivery form](docs/screenshots/vgen-delivery-live.webp)

### Cooperation reviews

If you use the same recommendation choice or review tags often, save them with your usual text. You can keep separate presets for cooperation reviews, which other artists can refer to, and private notes, which only the other person can see. If you want to write something specific to this job, give AI the points you want to mention.

![Recommendation options, review presets, and writing points on a VGen review form](docs/screenshots/vgen-review-live.webp)

![Separate presets and writing points for a private note](docs/screenshots/vgen-private-note-live.webp)

### Client at a glance

When a new request comes in, check the client’s recommendation rate from the information beside the commission or chat. Hover over the rate to see available feedback from other artists. You can also copy a client’s details into your own records.

![Client card and cooperation feedback on a VGen commission page](docs/screenshots/vgen-client-card-live.webp)

### Portfolio and publishing

Bring a recent piece to the front by dragging it in your portfolio grid, or switch to VGen’s list view to reorder. When publishing a series, use a preset for the title, description, discovery choices, and search tags you tend to repeat. You can also pick just one part, such as a description, and adjust it for that specific piece before publishing.

### Notifications

When there are a lot of likes and follows, group each kind to make it easier to pick out new commissions and other alerts. Switch categories to find the notifications you care about, then scroll back to earlier ones.

### Frequent visits

Save the artists or clients whose profiles you look at regularly in the sidebar. Open a profile from there the next time you need it, and leave a personal note if there’s something to remember before you get in touch.

### Currency conversion

See a second currency at pricing spots where conversion is available. For example, compare a USD quote with an estimate in CNY while you’re budgeting or looking at services. Quotes, invoices, and payments use the actual amounts on VGen.

![A VGen service price shown with a second-currency estimate](docs/screenshots/vgen-currency-live.png)

### Settings and backups

Open the extension’s settings from the top of VGen. Choose the features you want, change the theme or language, and export your settings, presets, or language packs. The same settings area is where you configure AI, adjust how it drafts different kinds of text, or check for an extension update.

![Opening VGenToolNya settings from a VGen page](docs/screenshots/vgen-settings-live.png)

## Install

1. Open the [latest release](https://github.com/Nekori347/VGenToolNya/releases/latest), download the VGenToolNya ZIP from **Assets**, and extract it to a folder you’ll keep.
2. Open `chrome://extensions` in Chrome, turn on **Developer mode**, and choose **Load unpacked**.
3. Select the extracted `chrome-mv3` folder that contains `manifest.json`. Refresh VGen and open the extension settings from the top of the page.

## Upgrade

**From 0.3.0 to 0.3.1:** Do this update manually. Download the [0.3.1 ZIP](https://github.com/Nekori347/VGenToolNya/releases/download/v0.3.1/VGenToolNya-0.3.1.zip) and copy the contents of its `chrome-mv3` folder into the original folder Chrome loads. At `chrome://extensions`, choose **Reload** for the existing VGenToolNya entry, then refresh VGen. This keeps your existing settings, presets, and local data.

**Starting with 0.3.1:** Open **About the extension** in the full Settings tab, allow release downloads, and select the folder Chrome already loads. When a release is available, select **Update now** to install and reload. Background downloads are optional; you still choose when to install. Reconnect the folder if Chrome asks, or keep using the ZIP for manual updates.

## Requirements and privacy

Chat and commission tools depend on which pages you can access with your VGen account. Install the Immersive Translate extension before selecting it here. AI is optional: choose a provider and model in **AI Services** and supply your own API key. When you use an AI feature, the selected content goes to that provider and any charges follow your account and model.

Settings, presets, personal notes, and cached translations are stored in the browser. Standard backups exclude your API key. See [Privacy and permissions](docs/PRIVACY.md) for details or use [GitHub Issues](https://github.com/Nekori347/VGenToolNya/issues) to ask a question or report a problem.

VGenToolNya is an independent extension, not an official VGen product. Its source code is available under the [MIT License](LICENSE).
