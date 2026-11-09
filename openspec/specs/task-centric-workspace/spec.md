# task-centric-workspace Specification

## Purpose

通过资源目录与详情 Drawer 组织 Task、Solution、计划和运行，保留不可变 TaskRevision 与评测证据关联。

## Requirements

### Requirement: 资源目录与不可变任务关联
Web SHALL 通过独立资源目录与详情 URL 组织 Task、Solution、BenchmarkPlan 和 Run；Task SHALL 定义数据契约，计划 SHALL 固化 TaskRevision、Solution revision、DatasetVersion 和 EvaluationBinding。评审 SHALL 位于运行证据中。

#### Scenario: 用户按资源目录完成评测
- **WHEN** 用户从资源目录创建并执行计划
- **THEN** 计划 SHALL 保存不可变资源引用，详情深链 SHALL 在对应目录上打开 Drawer

### Requirement: Resource-oriented workspace

Web SHALL 用公开资源目录组织模板、数据集、Task、Solution、Plan 和 Run，通过结果上下文呈现 PlanExecution、报告和评审。

#### Scenario: User opens the workspace

- **WHEN** 加载工作台
- **THEN** Web SHALL 提供公开资源入口，不显示 Provider、Stage Kit、Rubric 或通用模板导航

#### Scenario: User selects a Task

- **WHEN** 打开 Task
- **THEN** 详情 SHALL 展示数据契约及关联 Solution 和 Plan，通过资源详情访问结果

#### Scenario: User selects a template

- **WHEN** 打开模板
- **THEN** 详情 SHALL 展示参数、示例和兼容信息，实例创建 SHALL 位于 Solution 或 Plan 流程
