# 前端验收计划

在 proposal、specs、design 和实现 tasks 稳定后、Apply 完成前创建 `verification-plan.md`。验收标准来自需求和项目契约，不来自当前代码。

## 输入

- `AGENTS.md` 的 Frontend Surfaces 表。
- `AGENTS.md` 的 Frontend Design Contract 摘要、项目设计合同和当前 change 的 `Design Freeze`。
- 当前 OpenSpec change。
- change ID、目标 feature/source branch、`dev`/`test`/`main` active-change 状态。
- `openspec/config.yaml` 和项目运行说明。
- 项目验收模板。
- 设计交接中的入口、账号、fixture 和环境。

## 覆盖矩阵

使用项目的 `verification-plan.template.md`。至少建立：

| Requirement/Scenario | Surface ID | 入口/页面/控件 | 目标平台与视口 | 输入/方向/安全区 | 检查 | 证据 | 计划结果 |
|---|---|---|---|---|---|---|---|

规则：

- 每条 requirement 和 scenario 至少映射一项真实检查。
- 每个受影响 Surface ID 至少一行。
- 共用应用壳、共用控件或全局样式变化包含全部受影响端面。
- 设计合同一致性覆盖合同版本、页面原型、token、组件配方、状态矩阵、文案、动效 profile 和已批准例外。
- 视觉、布局、字体、组件、焦点、复杂工作区、动效、无障碍和风险确认按适用性列出。
- 表单、筛选器、抽屉和工具栏涉及并排字段时，明确安排同行 label/控件基线测量、只读与可编辑控件高度检查。
- 表单、设置和编辑器明确安排 `geometry.spacing.roles` 一致性检查，并记录字段内部、字段、组、动作区和容器内缘的实际距离与目标值。
- 存在 Input、Select、Combobox、DatePicker、搜索框或前后缀控件时，明确安排内容槽检查，并覆盖前导图标、值区、尾随指示、长值和每个受影响宽度。
- 存在按钮动作时明确安排动作区宽度检查，以及文字按钮、图标 + 文字按钮、仅图标按钮的 pending、重复触发、成功和失败恢复检查。
- 为每个实际交互组件族安排 default、hover、focus、pressed、selected、disabled 和 pending 状态，记录前景、有效背景、阈值和证据类型；透明、渐变、图片、opacity、filter 或 blend mode 必须安排有效背景取证。
- 为每个受影响页面安排整页文字盘点，覆盖正文、次要文字、placeholder、帮助、错误、caption、标签、表头、元数据、空态、Toast、浮层、disabled 和 readonly；所有可见常规文字至少 `4.5:1`。
- 检查同一组件族所有自定义颜色覆盖。至少覆盖主按钮 hover、导航/Tabs selected、Destructive hover、输入 focus、菜单 hover 和 pending spinner；只安排默认态检查视为覆盖不足。
- 存在可收起侧栏、导航开关或面板切换时，安排展开/收起截图、基础配方来源、边界框避让和移动端移除检查。
- “运行现有测试”只能覆盖测试实际证明的行为。
- 不预写 `passed`。

## Change-Branch Binding

在 `verification-plan.md` 记录：

- 精确 change ID 和预期分支 `feature/<change-id>` 或 `feature/hotfix-<change-id>`。
- 当前分支、source branch、feature 分支 active primary change 数。
- `dev`、`test`、`main` 的 active-change 数。
- 归档要求：最新独立验收 `passed` 后，在绑定 feature 分支归档。普通 feature 在 feature-to-`dev` 前归档；hotfix 在 `main` PR 前归档。

任一项无法读取或不符合 AGENTS.md 时，计划状态保持 `blocked`，不能开始最终 `passed` 结论。

## 环境计划

明确：

- 启动、构建、类型和现有测试命令。
- 每个端面的真实运行方式，包括浏览器、桌面壳、模拟器或真机。
- 测试账号、角色、租户、fixture 和重置方式。
- 目标宽度/断点、窗口限制、方向、安全区和缩放。
- 截图、录屏、日志、请求或平台工具的证据位置。
- 无法运行的目标端面和阻塞风险。

1440、1024、390px 只能作为 Web 端辅助候选，不能替代 AGENTS.md 声明的尺寸。

## 独立任务

在 `tasks.md` 最后追加恰好一个：

```markdown
- [ ] Run independent frontend acceptance with a fresh Subagent and require verification.md to be passed
```

只由验收 Skill 追加，设计 Skill 不重复。

## 交接

计划必须让独立 Subagent 能自行启动和操作，不依赖 Main Agent 的调试推理。未提供真实账号、数据或目标设备时提前标为阻塞风险。
