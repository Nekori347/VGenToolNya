# VGenToolNya

A browser extension for VGen.  
[简体中文](README.md) · [Releases](https://github.com/Nekori347/VGenToolNya/releases) · [Feedback](https://github.com/Nekori347/VGenToolNya/issues)

## Features

- Simplified Chinese and English interfaces with importable language packs and original, localized, or bilingual display.
- A chat drawer, quick replies, message search, grouped notifications, and shortcuts to frequently visited profiles.
- Portfolio and publishing presets, plus presets for commission descriptions, deliveries, reviews, and private notes.
- Content translation, optional AI communication and writing tools, and reference currency conversion.

## Install 0.3.0 Beta

1. Download **VGenToolNya-0.3.0-beta.1.zip** from [GitHub Releases](https://github.com/Nekori347/VGenToolNya/releases). Extract it to a folder you plan to keep.
2. Open `chrome://extensions`, turn on Developer mode, and choose **Load unpacked**.
3. Select the extracted `chrome-mv3` folder containing `manifest.json`, then refresh VGen. Open the extension settings from the gear on VGen.

## Update

Go to **Settings → About the extension** to check for updates or turn on a daily background check. An available update links to its release notes and official package.

**For an existing installation, extract the new ZIP and copy the contents of its `chrome-mv3` folder over the folder you originally loaded.** At `chrome://extensions`, reload VGenToolNya, then refresh VGen. Keep the original folder and extension entry rather than uninstalling, so your settings, presets, and cache carry over. GitHub's unpacked builds require this manual file replacement.

Beta builds can notify you about newer Betas or stable releases. Stable builds only follow stable releases.

## AI and data

Choose a provider, add your own API key, and select models in **AI service**. You can then turn on the relevant chat, commission, or content-translation features. AI requests send the content needed for the selected action to your provider. Automatic AI actions are enabled separately. Provider pricing applies.

Settings, presets, private notes, enabled message history, and translation caches are kept in the extension's browser profile. Your API key is stored locally by the extension and excluded from ordinary backups. Update checks read this project's public release index. See [Privacy and data](docs/PRIVACY.md).

VGenToolNya is an unofficial extension for VGen. Source code is available under the [MIT license](LICENSE); third-party assets and fonts retain their own notices.
