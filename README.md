<a name="tour-top"></a>

# VGenToolNya

<img src="public/icons/icon-128.png" width="64" alt="VGenToolNya">

本项目采用 Vibe Coding 的方式开发完成。

VGenToolNya 是主要面向画师的 Chrome 扩展。从读懂第一条询价、确认委托范围到交付和评价，你可以在 VGen 页面中翻译内容、查找沟通记录和填写常用资料，也能直接整理作品集。

**[下载最新版](https://github.com/Nekori347/VGenToolNya/releases/latest)** · [安装](#guide-install) · [升级](#guide-upgrade) · [使用说明](#guide-use) · [反馈与建议](https://github.com/Nekori347/VGenToolNya/issues) · [English](README.en.md)

<a name="features"></a>

## 功能一览

点击设置分类或核心功能可直接跳转。实拍截图使用简体中文界面，个人和委托信息已遮盖。

<table>
<thead><tr><th>分类</th><th>功能</th><th>具体能力与特色</th></tr></thead>
<tbody>
<tr><td rowspan="2"><strong><a href="#area-language">界面与语言</a></strong></td><td><a href="#feature-interface">内嵌式界面本地化</a></td><td>以简体中文汉化为基础，覆盖 VGen 大部分页面，原文、译文和双语可切换。</td></tr>
<tr><td><a href="#feature-packs">语言包与外观</a></td><td>制作、导入或导出语言包，调整插件配色。</td></tr>
<tr><td rowspan="5"><strong><a href="#area-chat">聊天</a></strong></td><td><a href="#feature-messages">会话管理</a></td><td>置顶、收纳或归档会话，查看完整的消息预览和译文。</td></tr>
<tr><td><a href="#feature-history">消息记录与搜索</a></td><td>在本地记录中检索关键词，跳回消息原处。</td></tr>
<tr><td><a href="#feature-conversation">对话窗口</a></td><td>按需显示时间和已读标记，控制何时回执、何时回到最新消息。</td></tr>
<tr><td><a href="#feature-input">输入辅助</a></td><td>管理常用回复，按自定文字规则在发送前提醒。</td></tr>
<tr><td><a href="#feature-assistant">AI 沟通助手</a></td><td>引用对话、多轮讨论、撰写与润色，核对回译和草稿版本。</td></tr>
<tr><td rowspan="1"><strong><a href="#area-translation">内容翻译</a></strong></td><td><a href="#feature-content-ai">AI 内容翻译</a></td><td>按内容区域选择翻译方式，分别控制触发方式与提示词。</td></tr>
<tr><td rowspan="2"><strong><a href="#area-notifications">通知</a></strong></td><td><a href="#feature-drawer">通知抽屉</a></td><td>按类别查阅当前和历史通知。</td></tr>
<tr><td><a href="#feature-groups">互动折叠</a></td><td>点赞和关注分别归组，保留其他通知提醒。</td></tr>
<tr><td rowspan="2"><strong><a href="#area-prices">货币与价格</a></strong></td><td><a href="#feature-currency">双货币显示与顶栏汇率</a></td><td>设置主、辅助货币，预览价格和顶栏汇率。</td></tr>
<tr><td><a href="#feature-amounts">橱窗与订单换算</a></td><td>对照起价、报价、费用和收入，改价时同步换算。</td></tr>
<tr><td rowspan="4"><strong><a href="#area-commissions">委托与客户</a></strong></td><td><a href="#feature-client">客户资料速览</a></td><td>在订单和聊天中查看推荐情况，快速复制用户名或主页链接。</td></tr>
<tr><td><a href="#feature-brief">表单与参考附件</a></td><td>逐项翻译、复制原文或译文，按客户归集附件。</td></tr>
<tr><td><a href="#feature-templates">委托文本预设</a></td><td>给提案、交付、评价和私密留言分别保存常用内容。</td></tr>
<tr><td><a href="#feature-drafting">AI 撰写辅助</a></td><td>按不同场景选择撰写要点，起草、回译并填入原表单。</td></tr>
<tr><td rowspan="1"><strong><a href="#area-ai">AI 服务</a></strong></td><td><a href="#feature-models">服务商与模型</a></td><td>为翻译和撰写配置服务连接，管理自动请求授权。</td></tr>
<tr><td rowspan="3"><strong><a href="#area-works">作品集</a></strong></td><td><a href="#feature-portfolio">可视化作品排序</a></td><td>在原有瀑布流里拖动作品，实时预览排列并自动保存。</td></tr>
<tr><td><a href="#feature-insights">作品数据速览</a></td><td>直接在已发布作品缩略图上比较浏览量和点赞数。</td></tr>
<tr><td><a href="#feature-publishing">作品发布预设</a></td><td>整套或逐项复用标题、富文本描述、发现标签、搜索标签与作品属性。</td></tr>
<tr><td rowspan="1"><strong><a href="#area-access">常用访问</a></strong></td><td><a href="#feature-frequent">侧栏联系人</a></td><td>为常联系的人添加备注、排序，直达主页或聊天。</td></tr>
<tr><td rowspan="1"><strong><a href="#area-data">数据与维护</a></strong></td><td><a href="#feature-preferences">备份与迁移</a></td><td>迁移个人设置、语言包和常用预设，管理本地记录。</td></tr>
</tbody>
</table>

<a name="area-language"></a>

## 界面与语言

↑ [功能一览](#features)

<a name="feature-interface"></a>

### 内嵌式界面本地化

VGenToolNya 为 VGen 大部分页面提供了以简体中文汉化为基础的内嵌式本地化。从首页导航、画师主页、服务橱窗到作品集和委托管理，菜单、表单选项和操作提示都在原来的位置显示译文。

在顶栏切换显示方式。熟悉流程后可以只看译文；需要核对原站术语时，换成双语，同一个按钮就能看到两种写法。

![简体中文首页导航与搜索](docs/screenshots/vgen-localization-live.png)

![同一首页的双语导航](docs/screenshots/vgen-bilingual-live.png)

<a name="feature-packs"></a>

### 语言包与外观

在「界面与语言」选择语言包，也可以制作自己的版本，导出后在另一台电脑导入。插件可跟随 VGen 的明暗主题，独立设置页可跟随系统。

![VGen 页面内的插件设置](docs/screenshots/vgen-settings-live.png)

← [数据与维护](#area-data) · [功能一览](#features) · [聊天](#area-chat) →

---

<a name="area-chat"></a>

## 聊天

↑ [功能一览](#features)

<a name="feature-messages"></a>

### 会话管理

展开消息抽屉，就能在列表里读完最近一条消息和译文。把正在改稿的会话置顶，等客户补资料的放入收纳箱，结束的项目归档。切换筛选即可分别查看。

![消息抽屉中的保持未读、搜索、会话筛选和收纳箱](docs/screenshots/messages.png)

<a name="feature-history"></a>

### 消息记录与搜索

想核对上次商量的尺寸？开启本地记录后，可在消息抽屉跨会话搜索，也可在当前对话内查找，点结果回看上下文。记录按账号区分，可设置保存上限；搜索范围是这个浏览器已加载并保存的消息。

<a name="feature-conversation"></a>

### 对话窗口

开启「保持未读」后，打开会话可以先查看内容。手动标为已读、成功回复或表态时，当前会话才会确认已读。对方的已读标记和消息时间可以单独调整。

自动定位只在打开或切换会话时带你到最新消息。往上翻记录时，可以停在原处，读完再点按钮返回。

![聊天窗头的保持未读开关、消息已读标记与输入栏的快捷回复入口](docs/screenshots/conversation.png)

<a name="feature-input"></a>

### 输入辅助

在输入栏旁打开快捷回复，按备注找到常用句，点选后填入草稿。管理面板可以新增、修改、拖动排序和删除。发送文字检查可指定允许或限制的字符类型，遇到不符的内容时先提醒你核对。

<a name="feature-assistant"></a>

### AI 沟通助手

打开聊天右侧的 AI 工作区，引用双方的消息，在同一个指令框里询问客户的意思、讨论回复思路或起草外语回复。可以接着要求改语气、补条件，再对照回译检查用词。

草稿可以编辑、回看不同版本，选定后替换聊天栏里的文字或追加到后面。最后由你在原聊天栏发送。上下文引用范围、业务背景、沟通习惯和提示词都可以调整。

![聊天右栏的 AI 沟通助手与指令框](docs/screenshots/assistant.png)

← [界面与语言](#area-language) · [功能一览](#features) · [内容翻译](#area-translation) →

---

<a name="feature-translation"></a>

<a name="area-translation"></a>

## 内容翻译

↑ [功能一览](#features)

<a name="feature-content-ai"></a>

### AI 内容翻译

界面本地化处理的是 VGen 的固定文字。画师和客户自己写的内容则分为聊天消息、委托正文与备注、最终交付正文、合作评价、私密留言、客户历史评价、画师简介和服务正文八类，各自选择翻译方式。例如，聊天可用 AI 自动翻译，委托要求留到需要时逐项翻译。翻译模型可独立于撰写模型设置。自动翻译需先授权，已缓存的译文在刷新和重启后可以复用。

![按内容区域选择翻译方式](docs/screenshots/content-translation-zh.png)

使用沉浸式翻译扩展时，插件还会调整作品分类和标签的双语排版，并给容易漏掉的客户回答、评价等内容补上手动翻译入口。

![作品集分类中的上下双行译文](docs/screenshots/bilingual-categories.png)

← [聊天](#area-chat) · [功能一览](#features) · [通知](#area-notifications) →

---

<a name="feature-notifications"></a>

<a name="area-notifications"></a>

## 通知

↑ [功能一览](#features)

<a name="feature-drawer"></a>

### 通知抽屉

从顶栏铃铛打开抽屉，按类别查找订单进展、评价或其他动态，向下浏览更早的通知。

![通知分类、点赞与关注分组及历史列表](docs/screenshots/notifications.png)

<a name="feature-groups"></a>

### 互动折叠

点赞和关注可以分别开启折叠。每组只占一行，未读提示保留在组内，展开即可逐条查看。委托等其他通知照常提醒。

← [内容翻译](#area-translation) · [功能一览](#features) · [货币与价格](#area-prices) →

---

<a name="area-prices"></a>

## 货币与价格

↑ [功能一览](#features)

<a name="feature-currency"></a>

### 双货币显示与顶栏汇率

在「货币与价格」选好主显示货币和辅助显示货币，设置页就会预览网页上的两种显示效果。比如选美元和人民币，价格下方会多一行人民币估算值。

![货币选择和价格、汇率预览](docs/screenshots/currency-settings.png)

打开 VGen，语言切换按钮左侧会显示这组货币的汇率，随时可以对照。

![语言切换左侧的汇率](docs/screenshots/currency-header.png)

<a name="feature-amounts"></a>

### 橱窗与订单换算

浏览画师的服务橱窗时，直接在起价下方比较换算金额。

![服务卡片的起价与参考换算](docs/screenshots/currency-shop.png)

填写报价时，修改支持换算的金额，参考值也会随之变化。订单中的客户实付、费用合计和最终收入分别换算，方便核对到手金额。付款和结算仍以 VGen 为准。

![订单的实付、费用和收入换算位置，金额已遮盖](docs/screenshots/currency-order.png)

← [通知](#area-notifications) · [功能一览](#features) · [委托与客户](#area-commissions) →

---

<a name="area-commissions"></a>

## 委托与客户

↑ [功能一览](#features)

<a name="feature-client"></a>

### 客户资料速览

订单页的客户名片和聊天窗口用颜色提示推荐合作率。把指针放在推荐率按钮上，可以查看 VGen 向你展示的历史评价。开启快速复制后，可直接从名片取用用户名或主页链接。

![订单页的客户名片与评价入口](docs/screenshots/vgen-client-card-live.webp)

<a name="feature-brief"></a>

### 表单与参考附件

打开委托表单，客户回答旁可以单独触发翻译，或分别复制纯文本原文和译文。整理角色资料时，可以保留名字的原始拼写，再复制译文中的服装要求。

开启下载增强后，支持批量下载的参考附件按客户归入文件夹。保存位置沿用 Chrome 的下载设置。

![委托表单中的双语问题、回答翻译、复制工具和参考附件](docs/screenshots/brief.png)

<a name="feature-templates"></a>

### 委托文本预设

在 VGen 原有的编辑区旁选择预设，把上次整理好的内容填进来，再针对这次委托修改。各环节分开管理，能保存的内容也不同。

<a name="feature-proposal"></a>

**报价提案**复用委托正文，例如服务范围、文件规格和修改约定。价格、排期和条款仍在原表单里填写。

<a name="feature-delivery"></a>

**最终交付**有独立的说明预设，可以先填入通用的使用说明，再补上这次的文件清单和版本差别。

![最终交付中的说明预设与撰写辅助](docs/screenshots/vgen-delivery-live.webp)

还可以把文件直接拖进最终交付区，添加前先核对附件名称。

![从文件管理器拖动附件到最终交付区，打开添加文件弹窗](docs/screenshots/delivery-drag-upload.gif)

<a name="feature-review"></a>

**合作评价**可以把推荐选择、评价标签、匿名选项和正文存为一组，套用后逐项核对。

![合作评价中的推荐选择、预设和撰写要点](docs/screenshots/vgen-review-live.webp)

<a name="feature-private"></a>

**私密留言**单独保存要写给对方的话，与公开评价分开选用。

![私密留言的独立预设与编辑区](docs/screenshots/vgen-private-note-live.webp)

<a name="feature-drafting"></a>

### AI 撰写辅助

遇到需要重新措辞的情况，可在提案、交付、评价或私密留言的撰写区给出本次要点，让 AI 按该场景的提示词起草。比如评价里想提到「参考资料清晰」，这个撰写要点只用来指导措辞，公开显示哪些评价标签仍由你选。核对回译后把文字填回编辑区，再在 VGen 提交。

← [货币与价格](#area-prices) · [功能一览](#features) · [AI 服务](#area-ai) →

---

<a name="area-ai"></a>

## AI 服务

↑ [功能一览](#features)

<a name="feature-models"></a>

### 服务商与模型

在「AI 服务」连接自己的服务商，填写 API Key 并选择模型。可以为翻译和撰写选择不同模型，再回到聊天、内容翻译或委托设置调整各自的提示词。自动请求授权可单独管理。

← [委托与客户](#area-commissions) · [功能一览](#features) · [作品集](#area-works) →

---

<a name="area-works"></a>

## 作品集

↑ [功能一览](#features)

<a name="feature-portfolio"></a>

### 可视化作品排序

在画师面板的作品集里，直接拖拽作品就能调整 VGen 原有瀑布流的排列。移动一张作品时，周围的缩略图会实时重新排列，方便判断横图与竖图放在一起的效果。

排序结果由 VGen 自动保存，也可以随时切换回原有的列表排序方式。

![在作品集瀑布流中拖动一张作品，周围缩略图随之重新排列](docs/screenshots/portfolio-sort.gif)

<a name="feature-insights"></a>

### 作品数据速览

点「作品集」标题下的眼睛与爱心图标，就能在有统计数据的已发布作品右下角查看浏览量和点赞数。再点一次即可隐藏，选择与设置页同步。

![作品集标题下方的统计开关](docs/screenshots/insights-switch.png)

![作品缩略图右下角显示浏览量和点赞数，封面已遮盖](docs/screenshots/insights-card.png)

在「作品集 → 浏览与排序」可以分别开关可视化排序、数据速览和作品标题原文保护。

![作品集浏览与排序设置](docs/screenshots/portfolio-settings.png)

<a name="feature-publishing"></a>

### 作品发布预设

发布同系列作品时，选一个全局预设带入整套资料。只想沿用部分内容，也可以在标题、描述或标签旁单独选择预设，搜索标签可整组或逐个增删。你还可以让发现标签区默认收起。普通作品和已验证委托作品都可在允许编辑的字段中使用。

![新建作品时标题与描述右侧的预设选择框和管理按钮](docs/screenshots/publishing.png)

← [AI 服务](#area-ai) · [功能一览](#features) · [常用访问](#area-access) →

---

<a name="area-access"></a>

## 常用访问

↑ [功能一览](#features)

<a name="feature-frequent"></a>

### 侧栏联系人

把经常合作的客户和画师放进 VGen 侧栏，点联系人就能回到主页或对话。可写备注、调整顺序和列表大小，需要更多页面空间时收起列表。

![创作者侧栏里的常用访问列表](docs/screenshots/frequent.png)

← [作品集](#area-works) · [功能一览](#features) · [数据与维护](#area-data) →

---

<a name="area-data"></a>

## 数据与维护

↑ [功能一览](#features)

<a name="feature-preferences"></a>

### 备份与迁移

换浏览器时，可从「数据与维护」导出设置、语言包和预设，再在新环境导入。常规备份不含密钥、自动请求授权、消息记录、AI 对话和译文缓存。版本检查和安装目录授权见[升级](#guide-upgrade)。

← [常用访问](#area-access) · [功能一览](#features) · [界面与语言](#area-language) →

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

VGenToolNya 是独立开发的非官方扩展。项目自有源码采用 [WTFPL v2 许可证](LICENSE)。第三方组件与素材沿用[各自的授权](public/third-party-notices.txt)。

[↑ 返回顶部](#tour-top) · [返回功能一览](#features)
