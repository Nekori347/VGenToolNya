# VGenToolNya

<img src="public/icons/icon-48.png" width="48" height="48" alt="VGenToolNya">

面向 VGen 的浏览器增强工具，提供界面本地化、委托辅助、AI 沟通和内容翻译。

[English](README.en.md) · [下载 0.3.0](https://github.com/Nekori347/VGenToolNya/releases/tag/v0.3.0) · [更新记录](https://github.com/Nekori347/VGenToolNya/releases) · [反馈与建议](https://github.com/Nekori347/VGenToolNya/issues)

## 主要功能

- 简体中文和英文界面，支持导入社区语言包；网页可显示原文、本地化或双语。
- 聊天抽屉、快捷回复、历史搜索、通知分组和常用访问。
- 作品发布及排序辅助；可保存委托正文、交付、评价和私密留言预设。
- 内容翻译、可选 AI 沟通与写作辅助，以及参考货币换算。

## 安装

1. 在 [0.3.0 发行页](https://github.com/Nekori347/VGenToolNya/releases/tag/v0.3.0) 下载 **`VGenToolNya-0.3.0.zip`**，解压到准备长期保留的位置。
2. 打开 `chrome://extensions`，开启「开发者模式」，点「加载已解压的扩展程序」。
3. 选中包含 `manifest.json` 的 `chrome-mv3` 文件夹。刷新 VGen 后，在网站顶部点齿轮进入设置。

## 从 Beta 或旧版升级

把新 ZIP 解压到临时位置，再将其中 `chrome-mv3` **里面的文件和文件夹复制到原加载目录，覆盖同名文件**。在 `chrome://extensions` 找到 VGenToolNya，点「重新加载」，再刷新 VGen。保留同一扩展条目和原目录，设置、预设和缓存就会继续使用。升级不需要卸载或另加载一份。

「设置 → 关于插件」可手动检查，也可开启每日检查。检查到新版本后，通过页面里的 GitHub 链接下载安装包，再按上述步骤替换。Beta 可接收 Beta 和正式版；正式渠道只接收正式版。

## AI 与本地数据

AI 功能按需开启。在「AI 服务」选择服务商、填入自己的 API Key 并选择模型；涉及自动请求的功能可分别设置。请求把完成该操作所需的内容发送给选中的服务商，费用按你的服务商账户和模型计算。

扩展设置、预设、个人备注，以及启用后的消息记录和翻译缓存，保存在当前浏览器的扩展数据中。API Key 不随常规备份导出。详见[隐私与数据](docs/PRIVACY.md)。

VGenToolNya 是非 VGen 官方插件。源代码采用 [MIT 许可](LICENSE)，第三方素材和字体适用各自许可。
