# Proposal

## Why

当前不同 Provider 使用不同方式解释输入和输出，同一个 Task 下的多个 Solution 难以以一致方式声明映射、校验结果和追溯配置。需要把映射变成每个 Solution 明确拥有、版本化并可测试的契约。

## What Changes

- **BREAKING** 为 Solution Manifest 增加必需且版本化的 `mapping` 定义。
- 用 `mapping.input` 定义从标准化 Case 到 Provider 输入的映射。
- 用 `mapping.output` 定义从 Provider 原始响应到 Task 标准输出的映射。
- 支持 JSON 路径、字符串模板以及确定性的转换管道。
- OpenAI Compatible、通用 HTTP JSON 和 Python 代码 Provider 统一经过同一映射引擎。
- Solution 创建时校验映射结构，执行时把映射失败归类为明确的配置或无效输出错误。
- 使用 Task 的 `output_schema` 校验标准化输出。
- 更新预置 Solution Fixture、OpenAPI、JSON Schema、生成 SDK 和文档。

## Capabilities

### New Capabilities

- `solution-mapping`: 定义 Solution 级输入输出映射、表达式语义、校验和运行行为。

### Modified Capabilities

无。

## Impact

- 修改 `packages/core/model`、`packages/core/worker`、Provider 实现和 Worker 执行路径。
- 新增 `packages/core/mapping` 映射引擎和映射测试。
- 修改 `packages/contracts` 的 OpenAPI、Solution JSON Schema 和生成客户端。
- 修改预置 Solution Manifest、CLI/MCP 文档和使用说明。
- 旧 Solution 在首次发布前允许通过重新创建迁移；新 Solution 必须声明 `mapping`。
