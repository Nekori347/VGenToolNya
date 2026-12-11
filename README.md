# VGenToolNya

适用于 VGen 的浏览器扩展。  
[Read in English](README.en.md) · [下载与更新日志](https://github.com/Nekori347/VGenToolNya/releases) · [反馈与建议](https://github.com/Nekori347/VGenToolNya/issues)

## 主要功能

- 简体中文与英文界面，支持导入社区语言包和选择原文、本地化或双语显示。
- 聊天抽屉、快捷回复、消息检索、通知分组以及常用访问。
- 作品预设与发布辅助，以及委托正文、交付、评价和私密留言预设。
- 内容翻译、可选 AI 沟通与写作辅助，以及参考货币换算。

## 安装 0.3.0 Beta

1. 从 [GitHub Releases](https://github.com/Nekori347/VGenToolNya/releases) 下载发行说明中的 **VGenToolNya-0.3.0-beta.1.zip**。解压到准备长期保留的位置。
2. 打开 `chrome://extensions`，开启「开发者模式」，选择「加载已解压的扩展程序」。
3. 选中解压后包含 `manifest.json` 的 `chrome-mv3` 文件夹，然后刷新 VGen。通过 VGen 顶部齿轮打开设置。

## 更新

「设置 → 关于插件」可以主动检查更新，也可自动每日检查。新版本提供更新日志和官方发行包链接。

**升级已有安装时，解压新 ZIP 并用其中 `chrome-mv3` 的内容覆盖原来加载的文件夹。** 打开 `chrome://extensions`，在 VGenToolNya 上点「重新加载」，再刷新 VGen。保留原目录和扩展，不要卸载再装，以保留本地设置、预设和缓存。GitHub 发行的解压扩展需要手动替换文件。

Beta 可接收后续 Beta 或正式版通知；正式渠道只接收正式版。

## AI 服务与数据

在「AI 服务」选择供应商、配置自己的 API Key，并指定模型，再按需开启聊天、表单或内容翻译的 AI 功能。启用后，只有对应操作所需的数据才会发送给所选供应商；自动 AI 行为按功能另行启用。AI 费用由供应商的账户和模型决定。

设置、预设、个人备注、启用的消息记录与翻译缓存保存在扩展的浏览器资料内。Key 只存于该浏览器中的扩展，不随常规备份导出。更新检查只读取本项目的公开发行目录。详细行为见 [隐私与数据](docs/PRIVACY.md)。

VGenToolNya 是非 VGen 官方插件。源代码以 [MIT](LICENSE) 发布；第三方素材和字体适用其各自声明。
