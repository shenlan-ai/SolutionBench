# Proposal

## Why

Solution 模板页同时提供模板浏览和 Solution 实例创建，用户难以区分可复用模板与具体 Task 上的实例。模板也缺少便捷的单文件导入与导出入口。

## What Changes

- 模板页专注于所有预置／用户模板版本的搜索、筛选、详细查看、创建、导入和导出。
- 从模板页及其详情页移除创建 Solution 操作；Solution 页面继续承担实例创建。
- 以可复用的单个 JSON 模板定义进行浏览器端导入／导出，使用现有创建接口持久化，保留服务端校验和不可变版本冲突语义。
- 非目标：不新增模板批量导入、服务端文件存储接口或新的模板／Solution 类型。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `web-evaluation-workbench`: 明确 SolutionTemplate 目录、详情和单模板 JSON 导入／导出交互的页面边界。

## Impact

主要影响 `apps/web/src/pages/SolutionTemplatesPage.tsx`、对应样式和 Web 测试；复用 `/api/v1/solution-templates`，不修改后端或公开 API。
