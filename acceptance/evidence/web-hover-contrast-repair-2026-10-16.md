# 前端悬停文字对比度修复

- 日期：2026-10-16。
- OpenSpec：`web-hover-contrast-repair-v1`。
- 关联既有标准：`ACC-WEB-DESIGN-AUTOMATION-001@1`、`ACC-WEB-VISUAL-SYSTEM-001@2`；未变更验收标准或门禁。

## 问题与修复

真实页面发现两类缺陷：运行列表两条记录的 Completed 徽章；计划详情决策表的候选名、资格说明与置信区间说明。悬停后文字变为白色，表面仍为 `#f3f3f3`，对比度约 1.110:1。

`styles.css` 中两组早期深色悬停规则对全部后代强制反色，而 `theme.css` 已使用浅灰表面。删除这两组冲突规则，保留主题内成对的前景与背景、状态语义、焦点提示和选中标记。没有引入逐页补丁或新的全局强制文字颜色。

## 浏览器检查

Playwright 连接真实 API 数据，审计总览、方案模板、评测模板、数据集、任务、方案、计划和运行 8 个目录，以及有数据的代表性详情、创建抽屉和首个下拉选项。修前/修后均尝试 292 个目标，成功悬停 276 个；修前 3 个失败目标，修后 0 个；均无页面 JavaScript 错误。

另有 16 个目标未能完成悬停，不计为通过：8 个默认位于屏外的 Skip to main content、6 个空搜索时尚不可用的 Clear search，以及结果页非活动内容内的 2 个筛选按钮。随后切换到 Case results，单独检查 All/Failed，分别达到 15.038:1、18.925:1；输入搜索词后的 Clear search 可以悬停，但为纯图标按钮，没有可检查文本。补查见 `web-hover-contrast-repair/additional-live-checks.json`。详细身份、文本颜色、合成背景、最低对比度及跳过原因见 `web-hover-contrast-repair/audit-summary.json`。本轮并未穷举每个表单所有组合、全部运行状态或所有页签。没有内置浏览器自动控制能力，检查由同机 Playwright 完成。

修后决策候选名及说明为 `#171717` / `#f3f3f3`，对比度 16.157:1；运行状态为 `#363636` / `#f3f3f3`，约 10.89:1。资源辅助文字最低约 5.414:1。

## 自动回归与视觉复查

- `apps/web/e2e/contrast.ts` 遍历实际直接文本节点；包括带子元素的标签，合成 alpha 背景和祖先透明度，过滤不可见/禁用文本，并要求至少检查一段可见文字。
- 扩展既有决策证据用例，覆盖中英文 × 1440/375/320px 的候选名称、资格说明与置信区间。
- 新增 6 项目录/控件用例，覆盖 7 个资源目录、页头主次按钮、选中后悬停、运行状态、批量操作、模板创建下拉选项。
- 导航及计划选择卡保留原有对比度断言，并追加实际文本检查。
- 新增检查在移除第二组冲突规则之前准确报出运行状态及决策候选的 1.110:1；完整修复后 12 项聚焦回归全部通过。
- 已视觉复查桌面英文决策证据、320px 中文决策证据及桌面选中运行截图；对应 12 张双语多尺寸截图位于 `web-hover-contrast-repair/`。截图使用现有测试夹具，不代表真实 benchmark 数据。

## 项目门禁与部署

Web 已通过保留现有 LLM Secret override 的 Compose 配置重建。8 个服务均为 running/healthy。对 5173 上部署版本重新执行相同审计：276 个成功悬停目标全部通过，0 个对比度失败、0 个页面错误；16 个跳过项及原因已记录。

单独复查真实分类 benchmark 的计划决策表，以及真实运行列表的 hover 和 selected+hover；截图为 `deployed-decision.png`、`deployed-run-hover.png`、`deployed-run-selected.png`。长开浏览器曾缓存旧 HTML，加入版本查询后确认加载 `index-DmpOOuuB.css` 并恢复深色文字；用户原有标签页需要刷新到新版本。没有修改缓存策略。

`go run ./packages/dev/cmd/solutionbench-dev verify` 已完整结束，exit code 0。包含 doctor、validate（43 项）、Go vet/golangci-lint、Ruff、前端 ESLint、Go/Python/TypeScript 类型检查、Go race tests、pytest（15 项）、Vitest（23 项）、Playwright（91 项）、OpenAPI 合同检查、Go/Web 构建和 govulncheck。漏洞扫描未发现代码调用路径中的漏洞。

本次没有设置外部集成测试所需的测试数据库/MinIO/API 环境变量，verify 已明确跳过这些外部集成套件；不能据此声称完成所有基础设施集成测试。真实 Compose 页面审计另行完成。构建仍提示现有较大 JS chunk，单元测试仍有 PressResponder 警告；均未造成门禁失败，本轮不扩大至打包或组件交互重构。

原始诊断日志保存在忽略目录 `.codex-artifacts/hover-contrast/`；机器可读结果见 `web-hover-contrast-repair/verification.json`。最后仅更新验收文档与任务完成状态，再运行 validate。
