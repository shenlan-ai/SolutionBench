# Spec Delta

## ADDED Requirements

### Requirement: Primary workbench visual rhythm

主工作台 SHALL 在桌面和移动视口保持清晰、紧凑且一致的 Graphite Ledger 视觉节奏，页面只显示一个主要标题区域和一组主操作。

#### Scenario: Render a primary route

- **WHEN** 用户打开任一主要资源目录或结果页面
- **THEN** 页面标题、说明、计数、筛选和主操作 SHALL 按稳定层级排列
- **AND** 活动表面、文字、图标和有效边框 SHALL 使用共享中性、强调和语义 token
- **AND** 页面 SHALL 不产生横向溢出、控件裁切或文字重叠

#### Scenario: View at desktop and mobile widths

- **WHEN** 页面在 1440px、1100px、960px、375px 或 320px 渲染
- **THEN** 桌面导航 SHALL 保持稳定宽度和可扫描分组
- **AND** 移动导航 SHALL 通过明确按钮打开和关闭
- **AND** 主操作和清除操作 SHALL 保持至少 32px 的可点击高度

### Requirement: Browser title follows route and language

浏览器标题 SHALL 随当前路由和界面语言更新，并使用可识别的本地化页面名称。

#### Scenario: Navigate to a route

- **WHEN** 用户打开 Overview、Tasks、SolutionTemplates、EvaluationTemplates、Datasets、Solutions、Plans 或 Runs
- **THEN** 浏览器标题 SHALL 包含当前本地化页面名称和 `SolutionBench`

#### Scenario: Switch language

- **WHEN** 用户切换界面语言
- **THEN** 浏览器标题和 `html.lang` SHALL 立即使用新语言
