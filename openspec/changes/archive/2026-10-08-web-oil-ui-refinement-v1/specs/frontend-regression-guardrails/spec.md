# Spec Delta

## ADDED Requirements

### Requirement: Workbench catalog chrome uses stable hierarchy

资源目录 SHALL 使用共享表头表面、轻量分隔和留白区分的稳定层级，SHALL NOT 在表头、数据行或页面标题区域叠加重复边框。

#### Scenario: Render a resource catalog

- **WHEN** Overview、Tasks、SolutionTemplates、EvaluationTemplates、Datasets、Solutions、Plans 或 Runs 目录渲染
- **THEN** 表头 SHALL 使用共享中性表面
- **AND** 数据行 SHALL 使用轻量分隔、留白、字重、对齐和状态表达层级
- **AND** 同一位置 SHALL NOT 叠加两条分隔线

#### Scenario: Render at narrow width

- **WHEN** 目录在 620px 以下渲染
- **THEN** 表格 SHALL 保持在视口内且只保留选择列和主字段
- **AND** 主字段和详情入口 SHALL 保持可点击且不重叠

### Requirement: Drawer close control stays inside dialog chrome

详情和创建抽屉 SHALL 在对话框自身的固定顶部区域显示关闭控件，滚动正文 SHALL NOT 与关闭控件重叠。

#### Scenario: Scroll a long mobile form

- **WHEN** 用户在 375px 或 320px 视口滚动长抽屉表单
- **THEN** 关闭控件 SHALL 保持在对话框顶部区域
- **AND** 输入、选择、文本域和提交按钮 SHALL NOT 与其重叠

#### Scenario: Open drawer on desktop

- **WHEN** 详情或创建抽屉在桌面视口打开
- **THEN** 对话框 SHALL 对齐视口右侧
- **AND** 顶部关闭区域和正文标题 SHALL 不重复显示同一动作

### Requirement: Language changes preserve active work

语言切换 SHALL 保持当前路由和页面内可编辑状态，同时更新所有静态界面文案和页面语言属性。

#### Scenario: Switch language with a filtered catalog

- **WHEN** 用户在资源目录中输入搜索、筛选或编辑内容
- **AND** 用户切换界面语言
- **THEN** 当前路由 SHALL 保持
- **AND** 已输入的搜索、筛选和编辑内容 SHALL 保持
- **AND** 静态界面文案与 `html.lang` SHALL 更新

#### Scenario: Render user-authored template data

- **WHEN** 模板 `source` 为 `user`
- **THEN** 模板名称、说明、参数名称、参数说明和用户输入文本 SHALL 保持原文
- **AND** 平台内置模板元数据 SHALL 继续使用当前语言

### Requirement: Search clear control remains accessible

搜索结果非空时，清除控件 SHALL 具有本地化可访问名称且 SHALL NOT 被 `aria-hidden` 从可访问树中移除。

#### Scenario: Clear a populated search field

- **WHEN** 搜索框包含文本
- **THEN** 清除控件 SHALL 可被键盘和辅助技术识别
- **AND** 激活后 SHALL 清空搜索值
