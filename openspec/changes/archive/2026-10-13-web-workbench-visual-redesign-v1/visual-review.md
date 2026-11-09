# 视觉交付与复验

本次采用 Quiet Experiment Ledger：沿用已有 Graphite Ledger 的字体、色板和组件，让目录中的对象更早出现，让右侧 Drawer 的标题、滚动正文和操作区具有一致的层级。覆盖八个主目录、七类详情，以及任务、方案、计划、数据集和两类模板创建表单。

## 修改

- 标题与计数同列，说明改写为资源用途；侧栏和顶栏使用轻中性边界，控件与面板圆角保持6/8px。
- Drawer 标题、说明和关闭按钮固定在同一区域，正文独立滚动；运行标题只出现一次，导出横排。
- 手机目录保留最多两个带标签的比较摘要，选中及 hover 使用深色文字，SVG path 不再继承旧白字。
- 手机链路编号独立成列，步骤60px；桌面计划快照两列，方案区按内容高度呈现。
- 删掉“表格展示”“点击名称在右侧”等重复或依赖设备方向的说明；对象名称、版本、状态、比较字段及主动作继续保留。

## 验证

前端14项单元测试、45项完整E2E通过；最后五项专项检查连续三次通过，覆盖Drawer标题固定、关闭、焦点归还、摘要/箭头颜色、复合焦点边界和200%根字号。全页面视觉矩阵覆盖1440、1024、960、768、620、375、320px；创建页另覆盖480px。类型、lint、构建、i18n、设计系统与OpenSpec校验通过。

独立静态评审为6/10 → 7/10 → 8/10。最后一处SVG子路径颜色由主Agent看图和断言验证。主操作press、行状态、Drawer进入退出保存在 `acceptance/evidence/web-workbench-visual-redesign-v1/interaction/interaction-375.webm`，对应状态截图也在同一目录。首次进入仅保留数据加载反馈，不增加装饰出场。独立评审未直接观看WebM，不能用该评分代表动画时序；自动化另行验证关闭、焦点归还和减少动效状态。

`solutionbench-dev verify` 的doctor、validate、lint、typecheck、test均通过，govulncheck被现有Go标准库、x/net和OpenTelemetry的12项漏洞阻断；本次未改依赖、安全规则或门禁。活动OpenSpec保留，未归档。

截图和录屏使用已有E2E固定数据，不代表真实评测运行。完整证据、日志与限制见 `acceptance/evidence/web-workbench-visual-redesign-v1-2026-10-12.json`。截图在 `final/`，创建表单在 `authoring/`，英文在 `english/`，200%根字号在 `text-scale/`。
