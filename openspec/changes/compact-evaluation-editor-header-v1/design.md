## Decisions

- 编辑状态不渲染 SheetDescription，详情状态继续展示模板说明。移除共享模板表单的 editor-intro；表单从 EditorOutline 开始。
- 不删除模板 description 数据，不改“说明”输入值，保存新版本保留现有行为。
- 沿用现有标题、导航、Drawer 滚动与关闭操作，保持双语和手机布局。

## Documentation

更新工作台回归基线。使用路径、字段、API、SDK、部署与教程步骤不变，无需修改相关指南或 README。

## Verification

使用真实浏览器检查 1440/375/320px 编辑顶部和说明输入，保存截图；运行原有修订保存回归及开发 CLI 检查，记录现有门禁阻塞。
