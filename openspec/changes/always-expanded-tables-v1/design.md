# Design

## Context

EditableFieldList 具有行详情折叠状态；ConfigurationEditor 的固定对象、ParameterFields 的高级组、计划方法及指标组也能隐藏表格。复用 HeroUI Table 及现有标题层级，保留 React Aria 嵌套输入的焦点事件隔离。

## Goals / Non-Goals

清除表格行和包含表格的分组的折叠能力。保持当前阶段、JSON 模式、分页、正常非表格折叠及指标启用语义；不修改 API 或执行模型。

## Decisions

- EditableFieldList 移除折叠状态、按钮与显示切换，详情行始终挂载可见；保留稳定 key、React Aria 焦点恢复隔离、增删排序功能。
- 添加共享 ContentSection，用语义标题呈现常显分组，替换可能包含表格的 ContentDisclosure；计划方法与指标同样改为静态标题。方案参数快照的分组统一常显，避免相同内容在编辑与查看中出现不一致的隐藏入口。
- 不使用 CSS 强制展开或运行时扫描 DOM 自动改开关，避免隐藏状态、ARIA 和视觉不一致及首次渲染闪烁。非表格折叠仍复用原 Accordion。
- 禁用指标仍展示变量绑定，只改变启用状态；已有按启用状态跳过必填校验的业务逻辑保留。
- 文档影响：根 design.md、web-workbench.md 与验收追踪同步更新，旧折叠证据注明适用范围，不能继续要求表格折叠。

## Risks / Trade-offs

- 常显内容更长 → 保持阶段按钮及局部滚动，窄屏检查嵌套布局。
- 旧回归依赖折叠按钮 → 将断言改为无折叠入口且排序、输入草稿与错误定位保持可用；保留非表格折叠测试。
- 仓库 verify 存在历史阻塞 → 运行并记录真实结果，不绕过门禁。
