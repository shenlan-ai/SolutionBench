## ADDED Requirements

### Requirement: Dataset catalog search and current version summary
数据集目录 SHALL 使用共享搜索控件按名称和说明搜索，并在共享表格展示最新版本与该版本用例数。最新版本 SHALL 为已发布 DatasetVersion 中版本号最大的记录，SHALL 不依赖接口排序或累加历史版本的用例数；口径说明 SHALL 使用相邻共享问号。

#### Scenario: Search and clear a dataset catalog
- **WHEN** 用户输入带首尾空白或不同大小写的名称/说明片段
- **THEN** SHALL 只显示匹配数据集；没有匹配 SHALL 与空目录区分，清除 SHALL 恢复全部
- **AND** 搜索 SHALL 不清除选中集合或改变导出对象，打开及关闭右侧编辑器 SHALL 保留搜索

#### Scenario: Show version and case counts accurately
- **WHEN** 版本列表乱序、跨页、存在多历史版本、零用例或尚未有版本
- **THEN** SHALL 从完整版本结果选择最大版本号并显示该版本 case_count，零 SHALL 为 0，无版本 SHALL 为“暂无版本 / —”
- **AND** SHALL 不更改数据集目录顺序、历史版本、编辑/导入或计划固定版本行为

#### Scenario: Resolve catalog metadata independently
- **WHEN** 某行版本查询仍在加载、失败或用户重试
- **THEN** SHALL 显示加载或失败与重试，不假显示 0；其他数据集及其名称 SHALL 保持可用，重试 SHALL 不打开详情或写资源
- **AND** SHALL 复用既有版本查询缓存和失效机制；成功创建/保存/导入后 SHALL 读取新数据，搜索键入 SHALL 不重复发起版本查询

#### Scenario: Preserve desktop catalog accessibility
- **WHEN** 在中英文桌面窗口以鼠标、Tab、Shift+Tab、输入清空、Escape 问号及 reduced motion 操作目录
- **THEN** SHALL 保持可见焦点、共享 HeroUI 表格/搜索、居中单元格、标题层级和无整页横向溢出
- **AND** SHALL 保留前五项已批准的详情状态、未修改禁用保存和任务草稿保护，不新增说明小字或折叠表格

### Requirement: Resource detail links expose resolution states
Task、Dataset、SolutionTemplate、EvaluationTemplate、Solution、BenchmarkPlan 与 Run 的详情路由 SHALL 在同一右侧栏内区分加载、资源不存在、加载失败和已就绪；URL 含资源 ID 时 SHALL 不静默显示目录而隐藏反馈。核心状态 SHALL 可见，次级解释 SHALL 使用共享问号。

#### Scenario: Resolve a direct detail link
- **WHEN** 用户直接进入、刷新或通过历史恢复详情链接，且资源尚未在目录缓存中
- **THEN** SHALL 显示正在加载资源，读取对应详情；成功后 SHALL 在同一右侧栏显示原编辑器或运行结果
- **AND** SHALL 不因目录尚未加载或未包含资源而提前声称不存在，不展示其他 ID 的过期数据

#### Scenario: Resource is missing or unavailable
- **WHEN** 详情接口返回 404
- **THEN** SHALL 显示资源不存在；网络失败、权限拒绝、5xx 或响应身份不匹配 SHALL 显示加载失败而非不存在
- **AND** SHALL 提供重试及返回目录，重试中 SHALL 显示加载并阻止重复重试，不泄露内部服务错误

#### Scenario: Resolve a versioned template
- **WHEN** 路由指定模板 id@version，目录缓存中不存在该具体版本
- **THEN** SHALL 使用既有模板详情接口的 version 参数读取，并校验返回标识与版本
- **AND** 版本不存在 SHALL 不回退到其他版本；无版本历史链接 SHALL 继续兼容既有匹配行为

#### Scenario: Leave a pending or failed detail
- **WHEN** 用户通过关闭、Escape 或返回目录离开尚未就绪的详情，或改为另一个资源链接
- **THEN** SHALL 保留正确目录 URL 与键盘可访问性；旧请求晚到 SHALL 不重新打开侧栏或覆盖新资源
- **AND** 正常详情中的未修改保存、任务草稿保护与运行完成/成功率表达 SHALL 保持已批准行为，不新增 API 写请求

### Requirement: Run completion is separate from call success
运行详情 SHALL 为完成百分比与进度条提供明确可见的“完成进度”标签和无障碍名称；SHALL 保持独立系统执行成功率及成功/失败统计，不使用完成比例替代成功率或用户指标。运行目录 SHALL 标明个案比值是已完成数，并将流程状态称为“运行状态”。说明 SHALL 使用共享问号提示，不新增说明小字。

#### Scenario: Completed run with failed calls
- **WHEN** Run 状态为 succeeded 且全部个案调用失败
- **THEN** 完成进度 SHALL 显示 100%，系统执行成功率 SHALL 显示 0%，成功/失败 SHALL 与接口一致，流程状态仍显示已完成
- **AND** 完成进度与状态标签旁的问号 SHALL 解释流程完成不代表调用成功或答案正确，支持悬停、键盘聚焦及 Escape 关闭

#### Scenario: Running, empty or interrupted run
- **WHEN** 运行部分完成、排队、总个案为零、失败或取消
- **THEN** 完成进度 SHALL 由 completed_cases 与 total_cases 计算，零个案显示 0% 且无非法数值；未处理个案 SHALL 不被计作失败
- **AND** 无系统成功率时 SHALL 保留破折号；运行状态更新后 SHALL 刷新完成进度和系统统计，不通过状态强行将进度设为 100%

#### Scenario: Preserve result navigation and metrics
- **WHEN** 用户查看中英文桌面列表、打开并关闭运行详情或切换个案结果
- **THEN** SHALL 保留既有右侧栏路由、原始统计值、自定义指标、取消与报告动作，不发生页面横向溢出
- **AND** SHALL 不新增 API 写请求、后端统计规则或外部评测调用

### Requirement: Overview recent plans use creation time
总览最近计划 SHALL 按 created_at 对完整计划列表按时间倒序后取前 4 项，不依赖 API 返回顺序；SHALL 保留原计划详情链接与列表数据，不修改共享缓存中的计划顺序。

#### Scenario: API returns plans out of order
- **WHEN** 总览收到超过 4 项、按名称或其他顺序返回的计划
- **THEN** 最近计划 SHALL 展示创建时间最新的 4 项，最新项在首位
- **AND** SHALL 按时间值比较不同时区时间，不按时间字符串字典序比较

#### Scenario: Equal or unknown creation times
- **WHEN** 多个计划创建时间相同或存在缺失/不可解析时间
- **THEN** 相同时间 SHALL 保持原相对顺序，未知时间 SHALL 排在已知时间之后
- **AND** 不足 4 项 SHALL 全部展示，未知时间显示“—”，空列表 SHALL 保留原有空态

#### Scenario: Open a recent plan
- **WHEN** 点击排序后的某一最近计划
- **THEN** SHALL 打开该行的计划详情右侧编辑栏，URL 标识该行计划
- **AND** 查看全部 SHALL 保持原目录入口，不因总览展示排序改变目录数据顺序

### Requirement: Resource saves require an actual draft change
已有 Task、Dataset、SolutionTemplate、EvaluationTemplate、Solution 与 BenchmarkPlan 编辑器 SHALL 在当前草稿与打开时的初始草稿相同时禁用保存；SHALL 同时防止表单提交绕过禁用状态。新建资源流程 SHALL 保持原有创建与校验规则。

#### Scenario: Open an existing resource without changes
- **WHEN** 打开任一已有资源编辑器并进入最后一步，未改变任何配置
- **THEN** 保存 SHALL 禁用，自动生成的新修订 ID 或版本 SHALL 不算用户修改
- **AND** 上一步、下一步、模式与业务页签切换 SHALL 仍然可用

#### Scenario: Change and restore a draft
- **WHEN** 修改名称、参数或任一步配置
- **THEN** 保存 SHALL 在满足原有必填条件时启用
- **AND** 恢复原内容 SHALL 再次禁用；JSON 仅缩进与对象键顺序变化 SHALL 不构成修改

#### Scenario: Save fails or succeeds in the same editor
- **WHEN** 修改后的资源保存失败
- **THEN** SHALL 保留草稿并允许重试
- **AND** Dataset 在原编辑器成功保存后 SHALL 以刚保存配置作为新基准并禁用保存，再修改 SHALL 重新启用

#### Scenario: Preserve task save and leave
- **WHEN** 已修改任务并选择保存并离开
- **THEN** SHALL 沿用第 01 项保存并离开的真实保存与原导航行为，不因普通保存禁用逻辑而受阻

### Requirement: Task editor unsaved draft protection
任务编辑器 SHALL 在有未保存修改时保护草稿，离开确认 SHALL 使用现有弹窗组件并提供“保存并离开”“放弃修改”。草稿 SHALL 不写入浏览器持久化存储，只有明确保存才写入服务端新修订。

#### Scenario: Close or cancel a dirty task editor
- **WHEN** 已修改任务名称或数据契约并点击关闭、取消、遮罩或按 Escape
- **THEN** SHALL 保留侧栏和当前草稿并询问是否放弃修改
- **AND** 选择保存并离开 SHALL 保存新修订成功后返回目录，选择放弃修改 SHALL 返回任务目录且不发送写请求

#### Scenario: Navigate away with unsaved changes
- **WHEN** 有未保存任务修改时进行站内路由切换或浏览器前进后退
- **THEN** SHALL 先显示相同离开确认，保存并离开 SHALL 保存新修订后继续原导航，放弃 SHALL 继续原导航且不保存

#### Scenario: Save from the leave confirmation
- **WHEN** 在离开确认中选择保存并离开
- **THEN** SHALL 校验并保存当前完整草稿，保存中禁止重复保存、放弃及关闭确认
- **AND** 校验或请求失败 SHALL 在确认内显示错误，保留原路由和草稿，允许重试或按 Escape 返回修改
- **AND** 成功 SHALL 只保存一个新修订，不先跳转新修订页而覆盖原导航目的地

#### Scenario: Close a clean or restored task editor
- **WHEN** 未修改任务配置，或修改后恢复原配置
- **THEN** SHALL 直接离开，不显示放弃确认

#### Scenario: Save settles before leaving
- **WHEN** 任务成功保存并打开新修订
- **THEN** SHALL 不显示离开确认
- **AND** 保存失败 SHALL 保留草稿且继续提供离开保护

#### Scenario: Refresh or close the browser
- **WHEN** 有未保存任务修改时刷新页面或关闭浏览器
- **THEN** SHALL 使用浏览器原生离开提示，文案由浏览器决定

#### Scenario: Cancel the confirmation itself
- **WHEN** 未在保存中且离开确认中按 Escape
- **THEN** SHALL 只关闭确认，不关闭任务侧栏，并返回触发前的焦点


### Requirement: Dataset catalog follows the approved frontend skill
第 06 项数据集目录 SHALL 使用 HeroUI 搜索/表格和 Animate UI 操作按钮，显示可辨区域标题及可读表头，搜索宽度 SHALL 按用途分配；不得使用手写原生按钮替代适用库组件，不得让隐藏标题样式裁切工具栏。

#### Scenario: Inspect the revised catalog
- **WHEN** 在中英文桌面查看目录、聚焦搜索、筛选、打开说明或重试失败版本
- **THEN** SHALL 保持标题大于正文、表头可读、完整居中表格、可见焦点及相邻统一问号，不增加说明小字
- **AND** SHALL 以实际字体、浏览器状态截图和执行记录验证；未覆盖项不得标记已完成

#### Scenario: Interrupt catalog transitions
- **WHEN** 连续搜索清除、快速离开目录或启用 reduced motion
- **THEN** SHALL 不重播应用壳，不阻挡输入或留下透明行、旧内容与遮罩；减少动态效果时 SHALL 立即呈现最终状态
