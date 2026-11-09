## ADDED Requirements

### Requirement: Configuration mode and content share a visible work area

共享配置编辑器 SHALL 将模式选择与实际可见编辑内容包含在一个语义和视觉连续的工作区中。工作区边界 SHALL 同时包围模式头部与当前面板，二者之间使用内部层级线而不是两个互不相关的卡片。

#### Scenario: Locate the active editor from its mode control

- **WHEN** 用户打开任一资源的可视化或 JSON 编辑器
- **THEN** 当前模式、用途提示和对应表单/JSON 内容 SHALL 都在同一工作区容器内
- **AND** 切换模式时工作区边界 SHALL 保持，只有面板内容与当前模式提示更新
- **AND** 中英文桌面及窄屏 SHALL 无文字裁切或横向溢出

#### Scenario: Identify the active editing canvas

- **WHEN** 用户切换可视化与 JSON 编辑
- **THEN** 活动面板 SHALL 显示“当前编辑内容”及对应的可视化配置或 JSON 配置标题
- **AND** 实际字段或 JSON 输入 SHALL 位于该面板的单一画布边界内
- **AND** 画布 SHALL 位于模式控制所属的共同工作区内

### Requirement: Editor navigation preserves visible focus

编辑区块导航 SHALL 保留共享 Button 与原有 Drawer。固定导航高度变化时，定位后的标题 SHALL 保持可见；导航 SHALL 不覆盖可编辑字段或底部操作。

#### Scenario: Wrap navigation on a narrow screen

- **WHEN** 中英文编辑导航在 375 或 320px 自动换行并跳转到任意区块
- **THEN** 标题 SHALL 位于导航下方且获得焦点，当前项 SHALL 通过 aria-current 表示
- **AND** 固定操作区、关闭动作和字段 SHALL 保持可达
