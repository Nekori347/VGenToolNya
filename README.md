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

让不同语言的用户都能直接读懂 VGen 的导航、菜单、表单和提示。不熟悉原站用词时，双语界面可以同时保留原文，方便对照。

![简体中文首页导航与搜索](docs/screenshots/vgen-localization-live.png)

![同一首页的双语导航](docs/screenshots/vgen-bilingual-live.png)

支持简体中文、英文以及自定义语言包。界面可显示原文、译文或双语，也支持制作、导入和导出语言包。

←&nbsp;[设置与数据管理](#feature-preferences) · [返回功能一览](#features) · [内容翻译](#feature-translation)&nbsp;→

---

<a name="feature-translation"></a>

## 内容翻译

↑ [返回功能一览](#features)

针对 VGen 的业务内容提供翻译和双语排版。委托要求、聊天和评价可以对照原文阅读；作品分类和长标题也能适应双语显示。

![按内容区域选择翻译方式](docs/screenshots/content-translation-zh.png)

![作品集分类中的上下双行译文](docs/screenshots/bilingual-categories.png)

聊天、委托正文与备注、交付说明、评价、私密留言、画师简介和服务介绍等可以分别选择翻译方式。支持沉浸式翻译和 AI 翻译，也可让作品标题保留原文。

←&nbsp;[界面翻译](#feature-interface) · [返回功能一览](#features) · [消息抽屉增强](#feature-messages)&nbsp;→

---

<a name="feature-messages"></a>

## 消息抽屉增强

↑ [返回功能一览](#features)

消息抽屉把会话管理和历史检索放在同一个列表里。即使同时跟进多笔委托，也可以先从完整预览看清消息和译文，再决定处理哪一条。

![消息抽屉中的保持未读、搜索、会话筛选和收纳箱](docs/screenshots/messages.png)

支持置顶、收纳和归档。开启本地记录后，可以按关键词搜索已保存的聊天内容，并从搜索结果定位到原消息。

←&nbsp;[内容翻译](#feature-translation) · [返回功能一览](#features) · [聊天窗口增强](#feature-conversation)&nbsp;→

---

<a name="feature-conversation"></a>

## 聊天窗口增强

↑ [返回功能一览](#features)

聊天窗口同时显示消息时间、已读标记和文字状态。你可以先看消息而保留未读，等准备回应时再确认已读。

![聊天窗头的保持未读开关、消息已读标记与输入栏的快捷回复入口](docs/screenshots/conversation.png)

可自定义的快捷回复减少重复输入；发送文字检查会在不符合自定规则时提醒确认。会话内搜索和返回最新消息有助于在历史与当前对话之间切换。

←&nbsp;[消息抽屉增强](#feature-messages) · [返回功能一览](#features) · [AI 沟通助手](#feature-assistant)&nbsp;→

---

<a name="feature-assistant"></a>

## AI 沟通助手

↑ [返回功能一览](#features)

VGen 聊天窗口里的独立 AI 工作区，可以引用客户消息、多轮讨论，并用来理解需求、翻译、撰写和润色回复。

![聊天右栏的 AI 沟通助手与指令框](docs/screenshots/assistant.png)

回译和草稿版本管理让回复可以反复核对。确认后的内容可填入原聊天栏。业务背景、沟通习惯和提示词可以自定义。

←&nbsp;[聊天窗口增强](#feature-conversation) · [返回功能一览](#features) · [通知抽屉增强](#feature-notifications)&nbsp;→

---

<a name="feature-notifications"></a>

## 通知抽屉增强

↑ [返回功能一览](#features)

通知抽屉支持分类浏览和历史查阅，把委托、评价等重要事项与大量点赞、关注互动分开呈现。

![通知分类、点赞与关注分组及历史列表](docs/screenshots/notifications.png)

点赞和关注可以分别聚合，展开后查看具体互动。两类聚合通知各有未读提示，其余通知保留原有提醒。

←&nbsp;[AI 沟通助手](#feature-assistant) · [返回功能一览](#features) · [客户资料速览](#feature-client)&nbsp;→

---

<a name="feature-client"></a>

## 客户资料速览

↑ [返回功能一览](#features)

订单名片和聊天窗口都能看到客户的推荐情况。名片装饰随推荐率变化，可从推荐率查看 VGen 向当前账号提供的历史评价。

![订单页的客户名片与评价入口](docs/screenshots/vgen-client-card-live.webp)

也可以从客户名片快速复制用户名或主页链接，方便整理委托记录。

←&nbsp;[通知抽屉增强](#feature-notifications) · [返回功能一览](#features) · [委托表单与附件](#feature-brief)&nbsp;→

---

<a name="feature-brief"></a>

## 委托表单与附件

↑ [返回功能一览](#features)

客户填写的委托信息可以逐项翻译，并将原文或译文作为纯文本复制。角色名、用语和文件要求可以与译文对照核实。

![委托表单中的双语问题、回答翻译、复制工具和参考附件](docs/screenshots/brief.png)

启用批量下载增强后，支持的附件可以集中下载并按客户归入文件夹，保存位置沿用 Chrome 设置。

←&nbsp;[客户资料速览](#feature-client) · [返回功能一览](#features) · [报价提案](#feature-proposal)&nbsp;→

---

<a name="feature-proposal"></a>

## 报价提案

↑ [返回功能一览](#features)

报价提案有独立的委托正文预设。常用的服务范围、交付规格和修改约定可以复用，再按这次委托调整。

AI 可以根据本次撰写要点和自定义提示词起草正文并回译。可把确认后的草稿填入提案，价格、排期和条款仍在原表单管理。

←&nbsp;[委托表单与附件](#feature-brief) · [返回功能一览](#features) · [最终交付](#feature-delivery)&nbsp;→

---

<a name="feature-delivery"></a>

## 最终交付

↑ [返回功能一览](#features)

最终交付有单独的说明预设，便于在不同订单中复用交付说明，同时保留本次作品的文件、版本和使用信息。

![最终交付中的说明预设与撰写辅助](docs/screenshots/vgen-delivery-live.webp)

交付专用撰写要点和提示词可以指导 AI 起草、回译并填入说明。交付动作仍由你在 VGen 完成。

←&nbsp;[报价提案](#feature-proposal) · [返回功能一览](#features) · [合作评价](#feature-review)&nbsp;→

---

<a name="feature-review"></a>

## 合作评价

↑ [返回功能一览](#features)

评价预设可以一次复用推荐选择、评价标签、匿名选项和正文，把常用的完整评价组合保留下来。

![合作评价中的推荐选择、预设和撰写要点](docs/screenshots/vgen-review-live.webp)

AI 评价撰写可以结合本次合作的沟通和交付要点生成草稿。撰写要点与 VGen 公开评价所用的标签分开。

←&nbsp;[最终交付](#feature-delivery) · [返回功能一览](#features) · [私密留言](#feature-private)&nbsp;→

---

<a name="feature-private"></a>

## 私密留言

↑ [返回功能一览](#features)

给对方的私密留言有自己的正文预设、撰写要点和 AI 提示词，可以按这次合作的情况措辞，与供其他画师参考的评价分开。

![私密留言的独立预设与编辑区](docs/screenshots/vgen-private-note-live.webp)

常用留言可独立备存，AI 也可根据你选择的要点起草和回译。

←&nbsp;[合作评价](#feature-review) · [返回功能一览](#features) · [作品集排序](#feature-portfolio)&nbsp;→

---

<a name="feature-portfolio"></a>

## 作品集排序

↑ [返回功能一览](#features)

在 VGen 作品集的原有瀑布流布局中直接拖拽作品进行排序，实时预览调整后的作品排列效果，让作品集的视觉编排更加直观。

![作品集的可视化排序模式，卡片顶端是拖动柄，右上角可切换列表或完成退出](docs/screenshots/portfolio.png)

支持自动保存排序结果，并可随时切换回 VGen 原有的列表排序方式。

←&nbsp;[私密留言](#feature-private) · [返回功能一览](#features) · [作品数据速览](#feature-insights)&nbsp;→

---

<a name="feature-insights"></a>

## 作品数据速览

↑ [返回功能一览](#features)

在画师面板的作品集缩略图上直接查看浏览量与点赞量，无需逐个打开作品详情，就可以比较不同作品的关注情况。

![作品集标题下方的统计开关](docs/screenshots/insights-switch.png)

![作品缩略图右下角显示浏览量和点赞数，封面已遮盖](docs/screenshots/insights-card.png)

可在作品集内随时显示或隐藏统计，选择与插件设置同步。数据仅显示在统计值可用的已发布作品上。

←&nbsp;[作品集排序](#feature-portfolio) · [返回功能一览](#features) · [作品发布辅助](#feature-publishing)&nbsp;→

---

<a name="feature-publishing"></a>

## 作品发布辅助

↑ [返回功能一览](#features)

作品发布预设把重复填写的标题、富文本描述、发现标签、搜索标签和其他发布属性保存下来，方便在新作品中复用。

![新建作品时标题与描述右侧的预设选择框和管理按钮](docs/screenshots/publishing.png)

全局预设可以填入整套资料；各项也可独立复用。支持搜索标签整组或单项的增删，以及在普通作品和已验证委托作品的可编辑字段中套用预设。

←&nbsp;[作品数据速览](#feature-insights) · [返回功能一览](#features) · [常用访问](#feature-frequent)&nbsp;→

---

<a name="feature-frequent"></a>

## 常用访问

↑ [返回功能一览](#features)

常用访问是融入 VGen 侧栏的联系人管理工具。经常合作的客户和画师可集中保存，便于从同一列表回到主页或聊天。

![创作者侧栏里的常用访问列表](docs/screenshots/frequent.png)

支持添加联系人、记录备注、调整顺序和列表显示。

←&nbsp;[作品发布辅助](#feature-publishing) · [返回功能一览](#features) · [货币换算](#feature-currency)&nbsp;→

---

<a name="feature-currency"></a>

## 货币换算

↑ [返回功能一览](#features)

在 VGen 服务、委托和报价的价格旁同时显示两种货币的参考金额，方便用熟悉的币种比较和估算。

![服务价格与参考换算金额](docs/screenshots/vgen-currency-live.png)

主显示货币与辅助货币可自定义，支持的报价输入改价时会更新换算。最终金额与结算币种以 VGen 为准。

←&nbsp;[常用访问](#feature-frequent) · [返回功能一览](#features) · [设置与数据管理](#feature-preferences)&nbsp;→

---

<a name="feature-preferences"></a>

## 设置与数据管理

↑ [返回功能一览](#features)

插件设置把界面、语言、AI 服务与各个业务功能放在一起。主题、翻译方式和常用资源可以按个人习惯配置。

![VGen 页面内的插件设置](docs/screenshots/vgen-settings-live.png)

设置、语言包与预设等个人资源可以备份和迁移，版本和更新可在「关于插件」管理。密钥、自动请求授权与消息、AI、译文记录不随常规备份导出。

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
