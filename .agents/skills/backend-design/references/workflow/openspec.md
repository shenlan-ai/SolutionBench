# 后端 OpenSpec 编写

## Change 范围

- 一个可观察目标对应一个 change。
- Proposal 和 tasks 必须记录精确 change ID 及目标 feature 分支；一个 feature 分支只能对应一个主 change。
- UI、API、数据和部署共同完成该目标时使用一个 full-stack change。
- 纯重构且行为不变时使用 `skip_specs: true`，不要编造需求。
- 行为变化必须写 specs，不能只写 design 或 tasks。

## Proposal

说明：

- 问题、受影响调用者和用户。
- 当前行为及不足。
- 期望结果、范围和 non-goals。
- 受影响能力、接口、数据、系统和兼容性。
- 安全、迁移、发布和回滚风险。

## Specs

使用英文 `SHALL/MUST` 写可观察行为：

```markdown
### Requirement: Task creation is idempotent per client request
The service SHALL create at most one task for a repeated request that carries the same idempotency key and payload.

#### Scenario: Repeated successful request
- **WHEN** a client retries the same successful create request
- **THEN** the service SHALL return the original task result without creating another task
```

覆盖适用场景：

- 正常、边界、失败和恢复。
- 身份、权限、租户和秘密。
- 重复、并发、顺序和部分成功。
- 兼容、迁移、弃用和回滚。

不写内部类名、数据库实现或测试命令，除非它们本身是公开契约。不使用“正确处理”“适当优化”等模糊词。

## Design

按风险记录：

- 边界、组件职责和数据流。
- 接口、数据模型、索引、事务和缓存。
- 安全、租户、密钥和审计。
- 超时、重试、幂等、并发、失败和补偿。
- 兼容、迁移、回填、发布顺序和回滚。
- 性能目标、日志、指标和追踪。
- 主要权衡和被拒绝方案。

设计应足以指导实现和独立验收，不复述整个 specs。

## Tasks

- 按依赖和风险排序。
- 每项有明确产物和完成条件。
- 覆盖接口、数据、迁移、错误、安全和可观测性中适用者。
- 包含必要的聚焦测试，但不把测试过程写进行为 specs。
- 不包含最终独立验收 task，由验收 Skill 追加。

## 分支边界

- 正常分支只能是 `feature/<change-id>`，hotfix 只能是 `feature/hotfix-<change-id>`。
- 独立验收通过前保持 change active；通过后只能先在绑定的 feature 分支归档。
- 归档和 canonical specs 随同一 feature PR 合入 `dev`，后续晋级不得修改 OpenSpec。
