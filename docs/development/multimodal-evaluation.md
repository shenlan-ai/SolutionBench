# OCR、ASR 与 TTS 评测

当前支持四种 TaskKind：

```text
text-classification
ocr
asr
tts
```

OCR 和 ASR 使用同一个文本转录指标引擎。TTS 使用音频与时序指标，并在有转写结果时追加文本指标。

Task 可以通过 `metric_config` 选择指标 profile。未配置时使用：

```json
{
  "version": "media-metrics/v2",
  "text_normalization": "unicode-default",
  "confidence_threshold": 0.8,
  "tts": {
    "silence_dbfs": -45,
    "clipping_amplitude": 0.999
  }
}
```

## OCR

标准输入：

```json
{
  "image_url": "https://example/image.png",
  "image_artifact_id": "artifact_...",
  "language": "zh"
}
```

标准输出：

```json
{"text": "识别出的文字"}
```

参考输出：

```json
{"text": "正确文字"}
```

指标：

- Exact Match
- Sentence Accuracy
- Word Error Rate
- Character Error Rate
- Word Accuracy
- Character Accuracy
- Substitution Rate
- Deletion Rate
- Insertion Rate
- Mean Confidence 和 Low Confidence Rate，当映射输出包含 `confidence` 时
- Invalid Output Rate

## ASR

标准输入：

```json
{
  "audio_url": "https://example/audio.wav",
  "audio_artifact_id": "artifact_...",
  "language": "zh"
}
```

标准输出和参考输出均使用 `text`。指标与 OCR 相同。

## TTS

标准输入：

```json
{
  "text": "需要合成的文本",
  "voice": "default",
  "language": "zh-CN"
}
```

标准输出：

```json
{
  "audio_base64": "...",
  "audio_uri": "s3://...",
  "duration_seconds": 1.5,
  "sample_rate": 24000,
  "mime_type": "audio/wav",
  "transcript": "可选转写"
}
```

大型或正式结果应使用 `audio_uri` 或 Artifact 引用。小型本地测试可以使用 `audio_base64`。

指标：

- Audio Success Rate
- Empty Audio Rate
- Audio Analysis Success
- Peak dBFS
- RMS dBFS
- Clipping Rate
- Silence Ratio
- Duration Ratio，目标值为 `1.0`
- Real-Time Factor
- Invalid Output Rate
- 有转写时的 Character Error Rate 和 Character Accuracy

TTS 指标不替代人工 MOS。当前不计算主观自然度、Speaker Similarity 或 Voice Cloning 相似度。

## 媒体 Artifact

数据中的字段使用以下命名时，导入器会建立 Case Artifact 引用：

```text
image_artifact_id
audio_artifact_id
artifact_id
```

可以同时提供：

```text
image_artifact_uri
image_artifact_hash
image_artifact_media_type
image_artifact_size_bytes
```

如果只提供 Artifact ID，确认导入时会从 Artifact Store 元数据补齐 URI、Hash、类型和大小。

## 内置模板

列出模板：

```powershell
go run ./packages/cli/cmd/solutionbench --json template list
```

查看模板：

```powershell
go run ./packages/cli/cmd/solutionbench --json template show ocr
go run ./packages/cli/cmd/solutionbench --json template show asr
go run ./packages/cli/cmd/solutionbench --json template show tts
```

每个模板包含：

```text
task.json
dataset.csv
solution-http.yaml
README.md
```

模板是只读参考，不会自动修改用户项目和数据库配置。

## 指标方向

每个指标声明比较方向：

- `higher`：越高越好，例如 Accuracy、Exact Match。
- `lower`：越低越好，例如 WER、CER、RTF、延迟。
- `target`：越接近目标值越好，例如 Duration Ratio。

Run 比较使用该方向判断改善或回归。
