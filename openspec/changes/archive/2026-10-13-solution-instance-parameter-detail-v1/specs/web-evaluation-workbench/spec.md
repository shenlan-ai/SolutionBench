# Spec Delta

## ADDED Requirements

### Requirement: Solution instance parameter detail

Web 的 Solution 实例目录和详情 Drawer SHALL 展示来源模板、目标任务、模板参数和固化执行配置，并 SHALL NOT 只用 Hash 或内部标识代替这些用户可理解的信息。详情 SHALL 使用顶部身份摘要和 `参数` / `执行配置` 页签组织内容。

#### Scenario: Open a Solution created from a template

- **WHEN** 用户打开一个包含 `resolved_parameters` 的 Solution 详情
- **THEN** the top summary SHALL show the source SolutionTemplate name and version
- **AND** it SHALL show the target Task revision
- **AND** the default `Parameters` tab SHALL list each resolved template parameter and value
- **AND** the `Execution configuration` tab SHALL provide the fixed configuration for inspection

#### Scenario: Open a legacy Solution without parameter snapshot

- **WHEN** 用户打开一个没有 `resolved_parameters` 的历史 Solution
- **THEN** Drawer SHALL state that template parameters were not recorded for that instance
- **AND** it SHALL show the fixed `manifest.config` as the available execution configuration

#### Scenario: Browse the Solution catalog

- **WHEN** Solution 目录渲染
- **THEN** table labels SHALL use `方案`, `目标任务`, `来源模板`, and `固化时间`
- **AND** the table SHALL NOT show configuration Hash, environment Hash, or database IDs
