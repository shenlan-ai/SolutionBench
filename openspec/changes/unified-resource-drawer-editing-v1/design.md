# Design

## Context

详见 proposal.md。Task 与评测模板已有编辑模式；其余四类详情缺少编辑。公开版本保持不可变，Dataset 稳定身份与数据版本分离。

## Goals / Non-Goals

Goals：六类资源均能在原右侧抽屉内编辑；完整保留复杂配置；限定清理已知闲置测试对象。Non-Goals：通用 DELETE、覆盖历史版本、修改评分或安全决策。

## Decisions

- Dataset 使用幂等 PUT 元数据接口，只接受 name/description，保留 ID、版本、Case 和 Artifact；不复制数据集伪装编辑。修改内容继续用现有导入确认流程产生新版本。
- Solution 使用原模板和完整 resolved_parameters 再实例化；不可直接覆盖 Manifest。模板使用同 ID 新版本；Plan 使用创建接口保存新的不可变快照，完整保留 binding、切片和 execution policy。
- 共用保存状态与表单容器，复用 HeroUI Drawer；保存中禁止关闭和取消，失败保留草稿，成功刷新目录并定位新资源；路由变化不被旧异步保存劫持。
- 部署复核发现四个共享编辑器被详情容器再次包裹，短表单出现双重内边距及操作栏覆盖文本域。与现有 Task/评测模板保持一致：编辑器直接作为 Drawer body 子项，只有阅读态使用 detail-drawer-body；复用既有弹性表单和底部操作栏布局，不新增页面专属样式。增加桌面与手机几何回归及实际聚焦截图。
- 精简表单暴露常用名称与版本，复杂配置使用完整 JSON，避免普通表单降级丢字段。禁止 Secret 明文，服务端继续负责契约校验。
- 清理脚本只匹配本次证据列出的精确 ID；先备份、检查活动运行与反向引用，再在显式事务中按依赖顺序清理。保留成功三题 benchmark、所有公共 builtin 及不明来源的数据。
- 2026-10-16 通用模板切换后补充：DatasetVersion `dsv_90c41d09-4fa0-4dc3-899b-a8398302bbaa` 仅由自身三个 Case 引用，未用于任何 Plan/Run。精确清理版本及三个 Case；保留其导入源、Artifact、审计、Dataset 稳定身份和当前 v2。事务锁定业务表，对所有非目标行计算前后 Hash，引用或数量不符立即回滚。新导入继续按最大版本递增，不重编号现有版本。10 月 10 日来源不明的旧通用方案不在授权清单内。
- 用户对精确旧历史清单明确授权后，补充维护清理两个方案 `solution_9dc2b69b-dc61-48ca-aaf7-26f28e0ee6d4`、`solution_6feae44e-09f4-4e50-9da3-fc903718e5b2`，计划 `plan_fdacc337-0960-4f86-b46d-5a619582b20c`、`plan_9d5bc88d-49d4-4e4a-a87a-6591cabfbab7`，运行 `run_e93cb7f5151485360b0409574b48d965`、`run_01d7af92ece88bfd8ae14b4e7ab19675` 和 `sentiment-classification-chat@1`。生成完整反向依赖闭包，逐行固定 ID/Hash；若发现保留资源引用目标则停止，不使用级联删除绕过检查。导出对象只清理已核验为旧运行独占且已备份的内容，未知或共享 Artifact 保留。保留审计以及当前通用方案 `solution_a926ed77-f16a-4937-9b40-d4a22449a289`、计划 `plan_4dabad26-62b7-484e-919b-d31c3994271c` 和运行 `run_d2be85a0624a01e3517583b1e0026c9a` 的完整内容。

## Risks / Trade-offs

导入确认现有实现使用 `len(versions)+1`，清理低版本后会发生版本号冲突。改由 dataset 包的 `NextVersionNumber` 计算最大版本加一，HTTP 层仅调用领域规则；API 回归直接准备仅存在 v2 的数据集，确认新文件产生 v3，且原 v2 内容不变。不改写已存在版本，也不增加删除 API。

- [旧资源缺模板血缘] → 明确错误提示，不创建缺失来源的方案。
- [异步保存与路由竞争] → 资源 key 绑定草稿，保存回调比较当前路由。
- [清理误删] → 精确 allowlist、事务断言、备份与保留链快照核对。

## Migration Plan

无数据库 schema 变更。先测试和 verify，再构建 api/web，保留现有 Secret override。限定清理独立执行并保存证据。回滚前端和 API 可恢复旧镜像；清理前备份支持恢复。
