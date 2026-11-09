# 数据集格式与治理

SolutionBench 将导入文件解析为统一 Preview、Schema 和不可变 DatasetVersion。导入前不会直接创建 Case，只有确认 Schema 后才会生成版本。

## 支持格式

| 格式 | `--format` | 主要用途 |
| --- | --- | --- |
| CSV | `csv` | 文本分类、通用结构化数据 |
| JSONL | `jsonl` | 批量记录、媒体 Artifact 清单 |
| JSON | `json` | 单个 JSON 数组或对象 |
| Parquet | `parquet` | 已有列式数据资产 |
| COCO | `coco` | 图像、文本和矩形标注 |
| Label Studio | `label-studio` | 图像、文本和人工标注 |
| SRT | `srt` | 字幕分段和 ASR 参考文本 |
| VTT | `vtt` | WebVTT 字幕分段和 ASR 参考文本 |

媒体清单中的 `<prefix>artifact_id` 字段会解析为 Case Artifact 引用。可选的 `<prefix>artifact_uri`、`<prefix>artifact_hash`、`<prefix>artifact_media_type` 和 `<prefix>artifact_size_bytes` 会在确认时与 Artifact Store 中的记录合并。

## 导入和确认

```powershell
solutionbench dataset import `
  --dataset-name receipts `
  --format coco `
  --reference-fields text `
  --sensitive-fields patient_name,customer_id `
  --retention-days 30 `
  annotations.json
```

不加 `--yes` 时，命令保持 Preview 状态。确认时使用导入会话返回的 Schema：

```powershell
solutionbench import show <import-id>
solutionbench dataset import --yes --format coco annotations.json
```

`sensitive_fields` 会在 Case 持久化前替换为 `[redacted]`。`retention_days` 会写入 DatasetVersion Schema，供后续保留和清理流程使用。

## Diff 和质量检查

```powershell
solutionbench dataset diff --version <candidate-version> --against <baseline-version>
solutionbench dataset quality --version <candidate-version> --training-version <training-version>
```

Diff 按稳定的 Case identity 报告 `added`、`removed`、`changed` 和 `unchanged`。跨 DatasetVersion 的 Diff 会被拒绝。

质量检查报告：

- 相同媒体内容 Hash 的重复 Case。
- 与训练版本重叠的标准化参考文本。
- 发生泄漏时涉及的 Case identity 和字段。

## API

- `GET /api/v1/dataset-versions/{versionId}/diff?against={versionId}`
- `GET /api/v1/dataset-versions/{versionId}/quality?training_version={versionId}`

Go SDK、Python SDK 和 CLI 使用相同接口，不在客户端重复实现治理规则。
