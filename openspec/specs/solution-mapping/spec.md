# solution-mapping Specification

## Purpose
让每个 Solution 明确声明如何把同一个 Task 的标准化 Case 转换为 Provider 输入，并把 Provider 结果转换回 Task 的标准输出，从而保证不同 Solution 可以公平复用指标、比较和报告。

## Requirements

### Requirement: Solution 显式声明映射
Every new Solution SHALL declare a versioned mapping with non-empty input and output definitions.

#### Scenario: 创建带映射的 Solution
- **WHEN** a valid Solution Manifest declares `mapping.version`, `mapping.input`, and `mapping.output`
- **THEN** the system accepts the mapping for validation and execution

#### Scenario: 缺少映射的 Solution
- **WHEN** a new Solution Manifest omits the mapping or declares an unsupported mapping version
- **THEN** the system rejects the Solution before creating a Run

### Requirement: 标准化输入映射
The system SHALL build Provider input by evaluating the Solution input mapping against the canonical Case envelope.

#### Scenario: 映射多个 Case 字段
- **WHEN** a mapping selects `case.input.text` and `case.input.channel`
- **THEN** the Provider receives only the declared provider input fields with their original JSON types

#### Scenario: 使用字符串模板
- **WHEN** a mapping value mixes literal text with `{{ ... }}` expressions
- **THEN** the system renders a string containing the resolved values

### Requirement: 标准化输出映射
The system SHALL transform Provider raw output through the Solution output mapping before computing metrics or comparing Runs.

#### Scenario: 映射 OpenAI 内容
- **WHEN** an OpenAI Compatible response contains a JSON string at `choices[0].message.content`
- **THEN** the output mapping can decode that string and expose the canonical label

#### Scenario: 映射 HTTP 响应
- **WHEN** a generic HTTP response returns a nested result object
- **THEN** the output mapping can extract the declared canonical fields

### Requirement: 确定性映射表达式
Mapping expressions SHALL support a versioned JSON path and deterministic transformation pipeline without arbitrary code execution.

#### Scenario: 转换输出
- **WHEN** an output expression applies JSON decoding, field selection, string trimming, or type conversion
- **THEN** the system returns the transformed value or a field-level mapping error

#### Scenario: 不存在的路径
- **WHEN** a mapping references a path that does not exist in the runtime value
- **THEN** the system records a mapping error identifying the expression and does not silently substitute a successful value

### Requirement: 映射结果符合任务契约
The system SHALL validate normalized output against the Task output schema and preserve raw Provider output separately.

#### Scenario: 有效标准化输出
- **WHEN** output mapping produces a value satisfying the Task output schema
- **THEN** the Case succeeds and both raw and normalized output are stored

#### Scenario: 无效标准化输出
- **WHEN** output mapping produces a value that violates the Task output schema
- **THEN** the Case is classified as invalid output and its mapping and schema errors are preserved

### Requirement: Provider 统一使用映射
OpenAI Compatible, generic HTTP, and Python code Providers SHALL consume mapped input and produce raw output that is normalized through the same mapping semantics.

#### Scenario: 同一 Task 的多个 Solution
- **WHEN** multiple Solutions use different request or response formats for the same Task
- **THEN** each Solution can define an independent mapping that produces the same canonical output shape for metrics
