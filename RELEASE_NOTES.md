# VGenToolNya 0.3.0

首个正式版。VGenToolNya 是面向 VGen 的浏览器增强工具，可切换界面语言、整理消息、复用作品与委托预设，并按需使用自己配置的 AI 服务起草回复。

- **聊天与通知：** 搜索历史、使用快捷回复、控制已读，并集中看通知。修正了部分手动标记已读成功却显示失败的问题。
- **委托与作品：** 在原生表单中复用提案、交付、评价和私密留言预设；管理作品发布预设和标签，使用增强排序。
- **语言与设置：** 支持简中／英文及可导入的语言包。扩展管理页按 Chrome 语言显示，插件内按所选语言包显示；切换语言时减少重复刷新。正式 Logo 已用于 Chrome 和设置。
- **升级：** 通过「关于插件」检查版本。Beta 用户可在原目录覆盖升级，沿用设置、预设和缓存。

![设置总览与内容翻译页面 / Settings and content translation](docs/screenshots/settings-overview.png)

![聊天里的消息引用、回复草稿与回译 / Chat quotes, reply draft, and back-translation](docs/screenshots/chat-assistant.png)

![最终交付的原生附件与正文辅助 / Native delivery attachments and text assistance](docs/screenshots/delivery-helper.png)

<sub>0.3.0 正式插件在 Chrome 演示页面中的实拍。对话、委托及 AI 输出均为示例。 / The released 0.3.0 extension on demo pages in Chrome, with sample conversations, commissions, and AI output.</sub>

**安装与升级：** 从下方 Assets 下载 **`VGenToolNya-0.3.0.zip`**。首次安装在 `chrome://extensions` 加载含 `manifest.json` 的 `chrome-mv3` 文件夹。升级时把新包 `chrome-mv3` 内的文件覆盖到原加载目录，对原扩展点「重新加载」，然后刷新 VGen。[项目与完整安装说明](https://github.com/Nekori347/VGenToolNya#安装) · [反馈与建议](https://github.com/Nekori347/VGenToolNya/issues)

## English

The first stable release of this browser extension for VGen brings together localization, messaging, portfolio tools, and commission presets. AI assistance is optional and uses a provider you configure.

- **Chat and notifications:** Search earlier messages, use quick replies, manage read status, and group likes and follows. Fixed some manual mark-as-read actions that reported failure after succeeding.
- **Commissions and portfolio:** Reuse proposal, delivery, review, and private note presets in VGen forms. Manage publishing presets and tag groups, and reorder portfolio items.
- **Language and settings:** Simplified Chinese and English are included, with support for imported language packs. Chrome uses its own language for extension information; the plugin follows the selected pack. Switching languages now avoids repeat refreshes. The official logo is used in Chrome and Settings.
- **In-place upgrade:** Check for updates in About. Beta users can replace files in the existing folder and keep settings, presets, and caches.

**Install or upgrade:** Download **`VGenToolNya-0.3.0.zip`** from Assets below. For a new install, load the `chrome-mv3` folder containing `manifest.json` at `chrome://extensions`. To upgrade, copy the new folder’s contents into the existing loaded folder, select **Reload** for the existing extension, and refresh VGen. [Project and installation guide](https://github.com/Nekori347/VGenToolNya/blob/main/README.en.md#install) · [Feedback](https://github.com/Nekori347/VGenToolNya/issues)
