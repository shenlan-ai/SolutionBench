# 上下文问号帮助检查

- 变更：`contextual-help-tooltips-v1`，日期：2026-10-20。
- 来源：用户要求将前端常驻辅助小字改为悬停问号。
- 实现：复用 Radix Tooltip、Animate UI Button、Lucide CircleHelp；门户和碰撞边界归属最近 dialog，避免辅助技术隔离与抽屉裁切。字段 label 与帮助按钮分离，链接、折叠触发器和操作按钮不嵌套帮助按钮。
- 审计：共享表单/区块/配置编辑器、资源创建与修订、计划、参数说明、导入、完整输出映射、公式和试算、概览页面与结果帮助。保留资源描述值、版本/计数、必填/单位、空状态、运行/评审状态、校验/执行错误和删除影响。

## 检查结果

- `go run ./packages/dev/cmd/solutionbench-dev build`：通过，包含 Go build、TypeScript 与 Vite 构建；Vite 仍有 chunk 大小提示。
- `go run ./packages/dev/cmd/solutionbench-dev lint`：通过，包含 Go vet、golangci-lint、Ruff 检查与格式检查、Web ESLint。
- `go run ./packages/dev/cmd/solutionbench-dev validate`：787 个翻译键及设计体系检查通过；OpenSpec 共69项通过、1项失败。既有 `cloud-service-templates-v1` 缺少 delta specs，本次 `contextual-help-tooltips-v1` 通过；未修改无关变更。
- 实际浏览器覆盖：约908px默认宽度的计划编辑与公式试算弹窗；1440×1000计划字段帮助和任务创建；960×900英文任务创建与模板导入；320×812公式帮助。320px页面实测 scrollWidth=320，提示宽288px、左边距16px。
- 键盘 Tab/Shift+Tab 能打开帮助；Escape关闭帮助后保留父弹窗和抽屉；点击问号不会提交表单或打开文件选择器。抽样 DOM 没有帮助按钮嵌套在按钮、链接或 label 中。浮层实际字体包含 Outfit、MiSans。
- 检查时修复了两处浮层问题：放在 body 中的提示受到 HeroUI 无障碍隔离；放入 dialog 后的居中浮层可能越过抽屉被裁切。已将门户和碰撞边界放入最近 dialog 并使用起始对齐，沿原路径复查。
- 开发热更新曾使长开标签出现 WorkspaceProvider 上下文错误；重新载入后恢复正常。未声称刷新前的内存草稿得到保留。
- 检查结束恢复中文、重置临时视口并关闭临时标签，保留原计划编辑入口。

## 界面证据

![桌面计划字段帮助](contextual-help-desktop-2026-10-20.jpg)

- [320px公式帮助](contextual-help-mobile-2026-10-20.jpg)
- [英文创建表单](contextual-help-english-2026-10-20.jpg)

## 范围限制

按当前会话约束未新增或运行自动化测试，`verify` 包含测试所以未执行。现有 E2E 留作回归入口，不将其描述为已通过。浏览器接口没有 hover 操作，悬停逻辑沿用 Radix Tooltip，但未做实际指针悬停验证；动效播放与 reduced motion 的实际效果未完整验证。以上为代表性页面和状态检查，不能据此声称全站全部状态通过。未保存资源、未执行评测、未新增备份或持久化草稿。
