## MODIFIED Requirements

### Requirement: Visual redesign preserves interaction baselines

全站视觉改版 SHALL 保留现有 HeroUI 控件、表格优先目录、右侧 Drawer 路由、双语、用户数据原文和响应式无溢出基线。右侧编辑抽屉 SHALL 额外保持统一的标题/说明/正文/固定操作栏结构、清楚的区块节奏和高级内容折叠入口。

#### Scenario: Open and close a redesigned drawer

- **WHEN** 用户从任一资源目录打开详情或创建 Drawer
- **THEN** 详情 SHALL 仍在右侧 Drawer 中渲染
- **AND** 关闭 SHALL 返回对应目录 URL
- **AND** 关闭 chrome、标题、正文和底部操作 SHALL 不重叠

#### Scenario: Inspect an editor drawer

- **WHEN** 用户编辑任务、方案、模板、数据集或计划
- **THEN** 头部 SHALL 说明编辑对象和保存结果，区块 SHALL 使用统一间距和层级，复杂高级设置 SHALL 不抢占首屏
- **AND** 底部固定操作 SHALL 在桌面与窄屏可见并保留键盘焦点

#### Scenario: Responsive visual evidence

- **WHEN** 视觉回归在 1440、960、620、375 或 320px 运行
- **THEN** 页面标题、主字段、表格筛选、Drawer 关闭区和主操作 SHALL 可见且可达
- **AND** 620px 以下表格 SHALL 隐藏次要列，Drawer SHALL 填满可用视口
- **AND** document scroll width SHALL 不超过 viewport width
