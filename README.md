<a name="tour-top"></a>

# VGenToolNya

<img src="public/icons/icon-128.png" width="64" alt="VGenToolNya">

VGenToolNya 是一款面向 VGen 的 Chrome 浏览器增强扩展，提供内嵌式界面本地化、内容翻译、聊天与通知增强、AI 沟通辅助、货币换算、委托辅助及作品集管理等功能，支持按个人使用习惯进行配置。

本项目采用 Vibe Coding 方式开发，由画师本人主导产品设计、功能规划与实际体验验收，借助 AI 完成技术研究、代码编写、功能实现、调试维护及项目文档编写等工作。

**[⬇ 下载公开稳定版](https://github.com/Nekori347/VGenToolNya/releases/latest)** · [安装](#guide-install) · [升级](#guide-upgrade) · [使用说明](#guide-use) · [反馈与建议](https://github.com/Nekori347/VGenToolNya/issues) · [English](README.en.md)

<a name="features"></a>

## 功能一览

<table>
<thead><tr><th>功能领域</th><th>核心功能</th><th>具体能力与特色</th></tr></thead>
<tbody>
<tr><td rowspan="2"><strong><a href="#area-language">🌐 界面与语言</a></strong></td><td><a href="#feature-interface">内嵌式界面本地化</a></td><td>大范围页面汉化、原文/译文/双语切换、帮助中心汉化</td></tr>
<tr><td><a href="#feature-packs">语言包与外观</a></td><td>自定义语言包、导入导出、插件主题</td></tr>
<tr><td rowspan="3"><strong><a href="#area-browse">🧭 浏览增强</a></strong></td><td><a href="#feature-browse-cards">橱窗卡片增强</a></td><td>价格、折扣及许可信息展示；服务与商品打开方式</td></tr>
<tr><td><a href="#feature-sensitive-previews">敏感内容预览</a></td><td>分内容类型配置预览方式</td></tr>
<tr><td><a href="#feature-home-stats">首页作品数据</a></td><td>作品流浏览量与点赞量展示</td></tr>
<tr><td rowspan="5"><strong><a href="#area-chat">💬 聊天</a></strong></td><td><a href="#feature-messages">消息抽屉增强</a></td><td>完整消息与译文预览、会话置顶、收纳、归档与筛选</td></tr>
<tr><td><a href="#feature-history">消息记录与搜索</a></td><td>本地消息记录、跨会话及会话内检索、原消息定位</td></tr>
<tr><td><a href="#feature-conversation">对话增强</a></td><td>保持未读、已读状态、常驻消息时间、最新消息定位</td></tr>
<tr><td><a href="#feature-input">输入辅助</a></td><td>快捷回复、发送文字检查</td></tr>
<tr><td><a href="#feature-assistant">AI 沟通助手</a></td><td>内嵌 AI 工作区、消息引用、多轮对话、草稿与回译</td></tr>
<tr><td rowspan="2"><strong><a href="#area-translation">🔤 内容翻译</a></strong></td><td><a href="#feature-content-ai">AI 内容翻译</a></td><td>按内容区域选择翻译方式、自动与手动翻译、提示词与缓存管理</td></tr>
<tr><td><a href="#feature-immersive">沉浸式翻译兼容</a></td><td>双语排版适配、补充翻译入口</td></tr>
<tr><td rowspan="2"><strong><a href="#area-notifications">🔔 通知</a></strong></td><td><a href="#feature-drawer">通知抽屉增强</a></td><td>分类浏览与历史通知</td></tr>
<tr><td><a href="#feature-groups">通知折叠</a></td><td>点赞、关注分别聚合</td></tr>
<tr><td rowspan="2"><strong><a href="#area-prices">💱 货币与价格</a></strong></td><td><a href="#feature-currency">双货币显示与顶栏汇率</a></td><td>主辅货币自定义、汇率展示</td></tr>
<tr><td><a href="#feature-amounts">橱窗与订单换算</a></td><td>服务价格、报价、实付、费用与收入换算</td></tr>
<tr><td rowspan="5"><strong><a href="#area-commissions">📋 委托与客户</a></strong></td><td><a href="#feature-client">客户评价增强</a></td><td>推荐率、名片装饰、历史评价速览、用户信息复制</td></tr>
<tr><td><a href="#feature-brief">委托表单增强</a></td><td>客户回答翻译、原文与译文复制</td></tr>
<tr><td><a href="#feature-files">附件上传与下载增强</a></td><td>参考附件批量下载、分类保存、最终交付拖拽上传</td></tr>
<tr><td><a href="#feature-templates">委托文本预设</a></td><td>委托内容、最终交付、合作评价及私密留言预设</td></tr>
<tr><td><a href="#feature-drafting">AI 撰写辅助</a></td><td>分业务提示词、撰写要点、正文生成与回译</td></tr>
<tr><td rowspan="2"><strong><a href="#area-ai">✨ AI 服务</a></strong></td><td><a href="#feature-models">服务与模型</a></td><td>服务商连接、默认模型与独立翻译模型</td></tr>
<tr><td><a href="#feature-prompts">业务提示词</a></td><td>翻译、沟通与委托撰写提示词自定义</td></tr>
<tr><td rowspan="5"><strong><a href="#area-works">🖼️ 作品集</a></strong></td><td><a href="#feature-portfolio">可视化作品排序</a></td><td>瀑布流拖拽、实时布局预览、多选成组排序</td></tr>
<tr><td><a href="#feature-insights">作品数据速览</a></td><td>画师面板与公开作品集缩略图统计</td></tr>
<tr><td><a href="#feature-publishing">作品发布预设</a></td><td>全局预设、标题、描述、发现标签与搜索标签预设</td></tr>
<tr><td><a href="#feature-bulk-edit">批量编辑增强</a></td><td>批量编辑中的搜索标签与发现标签预设</td></tr>
<tr><td><a href="#feature-portfolio-extra">其他作品集辅助</a></td><td>媒体上传状态、主页与作品集链接复制、标题原文保护</td></tr>
<tr><td><strong><a href="#area-access">👤 常用访问</a></strong></td><td><a href="#feature-frequent">常用访问侧栏</a></td><td>联系人管理、主页与聊天入口、备注及自定义排列</td></tr>
<tr><td rowspan="2"><strong><a href="#area-data">📦 数据与维护</a></strong></td><td><a href="#feature-preferences">备份与迁移</a></td><td>设置、语言包、预设备份与本地数据管理</td></tr>
<tr><td><a href="#guide-upgrade">插件更新</a></td><td>版本检查、站内更新提醒及插件内更新</td></tr>
<tr><td><strong><a href="#area-safety">🛡️ VGen 账号安全</a></strong></td><td><a href="#feature-block-list">屏蔽名单增强</a></td><td>名单导入与导出、导入预览和重复用户识别</td></tr>
</tbody>
</table>

<a name="area-language"></a>

## 🌐 界面与语言

<a name="feature-interface"></a>

### 内嵌式界面本地化

为 VGen 大部分页面构建了以简体中文汉化为基础的内嵌式本地化模块，覆盖首页、画师主页、服务橱窗、作品集、委托管理、Vsona 及各类业务界面。

支持原文、译文与双语三种显示方式，直接在 VGen 原有界面中呈现本地化内容。

![VGen 首页：中文界面](docs/screenshots/localization-home-localized.jpg)

<details>

<summary>原文与双语显示效果</summary>

![VGen 首页：原文模式](docs/screenshots/localization-home-original.jpg)

![VGen 首页：双语界面](docs/screenshots/localization-home-bilingual.jpg)

</details>

<a name="feature-help-center"></a>

<details>

<summary><b>更多本地化覆盖与帮助中心汉化</b></summary>

**本地化范围扩展** · v0.3.6

简体中文语言包已覆盖帮助中心导航及 92 篇文章，其中 19 篇文章的 43 张说明图配有中文标注。挑战、收藏列表和浏览目录也增加了汉化覆盖。

![VGen 帮助中心实拍：导航和文章正文使用简体中文](docs/screenshots/help-article-live-zh.jpg)

![VGen 创作挑战：简体中文语言包在原生页面的显示效果](docs/screenshots/challenge-real-zh.jpg)

![Vsona 角色档案：图库、设计参考及导航采用简体中文界面；角色介绍和作品名称保留作者原文。](docs/screenshots/vsona-profile-real-zh.jpg)

[公开页面：Riaeluki 莉艾露汐](https://vsona.vgen.co/riaeluki-)

</details>

<a name="feature-packs"></a>

### 语言包与外观

提供开放的语言包系统，支持自定义语言包的制作、导入与导出。插件外观支持浅色、深色及跟随 VGen 主题，独立设置页可跟随系统主题。

<details>

<summary>语言包管理与外观设置</summary>

![扩展的语言与外观设置](docs/screenshots/language-controls-zh.jpg)

![扩展的语言包设置](docs/screenshots/language-packs-zh.jpg)

</details>

[返回功能一览](#features)

<a name="area-browse"></a>

## 🧭 浏览增强

<a name="feature-browse-cards"></a>

### 橱窗卡片增强 · v0.3.6

扩展 VGen 的委托与商品浏览卡片，在卡片内显示价格、折扣及使用许可。支持常驻显示、悬停显示或隐藏。

服务与商品的打开方式可分别配置，支持原生打开方式、前台新标签页及后台新标签页。

![在委托浏览页悬停不同服务卡片，查看价格和使用许可](docs/screenshots/browse-hover-real-zh.gif)

<a name="feature-sensitive-previews"></a>

### 敏感内容预览 · v0.3.6

为作品、服务、商品及通知提供独立的敏感内容预览设置，支持原生行为、悬停预览及自动预览，适用于当前账号已有查看权限、且 VGen 页面已载入的内容。

<details>

<summary>浏览与预览自定义设置</summary>

![浏览增强设置](docs/screenshots/browse-controls-full-zh.jpg)

</details>

<a name="feature-home-stats"></a>

### 首页作品数据 · v0.3.6

在 VGen 首页各板块的作品缩略图上增加浏览量与点赞量展示，可通过页签栏旁的统计开关统一控制。

![打开首页「统计」开关，缩略图左下角显示浏览量和点赞量](docs/screenshots/home-stats-toggle-zh.gif)

[返回功能一览](#features)

<a name="area-chat"></a>

## 💬 聊天

<a name="feature-messages"></a>

### 消息抽屉增强

扩展 VGen 原生消息抽屉，支持完整消息与译文预览、会话置顶、收纳、归档及分类筛选。

<details>

<summary>消息列表与本地记录设置</summary>

![消息列表、记录与搜索设置](docs/screenshots/chat-list-zh.jpg)

</details>

<a name="feature-history"></a>

### 消息记录与搜索

为 VGen 聊天加入本地消息记录与全文检索功能，支持在消息抽屉中跨会话搜索、在当前聊天中检索，以及定位对应的原消息。记录按账号独立保存，可自定义保存容量。

![在消息抽屉中搜索本地消息记录](docs/screenshots/chat-drawer-search-live-zh.gif)

![在聊天窗口内检索并定位原消息](docs/screenshots/chat-locate-live-zh.gif)

搜索范围为当前浏览器已加载并保存的消息，可按账号管理及清理本地记录。

<a name="feature-conversation"></a>

### 对话增强

扩展聊天窗口中的消息状态展示与阅读控制，提供保持未读功能，支持主动确认已读，并加入已读角标、已读文字、常驻消息时间及最新消息定位等增强。

开启「保持未读」后，打开聊天不会自动确认已读，可自行控制确认已读的时机。消息状态、时间及定位等增强功能可独立配置。

![VGen 聊天窗口中的消息状态、时间、保持未读及 AI 沟通工作区](docs/screenshots/conversation-zh.jpg)

<a name="feature-input"></a>

### 输入辅助

在聊天输入栏中加入快捷回复与发送文字检查功能，支持自定义快捷回复内容、备注与排列顺序，以及允许或限制发送的文字类型。

<details>

<summary>快捷回复与发送文字检查</summary>

![从消息输入栏选用快捷回复并填入草稿](docs/screenshots/chat-quick-reply-live-zh.gif)

![聊天输入辅助设置](docs/screenshots/chat-input-settings-zh.jpg)

</details>

<a name="feature-assistant"></a>

### AI 沟通助手

在 VGen 聊天窗口内嵌一套独立的 AI 沟通工作区，支持引用双方消息、多轮对话、内容理解、翻译、回复撰写与润色。

提供回译、草稿编辑及版本管理，可将选定草稿填入聊天输入栏，支持替换已有文字或追加至末尾。支持自定义上下文引用范围、业务背景、沟通习惯及提示词。

![引用消息、预览示例草稿与回译，再将草稿填入聊天输入栏](docs/screenshots/chat-ai-quote-live-zh.gif)

*操作演示使用示例 AI 返回，展示实际插件界面中的草稿处理流程。*

<details>

<summary>聊天与 AI 沟通自定义设置</summary>

![AI 沟通助手设置](docs/screenshots/chat-ai-settings-zh.jpg)

</details>

[返回功能一览](#features)

<a name="feature-translation"></a>

<a name="area-translation"></a>

## 🔤 内容翻译

<a name="feature-content-ai"></a>

### AI 内容翻译

为 VGen 中用户填写的文字内容提供内嵌 AI 翻译，覆盖聊天消息、委托正文与备注、最终交付、合作评价、私密留言、客户历史评价、画师简介及服务正文。

可按内容区域独立选择 AI 翻译、沉浸式翻译或关闭翻译增强。AI 翻译支持手动及自动触发、自定义翻译模型与提示词，并可保存和管理本地译文缓存。

![消息原文与示例译文在聊天窗口内的显示效果](docs/screenshots/translate-zh.jpg)

*图中译文为示例返回。*

<details>

<summary>内容翻译设置</summary>

![内容翻译区域设置](docs/screenshots/translation-regions-zh.jpg)

</details>

<a name="feature-immersive"></a>

<details>

<summary><b>沉浸式翻译兼容增强</b></summary>

针对沉浸式翻译进行了双语排版适配，优化作品分类、标签等内容的显示效果，并为客户回答、用户评价等未充分覆盖的内容补充翻译入口。

</details>

[返回功能一览](#features)

<a name="feature-notifications"></a>

<a name="area-notifications"></a>

## 🔔 通知

<a name="feature-drawer"></a>

### 通知抽屉增强

扩展 VGen 顶栏的原生通知抽屉，支持按类别浏览、筛选及查阅历史通知。

<a name="feature-groups"></a>

### 通知折叠

支持将点赞和关注通知分别聚合为可展开的分组，保留各组的未读提示。展开后子通知缩进展示，两类折叠功能可独立配置。

![通知抽屉内分别展开关注和点赞分组。](docs/screenshots/notification-likes-follows-zh.gif)

<details>

<summary>通知折叠设置</summary>

![仅折叠点赞，关注仍逐条显示](docs/screenshots/likes-only-zh.jpg)

</details>

[返回功能一览](#features)

<a name="area-prices"></a>

## 💱 货币与价格

<a name="feature-currency"></a>

### 双货币显示与顶栏汇率

为 VGen 加入双货币价格展示与汇率换算功能，在网站顶栏增加汇率组件，支持自定义主显示货币与辅助显示货币。

![VGen 顶栏的双货币参考汇率。](docs/screenshots/header-exchange-rate-zh.png)

<a name="feature-amounts"></a>

### 橱窗与订单换算

在服务橱窗、委托订单及报价等价格区域加入辅助货币金额显示，覆盖服务起价、报价、客户实付、费用及最终收入等金额，并随支持的报价字段变化更新换算结果。

![公开服务页中的换算金额](docs/screenshots/currency-public-scene-zh.jpg)

![委托订单中项目小计、实付、费用及最终收入的辅助货币换算（示例金额）](docs/screenshots/payment-zh.png)

<details>

<summary>货币选择与显示效果设置</summary>

![货币换算设置](docs/screenshots/currency-settings-full-zh.jpg)

</details>

汇率换算仅用于参考展示，实际付款、报价与结算以 VGen 为准。

[返回功能一览](#features)

<a name="area-commissions"></a>

## 📋 委托与客户

<a name="feature-client"></a>

### 客户评价增强

扩展委托页与聊天窗口的客户名片，加入合作推荐率、按推荐率区分的名片装饰及历史评价速览。存在不推荐记录时，可通过名片查看相关评价；同时提供用户名与个人主页链接的快捷复制。

![客户名片的推荐率与历史评价速览（虚构示例客户）](docs/screenshots/client-history-zh.png)

<details>

<summary>客户名片设置</summary>

![客户信息设置与名片样式预览](docs/screenshots/orders-customers-zh.jpg)

</details>

<a name="feature-brief"></a>

### 委托表单增强

在委托表单的客户回答区域加入逐项翻译功能，支持自动翻译，以及分别复制纯文本原文和译文。

![委托表单中每项回答旁的翻译与复制工具](docs/screenshots/commission-answers-sample-zh.png)

<a name="feature-files"></a>

### 附件上传与下载增强

为委托参考附件加入批量下载及按客户分类保存功能。最终交付区域支持直接拖入本地文件添加附件，并展示附件上传完成状态及已完成数量（`v0.3.5`）。

![参考附件中的批量下载按钮](docs/screenshots/reference-group-zh.png)

![拖入最终交付编辑器并查看附件上传状态和完成数量（隔离草稿演示）](docs/screenshots/final-delivery-drop-zh.gif)

<a name="feature-templates"></a>

### 委托文本预设

为委托报价、最终交付、合作评价及私密留言提供独立的文本预设，可在 VGen 对应的编辑区域直接调用及修改。合作评价预设还可一并保存推荐意愿、评价标签与匿名选项。

![在最终交付表单选择预设，检查填入的交付说明。](docs/screenshots/delivery-preset-live-zh.gif)

<a name="feature-proposal"></a>

<a name="feature-delivery"></a>

<a name="feature-review"></a>

<a name="feature-private"></a>

<details>

<summary>其他委托环节与预设管理</summary>

![在委托内容编辑器中调用报价预设](docs/screenshots/editor-scope-zh.png)

![合作评价预设中的推荐意愿、标签和评价正文](docs/screenshots/review-final-zh.jpg)

</details>

<a name="feature-drafting"></a>

### AI 撰写辅助

在委托报价、最终交付、合作评价及私密留言中加入 AI 撰写辅助，支持为各业务场景独立管理撰写要点、提示词及内容预设，提供正文生成、回译及草稿填入功能。

[返回功能一览](#features)

<a name="area-ai"></a>

## ✨ AI 服务

<a name="feature-models"></a>

### 服务与模型

提供统一的 AI 服务配置，支持连接自选 AI 服务商、配置默认模型，并为内容翻译配置独立模型。

<details>

<summary>服务商和模型设置</summary>

![AI 服务与模型设置](docs/screenshots/ai-model-settings-zh.jpg)

</details>

<a name="feature-prompts"></a>

### 业务提示词

支持设置通用业务背景与表达习惯，并分别自定义内容翻译、聊天沟通及各委托撰写场景的提示词。自动翻译请求可独立授权。

<details>

<summary>业务提示词配置</summary>

![AI 业务背景与提示词设置](docs/screenshots/ai-prompt-settings-zh.jpg)

</details>

[返回功能一览](#features)

<a name="area-works"></a>

## 🖼️ 作品集

<a name="feature-portfolio"></a>

### 可视化作品排序

为 VGen 原生作品集加入基于瀑布流布局的可视化排序。可选中多件作品后成组拖动，实时预览整体排列效果，并由 VGen 保存排序结果。

**多选成组排序** · `v0.3.4`

支持多选不相邻的作品并成组拖动，实时预览插入位置和整体布局，保留组内作品原有相对顺序。

![在作品集中选中三件作品、成组拖动，放下后瀑布流重新排列。](docs/screenshots/portfolio-group-reorder-live.gif)

<a name="feature-insights"></a>

### 作品数据速览 · `v0.3.2`

在画师面板的作品集缩略图上加入浏览量与点赞量展示，无需逐个打开作品详情即可查看统计数据。

![画师面板作品集缩略图上的浏览量与点赞量](docs/screenshots/artist-portfolio-stats-live-zh.jpg)

**公开作品集统计** · `v0.3.5`

将作品统计扩展至公开个人主页的作品集，可通过作品集标签旁的统计开关控制显示。

![在公开主页的「作品集」上方开启统计，查看每件作品的浏览量和点赞量](docs/screenshots/portfolio-stats-toggle-zh.gif)

<a name="feature-publishing"></a>

### 作品发布预设

为 VGen 作品发布与编辑页面加入全局及分项预设系统，支持自定义预设字段组合，并独立保存、管理和复用标题、富文本描述、发现标签、搜索标签及其他作品属性。

- **全局预设**　自由组合需要复用的作品属性，支持从独立预设选取内容。
- **独立预设**　分别保存标题、富文本描述、发现标签与搜索标签，在作品上传或编辑时单独调用。
- **搜索标签预设**　支持成组添加常用标签或逐项增删，可用于普通作品及已验证委托作品的可编辑字段。

![在原生作品编辑器中应用全局预设](docs/screenshots/portfolio-preset-use-live-zh.gif)

<details>

<summary>预设管理演示</summary>

![在作品发布预设中填写标题、描述并逐项加入搜索标签](docs/screenshots/publishing-zh.gif)

</details>

<a name="feature-bulk-edit"></a>

### 批量编辑增强 · v0.3.6

扩展 VGen 原生作品批量编辑功能，支持调用与单件编辑共用的搜索标签及发现标签预设，批量调整所选作品的标签，并保留各作品独有的搜索标签。标签修改可在编辑窗口中预览及确认。

![编辑搜索标签：调用预设后，所选作品的共有标签从两个增至五个。](docs/screenshots/portfolio-bulk-search-tags-live-zh.gif)

<details>

<summary>批量编辑发现标签</summary>

![在发现标签编辑窗口调用预设，并在应用前查看类别变化。](docs/screenshots/portfolio-bulk-discovery-tags-live-zh.gif)

</details>

<details>

<summary>标签预设设置</summary>

在「作品集 → 发布预设」的预设资源中，可分别管理搜索标签及发现标签。批量应用搜索标签预设时会检查各作品的标签数量上限。

![发布预设与标签管理设置](docs/screenshots/tag-settings-zh.jpg)

</details>

<a name="feature-portfolio-extra"></a>

<details>

<summary><b>其他作品集辅助</b></summary>

- 保护作品标题原文，并支持将上传页面的发现标签默认折叠。
- 在作品上传页面展示媒体上传进度与完成状态（`v0.3.5`）。
- 在画师面板提供个人主页与公开作品集的快捷访问和独立链接复制入口（`v0.3.5`）。

![作品编辑器中的媒体上传状态（隔离草稿演示）](docs/screenshots/portfolio-media-upload-zh.gif)

![画师面板的主页、作品集访问及链接复制入口](docs/screenshots/portfolio-links-zh.png)

![作品集增强设置](docs/screenshots/portfolio-controls-zh.jpg)

</details>

[返回功能一览](#features)

<a name="area-access"></a>

## 👤 常用访问

<a name="feature-frequent"></a>

### 常用访问侧栏

在 VGen 画师面板侧栏中加入独立的常用访问模块，支持保存联系人、添加个人备注，以及快速访问个人主页与聊天窗口。

支持自定义联系人排列、名片高度及列表高度，并可折叠访问列表。

![画师面板左侧的常用访问列表](docs/screenshots/frequent-zh.jpg)

<details>

<summary>联系人管理与侧栏设置</summary>

![常用访问设置](docs/screenshots/frequent-settings-zh.jpg)

</details>

[返回功能一览](#features)

<a name="area-data"></a>

## 📦 数据与维护

<a name="feature-preferences"></a>

### 备份与迁移

支持导出及导入插件设置、常用访问、预设和语言包，导入时可预览所包含的数据类别。作品预设也支持独立导入。

在能够读取完整名单时，可选择将 VGen 屏蔽名单一并备份，恢复时单独预览并确认需要屏蔽的账号。

常规备份不包含 API 密钥、自动请求授权、消息记录、AI 对话或译文缓存。本地消息记录与翻译缓存可在「数据与维护」中管理。

<details>

<summary>备份与恢复设置</summary>

![数据与维护设置](docs/screenshots/backup-settings-zh.jpg)

</details>

### 插件更新

支持插件内版本检查、站内更新提醒（`v0.3.3`）及更新安装，详见下方[升级说明](#guide-upgrade)。

[返回功能一览](#features)

<a name="area-safety"></a>

## 🛡️ VGen 账号安全

<a name="feature-block-list"></a>

### 屏蔽名单增强 · v0.3.6

为 VGen 原生屏蔽名单加入导入与导出功能，支持名单备份、迁移及批量导入，并提供导入预览与重复用户自动识别。

在扩展的「界面与语言」中可直接前往 VGen 安全设置。导入、导出入口位于原生「已屏蔽用户」标题栏旁。

![VGen 已屏蔽用户标题栏右侧的导出和导入按钮](docs/screenshots/blocklist-controls-zh.png)

![导入预览中的待屏蔽与已屏蔽账号](docs/screenshots/blocklist-preview-live-zh.png)

导入前可查看待屏蔽、已屏蔽及不可用账号等分类，确认后仅新增需要屏蔽的账号，原有屏蔽关系保持不变。

<details>

<summary>安全设置入口</summary>

![扩展设置中通往 VGen 安全设置的入口](docs/screenshots/safety-entry-zh.jpg)

</details>

[返回功能一览](#features)

<a name="feature-versions"></a>

<a name="guide-install"></a>

## 安装

### 首次安装

1. 打开[最新发行页](https://github.com/Nekori347/VGenToolNya/releases/latest)，在页面下方 **Assets（附件）** 中下载 `VGenToolNya-<版本>.zip`。不需要下载 Source code、签名或校验文件。
2. 将 ZIP 解压到一个以后不会随意移动或删除的文件夹，例如个人的浏览器扩展文件夹。
3. 在 Chrome 地址栏输入 `chrome://extensions` 并回车，打开扩展程序管理页。
4. 开启「开发者模式」，点击「加载已解压的扩展程序」。选择解压后的 `chrome-mv3` 文件夹，也就是打开后能直接看到 `manifest.json` 的那一层。不要选择 ZIP 文件或它的上一级文件夹。
5. 看到 VGenToolNya 出现在扩展程序列表中并处于启用状态后，打开 VGen。如果 VGen 已经打开，刷新页面（`Ctrl+R` 或 `F5`，macOS 为 `⌘R`），即可从网站顶栏进入插件设置。

> 已安装过 VGenToolNya 的用户请使用下方的[升级方法](#guide-upgrade)，不要再加载一份新的扩展。

<a name="guide-upgrade"></a>

## 升级

> **从 v0.3.5 或更早版本升级到 v0.3.6：** 本版新增帮助中心页面支持，旧版更新器不能自动安装。请使用下方「方法二：手动覆盖安装」，保留原安装目录和现有扩展。

更新前请先保存正在编辑的委托、作品和聊天草稿。

### 方法一：插件内更新（v0.3.1 起）

适用于支持插件内更新的稳定版或 Beta 版。

1. 从 VGen 顶栏打开插件的独立设置页，进入「关于插件」。
2. 首次使用此功能时，按提示授权发行附件下载，并选择当前已加载扩展所在的安装文件夹。可选的后台提前下载需要单独授权。
3. 检查更新，有新版时点击「立即更新」，按页面提示完成安装。
4. 更新完成后，刷新所有已打开的 VGen、Vsona 及帮助中心页面。进入「关于插件」，点击「检查运行版本」确认扩展和已打开页面的运行状态。若页面仍显示旧界面，按下方方法重新加载扩展后再刷新。

### 方法二：手动覆盖安装

**请保留原安装目录及 Chrome 中已有的 VGenToolNya。** 不要先卸载扩展，也不要把新版加载成第二份扩展，以免丢失原有设置或本地数据。

1. 在[最新发行页](https://github.com/Nekori347/VGenToolNya/releases/latest)下载新版扩展 ZIP，并解压。
2. 找到 Chrome 目前使用的原安装目录（原来安装时选择的、直接包含 `manifest.json` 的文件夹）。
3. 打开新版的 `chrome-mv3`，复制**其中的所有文件和文件夹**到原安装目录。出现同名文件时选择替换。不要把新版的 `chrome-mv3` 整个放进原目录形成多一层文件夹。
4. 在 Chrome 地址栏输入 `chrome://extensions` 并回车，开启「开发者模式」。找到原有的 VGenToolNya 卡片，点击卡片上的圆形箭头「重新加载」按钮。
5. 回到 VGen，刷新所有已打开的 VGen、Vsona 及帮助中心页面（`Ctrl+R` / `F5`，macOS 为 `⌘R`）。如果独立设置页还打开着，也重新打开一次。
6. 在扩展管理页核对版本，再到插件「关于插件」点击「检查运行版本」，确认扩展与已打开页面运行新版。帮助中心页面需手动刷新。

> **覆盖文件不等于扩展已重新加载。** 即使扩展卡片已经显示新版本，之前打开的 VGen 页面也可能仍在运行旧版控件。重新加载扩展后，务必刷新网页。

<details>

<summary>更新后仍显示旧界面怎么办？</summary>

- 如果 Chrome 中显示的插件版本仍是旧版，检查新版文件是否确实覆盖到了原安装目录，再点击「重新加载」。
- 如果扩展版本已更新，但 VGen 界面仍是旧版，先刷新相关页面；仍未恢复时，完全退出 Chrome 后重新打开，再访问 VGen。
- 保留原有扩展，不要通过删除并重新安装来解决刷新问题。

</details>

<a name="guide-use"></a>

## 使用说明与隐私

插件功能随 VGen 页面、登录状态及账号角色提供对应入口。使用沉浸式翻译兼容功能需安装沉浸式翻译扩展；AI 功能需在「AI 服务」配置服务商、模型及 API Key，提交的内容及所选上下文由相应服务商处理，费用按其服务规则计算。

个人设置、预设及本地记录的存储与备份范围详见[隐私与权限说明](docs/PRIVACY.md)。

VGenToolNya 为独立开发的非官方扩展。项目自有源码采用 [WTFPL v2 许可证](LICENSE)，第三方组件及素材沿用[各自的授权](public/third-party-notices.txt)。

[反馈与建议](https://github.com/Nekori347/VGenToolNya/issues) · [返回顶部](#tour-top)

