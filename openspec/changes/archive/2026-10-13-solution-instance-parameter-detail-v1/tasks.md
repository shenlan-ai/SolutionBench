# Tasks

## 1. Web Contract

- [x] 1.1 将 `resolved_parameters` 和完整固化配置字段加入 Web Solution 类型。
- [x] 1.2 增加模板名称解析和参数行渲染工具，兼容旧 Solution 无参数快照的情况。

## 2. Solution UI

- [x] 2.1 将 Solution 目录列改为“方案 / 目标任务 / 来源模板 / 固化时间”，来源模板显示名称与版本。
- [x] 2.2 重构 Solution 详情 Drawer，依次展示来源、模板参数、执行配置和使用情况。
- [x] 2.3 补充中英文文案，保持用户参数名和参数值原文。
- [x] 2.4 将 Solution Detail Drawer 重构为顶部身份摘要 + `参数` / `执行配置` 页签，使用留白和无边框参数网格替代连续堆叠区块。

## 3. Tests

- [x] 3.1 更新 Vitest，覆盖新 Solution 参数展示和旧 Solution 回退。
- [x] 3.2 更新 Playwright，验证 Solution 详情展示模板参数、执行配置和清晰标签。
- [x] 3.3 增加 Solution 详情桌面和移动端视觉断言，覆盖两列参数、长值不横向撑开页面和折叠配置。

## 4. Verification

- [x] 4.1 运行 Web i18n、设计系统、Vitest、typecheck、lint、Playwright、build 和 OpenSpec strict。
- [x] 4.2 运行 `solutionbench-dev verify`，记录证据；若 `govulncheck` 仍被既有安全依赖漏洞阻塞，单独记录。`verify` 已运行至最后阶段，除既有 `govulncheck` 漏洞外全部通过。
