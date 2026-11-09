## ADDED Requirements

### Requirement: 清晰的右侧编辑抽屉

资源编辑与创建抽屉 SHALL 统一展示对象标题、编辑结果提示、分组区块和固定底部操作。复杂配置 SHALL 有明确的高级入口；保存、取消、错误和加载状态 SHALL 在滚动长表单时保持可理解且可达。详情抽屉 SHALL 保留身份摘要和主要操作层级。

#### Scenario: 打开编辑抽屉

- **WHEN** 用户从任务、方案、模板、数据集或计划详情进入编辑
- **THEN** 抽屉 SHALL 先展示标题、用途说明和保存后果，再展示基本信息与主要配置
- **AND** 高级 JSON、Manifest、策略和扩展字段 SHALL 默认折叠或进入明确的高级区

#### Scenario: 保存长表单

- **WHEN** 用户在长表单底部或窄屏提交编辑
- **THEN** 固定操作栏 SHALL 始终可见且不遮挡当前字段，保存中 SHALL 禁用重复提交并保留错误位置
- **AND** 取消、Escape、焦点返回和键盘 Tab 顺序 SHALL 继续可用

### Requirement: 右侧抽屉响应式层级

详情和编辑抽屉 SHALL 在 1440、960、620、375 和 320px 具有稳定阅读轴；内容、选择器、字段标签和操作按钮不得发生页面级横向溢出或重叠。抽屉内容进入和展开动效 SHALL 在 reduced-motion 下直接落定。

#### Scenario: 窄屏编辑

- **WHEN** 用户在 375 或 320px 编辑任务、方案或评测计划
- **THEN** 字段 SHALL 变为单列，标题和操作可读，JSON/Schema 在内部滚动，底部操作可触达
- **AND** 打开 Select、Advanced 区域或错误提示后页面 SHALL 仍无横向溢出
