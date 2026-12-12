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
| 作品集排序 | 在作品网格里直接调整展示顺序，按画面检查相邻作品。 | [查看详情](#feature-portfolio) |
| 作品数据速览 | 在作品缩略图上查看浏览量和点赞量。 | [查看详情](#feature-insights) |
| 作品发布辅助 | 套用整套发布资料，或只选择标题、描述及标签。 | [查看详情](#feature-publishing) |
| 常用访问 | 把常用主页和聊天入口放进侧栏，为联系人保存个人备注。 | [查看详情](#feature-frequent) |
| 货币换算 | 在价格旁对照另一种货币，比较服务和估算预算。 | [查看详情](#feature-currency) |
| 设置与数据管理 | 管理外观、语言包、AI 服务、预设备份和本地记录。 | [查看详情](#feature-preferences) |

以下截图来自简体中文环境，个人资料和委托内容已遮盖。

<a name="feature-interface"></a>

## 界面翻译

↑ [返回功能一览](#features)

在 VGen 顶栏切换显示方式。日常浏览可以只看译文；对照官方帮助步骤时，双语模式会把原来的按钮名称保留在旁边。

![简体中文首页导航与搜索](docs/screenshots/vgen-localization-live.png)

![同一首页的双语导航](docs/screenshots/vgen-bilingual-live.png)

- 设置 → 界面与语言：选择原文、译文或双语。内置简体中文和英文，也可在语言包管理中制作、导入和导出语言包。
- 按钮和提示使用界面语言包。画师简介、服务说明和客户消息等自由填写的文字可另选翻译方式。

←&nbsp;[设置与数据管理](#feature-preferences) · [返回功能一览](#features) · [内容翻译](#feature-translation)&nbsp;→

---

<a name="feature-translation"></a>

## 内容翻译

↑ [返回功能一览](#features)

在「内容翻译」里按区域选择关闭、沉浸式翻译或 AI 翻译。例如，接单时可双语对照委托原文，同时让熟悉的服务介绍保留原貌。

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

从顶栏打开消息，在「全部」「进行中的客户」「我的委托申请」之间切换。完整预览保留长消息与双语内容，便于先判断哪一单需要跟进。

![消息抽屉中的保持未读、搜索、会话筛选和收纳箱](docs/screenshots/messages.png)

- 把近期要跟进的会话置顶。暂时收进「收纳箱」的会话收到新消息时会自动返回。选择「VGen 归档」会停止该会话的消息通知，之后可在归档列表恢复。
- 按联系人或消息搜索。要找回客户确认过的要求，请开启本地记录与搜索，输入关键词后从结果进入会话或定位原消息。
- 本地搜索只覆盖当前浏览器已保留的记录。在消息列表设置里调整每个账号的记录上限，或清除当前账号的记录。

←&nbsp;[内容翻译](#feature-translation) · [返回功能一览](#features) · [聊天窗口增强](#feature-conversation)&nbsp;→

---

<a name="feature-conversation"></a>

## 聊天窗口增强

↑ [返回功能一览](#features)

打开会话时可自动定位到最新消息。向上翻阅历史后，点「回到最新」再返回底部，查找先前的确认内容时能保留阅读位置。

![聊天窗头的保持未读开关、消息已读标记与输入栏的快捷回复入口](docs/screenshots/conversation.png)

- 打开「保持未读」后，仅查看消息会保留未读状态。成功回复、添加表态或手动点击红点会确认当前会话已读。消息时间、已读角标和文字可分别调整。
- 点击输入栏的气泡图标，选一条快捷回复填入草稿。管理面板支持备注、编辑、拖动排序和删除，适合整理不同阶段的常用回复。
- 启用发送文字检查后，文字不符合自定义规则时会先提示，再次发送即可确认。

←&nbsp;[消息抽屉增强](#feature-messages) · [返回功能一览](#features) · [AI 沟通助手](#feature-assistant)&nbsp;→

---

<a name="feature-assistant"></a>

## AI 沟通助手

↑ [返回功能一览](#features)

在聊天窗口打开 AI 工作区，或从消息旁的星形按钮引用原话。在同一个输入框里可以先询问含义，再补充要求，让助手起草或润色回复。

![聊天右栏的 AI 沟通助手与指令框](docs/screenshots/assistant.png)

- 在「AI 服务」选择模型，再到「聊天」开启助手并设置语气与业务要求。默认携带 10 轮上下文；设为 0 时只提交本次指令和主动引用的消息。
- 右侧工作区保留当前会话的讨论，也可以开始新话题。自动回译针对回复正文，方便检查客户将看到的内容。
- 比较不同版本，编辑草稿、撤销或重做，再用回译核对意思。选定文本或使用整段回答，点击纸飞机填入聊天栏；已有草稿时可选择追加或替换。
- 填入后仍可在 VGen 输入框修改，最后由你发送。提交给 AI 的内容由所选服务处理，可能产生费用。

←&nbsp;[聊天窗口增强](#feature-conversation) · [返回功能一览](#features) · [通知抽屉增强](#feature-notifications)&nbsp;→

---

<a name="feature-notifications"></a>

## 通知抽屉增强

↑ [返回功能一览](#features)

点击顶栏铃铛，按委托、商店、我的申请等类别筛选。向下浏览可继续查看历史，回到「全部」可按时间查阅不同事项。

![通知分类、点赞与关注分组及历史列表](docs/screenshots/notifications.png)

- 在通知设置里分别选择折叠点赞、关注。展开置顶条目可查看具体互动和用户。
- 新增的折叠互动在对应条目显示红点，委托、评价等其他通知沿用正常提醒，便于优先处理需要回应的事项。

←&nbsp;[AI 沟通助手](#feature-assistant) · [返回功能一览](#features) · [客户资料速览](#feature-client)&nbsp;→

---

<a name="feature-client"></a>

## 客户资料速览

↑ [返回功能一览](#features)

收到新委托时，从订单客户名片或聊天窗口查看推荐率。名片边框和装饰线用颜色提示推荐情况，方便先了解过往合作记录。

![订单页的客户名片与评价入口](docs/screenshots/vgen-client-card-live.webp)

- 将鼠标停在推荐率按钮上，查看 VGen 公开给你的历史评价。可查看的内容随账号权限和已有评价而异。
- 启用快捷复制后，可在订单名片和聊天窗头复制带 @ 的用户名或主页链接，便于记入自己的委托清单。

←&nbsp;[通知抽屉增强](#feature-notifications) · [返回功能一览](#features) · [委托表单与附件](#feature-brief)&nbsp;→

---

<a name="feature-brief"></a>

## 委托表单与附件

↑ [返回功能一览](#features)

在订单里阅读客户填写的表单。需要保留角色名、文件要求或指定措辞时，直接复制原文；整理自己的工作说明时可复制译文。

![委托表单中的双语问题、回答翻译、复制工具和参考附件](docs/screenshots/brief.png)

- 在支持的回答旁点翻译，也可启用沉浸式翻译下的自动翻译客户回答。复制按钮分别取纯文本原文或已有译文。
- 打开批量下载增强，在可下载的附件组选择下载全部。插件按客户建立文件夹，保存位置与询问方式沿用 Chrome 的下载设置。

←&nbsp;[客户资料速览](#feature-client) · [返回功能一览](#features) · [报价提案](#feature-proposal)&nbsp;→

---

<a name="feature-proposal"></a>

## 报价提案

↑ [返回功能一览](#features)

在报价提案的「委托内容」中选择预设，先填入常用的工作范围、交付规格和修改约定，再对照客户的特别要求调整。

- 委托内容的正文预设、撰写要点与提示词可分别维护。需要重新组织文字时，选取本次要点，使用已配置的 AI 起草并回译。
- 将确认过的草稿填入提案正文。价格、付款安排、排期和条款仍在 VGen 对应字段单独确认。

←&nbsp;[委托表单与附件](#feature-brief) · [返回功能一览](#features) · [最终交付](#feature-delivery)&nbsp;→

---

<a name="feature-delivery"></a>

## 最终交付

↑ [返回功能一览](#features)

在最终交付表单选择交付预设，补充这次提供的文件、版本和使用说明。交付预设与报价提案分开管理。

![最终交付中的说明预设与撰写辅助](docs/screenshots/vgen-delivery-live.webp)

- 可从独立的撰写要点中选取本次说明，按交付提示词生成草稿并回译。首次使用交付 AI 时，请先确认授权。
- 将说明填回表单后，核对附件和链接，再通过 VGen 完成正式交付。

←&nbsp;[报价提案](#feature-proposal) · [返回功能一览](#features) · [合作评价](#feature-review)&nbsp;→

---

<a name="feature-review"></a>

## 合作评价

↑ [返回功能一览](#features)

合作结束后，在评价表单套用常用组合，再根据实际合作情况确认推荐选择、标签、匿名选项和正文。

![合作评价中的推荐选择、预设和撰写要点](docs/screenshots/vgen-review-live.webp)

- 希望写出具体反馈时，可选择本次沟通、反馈或交付相关的撰写要点，再由 AI 整理成草稿。
- 撰写要点用来指导 AI，表单里实际提交的评价标签仍由你确认。

←&nbsp;[最终交付](#feature-delivery) · [返回功能一览](#features) · [私密留言](#feature-private)&nbsp;→

---

<a name="feature-private"></a>

## 私密留言

↑ [返回功能一览](#features)

在评价流程的私密留言区选择常用文字。给其他画师参考的评价和直接写给客户的话可以采用不同的语气。

![私密留言的独立预设与编辑区](docs/screenshots/vgen-private-note-live.webp)

- 私密留言有自己的正文预设、撰写要点和 AI 提示词。可保留常用结尾，只改写本次需要特别说明的部分。
- 确认留言的接收对象，再通过原表单提交。

←&nbsp;[合作评价](#feature-review) · [返回功能一览](#features) · [作品集排序](#feature-portfolio)&nbsp;→

---

<a name="feature-portfolio"></a>

## 作品集排序

↑ [返回功能一览](#features)

进入自己的作品集，打开排序，抓住作品顶部的拖动柄移到目标位置。拖到窗口上、下边缘时，越靠近边缘，滚动越快。把新作放到前排或把同系列作品排在一起时，可以直接对照缩略图。

![作品集的可视化排序模式，卡片顶端是拖动柄，右上角可切换列表或完成退出](docs/screenshots/portfolio.png)

- 需要作品集编辑权限，并在作品设置中开启可视化作品排序。调整由 VGen 自动保存，仍可切回原生列表排序。
- 浏览作品集时也可以启用标题原文保护，保留画师命名。

←&nbsp;[私密留言](#feature-private) · [返回功能一览](#features) · [作品数据速览](#feature-insights)&nbsp;→

---

<a name="feature-insights"></a>

## 作品数据速览

↑ [返回功能一览](#features)

打开自己的作品集，在标题下方找到眼睛与爱心组合图标。打开开关后，已发布作品的缩略图右下角会显示浏览量和点赞量，比较同系列作品时无需逐张打开。

![作品集标题下方的统计开关](docs/screenshots/insights-switch.png)

![作品缩略图右下角显示浏览量和点赞数，封面已遮盖](docs/screenshots/insights-card.png)

- 仅在自己的已发布作品上显示数据，浏览量和点赞量都可用时才会出现。
- 这里的开关与设置中的「作品数据速览」同步。只想看画面时，在作品集里直接关掉即可。

←&nbsp;[作品集排序](#feature-portfolio) · [返回功能一览](#features) · [作品发布辅助](#feature-publishing)&nbsp;→

---

<a name="feature-publishing"></a>

## 作品发布辅助

↑ [返回功能一览](#features)

在新建或编辑作品时，用全局预设填入整组资料。同系列作品只需复用部分内容时，在对应字段选择独立预设。

![新建作品时标题与描述右侧的预设选择框和管理按钮](docs/screenshots/publishing.png)

- 标题与富文本描述可以分别保存；发现标签支持组合选择，搜索标签可整组或逐个添加、移除。也可让发现标签区默认收起。
- 在作品预设管理中整理全局预设和各项资源。填入后仍可逐项编辑，核对作品内容后在 VGen 发布。

←&nbsp;[作品数据速览](#feature-insights) · [返回功能一览](#features) · [常用访问](#feature-frequent)&nbsp;→

---

<a name="feature-frequent"></a>

## 常用访问

↑ [返回功能一览](#features)

在 VGen 侧栏展开「常用访问」。经常回访的客户或画师可以直接从名片打开主页，也可在允许私信时进入聊天。

![创作者侧栏里的常用访问列表](docs/screenshots/frequent.png)

- 用用户名或主页链接添加联系人，写下个人备注，拖动调整顺序。
- 在常用访问设置中管理名单、调整名片高度与列表可用空间。

←&nbsp;[作品发布辅助](#feature-publishing) · [返回功能一览](#features) · [货币换算](#feature-currency)&nbsp;→

---

<a name="feature-currency"></a>

## 货币换算

↑ [返回功能一览](#features)

在「货币与价格」中指定主显示货币和辅助货币。浏览服务、查看委托或填写报价时，在支持的金额旁查看换算参考值。

![服务价格与参考换算金额](docs/screenshots/vgen-currency-live.png)

- 在支持的报价输入框更改金额后，可直接核对对应换算。
- 换算金额用于估算，实际报价、结算币种与付款金额以 VGen 页面为准。

←&nbsp;[常用访问](#feature-frequent) · [返回功能一览](#features) · [设置与数据管理](#feature-preferences)&nbsp;→

---

<a name="feature-preferences"></a>

## 设置与数据管理

↑ [返回功能一览](#features)

从 VGen 顶栏打开插件设置。按工作习惯选择浅色、深色或跟随原站，分别调整聊天、通知和委托等功能。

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
