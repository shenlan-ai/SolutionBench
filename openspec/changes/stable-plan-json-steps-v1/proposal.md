# Why

用户要求评测计划在JSON与可视化之间切换时保留固定五步目录，避免编辑方式改变内容组织。

# What Changes

- 计划编辑在两种方式下均固定五步，基本信息也支持JSON。
- JSON只呈现当前步骤字段，各步草稿合并保存；保留不完整原文、扩展字段与不可变修订语义。
- 历史计划的指标/评审等策略归入评测方法，不改变执行格式。

# Capabilities

## Modified Capabilities
- `web-evaluation-workbench`：稳定步骤和分段JSON编辑。

# Impact

Web计划编辑、共享编辑器受控模式、使用与开发文档、验收追踪；无API、存储或执行变更。
