<a name="tour-top"></a>

# VGenToolNya

<img src="public/icons/icon-128.png" width="64" alt="VGenToolNya">

VGenToolNya is a Chrome extension for artists and clients on VGen. Translate a brief, find a detail you agreed on in chat, prepare a proposal and delivery note, or arrange your portfolio, all on the pages where you work.

**[Download](https://github.com/Nekori347/VGenToolNya/releases/latest)** · [Install](#guide-install) · [Upgrade](#guide-upgrade) · [Usage](#guide-use) · [Feedback](https://github.com/Nekori347/VGenToolNya/issues) · [简体中文](README.md)

<a name="features"></a>

## Features

| Feature | What you can do | Details |
| --- | --- | --- |
| Interface language | Read translated or bilingual menus and forms. | [View](#feature-interface) |
| Content translation | Set a translation mode for each area. | [View](#feature-translation) |
| Message drawer | Organize threads and find earlier messages. | [View](#feature-messages) |
| Chat window | Manage read receipts and saved replies. | [View](#feature-conversation) |
| AI chat assistant | Quote messages and refine a reply across turns. | [View](#feature-assistant) |
| Notification drawer | Filter alerts and group likes and follows. | [View](#feature-notifications) |
| Client profile | Review ratings and copy profile details. | [View](#feature-client) |
| Briefs and attachments | Copy translated answers and group downloads. | [View](#feature-brief) |
| Proposals | Adapt saved scopes to new requests. | [View](#feature-proposal) |
| Final delivery | Prepare a handoff note for each delivery. | [View](#feature-delivery) |
| Collaboration reviews | Reuse ratings, tags and review text. | [View](#feature-review) |
| Private feedback | Save personal notes separately. | [View](#feature-private) |
| Portfolio sorting | Reorder work in the portfolio grid. | [View](#feature-portfolio) |
| Portfolio insights | See views and likes on thumbnails. | [View](#feature-insights) |
| Publishing presets | Reuse titles, descriptions and tags. | [View](#feature-publishing) |
| Frequent visits | Keep profile and chat links in the sidebar. | [View](#feature-frequent) |
| Currency conversion | See estimates in a second currency. | [View](#feature-currency) |
| Settings and data | Manage AI, appearance, backups and updates. | [View](#feature-preferences) |

Screenshots show the Simplified Chinese interface. Personal and commission details have been masked.

<a name="feature-interface"></a>

## Interface language

↑ [All features](#features)

Use the language control in the VGen header. Choose translated labels for everyday use, or keep the original names visible when following a VGen guide.

![Home navigation and search in Simplified Chinese](docs/screenshots/vgen-localization-live.png)

![Bilingual labels on the same page](docs/screenshots/vgen-bilingual-live.png)

- In Interface and language, switch between original, translated and bilingual text. Simplified Chinese and English are included. You can also create, import and export language packs.
- Language packs cover the site’s interface. Artist bios, service descriptions and messages use the content translation options below.

←&nbsp;[Settings and data](#feature-preferences) · [All features](#features) · [Content translation](#feature-translation)&nbsp;→

---

<a name="feature-translation"></a>

## Content translation

↑ [All features](#features)

Open Content translation to choose Immersive Translate, AI translation or neither for each area. You can read a brief in two languages while keeping service descriptions in the original.

![Translation choices by area](docs/screenshots/content-translation-zh.png)

![Stacked translations in portfolio categories](docs/screenshots/bilingual-categories.png)

- Set preferences for chat, commission text and notes, final deliveries, reviews, private notes, artist bios, service descriptions and client review history. AI reading translations and back-translations follow your interface language.
- Immersive Translate requires its own extension. Bilingual category labels stack the translation below the original, and you can protect portfolio titles from translation.
- For automatic AI translation, configure a provider and approve the areas it can translate. Reuse cached translations for matching content, or inspect and clear the cache in settings.

←&nbsp;[Interface language](#feature-interface) · [All features](#features) · [Message drawer](#feature-messages)&nbsp;→

---

<a name="feature-messages"></a>

## Message drawer

↑ [All features](#features)

Open the message drawer from the header. Switch between all conversations, active clients and your requests. Full previews keep long messages and translations together so you can see what needs attention.

![Keep unread, search, filters and shelved conversations](docs/screenshots/messages.png)

- Pin active conversations. Move quiet threads to Shelved conversations. They return when a new message arrives. VGen’s archive stops notifications for that conversation. Restore the thread from the archive when needed.
- Search by contact or message. With local history and search enabled, enter a phrase from a brief and open the matching thread or jump to the message itself.
- Search covers messages retained in this browser. In message list settings, choose a limit per account or clear the current account’s history.

←&nbsp;[Content translation](#feature-translation) · [All features](#features) · [Chat window](#feature-conversation)&nbsp;→

---

<a name="feature-conversation"></a>

## Chat window

↑ [All features](#features)

A conversation can open at the latest message. Scroll back to review earlier decisions and use the jump button when you’re ready to return to the bottom.

![Keep unread, message read receipts and saved replies beside the composer](docs/screenshots/conversation.png)

- With Keep unread on, viewing a message leaves it unread. Sending a reply, adding a reaction or clicking the red dot marks that conversation as read. Adjust timestamps, read badges and text indicators separately.
- Use the speech bubble beside the composer to insert a saved reply as a draft. Add notes, edit, drag to reorder or delete replies from the management panel.
- Optional text rules flag a draft before it goes out. Send again to confirm.

←&nbsp;[Message drawer](#feature-messages) · [All features](#features) · [AI chat assistant](#feature-assistant)&nbsp;→

---

<a name="feature-assistant"></a>

## AI chat assistant

↑ [All features](#features)

Open the assistant beside a conversation, or use the sparkle on a message to quote it. Ask what the client means, add context and refine a reply in the same workspace.

![AI assistant and instruction field in the chat sidebar](docs/screenshots/assistant.png)

- Select a model in AI services, then enable the assistant in Chat and set your preferred tone and instructions. Requests include 10 turns of context by default. Set this to zero to send only your instruction and explicit quotes.
- Continue your discussion in the side panel or start a new topic. Automatic back-translation focuses on the reply intended for the client.
- Compare versions, edit the draft, undo or redo changes and read a back-translation. Use the paper plane to insert a selection or a full answer. Append to an existing draft or replace it.
- Make final edits in the VGen composer and send it yourself. The selected provider processes AI requests and may charge for them.

←&nbsp;[Chat window](#feature-conversation) · [All features](#features) · [Notification drawer](#feature-notifications)&nbsp;→

---

<a name="feature-notifications"></a>

## Notification drawer

↑ [All features](#features)

Open the bell in the header to filter by commissions, shop activity or requests. Scroll through earlier alerts or return to All for a chronological view across categories.

![Category filters, grouped interactions and earlier alerts](docs/screenshots/notifications.png)

- Group likes and follows independently in notification settings. Expand either pinned row to see individual interactions and who they came from.
- Each group has its own unread dot. Other alerts, including commissions and reviews, keep their usual indicators.

←&nbsp;[AI chat assistant](#feature-assistant) · [All features](#features) · [Client profile](#feature-client)&nbsp;→

---

<a name="feature-client"></a>

## Client profile

↑ [All features](#features)

Look for recommendation cues on the commission card and in chat. The card border and accent lines reflect the client’s recommendation rate.

![Client card and recommendations on a commission](docs/screenshots/vgen-client-card-live.webp)

- Hover over the recommendation rate to read the reviews VGen makes available to your account.
- Enable quick copy to copy the @handle or profile link from the client card or chat header for your own records.

←&nbsp;[Notification drawer](#feature-notifications) · [All features](#features) · [Briefs and attachments](#feature-brief)&nbsp;→

---

<a name="feature-brief"></a>

## Briefs and attachments

↑ [All features](#features)

Read the client’s answers on the commission page. Copy the original to preserve a character name or required wording, or copy a translation into your work notes.

![Bilingual form prompts, translation and copy controls, and a reference attachment](docs/screenshots/brief.png)

- Translate a supported answer on demand or enable automatic translation of client answers with Immersive Translate. Separate buttons copy plain text from the original or an available translation.
- With batch downloads enabled, choose Download all on a supported attachment group. Files are organized by client, following Chrome’s download location and prompts.

←&nbsp;[Client profile](#feature-client) · [All features](#features) · [Proposals](#feature-proposal)&nbsp;→

---

<a name="feature-proposal"></a>

## Proposals

↑ [All features](#features)

Choose a preset in the proposal’s scope field. Reuse standard deliverables, file specifications and revision terms, then tailor them to the request.

- Keep reusable text, writing points and instructions for proposals. Select the points that apply to this job and use your configured AI service to draft and back-translate the scope.
- Insert the reviewed text in the proposal body. Confirm pricing, payment terms, scheduling and other conditions in their own VGen fields.

←&nbsp;[Briefs and attachments](#feature-brief) · [All features](#features) · [Final delivery](#feature-delivery)&nbsp;→

---

<a name="feature-delivery"></a>

## Final delivery

↑ [All features](#features)

Select a delivery preset in the final delivery form and add details about the files and versions included. Delivery notes have their own library, separate from proposals.

![Delivery presets and drafting controls in the final handoff](docs/screenshots/vgen-delivery-live.webp)

- Choose delivery-specific writing points, draft the note and check its back-translation. Confirm access before using AI for delivery notes for the first time.
- Insert the note, verify attachments and links, then complete the handoff through VGen.

←&nbsp;[Proposals](#feature-proposal) · [All features](#features) · [Collaboration reviews](#feature-review)&nbsp;→

---

<a name="feature-review"></a>

## Collaboration reviews

↑ [All features](#features)

After a commission, start with a saved combination and check the recommendation, tags, anonymity choice and text against this collaboration.

![Recommendation, presets and writing points in a review](docs/screenshots/vgen-review-live.webp)

- Choose writing points about communication, feedback or delivery to guide an AI draft.
- Writing points guide the draft. Check the actual VGen review tags separately before submitting.

←&nbsp;[Final delivery](#feature-delivery) · [All features](#features) · [Private feedback](#feature-private)&nbsp;→

---

<a name="feature-private"></a>

## Private feedback

↑ [All features](#features)

Select a saved note in the private feedback field. A personal message to the client can use a different tone from a review for fellow artists.

![Separate presets and editor for private feedback](docs/screenshots/vgen-private-note-live.webp)

- Private notes have their own text presets, writing points and AI instructions. Keep your usual sign-off and personalize the rest.
- Check the recipient and submit through the original form.

←&nbsp;[Collaboration reviews](#feature-review) · [All features](#features) · [Portfolio sorting](#feature-portfolio)&nbsp;→

---

<a name="feature-portfolio"></a>

## Portfolio sorting

↑ [All features](#features)

Open sorting in your own portfolio and drag a piece by the handle at its top. Move closer to the top or bottom edge of the window to scroll faster. Compare thumbnails as you move a recent piece to the front or group a series.

![Portfolio grid with drag handles, a list toggle and the control to finish sorting](docs/screenshots/portfolio.png)

- You need editing access and visual sorting enabled in portfolio settings. VGen saves changes automatically. You can switch back to list sorting.
- When browsing, turn on title protection to keep the artist’s original titles.

←&nbsp;[Private feedback](#feature-private) · [All features](#features) · [Portfolio insights](#feature-insights)&nbsp;→

---

<a name="feature-insights"></a>

## Portfolio insights

↑ [All features](#features)

Open your portfolio and find the combined eye and heart icon below the heading. Turn it on to compare views and likes at the bottom right of published thumbnails without opening each piece.

![Stats switch below the portfolio heading](docs/screenshots/insights-switch.png)

![Views and likes on a published piece with the artwork masked](docs/screenshots/insights-card.png)

- Counts appear only for your own published work when both figures are available.
- The switch also controls **Portfolio insights** in settings. Turn it off in the grid for a clear view of the artwork.

←&nbsp;[Portfolio sorting](#feature-portfolio) · [All features](#features) · [Publishing presets](#feature-publishing)&nbsp;→

---

<a name="feature-publishing"></a>

## Publishing presets

↑ [All features](#features)

Start a new piece or edit an existing one. Apply a full preset for a series, or choose individual presets beside the fields you want to reuse.

![Preset selectors and settings beside the title and description on a new portfolio piece](docs/screenshots/publishing.png)

- Save titles and formatted descriptions separately. Reuse discovery options and add or remove search tags individually or in groups. The discovery section can start collapsed.
- Manage full presets and individual resources in portfolio settings. Review and edit the populated fields before publishing through VGen.

←&nbsp;[Portfolio insights](#feature-insights) · [All features](#features) · [Frequent visits](#feature-frequent)&nbsp;→

---

<a name="feature-frequent"></a>

## Frequent visits

↑ [All features](#features)

Expand Frequent visits in the VGen sidebar. Open a client or artist profile from its card, or start a chat when messaging is available.

![Frequent visits in the creator sidebar](docs/screenshots/frequent.png)

- Add a username or profile link, write a personal note and drag cards into order.
- Manage the list and adjust card height and available space in sidebar settings.

←&nbsp;[Publishing presets](#feature-publishing) · [All features](#features) · [Currency conversion](#feature-currency)&nbsp;→

---

<a name="feature-currency"></a>

## Currency conversion

↑ [All features](#features)

Choose a primary and secondary currency in settings. Compare the reference amount beside supported prices when browsing services, reviewing a request or preparing a quote.

![Service prices with converted amounts](docs/screenshots/vgen-currency-live.png)

- Edit a supported quote amount to see its updated conversion.
- Use the estimate for planning. Check VGen for the quoted amount, settlement currency and final payment.

←&nbsp;[Frequent visits](#feature-frequent) · [All features](#features) · [Settings and data](#feature-preferences)&nbsp;→

---

<a name="feature-preferences"></a>

## Settings and data

↑ [All features](#features)

Open settings from the VGen header. Choose a light or dark theme or follow VGen, then adjust chat, notification and commission tools independently.

![Extension settings on VGen](docs/screenshots/vgen-settings-live.png)

- Under AI services, enter your provider key, refresh the model list and choose default and translation models. Set context preferences for chat and separate writing instructions for proposals and reviews.
- In Data and maintenance, export settings, personal resources and language packs. Check which categories an import will replace. Backups exclude keys, automatic request permissions, message history, AI conversations and cached translations. Reconnect your provider and review permissions on a new device.
- Check activity logs when troubleshooting. Open About to check the version, connect the installation folder and update the extension.

←&nbsp;[Currency conversion](#feature-currency) · [All features](#features) · [Interface language](#feature-interface)&nbsp;→

---

<a name="guide-install"></a>

## Install

1. Download the VGenToolNya ZIP under **Assets** on the [latest release](https://github.com/Nekori347/VGenToolNya/releases/latest). Extract it to a location you plan to keep.
2. Open `chrome://extensions`, turn on **Developer mode** and choose **Load unpacked**.
3. Select the `chrome-mv3` folder containing `manifest.json`. Refresh VGen and open settings from the header.

[All features](#features)

<a name="guide-upgrade"></a>

## Upgrade

**Manual upgrade from 0.3.0:** Download the [0.3.2 ZIP](https://github.com/Nekori347/VGenToolNya/releases/download/v0.3.2/VGenToolNya-0.3.2.zip). Copy the contents of the new `chrome-mv3` folder over the files in the folder Chrome already loads. Choose **Reload** on the existing VGenToolNya entry at `chrome://extensions`, then refresh VGen. This keeps your settings, presets and local data.

**From 0.3.1 onward:** Open **About** in the full settings tab. Allow release downloads and select the original installation folder. When a release is available, choose **Update now** to verify, install and reload it. Optional background downloads prepare the package for when you decide to install it. Reconnect the folder if access expires, or update manually with the ZIP.

![Update permissions and folder selection in About](docs/screenshots/vgen-update-031.png)

[All features](#features)

<a name="guide-use"></a>

## Usage and privacy

Available controls depend on the page, your sign-in status and your role on VGen. Immersive Translate requires its own extension. For AI features, choose a provider and model in AI services and enter your own API key. The provider receives the submitted content and selected context, and its rates apply.

The browser stores preferences, presets, notes and caches locally. See [Privacy and permissions](docs/PRIVACY.md). Before [reporting an issue](https://github.com/Nekori347/VGenToolNya/issues), mask account details, client information, messages and keys in screenshots.

VGenToolNya is an independent, unofficial extension released under the [MIT license](LICENSE).

[↑ Back to top](#tour-top) · [All features](#features)
