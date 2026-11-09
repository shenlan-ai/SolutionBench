## ADDED Requirements

### Requirement: Guided metric calculation configuration

指标编辑 SHALL 自动识别支持的已知计算，默认以业务角色字段、计算方式及整体汇总显示，提供准确的自然语言算法说明。原始表达式、分母与变量 SHALL 集中在高级设置；未知配置 SHALL 明确为自定义并保持可编辑。读取、切换编辑模式及语言 SHALL 不改写任意已有公式或扩展属性。

#### Scenario: Configure OCR accuracy without expression syntax

- **WHEN** 用户编辑内置 OCR 字符准确率
- **THEN** SHALL 显示字符准确率、标准答案和方案输出字段选择器，说明规范化及正确字符数总和除以答案字符数总和
- **AND** SHALL 不要求用户编写分母或变量名称

#### Scenario: Preserve a custom formula

- **WHEN** 打开未识别的表达式或切换可视化、JSON 和语言
- **THEN** SHALL 保留表达式、分母、绑定、聚合及扩展字段；只有明确选择新计算方式才替换算法

### Requirement: Understandable metric sample preview

公式预览 SHALL 支持按字段填写一个样例和高级 JSON 批量样例，显示计算数值、有效数、跳过数与错误；样例预览 SHALL 不调用方案服务。配置或输入变化后 SHALL 隐藏过期结果。

#### Scenario: Preview a numeric output

- **WHEN** 用户选择数值类型并填写输出字段后预览
- **THEN** SHALL 将该值写入对应嵌套路径并使用既有预览 API，显示数值与覆盖；空输入 SHALL 不伪装成零

#### Scenario: Edit on a narrow viewport

- **WHEN** 在 1440、375 或 320px 中英文界面编辑并预览
- **THEN** SHALL 保持字段、下拉、动作与错误可达，无页面横向溢出，并保留高级公式入口
