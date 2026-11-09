# Spec Delta

## MODIFIED Requirements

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
