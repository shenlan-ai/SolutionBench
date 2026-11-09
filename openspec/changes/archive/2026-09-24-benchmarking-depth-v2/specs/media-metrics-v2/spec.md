# Spec Delta

## ADDED Requirements

### Requirement: OCR 版面指标
The system SHALL compute optional OCR layout metrics when reference and predicted outputs contain normalized bounding boxes.

#### Scenario: Box IoU
- **WHEN** a detected text box overlaps a reference box
- **THEN** the report contains IoU and matched/unmatched box counts

#### Scenario: 阅读顺序
- **WHEN** reference and predicted regions define reading order
- **THEN** the report contains normalized order error or a deterministic ordering score

#### Scenario: 版面数据缺失
- **WHEN** either output lacks box metadata
- **THEN** layout metrics are omitted without invalidating text metrics

### Requirement: ASR 时间戳和领域词指标
The system SHALL compute optional timestamp alignment, domain-term recall, and hallucination indicators for ASR outputs with token timing metadata.

#### Scenario: 词级时间戳
- **WHEN** reference and predicted tokens include timestamps
- **THEN** the report contains boundary error and timestamped token accuracy

#### Scenario: 领域词命中
- **WHEN** a Task configures domain terms
- **THEN** the report contains domain-term recall and misses

#### Scenario: 幻觉检测
- **WHEN** predicted text contains repeated or unsupported phrases beyond configured thresholds
- **THEN** the case contributes to hallucination rate

### Requirement: TTS ASR-back 与响度指标
The system SHALL compute optional ASR-back character quality and LUFS loudness metrics when referenced Provider outputs are available.

#### Scenario: ASR-back
- **WHEN** a TTS output includes a transcription generated with an ASR capability
- **THEN** the report contains ASR-back CER and character accuracy

#### Scenario: LUFS
- **WHEN** inline PCM WAV audio is available
- **THEN** the report contains integrated LUFS and loudness range when the metric configuration selects LUFS

#### Scenario: 响度目标
- **WHEN** a Task configures a target LUFS
- **THEN** duration ratio style target-distance comparison is used for loudness deviation

### Requirement: TTS 主观代理指标边界
Subjective quality metrics SHALL be versioned and SHALL distinguish model-derived proxy scores from human MOS.

#### Scenario: 代理指标
- **WHEN** a proxy quality metric is computed
- **THEN** its metric name, version, and report label identify it as a proxy rather than human MOS

#### Scenario: 人工 MOS
- **WHEN** a human reviewer submits subjective scores
- **THEN** the review report stores them separately from proxy metrics
