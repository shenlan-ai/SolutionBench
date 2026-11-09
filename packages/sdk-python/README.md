# SolutionBench Python SDK

`solutionbench` is the Python client for the versioned SolutionBench Platform API.
It contains transport and type-mapping code only; task validation, scheduling,
metrics, and run state transitions remain in the platform services.

```python
from solutionbench import Client

with Client("http://127.0.0.1:8080") as client:
    run = client.create_run(
        task_id="text-classification",
        dataset_version_id="dsv_...",
        solution_id="solution_...",
        idempotency_key="example-run-1",
    )
    print(run["id"])
```


`get_metric_fields()` 与 `preview_metric(request)` 分别读取受限公式目录、计算用户提供的样例。新模板使用 `metric-formula/v3`，通过 `variables` 声明变量，`expression` 引用 `[变量名]`。计划以 `metrics[].variable_bindings` 映射运行字段；预览请求的计算定义以 `bindings` 提供实际映射。旧 v1/v2 继续兼容。预览不调用方案服务，也不存储评测资源；计算定义由同一 OpenAPI 生成或校验，详见[字段公式指南](../../docs/user-guide/metric-formulas.md)。
