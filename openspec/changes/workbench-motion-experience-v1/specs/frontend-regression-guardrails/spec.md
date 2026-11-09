## MODIFIED Requirements

### Requirement: Workbench motion choreography
工作台 SHALL 为应用导航、页头、业务区块、适用目录行、流程步骤、详情层内容和核心操作结果提供分层、可打断且落在真实结果上的动效。公共应用壳与路由状态 SHALL 保持稳定；动效 SHALL 尊重 `prefers-reduced-motion` 并在偏好变化时直接落定。

#### Scenario: Enter or navigate between workbench pages
- **WHEN** 用户首次进入或通过导航打开工作台页面
- **THEN** 页头与业务区块 SHALL 按阅读层级交叠进入
- **AND** 导航、适用列表行、流程步骤与详情层 SHALL 采用分属自身阅读关系的进入动作
- **AND** 应用公共壳 SHALL 保持连续，目录筛选和详情开合 SHALL 不重播整个页面

#### Scenario: Work exceeds the authorized scope
- **WHEN** 实施需要执行本次请求未授权的外部发布或其他独立授权动作
- **THEN** SHALL 完成本地可审查准备后，按对应动作的授权要求处理该动作
- **AND** SHALL NOT 将外部动作的授权要求扩展为前端内部实现的逐项审核

#### Scenario: Change a list or submit a core operation
- **WHEN** 用户筛选资源目录或提交真实核心操作
- **THEN** 搜索 SHALL 即时产生真实结果，异步结果 SHALL 由真实成功/失败状态接续
- **AND** 长列表错峰 SHALL 有界，键盘焦点 SHALL 立即显现，进度变化 SHALL 插值到真实值且 100% 收束，失败 SHALL 保留可恢复上下文
- **AND** 多选进入或退出时操作栏 SHALL 随真实选择状态展开或收束，退出中 SHALL 立即退出焦点顺序；资源详情的配置/上下文切换 SHALL 通过各自内容层自然衔接

#### Scenario: Reduce or change motion preference
- **WHEN** prefers-reduced-motion 启用或用户在动画进行中切换系统偏好
- **THEN** SHALL 省略位移、错峰和装饰效果并立即呈现完整内容及真实业务状态
- **AND** SHALL 保留键盘焦点、成功/失败文本和所有操作能力

#### Scenario: Reduce motion during a transition
- **WHEN** 系统减少动态效果偏好启用或在动效进行时改变
- **THEN** 动效 SHALL 省略位移和错峰并立即呈现完整内容及业务状态
- **AND** SHALL 保留清晰焦点、键盘操作和成功/失败文字

