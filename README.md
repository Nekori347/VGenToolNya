<a name="tour-top"></a>

# VGenToolNya

<img src="public/icons/icon-128.png" width="64" alt="VGenToolNya">

VGenToolNya 是面向画师和委托人的 Chrome 扩展。从读懂第一条询价、确认委托范围到交付和评价，你可以在 VGen 页面中翻译内容、查找沟通记录和填写常用资料，也能直接整理作品集。

**[下载最新版](https://github.com/Nekori347/VGenToolNya/releases/latest)** · [安装](#guide-install) · [升级](#guide-upgrade) · [使用说明](#guide-use) · [反馈与建议](https://github.com/Nekori347/VGenToolNya/issues) · [English](README.en.md)

<a name="features"></a>

## 功能一览

| 功能模块 | 功能介绍 | 详情 |
| --- | --- | --- |
| 界面翻译 | 切换 VGen 的导航、表单和提示，在同一位置对照原文与译文。 | [查看详情](#feature-interface) |
| 内容翻译 | 为聊天、委托、评价等区域分别选择翻译方式。 | [查看详情](#feature-translation) |
| 消息抽屉增强 | 预览完整消息，整理会话，从关键词搜索回到原始消息。 | [查看详情](#feature-messages) |
| 聊天窗口增强 | 管理已读状态、定位最新消息，并从输入栏调用快捷回复。 | [查看详情](#feature-conversation) |
| AI 沟通助手 | 引用对话，讨论回复，比较草稿版本并用回译核对语气。 | [查看详情](#feature-assistant) |
| 通知抽屉增强 | 按类别浏览历史通知，将点赞与关注分别收在顶部。 | [查看详情](#feature-notifications) |
| 客户资料速览 | 从名片查看推荐率、历史评价，复制用户名或主页链接。 | [查看详情](#feature-client) |
| 委托表单与附件 | 对照客户回答，分别复制原文与译文，按客户整理参考附件。 | [查看详情](#feature-brief) |
| 报价提案 | 从常用委托范围起草本次提案，按订单补充细节。 | [查看详情](#feature-proposal) |
| 最终交付 | 复用交付说明，列清文件用途、格式与使用注意事项。 | [查看详情](#feature-delivery) |
| 合作评价 | 保存常用的推荐选项、评价标签与评价正文。 | [查看详情](#feature-review) |
| 私密留言 | 为只发给对方的感谢和补充说明准备独立预设。 | [查看详情](#feature-private) |
| 作品集排序 | 在作品集瀑布流里直接拖动缩略图排序。 | [查看详情](#feature-portfolio) |
| 作品数据速览 | 在作品缩略图上查看浏览量和点赞量。 | [查看详情](#feature-insights) |
| 作品发布辅助 | 套用整套发布资料，或只选择标题、描述及标签。 | [查看详情](#feature-publishing) |
| 常用访问 | 把常用主页和聊天入口放进侧栏，为联系人保存个人备注。 | [查看详情](#feature-frequent) |
| 货币换算 | 在价格旁对照另一种货币，比较服务和估算预算。 | [查看详情](#feature-currency) |
| 设置与数据管理 | 管理外观、语言包、AI 服务、预设备份和本地记录。 | [查看详情](#feature-preferences) |

以下截图来自简体中文环境，个人资料和委托内容已遮盖。

<a name="feature-interface"></a>

## 界面翻译

↑ [返回功能一览](#features)

VGen 的菜单、按钮和表单支持中文及双语显示。需要对照官方帮助时，双语模式会保留原始名称。

![简体中文首页导航与搜索](docs/screenshots/vgen-localization-live.png)

![同一首页的双语导航](docs/screenshots/vgen-bilingual-live.png)

- 设置 → 界面与语言：选择原文、译文或双语。内置简体中文和英文，也可在语言包管理中制作、导入和导出语言包。
- 按钮和提示使用界面语言包。画师简介、服务说明和客户消息等自由填写的文字可另选翻译方式。

←&nbsp;[设置与数据管理](#feature-preferences) · [返回功能一览](#features) · [内容翻译](#feature-translation)&nbsp;→

---

<a name="feature-translation"></a>

## 内容翻译

↑ [返回功能一览](#features)

聊天、委托和评价等页面里的内容可以分别翻译。客户原话与译文可以同时保留，画师简介、服务介绍等也可以单独保留原文。

![按内容区域选择翻译方式](docs/screenshots/content-translation-zh.png)

![作品集分类中的上下双行译文](docs/screenshots/bilingual-categories.png)

- 聊天消息、委托正文与备注、最终交付正文、合作评价、私密留言、画师简介、服务正文和客户历史评价可分别设置。AI 译文和回译跟随当前界面语言。
- 使用沉浸式翻译需另行安装并启用该扩展。双语分类会把原文和译文分行显示；作品标题可单独保留原文。
- 使用 AI 翻译需配置服务；启用自动翻译前，请确认服务商和授权区域。相同内容的译文仍在缓存中时可重复使用；在设置中可查看和清理缓存。

←&nbsp;[界面翻译](#feature-interface) · [返回功能一览](#features) · [消息抽屉增强](#feature-messages)&nbsp;→

---

<a name="feature-messages"></a>

## 消息抽屉增强

↑ [返回功能一览](#features)

消息抽屉集中处理不同委托的会话。长消息和双语内容可以完整预览，常用会话可以置顶或收纳，也能从搜索结果回到原来的消息。

![消息抽屉中的保持未读、搜索、会话筛选和收纳箱](docs/screenshots/messages.png)

- 把近期要跟进的会话置顶。暂时收进「收纳箱」的会话收到新消息时会自动返回。选择「VGen 归档」会停止该会话的消息通知，之后可在归档列表恢复。
- 按联系人或消息搜索。要找回客户确认过的要求，请开启本地记录与搜索，输入关键词后从结果进入会话或定位原消息。
- 本地搜索只覆盖当前浏览器已保留的记录。在消息列表设置里调整每个账号的记录上限，或清除当前账号的记录。

←&nbsp;[内容翻译](#feature-translation) · [返回功能一览](#features) · [聊天窗口增强](#feature-conversation)&nbsp;→

---

<a name="feature-conversation"></a>

## 聊天窗口增强

↑ [返回功能一览](#features)

聊天窗口提供未读控制、快捷回复和会话内搜索。浏览旧消息后可以直接回到最新一条；常用回复可以先填入草稿再编辑。

![聊天窗头的保持未读开关、消息已读标记与输入栏的快捷回复入口](docs/screenshots/conversation.png)

- 打开「保持未读」后，仅查看消息会保留未读状态。成功回复、添加表态或手动点击红点会确认当前会话已读。消息时间、已读角标和文字可分别调整。
- 点击输入栏的气泡图标，选一条快捷回复填入草稿。管理面板支持备注、编辑、拖动排序和删除，适合整理不同阶段的常用回复。
- 启用发送文字检查后，文字不符合自定义规则时会先提示，再次发送即可确认。

←&nbsp;[消息抽屉增强](#feature-messages) · [返回功能一览](#features) · [AI 沟通助手](#feature-assistant)&nbsp;→

---

<a name="feature-assistant"></a>

## AI 沟通助手

↑ [返回功能一览](#features)

AI 沟通助手是聊天旁的独立工作区，可以引用对方的原话，连续讨论并起草回复。草稿和回译可以对照查看，确认后再填进 VGen 输入框。

![聊天右栏的 AI 沟通助手与指令框](docs/screenshots/assistant.png)

- 在「AI 服务」选择模型，再到「聊天」开启助手并设置语气与业务要求。默认携带 10 轮上下文；设为 0 时只提交本次指令和主动引用的消息。
- 右侧工作区保留当前会话的讨论，也可以开始新话题。自动回译针对回复正文，方便检查客户将看到的内容。
- 比较不同版本，编辑草稿、撤销或重做，再用回译核对意思。选定文本或使用整段回答，点击纸飞机填入聊天栏；已有草稿时可选择追加或替换。
- 助手只填入草稿，发送仍由你在 VGen 确认。AI 服务的使用条件见[使用说明与隐私](#guide-use)。

←&nbsp;[聊天窗口增强](#feature-conversation) · [返回功能一览](#features) · [通知抽屉增强](#feature-notifications)&nbsp;→

---

<a name="feature-notifications"></a>

## 通知抽屉增强

↑ [返回功能一览](#features)

通知抽屉支持按类别查看新旧通知。点赞和关注可以分别收在一起，展开即可查看具体互动，委托和评价通知仍单独显示。

![通知分类、点赞与关注分组及历史列表](docs/screenshots/notifications.png)

- 在通知设置里分别选择折叠点赞、关注。展开置顶条目可查看具体互动和用户。
- 新增的折叠互动在对应条目显示红点，委托、评价等其他通知沿用正常提醒，便于优先处理需要回应的事项。

←&nbsp;[AI 沟通助手](#feature-assistant) · [返回功能一览](#features) · [客户资料速览](#feature-client)&nbsp;→

---

<a name="feature-client"></a>

## 客户资料速览

↑ [返回功能一览](#features)

在订单名片和聊天窗口里，可以查看客户的推荐率与可见评价，也可以复制用户名或主页链接。

![订单页的客户名片与评价入口](docs/screenshots/vgen-client-card-live.webp)

- 将鼠标停在推荐率按钮上，查看 VGen 公开给你的历史评价。可查看的内容随账号权限和已有评价而异。
- 启用快捷复制后，可在订单名片和聊天窗头复制带 @ 的用户名或主页链接，便于记入自己的委托清单。

←&nbsp;[通知抽屉增强](#feature-notifications) · [返回功能一览](#features) · [委托表单与附件](#feature-brief)&nbsp;→

---

<a name="feature-brief"></a>

## 委托表单与附件

↑ [返回功能一览](#features)

委托表单里的客户回答可单独翻译，并分别复制纯文字原文和译文。多件附件可以一起下载，并按客户归入文件夹。

![委托表单中的双语问题、回答翻译、复制工具和参考附件](docs/screenshots/brief.png)

- 在支持的回答旁点翻译，也可启用沉浸式翻译下的自动翻译客户回答。复制按钮分别取纯文本原文或已有译文。
- 打开批量下载增强，在可下载的附件组选择下载全部。插件按客户建立文件夹，保存位置与询问方式沿用 Chrome 的下载设置。

←&nbsp;[客户资料速览](#feature-client) · [返回功能一览](#features) · [报价提案](#feature-proposal)&nbsp;→

---

<a name="feature-proposal"></a>

## 报价提案

↑ [返回功能一览](#features)

报价提案的委托内容有独立预设。常用的工作范围和交付说明可以直接复用，也可以让 AI 根据本次要点起草，在填入正文前查看回译。

- 委托内容的正文预设、撰写要点与提示词可分别维护。需要重新组织文字时，选取本次要点，使用已配置的 AI 起草并回译。
- 将确认过的草稿填入提案正文。价格、付款安排、排期和条款仍在 VGen 对应字段单独确认。

←&nbsp;[委托表单与附件](#feature-brief) · [返回功能一览](#features) · [最终交付](#feature-delivery)&nbsp;→

---

<a name="feature-delivery"></a>

## 最终交付

↑ [返回功能一览](#features)

最终交付的说明可以从独立预设起草，补充本次的文件、版本或使用方法。交付专用撰写要点和提示词与报价提案分开管理。

![最终交付中的说明预设与撰写辅助](docs/screenshots/vgen-delivery-live.webp)

- 可从独立的撰写要点中选取本次说明，按交付提示词生成草稿并回译。首次使用交付 AI 时，请先确认授权。
- 将说明填回表单后，核对附件和链接，再通过 VGen 完成正式交付。

←&nbsp;[报价提案](#feature-proposal) · [返回功能一览](#features) · [合作评价](#feature-review)&nbsp;→

---

<a name="feature-review"></a>

## 合作评价

↑ [返回功能一览](#features)

合作评价可以复用常用的推荐选择、标签、匿名选项和正文。也可以选取本次合作的撰写要点，让 AI 整理成草稿。

![合作评价中的推荐选择、预设和撰写要点](docs/screenshots/vgen-review-live.webp)

- 希望写出具体反馈时，可选择本次沟通、反馈或交付相关的撰写要点，再由 AI 整理成草稿。
- 撰写要点用于生成草稿，与 VGen 的评价标签分开。

←&nbsp;[最终交付](#feature-delivery) · [返回功能一览](#features) · [私密留言](#feature-private)&nbsp;→

---

<a name="feature-private"></a>

## 私密留言

↑ [返回功能一览](#features)

写给对方的私密留言有自己的预设、撰写要点和 AI 提示词，与供其他画师参考的合作评价分开。

![私密留言的独立预设与编辑区](docs/screenshots/vgen-private-note-live.webp)

- 私密留言有自己的正文预设、撰写要点和 AI 提示词。可保留常用结尾，只改写本次需要特别说明的部分。

←&nbsp;[合作评价](#feature-review) · [返回功能一览](#features) · [作品集排序](#feature-portfolio)&nbsp;→

---

<a name="feature-portfolio"></a>

## 作品集排序

↑ [返回功能一览](#features)

在作品集的瀑布流视图里直接拖动缩略图调整顺序。排序时仍能看到作品封面和前后位置，也可以切换到 VGen 原有的列表排序。

![作品集的可视化排序模式，卡片顶端是拖动柄，右上角可切换列表或完成退出](docs/screenshots/portfolio.png)

- 入口：自己的作品集 → 调整顺序。可视化排序在插件的作品集设置中启用，调整后的顺序由 VGen 自动保存。

←&nbsp;[私密留言](#feature-private) · [返回功能一览](#features) · [作品数据速览](#feature-insights)&nbsp;→

---

<a name="feature-insights"></a>

## 作品数据速览

↑ [返回功能一览](#features)

已发布作品的缩略图可以直接显示浏览量和点赞量，不用逐一打开详情。在作品集里可以随时打开或隐藏统计。

![作品集标题下方的统计开关](docs/screenshots/insights-switch.png)

![作品缩略图右下角显示浏览量和点赞数，封面已遮盖](docs/screenshots/insights-card.png)

- 仅在自己的已发布作品上显示数据，浏览量和点赞量都可用时才会出现。
- 作品集标题下的「统计」与设置中的「作品数据速览」同步。

←&nbsp;[作品集排序](#feature-portfolio) · [返回功能一览](#features) · [作品发布辅助](#feature-publishing)&nbsp;→

---

<a name="feature-publishing"></a>

## 作品发布辅助

↑ [返回功能一览](#features)

发布作品时可以复用标题、富文本描述和标签。整套预设可一起填入，也可以只套用其中一项。

![新建作品时标题与描述右侧的预设选择框和管理按钮](docs/screenshots/publishing.png)

- 标题与富文本描述可以分别保存；发现标签支持组合选择，搜索标签可整组或逐个添加、移除。也可让发现标签区默认收起。
- 在作品预设管理中整理全局预设和各项资源。填入后仍可逐项编辑，核对作品内容后在 VGen 发布。

←&nbsp;[作品数据速览](#feature-insights) · [返回功能一览](#features) · [常用访问](#feature-frequent)&nbsp;→

---

<a name="feature-frequent"></a>

## 常用访问

↑ [返回功能一览](#features)

常用访问把经常往来的客户和画师放在 VGen 侧栏。可从同一个列表打开主页或聊天，并给联系人留备注。

![创作者侧栏里的常用访问列表](docs/screenshots/frequent.png)

- 用用户名或主页链接添加联系人，写下个人备注，拖动调整顺序。
- 在常用访问设置中管理名单、调整名片高度与列表可用空间。

←&nbsp;[作品发布辅助](#feature-publishing) · [返回功能一览](#features) · [货币换算](#feature-currency)&nbsp;→

---

<a name="feature-currency"></a>

## 货币换算

↑ [返回功能一览](#features)

在服务价格、委托金额和报价旁可以同时看到原币和另一种货币的参考值。修改报价时，换算值会随金额更新。

![服务价格与参考换算金额](docs/screenshots/vgen-currency-live.png)

- 在支持的报价输入框更改金额后，可直接核对对应换算。
- 换算金额用于估算，实际报价、结算币种与付款金额以 VGen 页面为准。

←&nbsp;[常用访问](#feature-frequent) · [返回功能一览](#features) · [设置与数据管理](#feature-preferences)&nbsp;→

---

<a name="feature-preferences"></a>

## 设置与数据管理

↑ [返回功能一览](#features)

插件设置集中管理界面、AI 服务、预设和本地数据。语言包与个人资源可以备份和迁移，扩展更新也可在「关于插件」查看。

![VGen 页面内的插件设置](docs/screenshots/vgen-settings-live.png)

- 在「AI 服务」里配置服务商与密钥，刷新模型列表，选择默认模型和翻译模型。聊天上下文、提案范围和评价写法可分别调整。
- 在「数据与维护」中导出设置、个人资源和语言包，导入前核对覆盖范围。常规备份不含密钥、自动请求授权、消息历史、AI 对话和译文。换设备后请重新填写密钥并确认授权。
- 需要排查问题时可查看运行记录。检查版本、连接安装目录和更新插件请进入「关于插件」。

←&nbsp;[货币换算](#feature-currency) · [返回功能一览](#features) · [界面翻译](#feature-interface)&nbsp;→

---

<a name="guide-install"></a>

## 安装

1. 从[最新发行页](https://github.com/Nekori347/VGenToolNya/releases/latest)的 **Assets** 下载 VGenToolNya ZIP，解压到准备长期保留的位置。
2. 打开 `chrome://extensions`，启用「开发者模式」，点击「加载已解压的扩展程序」。
3. 选择包含 `manifest.json` 的 `chrome-mv3` 文件夹。刷新 VGen，从顶栏进入设置。

[返回功能一览](#features)

<a name="guide-upgrade"></a>

## 升级

**从 0.3.0 手动升级：** 下载 [0.3.2 安装包](https://github.com/Nekori347/VGenToolNya/releases/download/v0.3.2/VGenToolNya-0.3.2.zip)，将新版 `chrome-mv3` 内的文件覆盖到 Chrome 当前加载的原目录。在 `chrome://extensions` 找到原来的 VGenToolNya，点击「重新加载」，再刷新 VGen。原位升级会沿用设置、预设和本地数据。

**从 0.3.1 开始：** 在独立设置页的「关于插件」允许下载发行附件，选择 Chrome 正在加载的原安装目录。有新版时，点击「立即更新」即可校验、安装并重载。可选的自动下载只提前准备安装包，安装时间由你决定。目录授权过期后可重新连接，或继续用 ZIP 手动更新。

![关于插件中的更新授权与目录选择](docs/screenshots/vgen-update-031.png)

[返回功能一览](#features)

<a name="guide-use"></a>

## 使用说明与隐私

可用入口取决于当前账号角色、登录状态和 VGen 页面。使用沉浸式翻译需安装相应扩展。使用 AI 前请在「AI 服务」选择供应商和模型并填写自己的 API Key。提交的内容及所选上下文会交给相应供应商处理，费用按其服务规则计算。

个人设置、预设、备注和缓存保存在浏览器本地。详见[隐私与权限说明](docs/PRIVACY.md)。如需[反馈问题](https://github.com/Nekori347/VGenToolNya/issues)，请先遮盖截图中的账号、客户资料、消息和密钥。

VGenToolNya 是独立开发的非官方扩展。源码采用 [MIT 许可证](LICENSE)。

[↑ 返回顶部](#tour-top) · [返回功能一览](#features)
