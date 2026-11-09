# evaluation-templates Specification

## Purpose

定义可版本化、可复用、可参数化的评测方法与指标模板，使同一套评测能力能够绑定不同 Task 和 Dataset，并在 BenchmarkPlan 中形成可复现的评测配置。

## Requirements

### Requirement: EvaluationTemplate identity and revision

EvaluationTemplate SHALL 使用稳定 ID 和不可变版本，保存方法类型、参数 Schema、必要输入、指标、聚合规则、方向和兼容约束。

#### Scenario: Valid template is created

- **WHEN** 以支持的方法类型及有效参数 Schema 创建模板
- **THEN** 系统 SHALL 保存并暴露 ID、版本、说明和内容 Hash

#### Scenario: Existing template revision changes

- **WHEN** 修改已有模板
- **THEN** 系统 SHALL 要求新版本，不改变历史 Plan binding

### Requirement: Evaluation methods emit metrics

EvaluationTemplate SHALL 定义一个评测方法及其指标；同一方法 SHALL 可生成多个命名指标，分别声明作用域、版本、方向、聚合与通过条件。

#### Scenario: Method emits multiple metrics

- **WHEN** 模板选择分类方法
- **THEN** 它 MAY 将 accuracy、precision、recall、F1、无效输出率等声明为独立指标

#### Scenario: Method output is invalid

- **WHEN** 方法输出不符合指标契约
- **THEN** 系统 SHALL 拒绝指标结果并保留字段级评测错误

### Requirement: Supported evaluation method kinds

系统 SHALL 区分确定性内置、性能与成本、LLM Judge、人工评审和隔离 Python Metric Plugin 方法类型；执行前 SHALL 校验部署是否具备对应执行器。

#### Scenario: Built-in method is selected

- **WHEN** binding 选择内置确定性方法
- **THEN** 系统 SHALL 调用内置实现，不加载用户代码

#### Scenario: Python plugin is selected

- **WHEN** binding 选择 Python Metric Plugin 且执行器可用
- **THEN** 系统 SHALL 在隔离 Runner 执行固定版本，使用声明依赖和资源限制，禁止主机文件访问

#### Scenario: Judge method is selected

- **WHEN** binding 选择 LLM Judge 且执行器可用
- **THEN** 系统 SHALL 分开保留 prompt、rubric 参数、Judge Solution 版本、采样、共识、原始输出和错误

#### Scenario: Human review method is selected

- **WHEN** binding 选择人工评审
- **THEN** 系统 SHALL 创建关联结果的评审流程，并将决定和仲裁与自动指标分开保存

### Requirement: Evaluation template discovery

系统 SHALL 用统一目录暴露内置及用户评测模板版本，包含来源、方法、参数、指标和兼容元数据。

#### Scenario: User discovers templates

- **WHEN** 列出评测模板
- **THEN** 响应 SHALL 区分内置与用户来源，提供兼容选择所需元数据

#### Scenario: User views template details

- **WHEN** 打开模板版本
- **THEN** 系统 SHALL 展示参数 Schema、指标、要求、默认值和示例

### Requirement: Evaluation template package safety

评测模板包 SHALL 仅包含类型化方法配置、参数、prompt、Schema 和 Secret 引用，不包含明文 Secret、任意计划代码或未审查依赖。

#### Scenario: Unsafe package is rejected

- **WHEN** 上传包含绝对路径、路径穿越、明文 Secret、不支持的 plugin artifact 或未声明依赖
- **THEN** 校验 SHALL 拒绝并给出字段级错误

#### Scenario: Plugin artifact is referenced

- **WHEN** Python Metric Plugin 需要可执行 artifact
- **THEN** 模板 SHALL 引用已批准不可变 artifact，Plan SHALL 固定解析的运行镜像/环境

### Requirement: EvaluationBinding compatibility

EvaluationBinding SHALL 选择模板版本，提供已校验参数，并声明 Plan 使用的指标阈值、权重、作用域、切片和通过条件。

#### Scenario: Binding is compatible

- **WHEN** Task、DatasetVersion 和模板满足必要字段
- **THEN** Plan SHALL 保存规范化 binding 和解析后的指标定义

#### Scenario: Binding parameter is invalid

- **WHEN** 参数缺失、超范围或引用不可用字段
- **THEN** Plan 校验 SHALL 报告 binding 索引、模板版本、参数和失败字段

### Requirement: Evaluation provenance

每个计算指标和评审结果 SHALL 关联模板版本、方法实现版本、TaskRevision、DatasetVersion、Solution revision、Plan revision 和执行参数。

#### Scenario: Metric is inspected

- **WHEN** 用户打开指标结果
- **THEN** 系统 SHALL 展示复现方法所需的全部血缘版本

#### Scenario: Template is no longer available

- **WHEN** 历史 Plan 引用已退休或不可用模板
- **THEN** 结果 SHALL 仍可从快照读取，并明确缺失的模板身份
