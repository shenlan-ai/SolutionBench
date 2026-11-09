# Design

## Context

详见 proposal。六类资源没有删除接口；目录有分页；两类内置模板由 process 动态合并且 Hash 已被回归固定。Task/方案/计划为不可变配置，历史 worker 和报告仍通过仓储读取配置。D041 要求元数据长期保留与默认软删除。本次用户已明确确认：保留计划和历史结果，提示受影响计划并阻止再次执行，沿用该决策。

## Goals / Non-Goals

Goals：可审查影响、精确版本、确认时重新核验、原子删除及审计、目录隐藏与新使用阻止、历史不变。Non-Goals：级联清理、物理对象回收、恢复 UI、权限扩展和批量删除。

## Decisions

- 新增 resource_deletions 标记表，以 kind/resource_id/version 唯一定位，不改写原配置或其 Hash。除模板外 version 规范化为空，模板必须精确版本。相较六个模型加入删除字段，该方案支持不存在于数据库的 builtin，不污染历史契约和 Hash。
- Core 生命周期服务计算目标、直接/间接计划引用与历史计数。引用沿 DatasetVersion、Task、候选方案的来源模板、计划显式 binding 与固化 snapshot 追踪，版本严格匹配、计划去重排序。计划变化与目标内容 Hash 纳入指纹，预览不含凭据或完整 Manifest。
- POST /api/v1/resource-deletions/plan 返回预览；POST /api/v1/resource-deletions/apply 接受目标、指纹与 confirmed。Apply 在生命周期互斥事务内重算，指纹不符返回 409，不能自动确认新清单。原子保存标记和 audit；重复同指纹不重复保存。
- PostgreSQL 使用事务级 advisory lock 与显式 SQL 提交标记/审计；Memory 使用独立生命周期互斥及同一临界区提交。新资源引用和执行提交也使用同一生命周期锁，通过 Core 仓储装饰器检查活动引用后调用原有原子写入。API 初始化时装饰仓储，process 与 plans 服务独立使用时同样装饰，避免只在 HTTP handler 中校验。锁仅覆盖元数据提交，不覆盖模型调用。删除时间统一到 PostgreSQL 的微秒精度，保证首响应与持久化重试相同。
- 目录 List/分页在存储层排除标记，SQL 在分页与计数之前过滤；Builtin 合并后也过滤，重启不恢复。仓储 Get 保留历史读取，API 六类根详情的已删除目标返回 Gone；报告和正在运行的 worker 保持原读取能力。
- 新方案、计划、直接 Run、PlanExecution、导入与派生数据写入校验活动引用；计划可用性返回阻塞要素，前端展示原因，自动回归共享执行校验。删除不终止已排队运行，不改写已有计划或 schedule。
- 六类抽屉阅读态采用共享 DeleteResourceAction，与编辑动作并列。采用已安装 HeroUI AlertDialog，与现有 Drawer 共享 React Aria 的嵌套焦点管理；沿用 Animate UI 按钮，不使用 window.confirm，不新建页面专属弹窗。比较了既有 Radix Dialog，但跨库焦点陷阱不适合直接嵌套。自动聚焦取消，长计划清单局部滚动；提交锁定关闭，旧请求不劫持其他路由。
- 用户本次明确请求新增删除能力，视为六类删除入口和预览/确认的授权；未授权将当前成功 benchmark 用作破坏性演示，仅以临时隔离测试资源验证。

## Risks / Trade-offs

- [引用遗漏] → 同时检查公开引用和固化快照，直接/间接/版本隔离回归。
- [确认竞态] → Apply 与新引用使用同一锁，事务中重算指纹；并发测试验证顺序。
- [只隐藏 UI] → 服务端新写入和执行校验、分页 count 与 builtin 持久隐藏测试。
- [历史不可读] → 原始行不改写，已有成功 benchmark 的配置与结果回读比对；不借此变更 D041。
- [多弹层焦点冲突] → 验证真实 Escape、Tab、焦点返回和手机长列表，失败及 pending 状态保留已有编辑基线。
- [快速取消时父层抢焦点] → 实测 React Aria Drawer 的延迟 dialog 聚焦与子弹窗退出重叠时，焦点可能停在父 Drawer。取消时在弹窗退出卸载后补偿归还触发按钮，仅在焦点处于 body 或父 Drawer 本身时生效；离开路由、成功删除、重新打开或用户已选择其他控件时不抢焦点。增加确定性的父层抢焦点回归并复查真实窄屏。

## Migration Plan

新增显式 SQL 迁移 000015，不触碰既有数据。先运行聚焦测试和完整 verify，备份后更新 API/Web；使用真实临时资源完成删除闭环并核对成功 benchmark 不变。回滚应用仍可读取原配置，删除标记保留；回滚迁移只删除新增表，须注意会重新显示已删除资源，因此不自动执行。
