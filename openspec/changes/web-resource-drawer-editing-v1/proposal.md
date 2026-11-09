# Proposal

## Why

任务和评测模板的详情抽屉只能阅读，用户无法在当前上下文修订配置。需要复用现有创建校验和不可变资源机制，避免重新填写及误改历史实验。

## What Changes

- Task 和 EvaluationTemplate 详情抽屉增加编辑、取消和保存修订入口，完整预填已有定义。
- Task 沿用现有唯一 ID 存储，另存为新 ID 的不可变修订；评测模板沿用同 ID 新 version。保存前明确说明引用范围。
- 保存失败保留草稿，成功刷新目录并进入新资源详情；中英文和手机布局保持一致。
- 补充实际作用和生效流程文档、聚焦回归与截图证据。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `web-evaluation-workbench`：增加不可变资源的详情内修订流程。

## Impact

仅 Web、测试和文档；用户已明确授权在侧边弹窗编辑。复用现有 POST，不改变公开接口、数据库、验收标准、安全和删除语义。不涉及其他资源编辑或原地更新，不自动重绑 Solution 和 Plan。
