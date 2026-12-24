# 0.3.7 阶段二：共用接口与调用方登记（执行中）

以 `../阶段二整改执行指导-含汉化字体规范.md` 为最新指导，另有用户明确补充：字体默认设计针对汉化包；不同语言包通过通用 I18N 角色各自生效，不强制字体相同。此表的“已提交”仍需集成验收；证据路径均在项目唯一整改目录；不得用测试总数代替功能回归。

| 公共能力 | 既有/目标标准实现 | 实际消费者及保留差异 | 负责人 | 原失败与正对照 | 当前状态 / 最终读回 |
|:--|:--|:--|:--|:--|:--|
| 已提交 React owner | upload-adapter 的 committedDiscoveryProps、walkAncestorProps → react-committed.ts | locale/react-source, native-source, notification (语义、抽屉、角标), creator-money, review, attachment/proposal/delivery；仍核账号/订单/附件/权限；hostProps 轻量路径保留 | communication | React 19.3.1 静态复用1/1/3/3/5/5 vs fresh/memo；脱挂/portal | 首批 5bcd489 已隔离验证并合入；全调用方测试待执行 |
| 通知统一语义 | 当前 owner → notification-activity + 按实际槽的消息描述符 | 抽屉、角标、原文保护、翻译、汇率分别消费；纯互动可折叠，混合/未知保留 | communication | 订单误折叠；77/138 同文参数误翻；78 三态、121 三态、166 四态等；纯点赞与日期/原文正例 | 实施中，最终三模式+复用/分类/金额 |
| 联系人与草稿身份 | 记录行与平台 ID/绑定代次分离；当前账号/订单/字段/会话/编辑器代次 | roster 打开聊天、资料查询、导入/旧备份；订单预设、AI、快捷回复，二者共享身份失效但不共享领域写权限 | communication/business/data | B 显示 A ID；延迟查询；A→B 同节点/空身份；maxlength 4 | 实施中；隔离且读回，旧绑定与备注保留规则 |
| 原生草稿提交与结果 | native-textarea 预检/事件/语义回读，标签前值与变更意图，组合字段结果 | 单项/组合订单、发布/批量标签、排序/附件各自定义结果；不能冒充提交或真实发送 | business/communication | 6组标签冲突、组合标题拒绝、排序退出失败、附件重复受理/未知；正常操作 | 实施中 |
| 配置/排序/成员变化 | resourceChanges(before,after) 提交局部意图/组内前值，芯片成员意图，IDB事件小步提交 | 快捷回复、作品和订单预设、语种名单、置顶归档、设置失败草稿 | data | 跨组覆盖、同组低版本冲突、两页独立添加、旧首屏置顶丢失 | e7352f0 已提交，真实 worker复验待返 |
| 导入规范化与恢复 | 单一业务解析器返回规范化产物；跨存储恢复记录与中断读回 | 单项安装、全量、旧格式、local/AI/聊天 IDB；屏蔽原生写入独立明确授权，坏项零写入 | data | 畸形标签/未知JSON/坏名单；205 vs 24293字节；light/A→dark/B worker中止 | 首批解析 e7352f0；恢复事务实施中 |
| 任务生命与缓存 | 文档/请求归属、失效、可靠重开；专属权限 | AI 取消、下载任务去重/票据恢复、FX 缓存失败恢复、更新依赖配置/签名、DB 失败释放 | business/data/updater | 旧任务跨页、首次缓存失败、无关保存中断更新、权限真正撤销对照 | 实施中 |
| 共用 UI/本地化/排版 | anchoredPopover 与宿主生命周期、I18N role/native-secondary-extension；中文包默认字体政策独立 | main/Help 顶栏/ShadowRoot/菜单/portal/原生模板；插件 UI 受限投影；品牌、缺字和原文保护 | ui/communication | 52行矩阵/通知90类，真实角色对照、自定义与默认中文、用户名称碰撞、旧页面回切、窄屏 | UI实施中，CTA候选与深层发现/锚点证据已出现；视觉/综合验收待返 |
| 局部工作与性能 | 按有效配置及表面需求触发，资源变化定点处理 | 40卡汇率、48根本地化、空聊天页/多标签、历史60命中索引、挑战/订单回收 | ui/data/communication | 同值保存无额外业务；首屏/热读、旧聊天数据读；内存保留对照 | 后续批次 |

## 原位升级先行结论

基线：CURRENT.md 记录 Demo 0.3.7-demo.1 (.141)，原目录及 39 文件 SHA256 通过；正式 .140 使用项目回退程序包。项目源码根 HEAD f373e645，但存在大量原有未提交改动，故冻结已核实的 lifecycle-20261222 .141 源，不 reset/clean 根目录。四路独立 lane 及 integration 初始均为 548 tracked files（不含共享 node_modules）。

在独立 Chromium 158.0.8127.18 离线合成账户中，开发者模式未启用时，加载参数能让旧扩展初始工作且扩展管理页 reload 可见，但管理页重新加载导致 unsupportedDeveloperExtension=true（禁用位 1<<24），同版不覆盖也能复现。忽略 Playwright 默认 --disable-extensions 仍然失败；因此不能归结为 VGenToolNya 包升级或数据迁移。通过正常扩展管理页明确开启独立 profile 开发者模式（checked=false→true），同版、运行中同目录 .140→.141、关闭后覆盖三组都保持 ENABLED，实际 worker 版本正确、刷新测试页语言/控件恢复、重启后完整合成数据摘要相同。重复正常升级第4组亦通过，未触及真实 Chrome profile。

原始：stage2-20261222/upgrade-evidence/same-dir-ab.json、same-dir-ignore-disable-extensions.json、same-dir-developer-mode.json、reload-errors-context.json。Chromium disable_reason.h 明确该位对应 developer mode OFF，官方源码 https://chromium.googlesource.com/chromium/src/+/HEAD/extensions/browser/disable_reason.h 。运行中重载两次管理页偶见旧上下文 onMessage undefined，复验未稳定重现，不能称已根治；候选整包验收须记录旧页刷新前后的差异。正常安装路径已通过基线，候选 .140/.141→新包仍待最终测试；签名正式自动更新另测。

严格门槛：错误目标、重要通知被隐藏、自定义内容误翻、假成功、混态/坏数据覆盖、正常升级失效任一未收口，不部署固定 Demo。正式发行另议。

## 12月23日额度恢复接续记录

昨日约18:54多路子体同时触及额度上限；本日2:00 UTC 已恢复连接并重新调度，所有独立目录的未提交修改保留。根 integration 最后可靠提交 0da6451d，不使用旧产物代替验收。中间包冻结 .141、独立 42设置路由和34开关双页实际回归全部通过；挑战真实匿名 8轮 A/B 存于 settings-regression/hall-baseline-141-interim-141.json，两组 detached roots 11、68卡，末堆约51.1 MB/50.9 MB；中间包 DOM/监听较多的原因仍需独立核查，不能称性能无回归。中间包检查通过，329项中327通过1跳过1个 worker mock 缺API；UI lane已修测试桩但尚未合并。待提交的 data/UI/business/notification/communication lane 已重新接续。禁止提前覆盖固定 Demo 或正式发布。