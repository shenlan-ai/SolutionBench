# 决策记录

`technical-decision-register.md` 保存 SolutionBench 启动阶段确认的技术决策。

规则：

- `CONFIRMED` 决策是当前实现约束。
- `PROVISIONAL` 决策不得直接写入规范或实现。
- `SUPERSEDED` 决策保留历史，不再作为实现依据。
- 修改已确认决策需要明确用户确认，并优先通过 OpenSpec 或新增决策记录完成。

命名修订：早期 D067 示例使用了旧名 `.benchops/config.toml`。D072 已确认产品与命令统一为 `SolutionBench` / `solutionbench`，因此后续项目配置目录使用 `.solutionbench/`。该映射只修正名称，不改变配置优先级。

架构修订：D077-D088 记录将控制面从 Python 迁移到 Go 及首版范围收敛的新决策。D003、D017、D019、D026、D029、D030、D033、D040、D048、D049、D057、D073 和 D075 保留历史内容并标记为 `SUPERSEDED`，后续实现必须以替代决策为准。
