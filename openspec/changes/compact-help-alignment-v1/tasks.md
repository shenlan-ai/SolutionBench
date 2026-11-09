# Tasks

- [x] 1.1 统一共享问号图标、点击目标、焦点与稳定大小，审计全部HelpTooltip调用。
- [x] 1.2 修正字段标签、标题、参数、公式、文件及流程上下文的对齐与间距，不改变关联控件语义。
- [x] 2.1 同步指南、开发清单和验收追踪；保存真实截图与几何记录。
- [x] 2.2 运行build/lint/validate并记录结果；浏览器完成代表上下文的宽窄屏、中英文、真实键盘和帮助交互检查，不新增或运行自动化测试。

执行结果与未验证状态见`acceptance/evidence/compact-help-alignment-2026-10-20.md`。build/lint及本变更严格校验通过；全量validate被既有cloud-service-templates-v1缺少delta specs阻塞。
