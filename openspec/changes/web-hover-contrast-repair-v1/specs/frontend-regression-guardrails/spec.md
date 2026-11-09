## MODIFIED Requirements

### Requirement: Protected visual hierarchy and typography
The Web application SHALL preserve the workbench typography and line hierarchy defined by the current visual baseline.

#### Scenario: Render a primary page
- **WHEN** a primary page is rendered
- **THEN** the desktop page title SHALL be 32px and the mobile page title SHALL be 24px
- **AND** headings SHALL NOT use viewport-scaled font sizes or negative letter spacing
- **AND** normal and helper text SHALL meet at least a 4.5:1 contrast ratio

#### Scenario: Render a resource table
- **WHEN** a resource catalog is rendered
- **THEN** the page header and resource rows SHALL NOT use separator borders
- **AND** a structural section heading MAY use one horizontal rule
- **AND** rows SHALL remain distinguishable through alignment, spacing, and hover state

#### Scenario: Hover interactive content
- **WHEN** 用户悬停启用的按钮、链接、资源行、选择卡、页签、选项或抽屉操作
- **THEN** 常规标签、辅助文字和实际后代文本 SHALL 在其合成背景上保持至少 4.5:1 对比度
- **AND** 主操作 SHALL 保持深底浅字，次操作及资源行 SHALL 保持浅底深字
- **AND** 选中后的悬停 SHALL 保留可读标签及选择提示
