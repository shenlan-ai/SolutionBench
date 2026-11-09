# 评测模板指标列表与参数弹窗验收

日期：2026-10-21。变更：`template-metric-parameter-dialog-v1`。

## 范围

评测模板编辑Drawer指标列表使用名称、编辑、删除三列，尾行新增；参数只在单指标HeroUI Modal编辑。参数沿用共享三列字段列表、内置保护、默认展开与公式置底；完成合入模板草稿，取消/关闭/Escape丢弃本次弹窗修改。普通动态字段及计划指标行为保留。

## 执行结果

- `openspec validate template-metric-parameter-dialog-v1 --strict`：通过。
- `solutionbench-dev lint`：通过（Go vet、golangci-lint 0 issues、Ruff、前端ESLint）。日志：`.codex-artifacts/metric-dialog-lint.log`。
- `solutionbench-dev typecheck`：通过（Pyright 0 errors、TypeScript）。日志：`.codex-artifacts/metric-dialog-typecheck.log`。
- `solutionbench-dev test`：通过Go race、16项pytest、44项Vitest。本次设置`SOLUTIONBENCH_SKIP_E2E=true`，浏览器回归另外执行，未运行全站完整Playwright套件。日志：`.codex-artifacts/metric-dialog-test.log`。
- `solutionbench-dev build`：通过Go与Vite。首次使用系统临时目录因C盘空间不足失败；设置本进程GOTMPDIR/TEMP/TMP为D盘`.codex-artifacts/build-tmp`后通过，未删除用户文件。日志：`.codex-artifacts/metric-dialog-build.log`。
- 受影响Playwright共53个不同用例最终通过：中英各1440/960/620/375/320px指标列表与弹窗、数值/名称错误、Enter隔离、完成/取消/X/Escape、Tab/Shift+Tab及返回焦点、不可变修订保存、旧无公式及旧OCR公式、公式候选/样例试算、普通复杂值折叠、方案参数及输出映射。320px使用reduced motion。
- 初轮45项中41通过，4项原测试还定位旧页面内公式；迁移后新增8项双语公式回归，一轮19项中12通过，另7项测试定位需调整（实际16px摘要被错误地测成14px父容器，以及两个dialog的宽泛定位）；调整为测实际摘要与指定弹窗后7项全部通过。日志：`.codex-artifacts/metric-dialog-e2e-final.log`、`metric-dialog-formula-e2e.log`、`metric-dialog-recheck.log`。

## 真实浏览器与视觉证据

使用内置浏览器真实分类模板`classification-evaluation@3`检查指标列表、参数弹窗、键盘焦点循环、问号、展开选择器及嵌套试算。仅查看与取消，未保存或改动后端模板。375px检查后恢复原视口。观察了弹层打开/关闭及下拉过渡，沿用库动效，未新增动画体系。

- 本地实页截图：`.codex-artifacts/metric-dialog/live-list.jpg`、`live-dialog.jpg`、`live-mobile-dialog.jpg`。
- 双语五宽度列表/弹窗截图：`.codex-artifacts/metric-dialog/{zh-CN,en}-{1440,960,620,375,320}-{list,dialog}.png`。
- 折叠与弹窗键盘流程录像：`apps/web/test-results/disclosure-*/video.webm`。测试重跑可能覆盖该目录。
- 组件来源：共享HeroUI Table/Modal/Select与Animate UI Button，Input、Tooltip和Lucide沿用当前项目；未增加依赖。

## 门禁与限制

`go run ./packages/dev/cmd/solutionbench-dev verify`实际执行，停在validate：82项通过、1项失败；已有`cloud-service-templates-v1`没有delta spec。本次变更严格校验通过，未修改该无关变更或放宽门禁。日志：`.codex-artifacts/metric-dialog-verify.log`。

未设置外部数据库、MinIO及API集成环境变量，开发CLI提示跳过；本轮保存/试算协议回归使用Playwright路由模拟，真实页面只验证UI交互，不据此宣称外部集成或全套verify通过。
