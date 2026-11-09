# Proposal

## Why

逐页截图和代码审计发现，当前前端的主要问题已经不在页面是否存在，而在一致性、可读性和路由状态：

- 直接访问 Task、SolutionTemplate、EvaluationTemplate、Solution、Plan 或 Run 详情 URL 后，关闭抽屉不会清除路由状态。
- Plan 直接详情路由仍使用整页，和其他资源的表格 + 右侧抽屉模型不一致。
- Plan 构建器对没有模板来源的旧 Solution 直接拼接空字段，界面出现 `undefined · vundefined`。
- “刷新运行”只执行导航，没有触发 Run 数据重新加载。
- 工作台标题偏营销化，小号说明、步骤编号和表格边界对比度不足。

## What Changes

- 所有直接详情路由关闭时返回对应目录路由，并保留表格工作台形态。
- Plan 直接详情路由改为列表 + 右侧抽屉，并在抽屉内保留“执行计划”动作。
- Solution 选择卡在没有模板元数据时回退到 Provider 和本地版本，禁止渲染 `undefined`。
- Runs 页面刷新动作实际失效并重新请求工作台数据。
- 收敛排版、颜色、线条、圆角和交互状态：
  - 工作台 H1 固定为 32px，不使用 viewport font-size 或负字距。
  - 普通文字和说明文字达到 WCAG AA 对比度。
  - 表格行高、表头字号、主次文字层级和选择框边界统一。
  - ResourceTable 使用 HeroUI，名称点击增加明确方向指示。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `web-evaluation-workbench`: 补充直接详情路由生命周期、Plan 抽屉一致性、元数据回退和设计可读性约束。

## Impact

- `apps/web/src/pages/*`
- `apps/web/src/components/resource-table.tsx`
- `apps/web/src/styles.css`
- `apps/web/src/i18n.tsx`
- Playwright 回归覆盖和截图证据。

不修改 API、持久化结构或用户数据。

## Non-Goals

- 不重构当前共享状态、查询缓存或 HeroUI 适配层。
- 不引入暗色主题、品牌换色或新的 UI 组件库。
- 不自动翻译用户创建的资源名称和自由文本。
