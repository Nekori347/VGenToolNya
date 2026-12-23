# VGenToolNya v0.3.7

> Draft release notes. Download links, final build version, and verified upgrade instructions will be added when the release is approved.

## What's new

This release focuses on localization coverage, communication workflows, data reliability, and long-running stability. Existing features and settings are retained, with fixes for stale UI, conflicting configuration edits, and incorrect target identification.

- **Localization and layout:** Added 275 Simplified Chinese message entries, covering notifications, attachment dialogs, delivery, discount confirmations, and more. Dynamic notification captions, bilingual layout, and original-text restoration now better protect user-created content from unintended translation.
- **Communication:** Improved contact identity verification, quick replies, and AI-assisted drafts. Changing a customer, order, or conversation reduces the risk of stale drafts reaching the wrong input; expired contact verification is checked again before use.
- **Portfolio and commission tools:** Improved feedback and retry handling for tag presets, bulk editing, portfolio reordering, and attachment downloads, so partial operations are not reported as complete.
- **Data and settings:** Unified validation for settings, presets, and language-pack imports. Improved cross-tab configuration synchronization, protection from stale import previews, and recovery after interruptions.
- **Performance and stability:** Fixed retained page elements and event listeners after some repeated page interactions. Reduced unnecessary reads on idle pages, limited refresh work when a price changes, and improved local chat-history searches.
- **Typography and interface:** Improved language-pack font roles and glyph fallback, preserving the visual rules of the built-in Simplified Chinese pack alongside independent custom language packs. Adjusted the narrow Challenge page navigation layout (pending final visual acceptance).

## Installation and upgrades

Keep the existing extension and its installation folder. Do not uninstall before upgrading.

- When the extension offers an automatic update, follow its prompts. Refresh VGen after the update is confirmed.
- If a manual update is required, extract the new ZIP, copy the contents of chrome-mv3 containing manifest.json into the existing extension folder, reload the original extension at chrome://extensions, then refresh the relevant pages.
- First installation: extract the ZIP, enable Developer mode at chrome://extensions, select Load unpacked, and choose the chrome-mv3 folder containing manifest.json.

Final download filename, upgrade instructions, and compatibility conclusions are pending release validation.

## Note

This release primarily addresses the extension's own reliability and compatibility. It does not promise to eliminate VGen's native network delays or all background-tab responsiveness issues. If a problem remains, note the page, activity, and extension version.