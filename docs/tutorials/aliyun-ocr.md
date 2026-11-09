# 用通用模板评测阿里云 OCR

[文档首页](../README.md) · [通用服务适配](../user-guide/service-adapters.md)

本教程通过「隔离 Python 代码」`python-code@2` 调用阿里云 `RecognizeAllText`（API version `2021-07-07`），不增加厂商模板。适配代码见 [aliyun-ocr-adapter.py](../../examples/providers/aliyun-ocr-adapter.py)。签名依据 [阿里云 V3 签名说明](https://help.aliyun.com/zh/sdk/product-overview/v3-request-structure-and-signature)；例子使用二进制 Body 和 `Type=Advanced`。

## 1. 准备任务、数据与凭证

Task 输入包含 `image_url`，标准输出和参考输出均为 `{text: string}`。数据集将正确文字标记为参考字段 `text`。通过 MCP 读取样本，核对参考来源；不要使用服务返回文字制作本次参考答案。

按照通用服务适配指南配置 Worker Secret 目录，写入 `aliyun-ocr-access-key-id` 和 `aliyun-ocr-access-key-secret` 两个文件。AK 应有 OCR 调用权限，并确认账户已经开通所选服务。API 费用以实际账单为准。

## 2. 创建方案

用 MCP `list_solution_templates` / `get_solution_template` 发现并读取 `python-code@2`，之后对 `instantiate_solution` 执行 Plan/Apply。以下为 payload，`code` 需替换为示例文件的真实文本；Task ID/version 以当前平台为准。

```json
{
  "template_id": "python-code",
  "version": "2",
  "task_id": "ocr-text-recognition",
  "task_version": "1",
  "parameters": {
    "name": "阿里云 OCR Advanced",
    "code": "<aliyun-ocr-adapter.py 的完整内容>",
    "options": {
      "endpoint": "ocr-api.cn-hangzhou.aliyuncs.com",
      "recognize_type": "Advanced"
    },
    "secrets": {
      "access_key_id": "secret://file//run/secrets/service-adapter/aliyun-ocr-access-key-id",
      "access_key_secret": "secret://file//run/secrets/service-adapter/aliyun-ocr-access-key-secret"
    },
    "input_path": "$.case.input.image_url",
    "response_path": "$.response.text",
    "output_field": "text",
    "allow_network": ["raw.githubusercontent.com", "ocr-api.cn-hangzhou.aliyuncs.com"],
    "max_requests": 2,
    "timeout_seconds": 60,
    "memory_mb": 256
  }
}
```

代码接收 `{input: "图片 URL"}`，每题下载一次图片并调用一次 OCR。若使用其他图片来源，需要相应调整域名白名单。这里不调用远程样本 URL 之外的资源；只选择 `image_url`，不会把参考文字和导入元数据发给厂商。

## 3. 固定计划并执行

在 Web 中修改上述资源时，点击资源即打开预填编辑侧栏，默认使用可视化表单。通过“保存说明”旁的问号查看修订规则，用顶部区块入口进入基本信息或主要配置。方案的 `options`、`secrets` 和网络域名列表可以逐项编辑；计划使用五步导航，点击顶部步骤或底部上一步/下一步，每次只显示当前部分。按名称和版本选择任务、数据集、兼容方案与评测模板，无需手写引用 ID。在“评测方法”编辑参数与指标要求，在最后的“执行设置”调整并发、题量等，切片和高级策略可展开；确认后另存计划修订。方案模板的 Manifest 位于“执行定义（高级）”。需要粘贴完整配置时切换 JSON，切回后恢复之前步骤和同一草稿。保存产生新修订，不会自动调用 OCR；执行时切换到“执行与结果”，操作作用于已保存的计划。操作和版本规则见[编辑评测要素](../user-guide/editing-resources.md)。

创建 BenchmarkPlan，固定 TaskRevision、DatasetVersion、刚创建的 Solution revision 及 `ocr-evaluation@1`。选择字符准确率、CER、词准确率、WER 和完全匹配。并发 1、重复 1、重试 0；实际执行前用 Plan/Apply 预览确认。

执行后读取 `get_plan_execution`、`get_run`、`list_run_results` 和 `get_run_report`。逐题查看 `normalized_output.text`、`raw_output.response`、错误、延迟和 `provider_request_id`。`_service_adapter.cost_reported=false` 代表未报告费用，即使旧数值字段显示 0，也不能当作零费用。

公开样例可使用固定 commit 的 PaddleOCR `doc/imgs_words` 中英文切片，并保存源 URL、commit、Hash、Apache-2.0 来源许可证和参考转录来源。少量切片仅能证明接入与评测链路，不代表真实简历、票据或整页图片的识别水平。

早期五题试跑使用 `service-adapter@1`，该历史引用继续保留。本教程按当前模板整合为 `python-code@2`；不将旧运行当作新版全部路径的验证，也不会自动重跑收费调用。

## 排查

- `adapter_configuration`：核对 Worker/Runner 版本、grpc/unix 模式、Secret 挂载与域名列表。
- `HTTPS destination denied`：核对 URL 域名、443 端口和白名单；不要开放任意网络。
- `HTTP request budget exhausted`：核对代码调用次数；失败后不要盲目增加重试，先确认是否已经收费。
- 阿里云 4xx：根据安全错误码核对 AK 权限、签名、地域及服务开通情况。更改方案应创建新 revision。

## 采用可配置指标

当前 OCR 评测 `ocr-evaluation@2` 明确记录字符/词公式和总和比聚合。通过[指标配置教程](configure-metric-formulas.md)另存任务、方案和计划，复用原数据版本、切片与策略。Python Code `@3` 支持完整输出映射；OCR 没有返回的 Token 或费用不应添加为零值。旧计划与本教程早期试跑继续可读，不自动调用云服务。
