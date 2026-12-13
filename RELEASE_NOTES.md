# VGenToolNya 0.3.3

- 顶栏按可用空间收起文字，注册、账户和原生导航在窄窗里仍能使用。预设编辑器会提前重排工具栏，空选择器能完整显示提示。
- 新安装跟随浏览器选择可用语言包；没有匹配时使用英文。已有语言、显示模式和导入的语言包会保留。
- 界面语言与网站的原文、本地化、双语模式独立选择；设置、聊天时间和作品统计跟随语言包的地区格式。也统一了英文界面里的 Review、Quick access 等术语。

[更新说明](https://github.com/Nekori347/VGenToolNya#guide-upgrade)

- 插件进入 VGen 或浏览器启动时会检查过期的更新信息。发现新版本时，站内只提示一次，关闭后仍可从齿轮进入更新页。自动下载失败时可直接重试。

## English

- The VGen toolbar adapts to available space so native controls remain accessible. Preset editors reflow at intermediate widths and keep empty picker labels readable.
- New installs pick a matching language pack from the browser language, with English as the fallback. Updates keep existing choices, display mode, and custom packs.
- Interface language and website display mode are separate. Chat times and portfolio counts follow the active language pack, and labels such as Review and Quick access are consistent across the extension.

- The extension checks stale update information when Chrome starts or when you open VGen. You get one in-page notice per release; the settings badge remains after dismissal. A failed automatic download can be retried.

[Upgrade guide](https://github.com/Nekori347/VGenToolNya/blob/main/README.en.md#guide-upgrade)

---

# VGenToolNya 0.3.2

在自己的作品集里，打开标题下方的「统计」，就能在已发布作品的缩略图上查看浏览量和点赞量。拖动作品调整顺序时，越靠近窗口上下边缘，滚动越快。这个版本也修复了关联已验证委托的作品无法正常使用预设的问题。

[作品数据速览](https://github.com/Nekori347/VGenToolNya#feature-insights) · [作品集排序](https://github.com/Nekori347/VGenToolNya#feature-portfolio) · [作品发布辅助](https://github.com/Nekori347/VGenToolNya#feature-publishing) · [升级说明](https://github.com/Nekori347/VGenToolNya#guide-upgrade)

- 插件进入 VGen 或浏览器启动时会检查过期的更新信息。发现新版本时，站内只提示一次，关闭后仍可从齿轮进入更新页。自动下载失败时可直接重试。

## English

Turn on **Stats** below your portfolio heading to see views and likes on published thumbnails. When reordering work, drag closer to the top or bottom edge to scroll faster. This release also restores presets for work linked to verified commissions.

[Portfolio insights](https://github.com/Nekori347/VGenToolNya/blob/main/README.en.md#feature-insights) · [Sorting](https://github.com/Nekori347/VGenToolNya/blob/main/README.en.md#feature-portfolio) · [Publishing presets](https://github.com/Nekori347/VGenToolNya/blob/main/README.en.md#feature-publishing) · [Upgrade guide](https://github.com/Nekori347/VGenToolNya/blob/main/README.en.md#guide-upgrade)

---


# VGenToolNya 0.3.1

VGenToolNya 把翻译、聊天、委托处理和作品发布常用的工具放在 VGen 页面里。这个版本开始，之后的更新也可以在插件里完成。

[功能一览与实拍](https://github.com/Nekori347/VGenToolNya#features) · [安装](https://github.com/Nekori347/VGenToolNya#guide-install) · [反馈](https://github.com/Nekori347/VGenToolNya/issues)

## 在插件里更新

在独立设置页的「关于插件」允许下载发行附件，并选择 Chrome 当前加载的安装目录。有新版本时，点「立即更新」，插件就会核对安装包、安装并重载。你可以选择让它提前下载，自己决定什么时候安装。用原目录升级会沿用设置、预设和本地数据。

**从 0.3.0 更新到 0.3.1：** 这次请手动更新。下载下方的 `VGenToolNya-0.3.1.zip`，用新版 `chrome-mv3` 里的内容覆盖原加载目录。在 `chrome://extensions` 对原来的 VGenToolNya 点「重新加载」，然后刷新 VGen。[查看升级说明](https://github.com/Nekori347/VGenToolNya#guide-upgrade)

![「关于插件」中的检查更新和安装目录授权 / Update settings and folder access in About](docs/screenshots/vgen-update-031.png)

- 插件进入 VGen 或浏览器启动时会检查过期的更新信息。发现新版本时，站内只提示一次，关闭后仍可从齿轮进入更新页。自动下载失败时可直接重试。

## English

VGenToolNya puts translation, chat, commission, and publishing tools on the VGen pages where you already work. Starting with this version, you can also install future updates from the extension itself.

[Feature tour](https://github.com/Nekori347/VGenToolNya/blob/main/README.en.md#features) · [Install](https://github.com/Nekori347/VGenToolNya/blob/main/README.en.md#guide-install) · [Feedback](https://github.com/Nekori347/VGenToolNya/issues)

### Update from the extension

In the full Settings tab, open **About the extension**, allow release downloads, and select the installation folder Chrome already loads. When a release is available, choose **Update now**. The extension checks the package, installs it, and reloads. You can let it download in the background and decide when to install. Updating in the original folder keeps your settings, presets, and local data.

**Upgrading from 0.3.0 to 0.3.1:** Do this update manually. Download `VGenToolNya-0.3.1.zip` below and copy the contents of the new `chrome-mv3` folder into your original installation folder. In `chrome://extensions`, select **Reload** for the existing VGenToolNya entry, then refresh VGen. [Upgrade guide](https://github.com/Nekori347/VGenToolNya/blob/main/README.en.md#guide-upgrade)
