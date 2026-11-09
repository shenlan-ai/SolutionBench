# Proposal

## Why

Task-first 信息架构已经成立，但页面级信息层级仍不均衡：部分页面首屏被次要信息占据，创建表单过长，Plan 与 Dataset 页面出现大面积空洞，结果和事件页的原始数据呈现不够易扫读，移动端页签也会在切换后裁切。

## What Changes

- 侧边栏收敛为两层：一级为任务、模板、数据集；选中 Task 后展开总览、候选方案、测评计划、运行、审核、定义。
- 删除 Task 内横向页签，将页面切换放入侧边栏，避免页签滚动、裁切和状态冲突。
- Task 总览只保留下一步、就绪度、最近活动和阻塞项；Schema、指标配置、TaskVersion 与关联数据版本移入定义页。
- Solution Provider 能力从 Task 页面移出；候选方案页只保留当前 Task 的候选、版本、Provider、校验和配置。
- Benchmark Plan 将列表、计划定义、执行策略、运行矩阵和决策报告按“列表 → 当前计划 → 执行结果”组织。
- 运行与审核拆分为独立页面；运行页只展示摘要、个案、成本与事件，审核页只展示评审队列、冲突和仲裁。
- Templates 与 Datasets 使用组内切换、Sheet 或紧凑工具区，避免把多个资源集合直接纵向堆叠。
- 前端样式向 shadcn 官方示例收敛：muted 分组、轻边框、低阴影、胶囊 Badge、圆角 Tabs/Button、无装饰性大黑边。
- 响应式目标只覆盖桌面窗口连续缩放；布局在 1440、1280、1100、960 宽度均不得出现横向滚动条、重叠或裁切。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `web-evaluation-workbench`: 增加两层侧边栏导航、页面职责边界、渐进披露、结构化结果呈现和桌面连续缩放要求。

## Impact

- Web 页面组件、共享 UI primitive、响应式 CSS 与 Playwright 断言。
- 不修改 Platform API、数据库模型、执行协议或产物格式。

## Non-Goals

- 不新增业务能力或改变测评计算逻辑。
- 不引入新的视觉品牌色。
- 不重写已有 React Query 数据流。
