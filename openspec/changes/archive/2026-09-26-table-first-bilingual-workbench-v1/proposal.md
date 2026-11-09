# Proposal

## Why

当前 Web 把列表和详情同时放在页面主体中，用户难以判断当前是在浏览资源还是在编辑资源；同时静态界面文案仍以中文为主，无法在中文和英文之间一致切换。公开页面还混用了自研交互组件，未严格遵循 Animate UI 优先、HeroUI 补齐复杂组件的工程约定。

## What Changes

- 所有资源目录改为表格优先：SolutionTemplate、EvaluationTemplate、Task、Dataset、Solution、BenchmarkPlan 和 Run 均以表格承载比较与选择。
- 点击资源名称时使用右侧抽屉展示详情；新建和编辑表单也统一使用右侧抽屉。
- 表格支持行选择；SolutionTemplate 与 EvaluationTemplate 支持批量导出和批量 JSON 导入。
- Web 增加中英文切换，所有前端静态文案、状态、错误、字段和操作统一跟随当前语言。
- 复杂交互组件优先使用 Animate UI；缺少的 Table、Drawer、Checkbox 等使用 HeroUI。
- 字体切换为 Animate UI 官网使用的 Outfit，并保留中文系统字体回退。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `web-evaluation-workbench`: 资源目录改为表格和右侧抽屉，增加批量模板交换以及完整中英文切换。

## Impact

- Web 页面、共享资源表格、抽屉适配层、语言切换、字体、测试和截图证据。
- `@heroui/react`、React Aria 相关 peer dependencies，以及 Animate UI 的既有组件。
- 不改变 Platform API、Task 契约、SolutionTemplate 或 EvaluationTemplate 的持久化格式。

## Non-Goals

- 不新增后端批量删除、批量导入或权限接口。
- 不引入账户、租户或权限模型。
- 不用前端数据翻译替代用户数据本身。
