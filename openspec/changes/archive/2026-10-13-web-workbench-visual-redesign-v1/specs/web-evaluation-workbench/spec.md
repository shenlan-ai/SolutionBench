# web-evaluation-workbench Specification Delta

## ADDED Requirements

### Requirement: Consistent visual entry points for evaluation workflow

评测工作流的所有主页面 SHALL 使用统一页面标题、区块、目录与右侧 Drawer 入口，使用户可以从数据、Task、Solution、Plan 到 Run 维持稳定的视觉认知和操作位置。

#### Scenario: Move across primary resource pages

- **WHEN** 用户在主导航切换资源目录或打开资源详情
- **THEN** 页面 SHALL 保持统一的标题/说明/主动作位置
- **AND** 资源目录 SHALL 继续以表格为主并从右侧打开详情
- **AND** 视觉改版 SHALL NOT 改变现有资源流程、路由或保存语义
