# Tasks

## 1. 数据与契约

- [x] 1.1 增加 Run Group、保存比较、上传会话、Artifact retention、Run 优先级/预算和审计查询索引 migration。
- [x] 1.2 扩展领域模型、Store 接口、内存 Store 和 PostgreSQL 实现。
- [x] 1.3 扩展 OpenAPI、Go/Python SDK 生成契约和兼容测试。

## 2. Run 编排

- [x] 2.1 实现 Run Group、不可变成员、Baseline 和保存比较 API。
- [x] 2.2 实现 Gate 模板保存、解析和运行。
- [x] 2.3 实现交互/批跑队列、优先级、预算字段和等待原因。
- [x] 2.4 实现 Worker 时间、成本、Token 预算和预算错误。
- [x] 2.5 增加 CLI 与 MCP Run Group、比较和 Gate 工作流。

## 3. 流式上传与保留

- [x] 3.1 实现创建、查询、分片、完成和取消上传会话。
- [x] 3.2 实现流式 Hash、分片校验、对象提交和临时文件清理。
- [x] 3.3 实现按 Artifact/Upload Session 导入 Dataset 的兼容路径。
- [x] 3.4 实现保留策略解析、dry-run、引用保护和 Artifact 清理。
- [x] 3.5 增加上传与清理 CLI、SDK 和 API 文档。

## 4. 可观测性与审计

- [x] 4.1 实现 OpenTelemetry 初始化和 API/Worker 生命周期遥测。
- [x] 4.2 增加队列、Run、Case、Provider、上传和清理指标。
- [x] 4.3 实现审计过滤、游标分页和只读 API。
- [x] 4.4 增加无 Collector、脱敏和审计查询测试。

## 5. 项目编写与入口

- [x] 5.1 实现确定性项目导出、导入、Diff、同步计划与冲突模型。
- [x] 5.2 增加 `config show`、`project export/import/diff/sync` CLI。
- [x] 5.3 扩展 MCP 数据集、Task、Solution、Run、报告、比较、Gate 和 Run Group 工具。
- [x] 5.4 扩展 Web 配置工作区，支持 Task/Dataset/Solution 读取、创建和高级 JSON/YAML。
- [x] 5.5 更新开发文档和示例项目文件。

## 6. 验收

- [x] 6.1 增加跨包单元测试、集成测试和迁移测试。
- [x] 6.2 更新主规格、Acceptance Registry、Traceability 和 Evidence。
- [x] 6.3 运行 `solutionbench-dev verify`、OpenSpec strict validation 和 Compose 链路。
