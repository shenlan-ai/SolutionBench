# frontend-regression-guardrails Specification Delta

## ADDED Requirements

### Requirement: Visual redesign preserves interaction baselines

全站视觉改版 SHALL 保留现有 HeroUI 控件、表格优先目录、右侧 Drawer 路由、双语、用户数据原文和响应式无溢出基线。

#### Scenario: Open and close a redesigned drawer

- **WHEN** 用户从任一资源目录打开详情或创建 Drawer
- **THEN** 详情 SHALL 仍在右侧 Drawer 中渲染
- **AND** 关闭 SHALL 返回对应目录 URL
- **AND** 关闭 chrome、标题、正文和底部操作 SHALL 不重叠

### Requirement: Responsive visual evidence

前端视觉改版 SHALL 在桌面与窄屏检查页面壳层、目录、Drawer 和移动导航，并 SHALL 继续禁止页面级横向溢出。

#### Scenario: Audit the redesigned workbench

- **WHEN** 视觉回归在 1440、960、620、375 或 320px 运行
- **THEN** 页面标题、主字段、表格筛选、Drawer 关闭区和主操作 SHALL 可见且可达
- **AND** 620px 以下表格 SHALL 隐藏次要列，Drawer SHALL 填满可用视口
- **AND** document scroll width SHALL 不超过 viewport width
