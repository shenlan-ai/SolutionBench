# 第一次文本分类评测

[文档首页](../README.md) · [核心概念](../user-guide/concepts.md) · [问题排查](../user-guide/troubleshooting.md)

目标：用三条英文评论跑通“数据 → 任务 → 方案 → 计划 → 结果”。这是一份流程教程，不是模型排行榜；三题样本不能支持统计意义上的选型结论。

## 前置条件与文件

- 按 [安装指南](../user-guide/installation.md) 启动 Web、API、Worker 及依赖，确认服务健康。
- 准备一个 Worker 能访问的 OpenAI Compatible Chat 服务，支持返回 JSON 内容；准备它的 API base URL、模型名及必要的 Secret。
- 运行外部模型可能产生费用。教程不会代替你申请服务或自动配置密钥。

| 文件 | 用途 |
| --- | --- |
| [llm-classification-three.csv](../../examples/datasets/llm-classification-three.csv) | 三条评论，字段 `id,text,label` |
| [内置分类 Task](../../packages/core/templates/builtins/text-classification/task.json) | 输入、输出和参考输出约束 |
| 内置 `openai-compatible-chat@2` | 通用方案模板，用实例 Mapping 参数只发送 `text` |

本教程以中文 Web 文案为主，英文界面对应 Datasets、Tasks、Solution templates、Solutions、Evaluation templates、Benchmark plans 和 Runs。资源名称可能由使用者修改，应结合模板身份核对。

## 1. 导入数据

1. 打开“数据集”，新建一个易辨认的数据集，如“情感分类入门”。
2. 在详情中上传上述 CSV，预览确认只有三行。
3. 主键字段选 `id`，参考字段选 `label`；不要把 `text` 设为参考字段。
4. 确认 Schema，完成导入后记下 Active 的 DatasetVersion。后续计划选择这个具体版本。

两条参考标签为 `positive`，一条为 `negative`。CSV 原始行可能包含参考标签，因此必须在方案 Mapping 中限制发送字段，不能假设选择了参考字段就会自动从输入移除它。

## 2. 核对任务

打开“任务”，优先复用 `text-classification@1`，核对：

- 输入结构：必填 `text`，类型 string。
- 输出结构：必填 `label`，允许 `positive` / `negative`。
- 参考输出结构：与标准标签一致。
- 资源附件结构：纯文本教程可留空。

若实例没有该 Task，可按上述文件内容在任务的 JSON 模式创建；已有同身份时不要重复创建。Task 中不填指标，评测方法在后面的 Plan 中绑定。

## 3. 复用通用方案模板

在“方案模板”中读取内置 `openai-compatible-chat@2`，核对它支持 `input_path`、`response_path`、`output_field`。本例不需要再导入专用分类模板；已有专用模板和历史方案仍按原版本保留。实例参数应得到以下输入输出映射：

```json
{
  "input": {"input": "$.case.input.text"},
  "output": {"label": "$.response.choices[0].message.content | json | $.label"}
}
```

这里仅展示解析后 Mapping 的 input/output 部分。请求只传评论，响应要求 `message.content` 是包含 `label` 的 JSON，如 `{"label":"positive"}`。提示词和 Mapping 均在下一步通过实例参数配置。

通用模板的默认输入是 `$.case.input`；本例必须显式改为 `$.case.input.text`，避免发送原始标签导致评测失真。更换模型或业务场景优先复用模板，不要复制一份模板只改名称。

## 4. 创建具体方案

进入“方案”，基于上述模板创建实例，绑定分类任务修订。填写：

| 参数 | 填写方式 |
| --- | --- |
| `name` | 便于辨认的方案名称 |
| `base_url` | 服务商提供的 OpenAI Compatible base URL，通常以 `/v1` 结尾，不填写完整 `/chat/completions` |
| `model` | 服务实际支持的模型 ID |
| `api_key` | `secret://` 引用；无认证的本地端点可留空 |
| `system_prompt` | `判断评论情感，只返回 JSON 对象，label 必须是 positive 或 negative。` |
| `input_path` | `$.case.input.text` |
| `response_path` | `$.response.choices[0].message.content \| json \| $.label` |
| `output_field` | `label` |
| `temperature` | 0 |
| `max_tokens` | 1024，避免输出被过早截断 |
| `response_format` | `{"type":"json_object"}`，服务需支持此格式 |
| `max_retries` | 入门使用 0，按需与用户约定重试 |

容器内 `127.0.0.1` 指向容器自身。Docker Desktop 访问宿主机推理服务时通常使用 `host.docker.internal`，仍需确认监听地址和平台网络策略允许访问。不要为了连通性扩大已有网络安全边界。

### 准备需要认证的服务

以下是本地 Compose 文件 Secret 示例，不含真实凭证。手动把密钥保存到被忽略的 `.solutionbench/runtime/model-api-key.txt`；不要提交该文件。把以下内容保存为 `.solutionbench/runtime/compose.secret.yaml`：

```yaml
services:
  worker:
    secrets:
      - model-api-key
secrets:
  model-api-key:
    file: ../.solutionbench/runtime/model-api-key.txt
```

路径相对于第一个 Compose 文件 `infra/compose.yaml`。从仓库根目录执行：

```shell
docker compose -f infra/compose.yaml -f .solutionbench/runtime/compose.secret.yaml --env-file infra/.env.example up -d worker
```

方案 `api_key` 填 `secret://file//run/secrets/model-api-key`。引用中的双斜杠使文件路径保持绝对路径；Worker 的默认允许根目录为 `/run/secrets`。今后重建、查看或停止这套部署时保留同一 override。只在宿主机设置变量，容器不会自动获得该值。

## 5. 选择评测方法并创建计划

1. 在“评测模板”核对 `classification-evaluation@1`，包括 accuracy、macro precision/recall/F1、invalid_output_rate 和平均延迟。
2. 新建“评测计划”，选择具体 Task 修订、步骤 1 的 DatasetVersion、步骤 4 的方案修订。
3. 添加分类评测绑定，参考标签与输出标签字段均为 `label`，核对数据预览和任务约束。
4. 入门先用一个候选、重复次数 1、并发 1、根随机种子 42、重试上限 0、请求超时 60000ms。Plan 的 seed 与派生 Run 的 seed 可能不同。
5. 保存后复查快照，再执行计划。保存计划本身不触发模型请求；执行后才产生运行与潜在费用。

修改模板或方案不会改变旧计划。需要比较第二个模型时创建另一方案，并在新计划中固定两个候选。

## 6. 检查运行和结果

从计划执行记录打开 Run，等待终态，然后检查：

- 是否三题都有结果；有没有超时、业务失败或 `invalid_output`。
- 每题参考 `label`、标准化输出 `label` 和原始 `message.content` 是否对应。
- 若三题均正确，accuracy 为 1，macro precision/recall/F1 均为 1；同时核对 sample_count、成功率和无效率，不能只看 accuracy。
- 用量与费用覆盖是否完整。费用缺失时不能把 `cost_usd=0` 理解为免费。
- 下载 JSON、HTML 或 CSV；JSON 可核对完整配置及原始响应，CSV 主要用于逐题结果分析。

刷新页面，重新打开计划和 Run，核对版本与结果仍存在。不要从 `reasoning_content` 猜测缺失答案；`finish_reason=length` 或空 content 应按实际无效输出处理。

## 接下来

用更有代表性的数据和多个候选开展选型，参阅 [评测计划与决策](../development/selection-platform.md)。实际三题验收的历史记录见 [三题 benchmark](../development/three-case-classification-benchmark.md)，其中的历史服务地址不构成教程前提或服务推荐。
