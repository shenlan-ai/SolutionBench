# 指标配置与评测方法文案验收

日期：2026-10-20 至 2026-10-21。变更：`simplify-evaluation-method-labels-v1`。范围：Web 文案、可选方法及旧类型兼容，不改 API 枚举或运行时。

## 已执行

- OpenSpec 严格校验通过。
- `solutionbench-dev typecheck` 通过；日志：`simplify-method-labels-typecheck.log`。
- `solutionbench-dev lint` 通过；日志：`simplify-method-labels-lint.log`。
- `solutionbench-dev build` 通过，保留已有 Vite 大包提示；日志：`simplify-method-labels-build.log`。
- 翻译与组件体系检查通过；见 `simplify-method-labels-verify.log`。
- 新增 6 项 Playwright 回归通过：中英文 × 1440/375/320px。验证目录及新建方法选项、插件配置与 python-plugin 提交值、旧 performance-cost 禁用当前值与无损保存、显式切换后的选项与页面/抽屉宽度；日志：`simplify-method-labels-methods.log`。
- 原有 10 项字段管理矩阵及插件/人工评审完整配置的 2 项回归通过；见 `simplify-method-labels-e2e.log` 中 12 passed。该日志中的 6 项新增用例最初因测试使用 Escape 后立刻读取仍显示的 Select 浮层而失败；最终版本改为选择当前选项后等待浮层关闭，新增用例以独立重跑日志为准。
- 本地真实浏览器检查分类模板编辑的 1440/375/320px：标题与导航均为“指标配置”；下拉只有确定性指标、LLM Judge、人工评审、指标插件；375px 与320px 页面宽度等于视口。未保存真实资源，验收标签页已关闭、视口已还原。

## 门禁限制

- `solutionbench-dev verify` 已执行，在 validate 停止：OpenSpec 77 通过、1 失败，原有 `cloud-service-templates-v1` 缺少 delta specs；未修改该无关变更。日志：`simplify-method-labels-verify.log`。
- `solutionbench-dev test`：Go race 与 Python 16 项通过，Web 单元 37 通过、1 失败。`apps/web/src/App.test.tsx:240` 仍期待已移入帮助提示的 Task 说明直接可见；完整 E2E 因该原有失败未启动。日志：`simplify-method-labels-test.log`。本次相关 E2E 单独执行，不能等同全仓门禁通过。
- 保存回归使用 API mock，不代表真实后端持久化或插件执行验收。本次不修改协议或执行器。

## 截图

- [桌面方法列表与指标配置](simplify-method-labels/methods-1440.jpg)
- [375px 指标配置](simplify-method-labels/metrics-375.jpg)
- [320px 方法列表](simplify-method-labels/methods-320.jpg)
