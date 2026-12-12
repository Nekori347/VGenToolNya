# Privacy and data / 隐私与数据

## 本地数据

扩展在当前浏览器资料中保存设置、预设、备注和启用的消息、译文缓存。常规备份不包含 API Key、聊天记录或译文缓存。打开「数据与维护」可管理数据；已发送给外部服务的请求由相应服务的规则管理。

## 网络通信

- VGen 相关功能在 VGen 页面上使用原生状态和服务。最终发布作品、发送消息、提交评价、付款或完成交付仍由用户在 VGen 进行。
- 可选 AI 功能只连接用户配置并授权的服务商。按功能传递所需文字、上下文或引用；关键词、正文等可能包含用户选择的第三方内容，请按需要开启。凭据不提供给网页脚本或普通设置备份。
- 启用参考货币或公开资料查询时，相关功能可能读取公开资料和汇率。
- Chrome 的脚本执行权限仅用于现有 VGen 顶层页面中的必要原生操作，例如聊天置顶、归档和填写作品草稿。后台验证当前文档与实际操作对象，不扩大访问域名，也不执行来自更新目录的脚本。
- 更新检查读取本项目在 GitHub 上的公开发行索引，不上传本地业务记录或设置。自动下载默认关闭；允许下载发行附件并启用该选项后，插件可在后台下载更新包。安装仍需选择原安装目录并点击「立即更新」。
- 打开「关于插件」时，扩展可从同一 GitHub 仓库读取公开作者头像，并将缩小后的图片缓存在本地。Bilibili 主页从作者链接打开。

## Local data

The extension stores settings, presets, notes, and enabled message and translation caches in the current browser profile. Backup files include AI provider/model preferences and locally maintained prompts. They exclude API keys, automatic-request permissions, message history, AI chat, and translated copies. The local translation cache uses IndexedDB and can be cleared by signed-in account or business area. Requests already sent to a provider are governed by that provider’s policies.

## Network access

- VGen features rely on native VGen state and services. Publishing work, sending messages, submitting reviews, paying, and completing delivery remain VGen actions taken by the user.
- Optional AI features use only the configured and authorized provider. Requests contain the text, context or quotes needed by the chosen feature. Review which automation you enable before sharing customer text. Credentials are not exposed to website scripts or ordinary backups.
- Features may look up public profiles or exchange rates when those features are used.
- Chrome’s scripting permission applies only to necessary actions on the existing top-level VGen page, such as pinning, archiving, and applying work drafts. The extension checks the current document and action target. It does not add host access or run scripts from the update index.
- Update checks read the public release index for this GitHub repository without uploading local records or settings. Background downloads are off by default. If you grant release download access and enable them, the extension can download packages in advance. Installation still requires selecting the original folder and choosing **Update now**.
- Opening About can refresh the public author avatar from the same GitHub repository. A resized copy is cached locally. The author link opens Bilibili separately.
