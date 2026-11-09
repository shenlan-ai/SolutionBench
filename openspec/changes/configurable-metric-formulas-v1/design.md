## Context

用户已批准实现前序设计并重建已有计划引用。Task 的 OutputSchema 已支持嵌套对象，但 UI 与指标执行未形成闭环。旧计划按 TaskKind 分派算法。

## Goals / Non-Goals

允许模板与计划定义可复现的字段公式；使 Task 的多字段输出、Solution 映射、指标计算及报告一致。不引入任意主机代码执行，不改写历史快照或触发付费服务调用。

## Decisions

1. `MetricCalculation` 固化 engine、expression、bindings、aggregation、denominator、percentile、missing。字段绑定引用 input / answer / output / record / params；公式通过别名访问。使用成熟表达式引擎，编译前验证允许的标识符及字段路径，限制长度、输入规模与函数，无 I/O、反射或任意函数调用。
2. 模板定义默认计算，binding 使用 enabled 与 calculation 覆盖。省略 enabled 兼容旧行为；公式模式的每个启用指标必须有有效定义。解析阶段拒绝重复、未知指标和无效字段。
3. 单例值与 mean/sum/count/rate/percentile/ratio-of-sums 分离。OCR 使用字符/词编辑距离与长度的总和比；分类 macro precision/recall/F1 使用明确的全体预测/答案聚合器。缺失值 error/skip/zero 必须显式处理，不把缺失 Token 视为零。
4. 只有时间与执行结果可作为 record 字段。Token、费用等通过 Task 输出 schema 的普通字段（可选、描述与单位）进入公式。保留旧 Usage 字段用于历史兼容，不将其加入新字段目录。
5. 公式模式执行只生成显式选择的指标；旧快照保持旧分派。摘要记录有效计算、参与样本数、缺失/错误样本及原因；新旧不兼容定义不能无提示合并。
6. Web 复用现有组件体系，模板编辑和计划编辑共享指标计算编辑器；默认字段下拉与预设，支持高级公式和预览。无有效输出样例时由用户输入样例，预览不调用外部服务。
7. 受影响任务采用新 ID，方案再实例化，评测模板创建新修订，计划创建新 ID；复用原数据集、种子、切片和执行策略，记录映射表。所有写入使用平台接口与 Plan/Apply，幂等识别已建资源。

## Alternatives

- 继续按 TaskKind 硬编码：不能适配用户输出结构，拒绝。
- 每个指标任意 Python：简单场景配置成本高且扩大执行边界；继续作为已有隔离插件扩展。
- 自制表达式解析器：维护成本高；选择现有 Go 表达式库并收紧可用能力。
- 原地更新计划：破坏历史可复现性，拒绝。

## Risks / Trade-offs

动态 schema 字段只能对声明路径静态检查，真实缺失值由运行策略和覆盖信息处理。表达式版本与快照一起固定；新函数行为变化必须升级 engine。历史模式与公式模式不能在同一自动计算集合混用，以免双重计分。

## Migration Plan

先完成模型、计算与预览，再接入 UI 和新模板，执行仓库校验后重建服务和资源。保留所有旧资源；不需要数据库列迁移（配置和摘要已有 JSONB）。

## Implementation Notes

- 通用执行模板仅发布配置新修订（HTTP @2、OpenAI/Python @3），增加完整输出映射参数；没有新增执行机制。末尾 optional 只省略缺失值。
- 构建环境无法访问默认 Go 模块代理；API/Worker 支持 GOPROXY 构建参数，默认保留官方源并增加镜像回退，不关闭模块校验。
- 公式指标统计暂标 unavailable，避免对任意公式沿用基于指标名称推断的置信区间或单题均值显著性；指标数值和版本隔离正常提供。

- 表达式依赖锁定 expr v1.17.8，包含 GO-2025-4245 的上游修复；升级后复核计算、API/MCP 与漏洞扫描。
