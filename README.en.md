# VGenToolNya

<img src="public/icons/icon-48.png" width="48" height="48" alt="VGenToolNya">

Browser enhancements for VGen, including localization, commission tools, AI assistance, and content translation.

[简体中文](README.md) · [Download 0.3.0](https://github.com/Nekori347/VGenToolNya/releases/tag/v0.3.0) · [Release history](https://github.com/Nekori347/VGenToolNya/releases) · [Feedback](https://github.com/Nekori347/VGenToolNya/issues)

## Features

- Simplified Chinese and English interfaces, importable language packs, and original, localized, or bilingual page display.
- A chat drawer, quick replies, message search, grouped notifications, and shortcuts to frequently visited profiles.
- Portfolio publishing and ordering tools, plus presets for commission descriptions, deliveries, reviews, and private notes.
- Content translation, optional AI writing and chat tools, and reference currency conversion.

## Install

1. Download **`VGenToolNya-0.3.0.zip`** from the [0.3.0 release](https://github.com/Nekori347/VGenToolNya/releases/tag/v0.3.0) and extract it to a folder you plan to keep.
2. At `chrome://extensions`, turn on **Developer mode** and choose **Load unpacked**.
3. Select the `chrome-mv3` folder containing `manifest.json`, then refresh VGen. Open settings from the gear at the top of VGen.

## Upgrade from a Beta or older build

Extract the new ZIP to a temporary folder. Copy the **contents** of its `chrome-mv3` folder over the folder you originally loaded. Select **Reload** on the VGenToolNya entry at `chrome://extensions`, then refresh VGen. Keeping the same extension entry and folder preserves your settings, presets, and cache.

Open **Settings → About the extension** to check manually or turn on a daily check. If an update is available, follow the GitHub link and replace the files as above. Beta builds can find both Beta and stable updates. Stable builds follow the stable channel.

## AI and local data

AI features are optional. In **AI service**, select your provider, add your own API key, and choose your models. Automatic AI actions have separate controls. The selected provider receives the content needed for each action, and its account and model pricing apply.

Settings, presets, notes, enabled message history, and translation caches stay in your browser’s extension storage. Ordinary backups exclude the API key. See [Privacy and data](docs/PRIVACY.md) for details.

VGenToolNya is an unofficial extension for VGen. Source code uses the [MIT license](LICENSE); third-party assets and fonts retain their own notices.
