# VGenToolNya v0.3.6

**[⬇ 下载 Chrome 扩展 ZIP](https://github.com/Nekori347/VGenToolNya/releases/download/v0.3.6/VGenToolNya-0.3.6.zip)** · [首次安装](https://github.com/Nekori347/VGenToolNya/blob/v0.3.6/README.md#guide-install) · [已有安装如何升级](https://github.com/Nekori347/VGenToolNya/blob/v0.3.6/README.md#guide-upgrade) · [完整功能介绍](https://github.com/Nekori347/VGenToolNya/blob/v0.3.6/README.md#features)

## 本版更新

- **界面汉化**：补全帮助中心导航、92 篇文章及其中 43 张说明图的中文标注，同时补全挑战、收藏列表、浏览目录及其他页面的零散漏译。
- **新增功能**：橱窗卡片价格、折扣及使用许可展示；首页作品浏览量与点赞量；作品批量标签预设；屏蔽名单导入与导出。
- **体验改善**：服务与商品链接打开方式、敏感内容预览方式可独立设置；点赞及关注分组展开后采用缩进显示，并微调了部分界面布局与组件样式。
- **问题修复**：修复面板与聊天提示遮挡、更新后旧控件残留、挑战总览显示异常、作品编辑装饰边框裁切，并改善挑战参赛列表滚动卡顿。

## 安装与更新

**已有安装升级到 v0.3.6：** 本版新增帮助中心页面支持，旧版更新器可以提示更新，但不能自动安装。请按下方步骤原位覆盖。

**手动覆盖更新：**

1. 解压新版 ZIP，将新版 `chrome-mv3` 中的全部文件及文件夹复制到原安装目录，替换同名文件。
2. 打开 `chrome://extensions`，找到原有 VGenToolNya，点击圆形箭头「重新加载」（如未显示，先开启开发者模式）。
3. 刷新所有 VGen、Vsona 及帮助中心页面，在「关于插件」点击「检查运行版本」。

> 更新时请保留原安装目录和原有扩展，不要卸载或另行加载一份。覆盖文件后必须重新加载扩展并刷新网页；如果版本已更新但界面仍是旧的，请完全退出 Chrome 后重新打开。

**首次安装：** 下载并解压 ZIP，在 `chrome://extensions` 开启开发者模式，点击「加载已解压的扩展程序」，选择包含 `manifest.json` 的 `chrome-mv3` 文件夹，然后打开或刷新 VGen。

[完整安装步骤](https://github.com/Nekori347/VGenToolNya/blob/v0.3.6/README.md#guide-install) · [升级步骤与常见问题](https://github.com/Nekori347/VGenToolNya/blob/v0.3.6/README.md#guide-upgrade)

<details>

<summary><b>详细更新说明与功能演示</b></summary>

### 🧭 浏览橱窗与首页作品

委托与商品浏览卡片增加价格、折扣及使用许可信息，默认常驻展示，也可设置为悬停显示或隐藏。已有显示偏好在升级后保留。

![悬停查看不同委托的价格与使用许可](https://raw.githubusercontent.com/Nekori347/VGenToolNya/v0.3.6/docs/screenshots/browse-hover-real-zh.gif)

- **链接打开方式**　服务和商品可分别设置为沿用 VGen 默认行为、在前台新标签页打开或在后台打开。

- **敏感内容预览**　作品、服务、商品和通知可分别选择原生、悬停或自动预览，范围限于账号已有权限查看的内容。

- **首页作品统计**　首页各板块的作品缩略图新增浏览量与点赞量，可通过统计开关统一控制。[浏览增强设置](https://github.com/Nekori347/VGenToolNya/blob/v0.3.6/README.md#area-browse)

![打开首页「统计」开关，缩略图左下角显示浏览量和点赞量](https://raw.githubusercontent.com/Nekori347/VGenToolNya/v0.3.6/docs/screenshots/home-stats-toggle-zh.gif)

### 🖼️ 批量编辑作品标签

作品批量编辑窗口支持调用与单件编辑共用的搜索标签和发现标签预设，批量调整所选作品的标签，并保留各作品独有的搜索标签。[批量编辑说明](https://github.com/Nekori347/VGenToolNya/blob/v0.3.6/README.md#feature-bulk-edit)

![批量编辑窗口中的搜索标签预设](https://raw.githubusercontent.com/Nekori347/VGenToolNya/v0.3.6/docs/screenshots/portfolio-bulk-search-tags-live-zh.gif)

![批量编辑窗口中的发现标签预设](https://raw.githubusercontent.com/Nekori347/VGenToolNya/v0.3.6/docs/screenshots/portfolio-bulk-discovery-tags-live-zh.gif)

### 🛡️ 屏蔽名单增强

为 VGen 原生屏蔽名单加入导入与导出功能，支持名单备份、迁移及批量导入，并提供导入预览与重复用户自动识别。 [操作说明](https://github.com/Nekori347/VGenToolNya/blob/v0.3.6/README.md#feature-block-list)

导入、导出入口位于 VGen 原生「已屏蔽用户」标题栏旁。导入时可预览待屏蔽名单，并自动识别已有屏蔽账号。

![VGen 已屏蔽用户标题栏右侧的导出和导入按钮](https://raw.githubusercontent.com/Nekori347/VGenToolNya/v0.3.6/docs/screenshots/blocklist-controls-zh.png)

![屏蔽名单导入预览](https://raw.githubusercontent.com/Nekori347/VGenToolNya/v0.3.6/docs/screenshots/blocklist-preview-live-zh.png)

插件备份可选择包含完整的屏蔽名单，恢复时单独预览及确认。

### 🌐 帮助中心与界面汉化

简体中文语言包已覆盖帮助中心导航和 92 篇文章，其中 19 篇文章的 43 张说明图配有中文标注。挑战、收藏列表和浏览目录也补充了汉化，并修补其他页面的零散漏译。[查看本地化效果](https://github.com/Nekori347/VGenToolNya/blob/v0.3.6/README.md#feature-interface)

### 🔔 通知与体验改善

- 展开点赞或关注分组后，子通知缩进显示，更容易分辨每条动态属于哪一组。

- 修复首页、聊天和通知面板相互遮挡，以及重新加载插件后旧控件仍出现在页面上的问题。

- 修复挑战总览显示异常，让挑战状态标记更容易辨认。

- 微调部分界面布局与组件样式。

![分别打开关注和点赞分组查看子通知。](https://raw.githubusercontent.com/Nekori347/VGenToolNya/v0.3.6/docs/screenshots/notification-likes-follows-zh.gif)

### 🛠️ VGen 原生问题专用修复

- 缓解滚动较长的挑战参赛列表时出现的卡顿。

- 修复聊天操作提示被消息气泡和表态遮挡的问题。

- 修复作品编辑侧栏滚动时，VGen 助力装饰边框被裁切的问题。

---

本项目采用 Vibe Coding 方式开发，由画师本人主导产品设计、功能规划与实际体验验收，借助 AI 完成技术研究、代码编写、功能实现、调试维护及项目文档编写等工作。

</details>
