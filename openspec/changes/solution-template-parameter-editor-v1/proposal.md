# Proposal

## Why

方案模板编辑目前主要依赖整段 JSON，不能直接逐参数修改完整定义，默认修订号也使用 revision 后缀。用户要求在右侧抽屉编辑每个参数并默认版本号加 1，同时明确 name 不可编辑。

## What Changes

- 创建与编辑复用逐参数表单，支持增删、排序、名称、类型、必填、说明、高级分组、默认值、枚举、数值范围和列表最小长度，并保留 JSON 模式。
- name 保持系统固定首参数，不可编辑、删除或移动。
- 编辑另存默认递增数字版本；冲突自动跳过，旧版本与实例不改写。方案按精确模板版本实例化。
- 前后端验证重复名、默认值类型及约束，拒绝不一致配置；参数改名同步更新合法 Manifest 内对应占位符。
- 非目标：不修改评测模板，不迁移旧实例或 benchmark，不添加新的参数类型、权限或数据库迁移。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `web-evaluation-workbench`：完整参数编辑和默认版本递增。
- `user-template-library`：新模板参数约束校验、版本不可变与精确版本复用。

## Impact

React 共享参数编辑器、SolutionTemplate 创建/编辑、Go 模型及 Process 创建校验、专项测试、双语文案、验收记录。复用现有 API 和组件，无新依赖。
