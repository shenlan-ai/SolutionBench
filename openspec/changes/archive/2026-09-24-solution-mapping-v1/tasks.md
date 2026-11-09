# Tasks

## 1. 映射契约

- [x] 1.1 在 Solution Manifest 中定义 `mapping.version`、`mapping.input` 和 `mapping.output`，并验证模型测试覆盖必填和非法版本。
- [x] 1.2 定义 `solutionbench/mapping/v1` JSON Schema 和 OpenAPI 字段，并验证有效与无效 Fixture。

## 2. 映射执行

- [x] 2.1 实现 JSONPath、模板插值和变换管道，并验证类型、数组、嵌套字段和错误路径测试。
- [x] 2.2 实现递归输入和输出映射，并验证字面量、精确路径、模板和嵌套对象。
- [x] 2.3 实现 Task `output_schema` 校验，并验证无效标准化输出被分类为 invalid output。

## 3. Provider 接入

- [x] 3.1 让 Worker 在 Provider 调用前执行输入映射、调用后执行输出映射，并验证三个 Provider 使用同一路径。
- [x] 3.2 调整 OpenAI Compatible、HTTP JSON 和 Python Provider，避免重复或冲突的映射行为，并验证 Provider 测试通过。
- [x] 3.3 保留旧 Manifest 兼容路径，并验证缺失 mapping 的旧 Solution 仍可执行。

## 4. 用户配置与契约

- [x] 4.1 更新三个预置 Solution Manifest，使输入输出全部通过 `mapping` 声明，并验证 Seed Run。
- [x] 4.2 重新生成 Go/Python 客户端并验证契约只暴露一个映射定义方式。
- [x] 4.3 更新 CLI/MCP/SDK 文档和示例，说明输入、输出和变换配置。

## 5. 验收

- [x] 5.1 增加 API、Worker、Provider 和端到端映射测试，并验证映射错误可追溯。
- [x] 5.2 更新 Acceptance Registry、Traceability 和 Evidence，并验证 `solutionbench-dev validate`。
- [x] 5.3 运行完整 `solutionbench-dev verify` 和三类 Seed Solution，确认结果与基线一致。
