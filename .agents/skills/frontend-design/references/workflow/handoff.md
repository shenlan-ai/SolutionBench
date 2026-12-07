# 前端验收交接

实现完成后加载 `$frontend-acceptance` 创建或更新验收计划。交接只提供事实和运行条件，不提供期望结论。

## 必须提供

- `AGENTS.md`、项目设计合同、当前 change、`Design Freeze`、`verification-plan.md` 和被测 revision/diff。
- 合同版本、页面原型映射、组件映射、状态矩阵、响应式、文案、motion profile/intensity/coverage、tokens、recipes、打断、性能预算、reduced motion 和已批准例外。
- 每个受影响 Surface ID、入口和应覆盖的页面/状态。
- 项目启动、构建和检查命令。
- 测试账号、角色、租户、fixture 和重置方式。
- 浏览器、桌面壳、移动设备、模拟器或真机的可用环境。
- 已知限制、不能运行的环境和范围外内容。
- `.evidence/<change>/<timestamp>/` 证据目录。

## 设计侧自检

交付前只做足以排除明显未完成实现的自检：

- 目标端面可以启动并进入核心页面。
- 合同指定的共用组件、字体、主题和 token 实际生效。
- 页面采用冻结的页面原型，未出现未批准的视觉方向。
- 代表表单的字段内部、字段、组和动作区实际呈现不同间距层级。
- 代表 Input、Select、Combobox 或 DatePicker 的前导图标、当前值与尾随指示边界清楚，长值或窄端没有互相覆盖。
- 代表文字按钮、图标按钮和动作组没有单按钮异常铺满整行；所有按钮都能进入 pending、阻止重复触发并在成功或失败后恢复。
- 代表按钮、导航、Tabs、菜单和输入实际触发 default、hover、focus、pressed、selected、disabled 和 pending，深色 hover 背景上的文字、图标、spinner 与焦点环仍清楚可见。
- 代表页面的正文、次要文字、placeholder、帮助、错误、caption、标签、表头、元数据和浮层文字满足整页文字色对；辅助信息和 disabled/readonly 没有低对比豁免。
- 主要交互从触发到结果能够完成。
- 实际聚焦输入、展开选择器和复杂工作区没有明显异常。
- 风险操作有确认、取消和返回路径。
- 页面、浮层、列表重排、详情展开、加载和提交的实际转场可播放，快速反向能落到最终状态。
- 已记录初始/runtime reduced motion 结果，以及目标端面的帧率、长任务、CLS 和输入响应证据位置。

不要把设计自检写成 `verification.md`，也不要把“我已测试”作为独立验收证据。
