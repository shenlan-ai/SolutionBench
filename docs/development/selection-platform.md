# 测评计划、决策与生产真实性

## 目标

SolutionBench 现在把 `Run` 作为执行单元，把 `BenchmarkPlan` 作为可复用、可版本化的测评合同。计划统一固化 Task、TaskVersion、DatasetVersion、候选 Solution、重复次数、随机种子、切片、执行政策、指标政策、评审政策、DecisionPolicy 和 GatePolicy。

执行计划不会修改已有 Run 语义。它展开为 Run Group 和确定性运行矩阵，每个矩阵项对应一个 Run，并冻结 Candidate Snapshot。

## 快速流程

```powershell
solutionbench plan apply --file plan.yaml
solutionbench plan execute --wait PLAN_ID
solutionbench plan matrix EXECUTION_ID
solutionbench plan decision PLAN_ID
```

计划文件示例：

```yaml
name: support-answer-selection
version: "1"
task_id: support-answer
task_version: "1"
dataset_version_id: dsv_xxx
candidate_solution_ids:
  - sol_model_a
  - sol_model_b
repetitions: 3
random_seed: 42
slices:
  - field: tenant
    values: ["enterprise"]
execution_policy:
  version: production-realism/v1
  concurrency: 8
  retry_limit: 2
  rate_limit_per_second: 20
  cold_start: true
  graceful_failure: true
decision_policy:
  version: decision-policy/v1
  minimum_sample_count: 100
  hard_constraints:
    - metric: success_rate
      direction: higher
      threshold: 0.98
      required: true
  objectives:
    - name: quality
      metric: macro_f1
      direction: higher
    - name: cost
      metric: cost_per_successful_case
      direction: lower
    - name: tail_latency
      metric: latency_ms_p95
      direction: lower
```

## 决策解释

决策报告默认返回非支配候选，不把一个不透明总分当成唯一答案。报告分别给出：

- 成功率和错误类型；
- p50、p95、p99 延迟；
- 总成本、成功用例成本和每个成功用例的质量/美元；
- 硬约束和不可接受错误类型；
- Pareto 候选、可选透明加权结果和推荐原因；
- Plan、Run、Candidate Snapshot、指标版本和环境 Hash。

若样本不足或指标缺失，报告会明确标记证据不可用，不能把它当作零。只有 `allow_weighted_recommendation: true` 且所有目标有显式权重时，系统才输出单一加权推荐。

## Candidate Snapshot

快照冻结以下身份：

- Solution manifest 和版本；
- Provider、模型、Endpoint 和部署配置 Hash；
- Prompt、后处理和 Mapping Hash；
- 成本模型、区域、依赖和运行时环境 Hash。

相同 Solution 和相同内容 Hash 会复用同一个 Candidate Snapshot。旧 Run 没有快照时仍可读取，但历史运行记录应标记为缺少快照身份。

## 生产真实性

执行政策支持：

- 运行矩阵 repetition 和随机种子；
- Run 级并发上限；
- 超时、重试、限流、warmup 和 case limit；
- cold-start 标记；
- graceful failure，用于长跑或压力测试保留部分成功结果。

可靠性指标包括尝试次数、重试恢复、错误阶段和类型、可用率、吞吐、成本/成功用例及分位数延迟。失败尝试的成本不会从总量中消失。

## LLM Judge

Rubric 是不可变版本，包含维度、量表、权重、硬失败线和 Prompt 模板。JudgePolicy 支持 pointwise、pairwise、多 Judge 投票、样本数、确定性位置随机化和最大用例数。

Judge 通过现有 Worker 和 Solution Provider 执行，原始输出、解析结果、每个 Judge 投票、位置映射和错误均保留。人工评审存在时，报告给出一致率、混淆计数和分歧用例；样本不足时标记为未校准。

## 持续回归

`RegressionSchedule` 绑定 Benchmark Plan 和周期。Due trigger 使用 schedule ID 与时间桶生成幂等键，多副本触发不会重复创建计划执行。配置了回归政策时，违反决策约束或 Gate 的执行会生成持久化回归事件。

Web 工作台的“定时任务”目录位于 `/schedules`，详情与编辑使用 `/schedules/{scheduleId}` 右侧抽屉。用户可以创建、编辑、启停和立即运行绑定已保存 Benchmark Plan 的定时任务；周期只支持 `hourly`、`daily` 和 `weekly`，时区使用 IANA 名称，下次运行时间按所选时区编辑并保存为 UTC 时刻。通知策略与幂等窗口沿用服务端 `RegressionSchedule` 语义。

已有定时任务创建后不能更换 Benchmark Plan。停用只设置 `enabled=false`，保留任务及其配置，不提供删除语义。“立即运行”调用既有 trigger 并强制运行；界面按响应中的 `executed` 与 `reused` 分别说明创建或复用了哪个 Plan 执行，不根据定时任务记录伪造“上次运行”。

外部 Cron、CI 或系统计划程序调用：

```powershell
solutionbench regression trigger SCHEDULE_ID
```

运行结果目录使用 `plan_id` 过滤和显示对应 Benchmark Plan。筛选包含全部计划、当前已加载运行涉及的计划、未关联计划，以及已删除或暂不可解析的计划标识；搜索同时匹配运行 ID、Task、Solution 显示名和 Plan 名称。默认按创建时间最新在前，也可切换最早在前、运行耗时最长、执行成功率最高和平均调用时间最低；缺失或无效排序值始终在后，同值按创建时间与 ID 稳定回退。

## 数据集治理

DatasetVersion 可保存 Data Card，描述预期用途、排除项、来源、标签指引、敏感字段、保留策略、切片、challenge/holdout 和 lineage。版本质量接口会报告重复媒体、文本泄漏，以及切片分布和缺失率漂移：

```powershell
solutionbench dataset quality --version dsv_candidate --training-version dsv_baseline
```

漂移阈值可通过 API 的 `drift_threshold` 调整。

## 决策包

Decision Report 包含确定性 JSON 文档和内容 Hash。导出时不得包含 Secret 值、原始敏感字段或未脱敏请求。计划级决策包应同时保留：

- Plan revision；
- Candidate Snapshots；
- Run matrix；
- 每切片指标和可靠性证据；
- Gate、人工评审和 Judge 校准；
- 环境、配置和指标版本。

## 评估边界

- 该能力不训练模型，不加载模型权重，也不替代 MLOps 平台。
- 单个 Run 仍是单阶段解决方案比较；计划矩阵不是任意 DAG。
- 生产真实性是受控代理实验，不替代线上全量流量测试。
- LLM Judge 分数不是绝对真值，必须结合人工校准和业务硬约束。
