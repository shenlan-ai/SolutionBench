# Design

## Decisions

- 继续沿用 shenlan 前端规范、现有多行 Textarea、HeroUI ListBox、Animate UI Button 和已可用的 Radix Tooltip。Lucide CircleCheck/CircleX/Circle 表示结果，颜色遵从用户明确要求；不新增组件库或依赖。
- 状态控件放在 textarea 相对定位容器右下角，至少 28px 可操作区域内显示 16px 图标；为正文预留底部空间，避免遮住最后一行、光标和 resize 手柄。图标有可访问名称，Tooltip 支持 hover/focus，触屏点击可切换提示。SVG 显式继承状态前景，避免被工作台全局图标样式覆盖。
- 用现有后端预览接口检查相同计算定义，300ms 防抖。定义变化立即进入 checking，仅当前 fingerprint 的响应生效；卸载/换值清理定时器并丢弃旧响应。
- `invalid_calculation` 为红色无效并保留具体错误；接口成功或 `calculation_failed` 表示编译已通过，可显示语法有效。网络/服务错误显示中性不可用，不能展示红叉。语法有效不代表样例计算或业务结果有效，试算仍为独立功能。
- 移除旧常显“语法有效”文字，错误细节保留；联想提示仍简短显示在框外，不保留按钮占位。Ctrl/Cmd+Space 继续打开完整候选，不再维护按钮专用的字段/函数筛选状态。
- 状态更新保持即时、外框尺寸稳定，不对输入和状态做出入场位移，避免快速输入时闪跳；Tooltip 沿用现有动效，reduced motion 延续基线。

## Documentation impact

更新 metric-formulas 指南、configure-metric-formulas 教程、Web 工作台清单。规格和验收描述绿色/红色结果与中性等待状态，记录实际检查范围。此前单公式变更中的按钮入口说明由本变更替代。
